import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  AxTagEventType,
  CorruptionDetectionReason,
  EventProducer,
  LifecycleState,
  RecoveryEvidenceCategory,
  Visibility
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-corruption-detection-1";
const actorId = "actor-corruption-detection-1";
const axTagId = "axtag-corruption-detection-1";
const traceId = "trace-corruption-detection-1";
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
  occurredAt: `2026-05-06T00:04:0${aggregateVersion}.000Z`,
  lifecycleState: to,
  visibility: Visibility.Private,
  from,
  to
});

const withLocalEvidence = () => {
  const directory = mkdtempSync(join(tmpdir(), "wexxle-corruption-detection-"));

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

const seedAppendEvidence = (fixture) => {
  const adapter = createAdapter(fixture);
  appendCreated(adapter);
  appendArchived(adapter);

  return adapter;
};

const detectCorruption = (fixture) => {
  assert.equal(
    typeof runtime.detectDurableEvidenceCorruption,
    "function",
    "detectDurableEvidenceCorruption is pending implementation"
  );

  return runtime.detectDurableEvidenceCorruption({
    axTagId,
    tenantId,
    appendPath: fixture.appendPath,
    snapshotPath: fixture.snapshotPath
  });
};

const firstFinding = (result) => {
  assert.equal(result.corrupted, true);
  assert.equal(result.findings.length > 0, true);

  return result.findings[0];
};

const expectReason = (fixture, category, reason) => {
  const result = detectCorruption(fixture);
  const finding = firstFinding(result);

  assert.equal(finding.evidenceCategory, category);
  assert.equal(finding.corruptionReason, reason);
  assert.equal(finding.explicitCorruptionDetection, true);
};

test("detects malformed append records", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(fixture.appendPath, "null\n", "utf8");
    expectReason(
      fixture,
      RecoveryEvidenceCategory.AppendEvidence,
      CorruptionDetectionReason.MalformedAppendRecord
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects malformed snapshot records", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(fixture.snapshotPath, "null\n", "utf8");
    expectReason(
      fixture,
      RecoveryEvidenceCategory.SnapshotEvidence,
      CorruptionDetectionReason.MalformedSnapshotRecord
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects append records missing required identity fields", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(
      fixture.appendPath,
      `${JSON.stringify({
        expectedAggregateVersion: 0,
        event: lifecycleEvent(1, LifecycleState.Draft, LifecycleState.Active, "event-created")
      })}\n`,
      "utf8"
    );
    expectReason(
      fixture,
      RecoveryEvidenceCategory.AppendEvidence,
      CorruptionDetectionReason.AppendRecordMissingIdentity
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects append records missing event payload", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(
      fixture.appendPath,
      `${JSON.stringify({ axTagId, tenantId, expectedAggregateVersion: 0 })}\n`,
      "utf8"
    );
    expectReason(
      fixture,
      RecoveryEvidenceCategory.AppendEvidence,
      CorruptionDetectionReason.AppendRecordMissingEventPayload
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects snapshot records missing aggregate identity", () => {
  const fixture = withLocalEvidence();

  try {
    const adapter = seedAppendEvidence(fixture);
    const snapshot = adapter.persistSnapshot(axTagId, tenantId).snapshot;
    writeFileSync(fixture.snapshotPath, `${JSON.stringify({ snapshot })}\n`, "utf8");
    expectReason(
      fixture,
      RecoveryEvidenceCategory.SnapshotEvidence,
      CorruptionDetectionReason.SnapshotRecordMissingAggregateIdentity
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects snapshot records missing captured position/version", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(
      fixture.snapshotPath,
      `${JSON.stringify({
        axTagId,
        tenantId,
        snapshot: {
          snapshot: { axTagId, tenantId },
          sourceReplayHash: "hash",
          authoritative: false,
          rebuildableFromEvents: true
        }
      })}\n`,
      "utf8"
    );
    expectReason(
      fixture,
      RecoveryEvidenceCategory.SnapshotEvidence,
      CorruptionDetectionReason.SnapshotRecordMissingCapturedPosition
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects invalid JSONL append lines explicitly", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(fixture.appendPath, "{ invalid append evidence\n", "utf8");
    expectReason(
      fixture,
      RecoveryEvidenceCategory.AppendEvidence,
      CorruptionDetectionReason.InvalidJsonlAppendLine
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects invalid JSONL snapshot lines explicitly", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(fixture.snapshotPath, "{ invalid snapshot evidence\n", "utf8");
    expectReason(
      fixture,
      RecoveryEvidenceCategory.SnapshotEvidence,
      CorruptionDetectionReason.InvalidJsonlSnapshotLine
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects duplicate event positions", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const lines = readFileSync(fixture.appendPath, "utf8").trimEnd().split("\n");
    const second = JSON.parse(lines[1]);
    second.expectedAggregateVersion = 0;
    second.event.aggregateVersion = 1;
    writeFileSync(fixture.appendPath, `${lines[0]}\n${JSON.stringify(second)}\n`, "utf8");
    expectReason(
      fixture,
      RecoveryEvidenceCategory.AppendEvidence,
      CorruptionDetectionReason.DuplicateEventPosition
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects backward event positions", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const lines = readFileSync(fixture.appendPath, "utf8").trimEnd().split("\n");
    writeFileSync(fixture.appendPath, `${lines[1]}\n${lines[0]}\n`, "utf8");
    expectReason(
      fixture,
      RecoveryEvidenceCategory.AppendEvidence,
      CorruptionDetectionReason.BackwardEventPosition
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects aggregate version gaps", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const lines = readFileSync(fixture.appendPath, "utf8").trimEnd().split("\n");
    const second = JSON.parse(lines[1]);
    second.expectedAggregateVersion = 3;
    second.event.aggregateVersion = 4;
    writeFileSync(fixture.appendPath, `${lines[0]}\n${JSON.stringify(second)}\n`, "utf8");
    expectReason(
      fixture,
      RecoveryEvidenceCategory.AppendEvidence,
      CorruptionDetectionReason.AggregateVersionGap
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects snapshot position ahead of committed append position", () => {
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
    expectReason(
      fixture,
      RecoveryEvidenceCategory.SnapshotEvidence,
      CorruptionDetectionReason.SnapshotAheadOfCommittedAppendPosition
    );
  } finally {
    fixture.cleanup();
  }
});

test("detects snapshot aggregate mismatch", () => {
  const fixture = withLocalEvidence();

  try {
    const adapter = seedAppendEvidence(fixture);
    const snapshot = adapter.persistSnapshot(axTagId, tenantId).snapshot;
    writeFileSync(
      fixture.snapshotPath,
      `${JSON.stringify({
        axTagId: "axtag-other",
        tenantId,
        snapshot
      })}\n`,
      "utf8"
    );
    expectReason(
      fixture,
      RecoveryEvidenceCategory.SnapshotEvidence,
      CorruptionDetectionReason.SnapshotAggregateMismatch
    );
  } finally {
    fixture.cleanup();
  }
});

test("returns deterministic corruption classification for identical evidence", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(fixture.appendPath, "{ invalid append evidence\n", "utf8");
    const first = detectCorruption(fixture);
    const second = detectCorruption(fixture);

    assert.deepEqual(second, first);
    assert.equal(first.deterministicForIdenticalEvidenceInput, true);
  } finally {
    fixture.cleanup();
  }
});

test("does not mutate append evidence", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const before = readFileSync(fixture.appendPath, "utf8");
    const result = detectCorruption(fixture);
    const after = readFileSync(fixture.appendPath, "utf8");

    assert.equal(after, before);
    assert.equal(result.appendEvidenceMutated, false);
  } finally {
    fixture.cleanup();
  }
});

test("does not mutate snapshot evidence", () => {
  const fixture = withLocalEvidence();

  try {
    const adapter = seedAppendEvidence(fixture);
    adapter.persistSnapshot(axTagId, tenantId);
    const before = readFileSync(fixture.snapshotPath, "utf8");
    const result = detectCorruption(fixture);
    const after = readFileSync(fixture.snapshotPath, "utf8");

    assert.equal(after, before);
    assert.equal(result.snapshotEvidenceMutated, false);
  } finally {
    fixture.cleanup();
  }
});

test("does not silently skip corrupted records", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    writeFileSync(
      fixture.appendPath,
      `${readFileSync(fixture.appendPath, "utf8")}{ invalid append evidence\n`,
      "utf8"
    );
    const result = detectCorruption(fixture);

    assert.equal(result.corrupted, true);
    assert.equal(result.corruptedRecordsSkippedSilently, false);
  } finally {
    fixture.cleanup();
  }
});

test("identifies evidence category and corruption reason", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(fixture.snapshotPath, "{ invalid snapshot evidence\n", "utf8");
    const result = detectCorruption(fixture);
    const finding = firstFinding(result);

    assert.equal(finding.evidenceCategory, RecoveryEvidenceCategory.SnapshotEvidence);
    assert.equal(
      finding.corruptionReason,
      CorruptionDetectionReason.InvalidJsonlSnapshotLine
    );
  } finally {
    fixture.cleanup();
  }
});
