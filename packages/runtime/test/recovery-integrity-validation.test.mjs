import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  AxTagEventType,
  EventProducer,
  LifecycleState,
  RecoveryEvidenceCategory,
  RecoveryIntegrityFailureCode,
  Visibility
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-recovery-validation-1";
const actorId = "actor-recovery-validation-1";
const axTagId = "axtag-recovery-validation-1";
const traceId = "trace-recovery-validation-1";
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
  occurredAt: `2026-05-06T00:03:0${aggregateVersion}.000Z`,
  lifecycleState: to,
  visibility: Visibility.Private,
  from,
  to
});

const withLocalEvidence = () => {
  const directory = mkdtempSync(join(tmpdir(), "wexxle-recovery-validation-"));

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

const validateRecoveryIntegrity = (fixture) => {
  assert.equal(
    typeof runtime.validateRecoveryIntegrityBeforeRestoration,
    "function",
    "validateRecoveryIntegrityBeforeRestoration is pending implementation"
  );

  return runtime.validateRecoveryIntegrityBeforeRestoration({
    axTagId,
    tenantId,
    appendPath: fixture.appendPath,
    snapshotPath: fixture.snapshotPath
  });
};

const firstFailure = (result) => {
  assert.equal(result.valid, false);
  assert.equal(result.failures.length > 0, true);

  return result.failures[0];
};

test("validates append evidence structure before restoration", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const result = validateRecoveryIntegrity(fixture);

    assert.equal(result.appendEvidenceValidated, true);
    assert.equal(result.valid, true);
  } finally {
    fixture.cleanup();
  }
});

test("validates snapshot evidence structure before restoration", () => {
  const fixture = withLocalEvidence();

  try {
    const adapter = seedAppendEvidence(fixture);
    adapter.persistSnapshot(axTagId, tenantId);
    const result = validateRecoveryIntegrity(fixture);

    assert.equal(result.snapshotEvidenceValidated, true);
    assert.equal(result.valid, true);
  } finally {
    fixture.cleanup();
  }
});

test("detects non-monotonic event positions", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const lines = readFileSync(fixture.appendPath, "utf8").trimEnd().split("\n");
    writeFileSync(fixture.appendPath, `${lines[1]}\n${lines[0]}\n`, "utf8");
    const result = validateRecoveryIntegrity(fixture);
    const failure = firstFailure(result);

    assert.equal(failure.evidenceCategory, RecoveryEvidenceCategory.AppendEvidence);
    assert.equal(failure.failureCode, RecoveryIntegrityFailureCode.NonMonotonicEventPosition);
  } finally {
    fixture.cleanup();
  }
});

test("detects aggregate version discontinuities", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const lines = readFileSync(fixture.appendPath, "utf8").trimEnd().split("\n");
    const second = JSON.parse(lines[1]);
    second.expectedAggregateVersion = 3;
    second.event.aggregateVersion = 4;
    writeFileSync(fixture.appendPath, `${lines[0]}\n${JSON.stringify(second)}\n`, "utf8");
    const result = validateRecoveryIntegrity(fixture);
    const failure = firstFailure(result);

    assert.equal(failure.evidenceCategory, RecoveryEvidenceCategory.AppendEvidence);
    assert.equal(failure.failureCode, RecoveryIntegrityFailureCode.AggregateVersionDiscontinuity);
  } finally {
    fixture.cleanup();
  }
});

test("detects corrupted append records explicitly", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(fixture.appendPath, "{ invalid append evidence\n", "utf8");
    const result = validateRecoveryIntegrity(fixture);
    const failure = firstFailure(result);

    assert.equal(failure.evidenceCategory, RecoveryEvidenceCategory.AppendEvidence);
    assert.equal(failure.failureCode, RecoveryIntegrityFailureCode.CorruptedAppendRecord);
    assert.equal(failure.explicitFailure, true);
  } finally {
    fixture.cleanup();
  }
});

test("detects corrupted snapshot records explicitly", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    writeFileSync(fixture.snapshotPath, "{ invalid snapshot evidence\n", "utf8");
    const result = validateRecoveryIntegrity(fixture);
    const failure = firstFailure(result);

    assert.equal(failure.evidenceCategory, RecoveryEvidenceCategory.SnapshotEvidence);
    assert.equal(failure.failureCode, RecoveryIntegrityFailureCode.CorruptedSnapshotRecord);
    assert.equal(failure.explicitFailure, true);
  } finally {
    fixture.cleanup();
  }
});

test("rejects snapshots ahead of committed event position", () => {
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
    const result = validateRecoveryIntegrity(fixture);
    const failure = firstFailure(result);

    assert.equal(failure.evidenceCategory, RecoveryEvidenceCategory.SnapshotEvidence);
    assert.equal(
      failure.failureCode,
      RecoveryIntegrityFailureCode.SnapshotAheadOfCommittedEventPosition
    );
  } finally {
    fixture.cleanup();
  }
});

test("rejects event streams with invalid ordering", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const lines = readFileSync(fixture.appendPath, "utf8").trimEnd().split("\n");
    writeFileSync(fixture.appendPath, `${lines[1]}\n${lines[0]}\n`, "utf8");
    const result = validateRecoveryIntegrity(fixture);
    const failure = firstFailure(result);

    assert.equal(failure.evidenceCategory, RecoveryEvidenceCategory.AppendEvidence);
    assert.equal(
      result.failures.some(
        (entry) =>
          entry.failureCode === RecoveryIntegrityFailureCode.InvalidEventOrdering
      ),
      true
    );
  } finally {
    fixture.cleanup();
  }
});

test("does not silently skip invalid records", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    writeFileSync(
      fixture.appendPath,
      `${readFileSync(fixture.appendPath, "utf8")}{ invalid append evidence\n`,
      "utf8"
    );
    const result = validateRecoveryIntegrity(fixture);

    assert.equal(result.valid, false);
    assert.equal(result.invalidRecordsSkippedSilently, false);
  } finally {
    fixture.cleanup();
  }
});

test("does not mutate append evidence", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const before = readFileSync(fixture.appendPath, "utf8");
    const result = validateRecoveryIntegrity(fixture);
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
    const result = validateRecoveryIntegrity(fixture);
    const after = readFileSync(fixture.snapshotPath, "utf8");

    assert.equal(after, before);
    assert.equal(result.snapshotEvidenceMutated, false);
  } finally {
    fixture.cleanup();
  }
});

test("is deterministic for identical evidence input", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const first = validateRecoveryIntegrity(fixture);
    const second = validateRecoveryIntegrity(fixture);

    assert.deepEqual(second, first);
    assert.equal(first.deterministicForIdenticalEvidenceInput, true);
  } finally {
    fixture.cleanup();
  }
});

test("does not reinterpret event meaning", () => {
  const fixture = withLocalEvidence();

  try {
    seedAppendEvidence(fixture);
    const result = validateRecoveryIntegrity(fixture);

    assert.equal(result.eventMeaningReinterpreted, false);
    assert.equal(result.replaySemanticsAltered, false);
  } finally {
    fixture.cleanup();
  }
});

test("validation failures identify the failing evidence category", () => {
  const fixture = withLocalEvidence();

  try {
    writeFileSync(fixture.appendPath, "{ invalid append evidence\n", "utf8");
    const result = validateRecoveryIntegrity(fixture);
    const failure = firstFailure(result);

    assert.equal(failure.evidenceCategory, RecoveryEvidenceCategory.AppendEvidence);
  } finally {
    fixture.cleanup();
  }
});
