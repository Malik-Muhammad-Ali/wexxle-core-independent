import assert from "node:assert/strict";
import test from "node:test";
import {
  EvidenceIntegrityFailureCategory
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-evidence-integrity-1";
const schemaVersion = 1;

const describeEvidenceIntegrity = (overrides = {}) => {
  assert.equal(
    typeof runtime.describeEvidenceIntegrityContract,
    "function",
    "describeEvidenceIntegrityContract is pending implementation"
  );

  return runtime.describeEvidenceIntegrityContract({
    tenantId,
    schemaVersion,
    ...overrides
  });
};

test("durable evidence must be structurally valid", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.durableEvidenceStructurallyValid, true);
});

test("append evidence preserves required identity fields", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.appendEvidencePreservesRequiredIdentityFields, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.MissingAppendIdentityFields
    ),
    true
  );
});

test("append evidence preserves event payload", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.appendEvidencePreservesEventPayload, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.MissingAppendEventPayload
    ),
    true
  );
});

test("snapshot evidence preserves aggregate identity", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.snapshotEvidencePreservesAggregateIdentity, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.MissingSnapshotAggregateIdentity
    ),
    true
  );
});

test("snapshot evidence preserves captured position", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.snapshotEvidencePreservesCapturedPosition, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.MissingSnapshotCapturedPosition
    ),
    true
  );
});

test("snapshot evidence preserves captured version", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.snapshotEvidencePreservesCapturedVersion, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.MissingSnapshotCapturedVersion
    ),
    true
  );
});

test("invalid JSON evidence fails explicitly", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.invalidJsonEvidenceFailsExplicitly, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.InvalidJsonEvidence
    ),
    true
  );
});

test("malformed evidence records fail explicitly", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.malformedEvidenceRecordsFailExplicitly, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.MalformedEvidenceRecord
    ),
    true
  );
});

test("duplicate event positions fail explicitly", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.duplicateEventPositionsFailExplicitly, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.DuplicateEventPosition
    ),
    true
  );
});

test("backward event positions fail explicitly", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.backwardEventPositionsFailExplicitly, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.BackwardEventPosition
    ),
    true
  );
});

test("aggregate version gaps fail explicitly", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.aggregateVersionGapsFailExplicitly, true);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.AggregateVersionGap
    ),
    true
  );
});

test("snapshot positions ahead of committed events fail explicitly", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(
    result.snapshotPositionsAheadOfCommittedEventsFailExplicitly,
    true
  );
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.SnapshotAheadOfCommittedEvents
    ),
    true
  );
});

test("evidence validation is deterministic", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.evidenceValidationDeterministic, true);
});

test("evidence validation does not mutate append evidence", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.evidenceValidationMutatesAppendEvidence, false);
});

test("evidence validation does not mutate snapshot evidence", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.evidenceValidationMutatesSnapshotEvidence, false);
});

test("evidence validation does not silently skip invalid records", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.evidenceValidationSilentlySkipsInvalidRecords, false);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.InvalidRecordSkipAttempt
    ),
    true
  );
});

test("evidence validation does not repair evidence", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.evidenceValidationRepairsEvidence, false);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.EvidenceRepairAttempt
    ),
    true
  );
});

test("evidence validation does not reinterpret event meaning", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.evidenceValidationReinterpretsEventMeaning, false);
  assert.equal(
    result.failureCategories.includes(
      EvidenceIntegrityFailureCategory.EventMeaningReinterpretationAttempt
    ),
    true
  );
});

test("evidence failures identify evidence category and failure reason", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.evidenceFailuresIdentifyCategoryAndReason, true);
});

test("evidence integrity contract remains stable and rarely edited", () => {
  const result = describeEvidenceIntegrity();

  assert.equal(result.stableRarelyEdited, true);
});
