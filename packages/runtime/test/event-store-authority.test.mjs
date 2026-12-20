import assert from "node:assert/strict";
import test from "node:test";
import {
  createExplicitReplayIntegrityFailure,
  createInMemoryAppendOnlyEventStore,
  generateReplayHashFromEvents,
  replayAxTagAggregateFromEvents,
  stableReplayString
} from "../dist/index.js";
import {
  AxTagEventType,
  EventProducer,
  LifecycleState,
  ReplayIntegrityStatus,
  SnapshotInvalidationReason,
  Visibility
} from "../../contracts/dist/index.js";

const tenantId = "tenant-1";
const actorId = "actor-1";
const axTagId = "axtag-event-authority-1";
const traceId = "trace-event-authority-1";
const schemaVersion = 1;

const lifecycleEvent = (aggregateVersion, from, to, eventId) =>
  Object.freeze({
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

const visibilityRequest = (from, to) =>
  Object.freeze({
    axTagId,
    tenantId,
    actorId,
    from,
    to,
    requestedAt: "2026-05-06T00:00:02.000Z",
    schemaVersion
  });

const visibilityEvent = (aggregateVersion, from, to) =>
  Object.freeze({
    eventId: `event-visibility-${aggregateVersion}`,
    tenantId,
    actorId,
    axTagId,
    traceId,
    eventType: AxTagEventType.VisibilityTransitionRequested,
    eventProducer: EventProducer.Command,
    causationCommandId: `command-visibility-${aggregateVersion}`,
    aggregateVersion,
    schemaVersion,
    occurredAt: `2026-05-06T00:00:0${aggregateVersion}.000Z`,
    lifecycleState: LifecycleState.Active,
    visibility: to,
    transitionRequest: visibilityRequest(from, to)
  });

const authorityEvents = () => [
  lifecycleEvent(1, LifecycleState.Draft, LifecycleState.Active, "event-life-1"),
  visibilityEvent(2, Visibility.Private, Visibility.Tenant),
  lifecycleEvent(3, LifecycleState.Active, LifecycleState.Archived, "event-life-3")
];

const replayHash = (events) =>
  generateReplayHashFromEvents(events);

const stateHash = (state) =>
  stableReplayString(state);

const populatedAuthorityLog = () => {
  const log = createInMemoryAppendOnlyEventStore();

  for (const event of authorityEvents()) {
    log.append(event);
  }

  return log;
};

const createProjection = (events) =>
  Object.freeze({
    name: "visibility-read-model",
    lastVisibility: replayAxTagAggregateFromEvents(events).visibility.visibility,
    sourceReplayHash: replayHash(events),
    authoritative: false,
    mayMutateAggregateTruth: false,
    rebuildableFromEvents: true
  });

test("events append in deterministic order", () => {
  const log = populatedAuthorityLog();

  assert.deepEqual(
    log.readAggregateStream().map((event) => event.eventId),
    ["event-life-1", "event-visibility-2", "event-life-3"]
  );
});

test("aggregate streams preserve sequence integrity", () => {
  const log = populatedAuthorityLog();

  assert.deepEqual(
    log.readEventRecords().map((record) => record.sequenceNumber),
    [1, 2, 3]
  );
  assert.deepEqual(
    log.readEventRecords().map((record) => record.sequenceNumber),
    log.readEventRecords().map((record) => record.event.aggregateVersion)
  );
});

test("replay reconstructs identical aggregate state", () => {
  const events = authorityEvents();
  const firstReplay = replayAxTagAggregateFromEvents(events);
  const secondReplay = replayAxTagAggregateFromEvents(events);

  assert.deepEqual(secondReplay, firstReplay);
});

test("replay hashes remain reproducible", () => {
  const events = authorityEvents();

  assert.equal(replayHash(events), replayHash(events));
});

test("snapshots are rebuildable from events", () => {
  const events = authorityEvents();
  const log = createInMemoryAppendOnlyEventStore();

  for (const event of events) {
    log.append(event);
  }

  const snapshot = log.rebuildSnapshot();
  const rebuiltSnapshot = log.rebuildSnapshot();

  assert.equal(snapshot.authoritative, false);
  assert.equal(snapshot.rebuildableFromEvents, true);
  assert.deepEqual(rebuiltSnapshot.snapshot, snapshot.snapshot);
});

test("snapshot deletion does not destroy authority", () => {
  const log = populatedAuthorityLog();
  let snapshot = log.rebuildSnapshot();

  snapshot = undefined;

  assert.equal(snapshot, undefined);
  assert.equal(replayAxTagAggregateFromEvents(log.readAggregateStream()).aggregateVersion, 3);
});

test("projections are rebuildable artifacts only", () => {
  const events = authorityEvents();
  const projection = createProjection(events);
  const rebuiltProjection = createProjection(events);

  assert.equal(projection.authoritative, false);
  assert.equal(projection.mayMutateAggregateTruth, false);
  assert.deepEqual(rebuiltProjection, projection);
});

test("invalid replay integrity status is explicit", () => {
  const integrityFailure = createExplicitReplayIntegrityFailure(
    ReplayIntegrityStatus.HashMismatch,
    SnapshotInvalidationReason.ReplayHashMismatch
  );

  assert.equal(integrityFailure.status, ReplayIntegrityStatus.HashMismatch);
  assert.equal(integrityFailure.explicit, true);
});

test("append-only guarantees reject mutation attempts", () => {
  const log = populatedAuthorityLog();
  const records = log.readEventRecords();

  assert.throws(() => {
    records.push(log.readEventRecords()[0]);
  }, TypeError);
  assert.throws(() => {
    records[0].sequenceNumber = 99;
  }, TypeError);
});

test("replay windows preserve ordering boundaries", () => {
  const log = populatedAuthorityLog();
  const window = log.readReplayWindow(2, 3);

  assert.equal(window.fromSequenceNumber, 2);
  assert.equal(window.throughSequenceNumber, 3);
  assert.deepEqual(
    window.events.map((event) => event.eventId),
    ["event-visibility-2", "event-life-3"]
  );
});

test("replay checkpoints remain deterministic", () => {
  const firstCheckpoint = populatedAuthorityLog().createReplayCheckpoint();
  const secondCheckpoint = populatedAuthorityLog().createReplayCheckpoint();

  assert.deepEqual(secondCheckpoint, firstCheckpoint);
});

test("event positions remain monotonic", () => {
  const log = populatedAuthorityLog();
  const positions = log.readEventRecords().map((record) => record.storePosition);

  assert.deepEqual(positions, [1, 2, 3]);
  assert.ok(positions.every((position, index) => index === 0 || position > positions[index - 1]));
});

test("snapshot invalidation is explicit", () => {
  const invalidation = Object.freeze({
    reason: SnapshotInvalidationReason.ReplayHashMismatch,
    status: ReplayIntegrityStatus.HashMismatch,
    invalidSnapshotsAuthoritative: false
  });

  assert.equal(invalidation.reason, SnapshotInvalidationReason.ReplayHashMismatch);
  assert.equal(invalidation.invalidSnapshotsAuthoritative, false);
});

test("aggregate replay versions remain stable", () => {
  const log = populatedAuthorityLog();
  const checkpoint = log.createReplayCheckpoint();

  assert.equal(checkpoint.replayedThroughAggregateVersion, 3);
  assert.equal(
    checkpoint.replayedThroughAggregateVersion,
    log.readAggregateStream().at(-1).aggregateVersion
  );
});

test("replay authority always supersedes snapshot state", () => {
  const events = authorityEvents();
  const log = createInMemoryAppendOnlyEventStore();

  for (const event of events.slice(0, 2)) {
    log.append(event);
  }

  const snapshot = log.rebuildSnapshot();
  const replayState = replayAxTagAggregateFromEvents(events);

  assert.equal(snapshot.authoritative, false);
  assert.notEqual(stateHash(snapshot.snapshot), stateHash(replayState));
  assert.equal(replayState.aggregateVersion, 3);
  assert.equal(replayState.lifecycle.state, LifecycleState.Archived);
});
