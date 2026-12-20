import assert from "node:assert/strict";
import test from "node:test";
import {
  TemporalOrderingViolationCategory
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-temporal-ordering-1";
const schemaVersion = 1;

const describeOrdering = (overrides = {}) => {
  assert.equal(
    typeof runtime.describeTemporalOrderingContract,
    "function",
    "describeTemporalOrderingContract is pending implementation"
  );

  return runtime.describeTemporalOrderingContract({
    tenantId,
    schemaVersion,
    ...overrides
  });
};

test("event positions are monotonic", () => {
  const result = describeOrdering();

  assert.equal(result.eventPositionsMonotonic, true);
});

test("event ordering is deterministic", () => {
  const result = describeOrdering();

  assert.equal(result.eventOrderingDeterministic, true);
});

test("aggregate stream ordering is preserved", () => {
  const result = describeOrdering();

  assert.equal(result.aggregateStreamOrderingPreserved, true);
});

test("replay order equals append order", () => {
  const result = describeOrdering();

  assert.equal(result.replayOrderEqualsAppendOrder, true);
});

test("rebuild order equals replay order", () => {
  const result = describeOrdering();

  assert.equal(result.rebuildOrderEqualsReplayOrder, true);
});

test("restoration order equals replay order", () => {
  const result = describeOrdering();

  assert.equal(result.restorationOrderEqualsReplayOrder, true);
});

test("snapshot restoration never moves ahead of committed event position", () => {
  const result = describeOrdering();

  assert.equal(
    result.snapshotRestorationMovesAheadOfCommittedEventPosition,
    false
  );
});

test("corrupted ordering fails explicitly", () => {
  const result = describeOrdering();

  assert.equal(result.corruptedOrderingFailsExplicitly, true);
  assert.equal(
    result.violationCategories.includes(
      TemporalOrderingViolationCategory.CorruptedOrdering
    ),
    true
  );
});

test("version discontinuities fail explicitly", () => {
  const result = describeOrdering();

  assert.equal(result.versionDiscontinuitiesFailExplicitly, true);
  assert.equal(
    result.violationCategories.includes(
      TemporalOrderingViolationCategory.VersionDiscontinuity
    ),
    true
  );
});

test("duplicate positions fail explicitly", () => {
  const result = describeOrdering();

  assert.equal(result.duplicatePositionsFailExplicitly, true);
  assert.equal(
    result.violationCategories.includes(
      TemporalOrderingViolationCategory.DuplicatePosition
    ),
    true
  );
});

test("replay does not silently reorder events", () => {
  const result = describeOrdering();

  assert.equal(result.replaySilentlyReordersEvents, false);
});

test("persistence layers do not redefine ordering", () => {
  const result = describeOrdering();

  assert.equal(result.persistenceLayersRedefineOrdering, false);
});

test("external systems do not define authority ordering", () => {
  const result = describeOrdering();

  assert.equal(result.externalSystemsDefineAuthorityOrdering, false);
});

test("event timestamps are informational not authoritative", () => {
  const result = describeOrdering();

  assert.equal(result.eventTimestampsInformational, true);
  assert.equal(result.eventTimestampsAuthoritative, false);
});

test("ordering semantics survive cold start restoration", () => {
  const result = describeOrdering();

  assert.equal(result.orderingSurvivesColdStartRestoration, true);
});

test("ordering semantics survive projection rebuild", () => {
  const result = describeOrdering();

  assert.equal(result.orderingSurvivesProjectionRebuild, true);
});

test("ordering semantics survive schema evolution", () => {
  const result = describeOrdering();

  assert.equal(result.orderingSurvivesSchemaEvolution, true);
});

test("ordering semantics remain append-only", () => {
  const result = describeOrdering();

  assert.equal(result.orderingSemanticsAppendOnly, true);
});

test("ordering violations are categorized explicitly", () => {
  const result = describeOrdering();

  assert.equal(result.orderingViolationsExplicitAndCategorized, true);
  assert.equal(result.violationCategories.length > 0, true);
});

test("temporal ordering contract remains stable and rarely edited", () => {
  const result = describeOrdering();

  assert.equal(result.stableRarelyEdited, true);
  assert.equal(result.temporalOrderingAuthoritative, true);
});
