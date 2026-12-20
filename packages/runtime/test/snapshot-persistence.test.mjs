import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  AxTagEventType,
  EventProducer,
  LifecycleState,
  Visibility
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-snapshot-1";
const actorId = "actor-snapshot-1";
const axTagId = "axtag-snapshot-1";
const traceId = "trace-snapshot-1";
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
  occurredAt: `2026-05-06T00:01:0${aggregateVersion}.000Z`,
  lifecycleState: to,
  visibility: Visibility.Private,
  from,
  to
});

const withLocalPaths = () => {
  const directory = mkdtempSync(join(tmpdir(), "wexxle-snapshot-"));

  return {
    appendPath: join(directory, "events.jsonl"),
    snapshotPath: join(directory, "snapshots.jsonl"),
    cleanup: () => rmSync(directory, { force: true, recursive: true })
  };
};

const createAdapter = (fixture) => {
  assert.equal(
    typeof runtime.createFileBackedAppendAdapter,
    "function",
    "snapshot persistence depends on the local file-backed adapter"
  );

  return runtime.createFileBackedAppendAdapter({
    appendPath: fixture.appendPath,
    snapshotPath: fixture.snapshotPath
  });
};

const appendCreated = (adapter) =>
  adapter.appendEvents({
    axTagId,
    tenantId,
    expectedAggregateVersion: 0,
    events: [
      lifecycleEvent(1, LifecycleState.Draft, LifecycleState.Active, "event-created")
    ]
  });

const appendArchived = (adapter) =>
  adapter.appendEvents({
    axTagId,
    tenantId,
    expectedAggregateVersion: 1,
    events: [
      lifecycleEvent(2, LifecycleState.Active, LifecycleState.Archived, "event-archived")
    ]
  });

const rebuildFromEvents = (adapter) =>
  runtime.replayAxTagAggregateFromEvents(
    adapter.readEventStream(axTagId, tenantId).events
  );

test("persists aggregate snapshots locally", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    const persisted = adapter.persistSnapshot(axTagId, tenantId);
    const loaded = adapter.loadSnapshot(axTagId, tenantId);

    assert.equal(persisted.authoritative, false);
    assert.equal(loaded.found, true);
  } finally {
    fixture.cleanup();
  }
});

test("reloads persisted snapshots after cold start", () => {
  const fixture = withLocalPaths();

  try {
    const first = createAdapter(fixture);
    appendCreated(first);
    first.persistSnapshot(axTagId, tenantId);
    const second = createAdapter(fixture);

    assert.equal(second.loadSnapshot(axTagId, tenantId).found, true);
  } finally {
    fixture.cleanup();
  }
});

test("snapshot state matches replay-derived aggregate state at captured position", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    const snapshot = adapter.persistSnapshot(axTagId, tenantId).snapshot;

    assert.deepEqual(snapshot.snapshot, rebuildFromEvents(adapter));
  } finally {
    fixture.cleanup();
  }
});

test("snapshot position never exceeds committed event position", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    const snapshot = adapter.persistSnapshot(axTagId, tenantId).snapshot;
    const lastRecord = adapter.readEventStream(axTagId, tenantId).records.at(-1);

    assert.notEqual(lastRecord, undefined);
    assert.equal(Number(snapshot.aggregateVersion) <= Number(lastRecord.event.aggregateVersion), true);
  } finally {
    fixture.cleanup();
  }
});

test("snapshot cannot override newer committed events", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    adapter.persistSnapshot(axTagId, tenantId);
    appendArchived(adapter);

    assert.equal(rebuildFromEvents(adapter).lifecycle.state, LifecycleState.Archived);
  } finally {
    fixture.cleanup();
  }
});

test("replay from events remains authoritative when snapshot is stale", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    adapter.persistSnapshot(axTagId, tenantId);
    appendArchived(adapter);
    const staleSnapshot = adapter.loadSnapshot(axTagId, tenantId).snapshot;

    assert.notEqual(staleSnapshot, null);
    assert.equal(staleSnapshot.snapshot.lifecycle.state, LifecycleState.Active);
    assert.equal(rebuildFromEvents(adapter).lifecycle.state, LifecycleState.Archived);
  } finally {
    fixture.cleanup();
  }
});

test("corrupted snapshot records fail explicitly", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    adapter.persistSnapshot(axTagId, tenantId);
    writeFileSync(fixture.snapshotPath, "{ invalid snapshot record\n", "utf8");

    assert.throws(
      () => adapter.loadSnapshot(axTagId, tenantId),
      /Invalid|Corrupt|Explicit/
    );
  } finally {
    fixture.cleanup();
  }
});

test("recovery does not silently skip invalid snapshot records", () => {
  const fixture = withLocalPaths();

  try {
    writeFileSync(fixture.snapshotPath, "{ invalid snapshot record\n", "utf8");
    const adapter = createAdapter(fixture);

    assert.throws(
      () => adapter.loadSnapshot(axTagId, tenantId),
      /Invalid|Corrupt|Explicit/
    );
  } finally {
    fixture.cleanup();
  }
});

test("snapshot persistence failure does not mutate event stream", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    const before = adapter.readEventStream(axTagId, tenantId).events.length;
    writeFileSync(fixture.snapshotPath, "{ invalid snapshot record\n", "utf8");
    assert.throws(
      () => adapter.persistSnapshot(axTagId, tenantId),
      /Invalid|Corrupt|Explicit/
    );
    const after = adapter.readEventStream(axTagId, tenantId).events.length;

    assert.equal(after, before);
  } finally {
    fixture.cleanup();
  }
});

test("adapter does not reinterpret event meaning", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    const event = lifecycleEvent(
      1,
      LifecycleState.Draft,
      LifecycleState.Active,
      "event-created"
    );
    adapter.appendEvents({
      axTagId,
      tenantId,
      expectedAggregateVersion: 0,
      events: [event]
    });
    adapter.persistSnapshot(axTagId, tenantId);
    event.to = LifecycleState.Archived;

    assert.equal(adapter.readEventStream(axTagId, tenantId).events[0].to, LifecycleState.Active);
    assert.equal(rebuildFromEvents(adapter).lifecycle.state, LifecycleState.Active);
  } finally {
    fixture.cleanup();
  }
});
