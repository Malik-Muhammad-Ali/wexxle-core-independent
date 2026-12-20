import assert from "node:assert/strict";
import test from "node:test";
import {
  ExternalPersistenceFailureCategory
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-external-boundary-1";
const axTagId = "axtag-external-boundary-1";
const streamId = "stream-external-boundary-1";
const schemaVersion = 1;

const planBoundary = (overrides = {}) => {
  assert.equal(
    typeof runtime.planExternalPersistenceBoundary,
    "function",
    "planExternalPersistenceBoundary is pending implementation"
  );

  return runtime.planExternalPersistenceBoundary({
    tenantId,
    axTagId,
    streamId,
    schemaVersion,
    ...overrides
  });
};

test("external persistence is evidence only", () => {
  const result = planBoundary();

  assert.equal(result.externalPersistenceEvidenceOnly, true);
  assert.equal(result.externalPersistenceDefinesTruth, false);
  assert.equal(result.runtimeOwnsMeaning, true);
  assert.equal(result.persistenceStoresEvidence, true);
  assert.equal(result.replayProvesTruth, true);
});

test("external persistence preserves append-only event semantics", () => {
  const result = planBoundary();

  assert.equal(result.appendOnlyEventSemanticsPreserved, true);
});

test("external persistence preserves deterministic ordering", () => {
  const result = planBoundary();

  assert.equal(result.deterministicOrderingPreserved, true);
});

test("external persistence rejects stale expected aggregate versions", () => {
  const result = planBoundary({
    failureCategory: ExternalPersistenceFailureCategory.StaleExpectedAggregateVersion
  });

  assert.equal(result.staleExpectedAggregateVersionsRejected, true);
  assert.equal(
    result.failureCategories.includes(
      ExternalPersistenceFailureCategory.StaleExpectedAggregateVersion
    ),
    true
  );
});

test("external persistence does not silently retry failed writes", () => {
  const result = planBoundary({
    failureCategory: ExternalPersistenceFailureCategory.WriteFailure
  });

  assert.equal(result.failedWritesRetriedSilently, false);
});

test("external persistence does not silently merge conflicts", () => {
  const result = planBoundary({
    failureCategory: ExternalPersistenceFailureCategory.Conflict
  });

  assert.equal(result.conflictsMergedSilently, false);
});

test("external persistence does not reinterpret event payloads", () => {
  const result = planBoundary();

  assert.equal(result.eventPayloadsReinterpreted, false);
});

test("external persistence does not promote snapshots to authority", () => {
  const result = planBoundary();

  assert.equal(result.snapshotsPromotedToAuthority, false);
  assert.equal(result.snapshotAuthorityForbidden, true);
});

test("external persistence exposes explicit failure categories", () => {
  const result = planBoundary({
    failureCategory: ExternalPersistenceFailureCategory.CorruptedEvidence
  });

  assert.equal(result.explicitFailureCategoriesExposed, true);
  assert.deepEqual(result.failureCategories, [
    ExternalPersistenceFailureCategory.CorruptedEvidence
  ]);
});

test("external persistence supports replay-compatible evidence export", () => {
  const result = planBoundary();

  assert.equal(result.replayCompatibleEvidenceExportSupported, true);
  assert.equal(result.evidenceExport.replayCompatible, true);
});

test("external persistence does not depend on engine-specific behavior", () => {
  const result = planBoundary();

  assert.equal(result.engineSpecificBehaviorRequired, false);
});

test("external persistence boundary remains engine agnostic", () => {
  const result = planBoundary();

  assert.equal(result.engineAgnostic, true);
});

test("external persistence does not introduce projection authority", () => {
  const result = planBoundary();

  assert.equal(result.projectionAuthorityIntroduced, false);
  assert.equal(result.projectionAuthorityForbidden, true);
});

test("external persistence does not mutate committed evidence during reads", () => {
  const result = planBoundary();

  assert.equal(result.committedEvidenceMutatedDuringReads, false);
});

test("external persistence preserves monotonic event positions", () => {
  const result = planBoundary();

  assert.equal(result.monotonicEventPositionsPreserved, true);
});

test("external persistence fails explicitly on corrupted evidence", () => {
  const result = planBoundary({
    failureCategory: ExternalPersistenceFailureCategory.CorruptedEvidence
  });

  assert.equal(result.corruptedEvidenceFailsExplicitly, true);
  assert.equal(
    result.failureCategories.includes(
      ExternalPersistenceFailureCategory.CorruptedEvidence
    ),
    true
  );
});
