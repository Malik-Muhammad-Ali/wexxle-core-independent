import assert from "node:assert/strict";
import test from "node:test";
import {
  createInMemoryPersistenceAdapter,
  replayAxTagAggregateFromEvents
} from "../dist/index.js";
import {
  AxTagEventType,
  EventProducer,
  LifecycleState,
  Visibility
} from "../../contracts/dist/index.js";

const tenantId = "tenant-1";
const actorId = "actor-1";
const axTagId = "axtag-persistence-1";
const traceId = "trace-persistence-1";
const schemaVersion = 1;

const lifecycleEvent = (aggregateVersion, from, to, eventId) => ({
  eventId,
  tenantId,
  actorId,
  axTagId,
  traceId,
  eventType: AxTagEventType.LifecycleTransitioned,
  eventProducer: EventProducer.Command,
  causationCommandId: `command-${eventId}`,
  aggregateVersion,
  schemaVersion,
  occurredAt: `2026-05-06T00:00:0${aggregateVersion}.000Z`,
  lifecycleState: to,
  visibility: Visibility.Private,
  from,
  to
});

const append = (adapter, expectedAggregateVersion, event) =>
  adapter.appendEvents({
    axTagId,
    tenantId,
    expectedAggregateVersion,
    events: [event]
  });

const appendCreated = (adapter) =>
  append(
    adapter,
    0,
    lifecycleEvent(1, LifecycleState.Draft, LifecycleState.Active, "event-created")
  );

const appendArchived = (adapter, expectedAggregateVersion = 1) =>
  append(
    adapter,
    expectedAggregateVersion,
    lifecycleEvent(2, LifecycleState.Active, LifecycleState.Archived, "event-archived")
  );

test("append succeeds with correct expected version", () => {
  const adapter = createInMemoryPersistenceAdapter();
  const result = appendCreated(adapter);

  assert.equal(result.status, "accepted");
  assert.equal(result.aggregateVersionAfterAppend, 1);
  assert.equal(result.appendedRecords.length, 1);
});

test("append rejects stale expected version", () => {
  const adapter = createInMemoryPersistenceAdapter();
  appendCreated(adapter);
  appendArchived(adapter);
  const stale = append(
    adapter,
    1,
    lifecycleEvent(3, LifecycleState.Archived, LifecycleState.Active, "event-stale")
  );

  assert.equal(stale.status, "rejected");
  assert.equal(stale.failure.code, "StaleExpectedAggregateVersion");
  assert.equal(stale.failure.explicitFailure, true);
});

test("stream read preserves ordering", () => {
  const adapter = createInMemoryPersistenceAdapter();
  appendCreated(adapter);
  appendArchived(adapter);
  const stream = adapter.readEventStream(axTagId, tenantId);

  assert.deepEqual(
    stream.events.map((event) => event.eventId),
    ["event-created", "event-archived"]
  );
  assert.equal(stream.deterministicOrderingPreserved, true);
});

test("snapshot can be saved and loaded", () => {
  const adapter = createInMemoryPersistenceAdapter();
  appendCreated(adapter);
  const saved = adapter.persistSnapshot(axTagId, tenantId);
  const loaded = adapter.loadSnapshot(axTagId, tenantId);

  assert.equal(saved.authoritative, false);
  assert.equal(loaded.found, true);
  assert.deepEqual(loaded.snapshot, saved.snapshot);
});

test("snapshot does not supersede replay authority", () => {
  const adapter = createInMemoryPersistenceAdapter();
  appendCreated(adapter);
  const saved = adapter.persistSnapshot(axTagId, tenantId);
  appendArchived(adapter);
  const replayState = replayAxTagAggregateFromEvents(
    adapter.readEventStream(axTagId, tenantId).events
  );

  assert.equal(saved.replayAuthoritySupersedesSnapshot, true);
  assert.equal(saved.snapshot.authoritative, false);
  assert.equal(saved.snapshot.aggregateVersion, 1);
  assert.equal(replayState.aggregateVersion, 2);
});

test("checkpoint can be saved and loaded", () => {
  const adapter = createInMemoryPersistenceAdapter();
  appendCreated(adapter);
  appendArchived(adapter);
  const saved = adapter.persistReplayCheckpoint(axTagId, tenantId);
  const loaded = adapter.loadReplayCheckpoint(axTagId, tenantId);

  assert.equal(saved.replayAidOnly, true);
  assert.equal(loaded.found, true);
  assert.deepEqual(loaded.checkpoint, saved.checkpoint);
});

test("rejected append emits no events", () => {
  const adapter = createInMemoryPersistenceAdapter();
  appendCreated(adapter);
  appendArchived(adapter);
  const before = adapter.readEventStream(axTagId, tenantId).events.length;
  const rejected = append(
    adapter,
    1,
    lifecycleEvent(3, LifecycleState.Archived, LifecycleState.Active, "event-stale")
  );
  const after = adapter.readEventStream(axTagId, tenantId).events.length;

  assert.equal(rejected.status, "rejected");
  assert.equal(rejected.failure.eventsEmitted, false);
  assert.equal(after, before);
});

test("event positions remain monotonic", () => {
  const adapter = createInMemoryPersistenceAdapter();
  appendCreated(adapter);
  appendArchived(adapter);
  const positions = adapter
    .readEventStream(axTagId, tenantId)
    .records.map((record) => record.storePosition);

  assert.deepEqual(positions, [1, 2]);
});

test("replay from persisted events rebuilds same state", () => {
  const adapter = createInMemoryPersistenceAdapter();
  appendCreated(adapter);
  appendArchived(adapter);
  const stream = adapter.readEventStream(axTagId, tenantId);
  const firstReplay = replayAxTagAggregateFromEvents(stream.events);
  const secondReplay = replayAxTagAggregateFromEvents(stream.events);

  assert.deepEqual(secondReplay, firstReplay);
  assert.equal(firstReplay.lifecycle.state, LifecycleState.Archived);
});

test("adapter does not mutate event payloads", () => {
  const adapter = createInMemoryPersistenceAdapter();
  const event = lifecycleEvent(
    1,
    LifecycleState.Draft,
    LifecycleState.Active,
    "event-created"
  );
  append(adapter, 0, event);

  event.to = LifecycleState.Archived;

  const stream = adapter.readEventStream(axTagId, tenantId);

  assert.equal(stream.events[0].to, LifecycleState.Active);
  assert.equal(stream.eventMeaningReinterpreted, false);
});
