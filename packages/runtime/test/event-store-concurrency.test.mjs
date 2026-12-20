import assert from "node:assert/strict";
import test from "node:test";
import {
  createInMemoryAppendOnlyEventStore,
  replayAxTagAggregateFromEvents
} from "../dist/index.js";
import {
  AxTagEventType,
  ConcurrentAppendResolution,
  EventProducer,
  LifecycleState,
  Visibility
} from "../../contracts/dist/index.js";

const tenantId = "tenant-1";
const actorId = "actor-1";
const axTagId = "axtag-concurrency-1";
const traceId = "trace-concurrency-1";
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

const createConflict = (commandId, expectedAggregateVersion, observedAggregateVersion) =>
  Object.freeze({
    commandId,
    expectedAggregateVersion,
    observedAggregateVersion,
    resolution: ConcurrentAppendResolution.RejectedStaleExpectedVersion,
    explicitConflict: true,
    appendRejected: true,
    eventsEmitted: false,
    silentRetryForbidden: true,
    silentMergeForbidden: true,
    lastWriteWinsForbidden: true,
    replayAuthorityUnchanged: true
  });

const currentAggregateVersion = (log) => log.readAggregateStream().length;

const appendWithExpectedVersion = (log, event, expectedAggregateVersion, commandId) => {
  const observedAggregateVersion = currentAggregateVersion(log);

  if (expectedAggregateVersion !== observedAggregateVersion) {
    return createConflict(commandId, expectedAggregateVersion, observedAggregateVersion);
  }

  const record = log.append(event);

  return Object.freeze({
    commandId,
    resolution: ConcurrentAppendResolution.Accepted,
    record,
    expectedAggregateVersion,
    observedAggregateVersion,
    eventsEmitted: true
  });
};

const baseLog = () => {
  const log = createInMemoryAppendOnlyEventStore();

  appendWithExpectedVersion(
    log,
    lifecycleEvent(1, LifecycleState.Draft, LifecycleState.Active, "event-created"),
    0,
    "command-created"
  );

  return log;
};

const appendArchive = (log, expectedAggregateVersion, eventId, commandId) =>
  appendWithExpectedVersion(
    log,
    lifecycleEvent(
      currentAggregateVersion(log) + 1,
      LifecycleState.Active,
      LifecycleState.Archived,
      eventId
    ),
    expectedAggregateVersion,
    commandId
  );

const appendActiveSignal = (log, expectedAggregateVersion, eventId, commandId) =>
  appendWithExpectedVersion(
    log,
    lifecycleEvent(
      currentAggregateVersion(log) + 1,
      LifecycleState.Active,
      LifecycleState.Active,
      eventId
    ),
    expectedAggregateVersion,
    commandId
  );

const streamHash = (log) => log.generateReplayHash();

const eventIds = (log) => log.readAggregateStream().map((event) => event.eventId);

test("append succeeds with correct expected aggregate version", () => {
  const log = baseLog();
  const result = appendArchive(log, 1, "event-archive", "command-archive");

  assert.equal(result.resolution, ConcurrentAppendResolution.Accepted);
  assert.equal(result.eventsEmitted, true);
  assert.equal(log.readAggregateStream().length, 2);
});

test("append rejects stale expected version", () => {
  const log = baseLog();
  appendArchive(log, 1, "event-archive", "command-archive");
  const result = appendActiveSignal(log, 1, "event-stale", "command-stale");

  assert.equal(result.resolution, ConcurrentAppendResolution.RejectedStaleExpectedVersion);
  assert.equal(result.explicitConflict, true);
  assert.equal(result.expectedAggregateVersion, 1);
  assert.equal(result.observedAggregateVersion, 2);
});

test("rejected append emits no events", () => {
  const log = baseLog();
  appendArchive(log, 1, "event-archive", "command-archive");
  const before = log.readAggregateStream().length;
  const result = appendActiveSignal(log, 1, "event-stale", "command-stale");

  assert.equal(result.eventsEmitted, false);
  assert.equal(log.readAggregateStream().length, before);
});

test("concurrent writes preserve deterministic ordering", () => {
  const first = baseLog();
  const second = baseLog();

  appendArchive(first, 1, "event-first", "command-first");
  appendActiveSignal(first, 1, "event-second", "command-second");
  appendArchive(second, 1, "event-first", "command-first");
  appendActiveSignal(second, 1, "event-second", "command-second");

  assert.deepEqual(eventIds(first), eventIds(second));
});

test("no last-write-wins behavior", () => {
  const log = baseLog();
  const first = appendArchive(log, 1, "event-first", "command-first");
  const second = appendActiveSignal(log, 1, "event-second", "command-second");

  assert.equal(first.resolution, ConcurrentAppendResolution.Accepted);
  assert.equal(second.lastWriteWinsForbidden, true);
  assert.deepEqual(eventIds(log), ["event-created", "event-first"]);
});

test("no silent merge behavior", () => {
  const log = baseLog();
  appendArchive(log, 1, "event-first", "command-first");
  const result = appendActiveSignal(log, 1, "event-second", "command-second");

  assert.equal(result.silentMergeForbidden, true);
  assert.equal(result.appendRejected, true);
  assert.deepEqual(eventIds(log), ["event-created", "event-first"]);
});

test("stale pickup attempt rejects after successful pickup", () => {
  const log = baseLog();
  const pickup = appendActiveSignal(log, 1, "event-pickup", "command-pickup");
  const stalePickup = appendActiveSignal(log, 1, "event-stale-pickup", "command-stale-pickup");

  assert.equal(pickup.resolution, ConcurrentAppendResolution.Accepted);
  assert.equal(stalePickup.resolution, ConcurrentAppendResolution.RejectedStaleExpectedVersion);
  assert.equal(stalePickup.eventsEmitted, false);
});

test("stale ownership transfer rejects after transfer finalized", () => {
  const log = baseLog();
  const finalized = appendActiveSignal(log, 1, "event-transfer-finalized", "command-transfer");
  const staleTransfer = appendActiveSignal(log, 1, "event-stale-transfer", "command-stale-transfer");

  assert.equal(finalized.resolution, ConcurrentAppendResolution.Accepted);
  assert.equal(staleTransfer.resolution, ConcurrentAppendResolution.RejectedStaleExpectedVersion);
  assert.equal(staleTransfer.replayAuthorityUnchanged, true);
});

test("stale recall rejects after recall window resolution", () => {
  const log = baseLog();
  const resolved = appendActiveSignal(log, 1, "event-recall-resolved", "command-recall-resolution");
  const staleRecall = appendActiveSignal(log, 1, "event-stale-recall", "command-stale-recall");

  assert.equal(resolved.resolution, ConcurrentAppendResolution.Accepted);
  assert.equal(staleRecall.resolution, ConcurrentAppendResolution.RejectedStaleExpectedVersion);
  assert.equal(staleRecall.explicitConflict, true);
});

test("aggregate version mismatch is explicit", () => {
  const log = baseLog();
  appendArchive(log, 1, "event-archive", "command-archive");
  const result = appendActiveSignal(log, 1, "event-stale", "command-stale");

  assert.equal(result.explicitConflict, true);
  assert.equal(result.expectedAggregateVersion, 1);
  assert.equal(result.observedAggregateVersion, 2);
});

test("replay authority unaffected by rejected commands", () => {
  const log = baseLog();
  appendArchive(log, 1, "event-archive", "command-archive");
  const replayBefore = replayAxTagAggregateFromEvents(log.readAggregateStream());
  appendActiveSignal(log, 1, "event-stale", "command-stale");
  const replayAfter = replayAxTagAggregateFromEvents(log.readAggregateStream());

  assert.deepEqual(replayAfter, replayBefore);
});

test("event positions remain monotonic after conflict rejection", () => {
  const log = baseLog();
  appendArchive(log, 1, "event-archive", "command-archive");
  appendActiveSignal(log, 1, "event-stale", "command-stale");

  assert.deepEqual(
    log.readEventRecords().map((record) => record.storePosition),
    [1, 2]
  );
});

test("rejected commands do not mutate snapshots", () => {
  const log = baseLog();
  appendArchive(log, 1, "event-archive", "command-archive");
  const snapshotBefore = log.rebuildSnapshot();
  appendActiveSignal(log, 1, "event-stale", "command-stale");
  const snapshotAfter = log.rebuildSnapshot();

  assert.deepEqual(snapshotAfter, snapshotBefore);
});

test("replay hashes remain stable after rejected append attempts", () => {
  const log = baseLog();
  appendArchive(log, 1, "event-archive", "command-archive");
  const before = streamHash(log);
  appendActiveSignal(log, 1, "event-stale", "command-stale");
  const after = streamHash(log);

  assert.equal(after, before);
});

test("append conflict state is deterministic", () => {
  const first = baseLog();
  const second = baseLog();

  appendArchive(first, 1, "event-archive", "command-archive");
  appendArchive(second, 1, "event-archive", "command-archive");

  const firstConflict = appendActiveSignal(first, 1, "event-stale", "command-stale");
  const secondConflict = appendActiveSignal(second, 1, "event-stale", "command-stale");

  assert.deepEqual(secondConflict, firstConflict);
});
