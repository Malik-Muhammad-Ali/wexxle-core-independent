import assert from "node:assert/strict";
import test from "node:test";
import {
  RuntimeAuthorityFailureCategory
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-runtime-authority-1";
const schemaVersion = 1;

const describeAuthority = (overrides = {}) => {
  assert.equal(
    typeof runtime.describeRuntimeAuthorityContract,
    "function",
    "describeRuntimeAuthorityContract is pending implementation"
  );

  return runtime.describeRuntimeAuthorityContract({
    tenantId,
    schemaVersion,
    ...overrides
  });
};

test("runtime owns event meaning", () => {
  const result = describeAuthority();

  assert.equal(result.runtimeOwnsEventMeaning, true);
});

test("events are authoritative", () => {
  const result = describeAuthority();

  assert.equal(result.eventsAuthoritative, true);
});

test("replay proves aggregate truth", () => {
  const result = describeAuthority();

  assert.equal(result.replayProvesAggregateTruth, true);
});

test("persistence stores evidence only", () => {
  const result = describeAuthority();

  assert.equal(result.persistenceStoresEvidenceOnly, true);
});

test("snapshots are rebuildable optimization artifacts", () => {
  const result = describeAuthority();

  assert.equal(result.snapshotsRebuildableOptimizationArtifacts, true);
});

test("projections are convenience-only", () => {
  const result = describeAuthority();

  assert.equal(result.projectionsConvenienceOnly, true);
});

test("external systems cannot define runtime truth", () => {
  const result = describeAuthority();

  assert.equal(result.externalSystemsDefineRuntimeTruth, false);
});

test("runtime rejects stale expected versions explicitly", () => {
  const result = describeAuthority();

  assert.equal(result.staleExpectedVersionsRejectedExplicitly, true);
  assert.equal(
    result.failureCategories.includes(RuntimeAuthorityFailureCategory.StaleExpectedVersion),
    true
  );
});

test("runtime rejects corrupted evidence explicitly", () => {
  const result = describeAuthority();

  assert.equal(result.corruptedEvidenceRejectedExplicitly, true);
  assert.equal(
    result.failureCategories.includes(RuntimeAuthorityFailureCategory.CorruptedEvidence),
    true
  );
});

test("runtime does not silently merge conflicts", () => {
  const result = describeAuthority();

  assert.equal(result.conflictsMergedSilently, false);
});

test("runtime does not silently retry rejected writes", () => {
  const result = describeAuthority();

  assert.equal(result.rejectedWritesRetriedSilently, false);
});

test("runtime does not silently skip invalid records", () => {
  const result = describeAuthority();

  assert.equal(result.invalidRecordsSkippedSilently, false);
});

test("runtime preserves deterministic event ordering", () => {
  const result = describeAuthority();

  assert.equal(result.deterministicEventOrderingPreserved, true);
});

test("runtime preserves monotonic event positions", () => {
  const result = describeAuthority();

  assert.equal(result.monotonicEventPositionsPreserved, true);
});

test("runtime preserves append-only event semantics", () => {
  const result = describeAuthority();

  assert.equal(result.appendOnlyEventSemanticsPreserved, true);
});

test("runtime does not reinterpret committed event meaning", () => {
  const result = describeAuthority();

  assert.equal(result.committedEventMeaningReinterpreted, false);
});

test("runtime does not mutate committed evidence during reads validation restoration or projection rebuild", () => {
  const result = describeAuthority();

  assert.equal(
    result.committedEvidenceMutatedDuringReadsValidationRestorationOrProjectionRebuild,
    false
  );
});

test("runtime keeps schema evolution explicit and versioned", () => {
  const result = describeAuthority();

  assert.equal(result.schemaEvolutionExplicitAndVersioned, true);
});

test("runtime keeps snapshots subordinate to replay", () => {
  const result = describeAuthority();

  assert.equal(result.snapshotsSubordinateToReplay, true);
});

test("runtime keeps projections subordinate to replay", () => {
  const result = describeAuthority();

  assert.equal(result.projectionsSubordinateToReplay, true);
});

test("runtime authority failures are explicit and categorized", () => {
  const result = describeAuthority();

  assert.equal(result.authorityFailuresExplicitAndCategorized, true);
  assert.equal(result.failureCategories.length > 0, true);
});

test("runtime authority contract is stable boring and rarely edited", () => {
  const result = describeAuthority();

  assert.equal(result.stableBoringRarelyEdited, true);
});
