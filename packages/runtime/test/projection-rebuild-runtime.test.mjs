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

const tenantId = "tenant-projection-rebuild-1";
const actorId = "actor-projection-rebuild-1";
const axTagId = "axtag-projection-rebuild-1";
const traceId = "trace-projection-rebuild-1";
const projectionId = "projection-axtag-summary-1";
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
  occurredAt: `2026-05-06T00:05:0${aggregateVersion}.000Z`,
  lifecycleState: to,
  visibility: Visibility.Private,
  from,
  to
});

const withLocalEvidence = () => {
  const directory = mkdtempSync(join(tmpdir(), "wexxle-projection-rebuild-"));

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

const seedCommittedEvidence = (fixture) => {
  const adapter = createAdapter(fixture);
  appendCreated(adapter);
  appendArchived(adapter);

  return adapter;
};

const rebuildProjection = (fixture, options = {}) => {
  assert.equal(
    typeof runtime.rebuildProjectionFromDurableEvidence,
    "function",
    "rebuildProjectionFromDurableEvidence is pending implementation"
  );

  return runtime.rebuildProjectionFromDurableEvidence({
    axTagId,
    tenantId,
    projectionId,
    appendPath: fixture.appendPath,
    snapshotPath: options.snapshotPath ?? fixture.snapshotPath
  });
};

test("rebuilds projections strictly from committed append evidence", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const result = rebuildProjection(fixture);

    assert.equal(result.rebuilt, true);
    assert.equal(result.projectionAuthoritative, false);
    assert.equal(result.state.lifecycle.state, LifecycleState.Archived);
  } finally {
    fixture.cleanup();
  }
});

test("rebuild ordering follows deterministic event ordering", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const result = rebuildProjection(fixture);

    assert.deepEqual(result.eventOrder, ["event-created", "event-archived"]);
    assert.equal(result.deterministicEventOrderingPreserved, true);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild preserves aggregate ordering", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const result = rebuildProjection(fixture);

    assert.deepEqual(result.aggregateVersions, [1, 2]);
    assert.equal(result.aggregateOrderingPreserved, true);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild does not mutate append evidence", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const before = readFileSync(fixture.appendPath, "utf8");
    const result = rebuildProjection(fixture);
    const after = readFileSync(fixture.appendPath, "utf8");

    assert.equal(after, before);
    assert.equal(result.appendEvidenceMutated, false);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild does not mutate snapshot evidence", () => {
  const fixture = withLocalEvidence();

  try {
    const adapter = seedCommittedEvidence(fixture);
    adapter.persistSnapshot(axTagId, tenantId);
    const before = readFileSync(fixture.snapshotPath, "utf8");
    const result = rebuildProjection(fixture);
    const after = readFileSync(fixture.snapshotPath, "utf8");

    assert.equal(after, before);
    assert.equal(result.snapshotEvidenceMutated, false);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild is repeatable for identical evidence input", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const first = rebuildProjection(fixture);
    const second = rebuildProjection(fixture);

    assert.deepEqual(second, first);
    assert.equal(first.repeatableForIdenticalEvidenceInput, true);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild tolerates missing projections", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const result = rebuildProjection(fixture);

    assert.equal(result.missingProjectionTolerated, true);
    assert.equal(result.rebuiltProjectionIdentity.projectionId, projectionId);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild fails explicitly on corrupted append evidence", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(fixture.appendPath, "{ invalid append evidence\n", "utf8");

    assert.throws(() => rebuildProjection(fixture), /Invalid|Corrupt|Explicit/);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild fails explicitly on corrupted snapshot evidence when supplied", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    writeFileSync(fixture.snapshotPath, "{ invalid snapshot evidence\n", "utf8");

    assert.throws(() => rebuildProjection(fixture), /Invalid|Corrupt|Explicit/);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild does not silently skip invalid records", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    writeFileSync(
      fixture.appendPath,
      `${readFileSync(fixture.appendPath, "utf8")}{ invalid append evidence\n`,
      "utf8"
    );

    assert.throws(() => rebuildProjection(fixture), /Invalid|Corrupt|Explicit/);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild does not reinterpret event meaning", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const result = rebuildProjection(fixture);

    assert.equal(result.eventMeaningReinterpreted, false);
    assert.equal(result.replaySemanticsAltered, false);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild result identifies rebuilt projection identity", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const result = rebuildProjection(fixture);

    assert.equal(result.rebuiltProjectionIdentity.projectionId, projectionId);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild supports full rebuild from replay alone", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const result = rebuildProjection(fixture, { snapshotPath: null });

    assert.equal(result.rebuiltFromReplayOnly, true);
    assert.equal(result.state.lifecycle.state, LifecycleState.Archived);
  } finally {
    fixture.cleanup();
  }
});

test("snapshot-assisted rebuild matches replay-only final projection state", () => {
  const fixture = withLocalEvidence();

  try {
    const adapter = seedCommittedEvidence(fixture);
    adapter.persistSnapshot(axTagId, tenantId);
    const replayOnly = rebuildProjection(fixture, { snapshotPath: null });
    const snapshotAssisted = rebuildProjection(fixture);

    assert.deepEqual(snapshotAssisted.state, replayOnly.state);
    assert.equal(snapshotAssisted.replayOnlyProjectionStateMatched, true);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild rejects snapshots ahead of committed append position", () => {
  const fixture = withLocalEvidence();

  try {
    const adapter = createAdapter(fixture);
    appendCreated(adapter);
    const snapshot = adapter.persistSnapshot(axTagId, tenantId).snapshot;
    writeFileSync(
      fixture.snapshotPath,
      `${JSON.stringify({
        axTagId,
        tenantId,
        snapshot: {
          ...snapshot,
          aggregateVersion: 2
        }
      })}\n`,
      "utf8"
    );

    assert.throws(() => rebuildProjection(fixture), /Invalid|Ahead|Explicit/);
  } finally {
    fixture.cleanup();
  }
});

test("projection rebuild does not elevate projections to system-of-record authority", () => {
  const fixture = withLocalEvidence();

  try {
    seedCommittedEvidence(fixture);
    const result = rebuildProjection(fixture);

    assert.equal(result.projectionAuthoritative, false);
    assert.equal(result.projectionMayBecomeSystemOfRecord, false);
  } finally {
    fixture.cleanup();
  }
});
