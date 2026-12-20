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

const tenantId = "tenant-1";
const actorId = "actor-1";
const axTagId = "axtag-file-backed-1";
const traceId = "trace-file-backed-1";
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

const withAppendPath = () => {
  const directory = mkdtempSync(join(tmpdir(), "wexxle-file-append-"));

  return {
    appendPath: join(directory, "events.jsonl"),
    cleanup: () => rmSync(directory, { force: true, recursive: true })
  };
};

const createFileBackedAppendAdapter = (appendPath) => {
  assert.equal(
    typeof runtime.createFileBackedAppendAdapter,
    "function",
    "createFileBackedAppendAdapter is pending implementation"
  );

  return runtime.createFileBackedAppendAdapter({ appendPath });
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

const appendArchived = (adapter, expectedAggregateVersion = 1) =>
  adapter.appendEvents({
    axTagId,
    tenantId,
    expectedAggregateVersion,
    events: [
      lifecycleEvent(2, LifecycleState.Active, LifecycleState.Archived, "event-archived")
    ]
  });

test("appends events durably in deterministic order", () => {
  const fixture = withAppendPath();

  try {
    const adapter = createFileBackedAppendAdapter(fixture.appendPath);
    appendCreated(adapter);
    appendArchived(adapter);

    assert.deepEqual(
      adapter.readEventStream(axTagId, tenantId).events.map((event) => event.eventId),
      ["event-created", "event-archived"]
    );
  } finally {
    fixture.cleanup();
  }
});

test("preserves aggregate stream ordering after reload", () => {
  const fixture = withAppendPath();

  try {
    const first = createFileBackedAppendAdapter(fixture.appendPath);
    appendCreated(first);
    appendArchived(first);
    const second = createFileBackedAppendAdapter(fixture.appendPath);

    assert.deepEqual(
      second.readEventStream(axTagId, tenantId).events.map((event) => event.eventId),
      ["event-created", "event-archived"]
    );
  } finally {
    fixture.cleanup();
  }
});

test("rejects stale expected aggregate version", () => {
  const fixture = withAppendPath();

  try {
    const adapter = createFileBackedAppendAdapter(fixture.appendPath);
    appendCreated(adapter);
    appendArchived(adapter);
    const stale = appendArchived(adapter, 1);

    assert.equal(stale.status, "rejected");
    assert.equal(stale.failure.explicitFailure, true);
  } finally {
    fixture.cleanup();
  }
});

test("rejected append writes nothing", () => {
  const fixture = withAppendPath();

  try {
    const adapter = createFileBackedAppendAdapter(fixture.appendPath);
    appendCreated(adapter);
    appendArchived(adapter);
    const before = adapter.readEventStream(axTagId, tenantId).events.length;
    appendArchived(adapter, 1);
    const after = adapter.readEventStream(axTagId, tenantId).events.length;

    assert.equal(after, before);
  } finally {
    fixture.cleanup();
  }
});

test("replay after cold start reconstructs identical state", () => {
  const fixture = withAppendPath();

  try {
    const first = createFileBackedAppendAdapter(fixture.appendPath);
    appendCreated(first);
    appendArchived(first);
    const before = runtime.replayAxTagAggregateFromEvents(
      first.readEventStream(axTagId, tenantId).events
    );
    const second = createFileBackedAppendAdapter(fixture.appendPath);
    const after = runtime.replayAxTagAggregateFromEvents(
      second.readEventStream(axTagId, tenantId).events
    );

    assert.deepEqual(after, before);
  } finally {
    fixture.cleanup();
  }
});

test("snapshots remain non-authoritative", () => {
  const fixture = withAppendPath();

  try {
    const adapter = createFileBackedAppendAdapter(fixture.appendPath);
    appendCreated(adapter);
    const snapshot = adapter.persistSnapshot(axTagId, tenantId);

    assert.equal(snapshot.authoritative, false);
    assert.equal(snapshot.replayAuthoritySupersedesSnapshot, true);
  } finally {
    fixture.cleanup();
  }
});

test("corrupted append records fail explicitly", () => {
  const fixture = withAppendPath();

  try {
    writeFileSync(fixture.appendPath, "{ invalid append record\n", "utf8");
    const adapter = createFileBackedAppendAdapter(fixture.appendPath);

    assert.throws(
      () => adapter.readEventStream(axTagId, tenantId),
      /Invalid|Corrupt|Explicit/
    );
  } finally {
    fixture.cleanup();
  }
});

test("recovery does not silently skip invalid records", () => {
  const fixture = withAppendPath();

  try {
    writeFileSync(fixture.appendPath, "{ invalid append record\n", "utf8");
    const adapter = createFileBackedAppendAdapter(fixture.appendPath);

    assert.throws(
      () => adapter.readEventStream(axTagId, tenantId),
      /Invalid|Corrupt|Explicit/
    );
  } finally {
    fixture.cleanup();
  }
});

test("event positions remain monotonic after reload", () => {
  const fixture = withAppendPath();

  try {
    const first = createFileBackedAppendAdapter(fixture.appendPath);
    appendCreated(first);
    appendArchived(first);
    const second = createFileBackedAppendAdapter(fixture.appendPath);

    assert.deepEqual(
      second.readEventStream(axTagId, tenantId).records.map((record) => record.storePosition),
      [1, 2]
    );
  } finally {
    fixture.cleanup();
  }
});

test("adapter does not reinterpret event meaning", () => {
  const fixture = withAppendPath();

  try {
    const adapter = createFileBackedAppendAdapter(fixture.appendPath);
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

    const stream = adapter.readEventStream(axTagId, tenantId);

    assert.equal(stream.events[0].to, LifecycleState.Active);
    assert.equal(stream.eventMeaningReinterpreted, false);
  } finally {
    fixture.cleanup();
  }
});
