import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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

const tenantId = "tenant-cold-start-1";
const actorId = "actor-cold-start-1";
const axTagId = "axtag-cold-start-1";
const traceId = "trace-cold-start-1";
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
  occurredAt: `2026-05-06T00:02:0${aggregateVersion}.000Z`,
  lifecycleState: to,
  visibility: Visibility.Private,
  from,
  to
});

const withLocalPaths = () => {
  const directory = mkdtempSync(join(tmpdir(), "wexxle-cold-start-"));

  return {
    appendPath: join(directory, "events.jsonl"),
    snapshotPath: join(directory, "snapshots.jsonl"),
    cleanup: () => rmSync(directory, { force: true, recursive: true })
  };
};

const createAdapter = (fixture) =>
  runtime.createFileBackedAppendAdapter({
    appendPath: fixture.appendPath,
    snapshotPath: fixture.snapshotPath
  });

const restoreColdStart = (fixture) => {
  assert.equal(
    typeof runtime.restoreAxTagFromColdStart,
    "function",
    "restoreAxTagFromColdStart is pending implementation"
  );

  return runtime.restoreAxTagFromColdStart({
    axTagId,
    tenantId,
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

const seedCommittedEvents = (fixture) => {
  const adapter = createAdapter(fixture);
  appendCreated(adapter);
  appendArchived(adapter);

  return adapter;
};

test("cold start loads committed event evidence from local append storage", () => {
  const fixture = withLocalPaths();

  try {
    seedCommittedEvents(fixture);
    const restored = restoreColdStart(fixture);

    assert.equal(restored.events.length, 2);
  } finally {
    fixture.cleanup();
  }
});

test("aggregate state after cold start equals deterministic replay state", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = seedCommittedEvents(fixture);
    const expected = runtime.replayAxTagAggregateFromEvents(
      adapter.readEventStream(axTagId, tenantId).events
    );
    const restored = restoreColdStart(fixture);

    assert.deepEqual(restored.aggregate, expected);
  } finally {
    fixture.cleanup();
  }
});

test("event stream ordering is preserved after cold start", () => {
  const fixture = withLocalPaths();

  try {
    seedCommittedEvents(fixture);
    const restored = restoreColdStart(fixture);

    assert.deepEqual(
      restored.events.map((event) => event.eventId),
      ["event-created", "event-archived"]
    );
  } finally {
    fixture.cleanup();
  }
});

test("aggregate versions are restored from committed events", () => {
  const fixture = withLocalPaths();

  try {
    seedCommittedEvents(fixture);
    const restored = restoreColdStart(fixture);

    assert.equal(restored.aggregate.aggregateVersion, 2);
  } finally {
    fixture.cleanup();
  }
});

test("snapshot may be used only as replay acceleration", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = seedCommittedEvents(fixture);
    adapter.persistSnapshot(axTagId, tenantId);
    const restored = restoreColdStart(fixture);

    assert.equal(restored.snapshotAuthoritative, false);
    assert.equal(restored.replayAuthoritySupersedesSnapshot, true);
  } finally {
    fixture.cleanup();
  }
});

test("stale snapshot plus newer events restores final state from events", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    adapter.persistSnapshot(axTagId, tenantId);
    appendArchived(adapter);
    const restored = restoreColdStart(fixture);

    assert.equal(restored.aggregate.lifecycle.state, LifecycleState.Archived);
  } finally {
    fixture.cleanup();
  }
});

test("snapshot ahead of committed events fails explicitly", () => {
  const fixture = withLocalPaths();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    const snapshot = adapter.persistSnapshot(axTagId, tenantId).snapshot;
    const invalidSnapshot = {
      axTagId,
      tenantId,
      snapshot: {
        ...snapshot,
        aggregateVersion: 2
      }
    };
    writeFileSync(fixture.snapshotPath, `${JSON.stringify(invalidSnapshot)}\n`, "utf8");

    assert.throws(() => restoreColdStart(fixture), /Invalid|Explicit|Ahead/);
  } finally {
    fixture.cleanup();
  }
});

test("corrupted event evidence fails explicitly during restoration", () => {
  const fixture = withLocalPaths();

  try {
    writeFileSync(fixture.appendPath, "{ invalid event evidence\n", "utf8");

    assert.throws(() => restoreColdStart(fixture), /Invalid|Corrupt|Explicit/);
  } finally {
    fixture.cleanup();
  }
});

test("corrupted snapshot evidence fails explicitly during restoration", () => {
  const fixture = withLocalPaths();

  try {
    seedCommittedEvents(fixture);
    writeFileSync(fixture.snapshotPath, "{ invalid snapshot evidence\n", "utf8");

    assert.throws(() => restoreColdStart(fixture), /Invalid|Corrupt|Explicit/);
  } finally {
    fixture.cleanup();
  }
});

test("restoration does not silently skip invalid records", () => {
  const fixture = withLocalPaths();

  try {
    seedCommittedEvents(fixture);
    writeFileSync(fixture.snapshotPath, "{ invalid snapshot evidence\n", "utf8");

    assert.throws(() => restoreColdStart(fixture), /Invalid|Corrupt|Explicit/);
  } finally {
    fixture.cleanup();
  }
});

test("restoration does not mutate append evidence", () => {
  const fixture = withLocalPaths();

  try {
    seedCommittedEvents(fixture);
    const before = readFileSync(fixture.appendPath, "utf8");
    restoreColdStart(fixture);
    const after = readFileSync(fixture.appendPath, "utf8");

    assert.equal(after, before);
  } finally {
    fixture.cleanup();
  }
});

test("restoration does not reinterpret event meaning", () => {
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
    event.to = LifecycleState.Archived;
    const restored = restoreColdStart(fixture);

    assert.equal(restored.events[0].to, LifecycleState.Active);
    assert.equal(restored.aggregate.lifecycle.state, LifecycleState.Active);
  } finally {
    fixture.cleanup();
  }
});
