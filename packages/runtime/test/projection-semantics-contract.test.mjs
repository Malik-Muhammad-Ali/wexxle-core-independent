import assert from "node:assert/strict";
import test from "node:test";
import {
  ProjectionSemanticsViolationCategory
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-projection-semantics-1";
const schemaVersion = 1;

const describeProjectionSemantics = (overrides = {}) => {
  assert.equal(
    typeof runtime.describeProjectionSemanticsContract,
    "function",
    "describeProjectionSemanticsContract is pending implementation"
  );

  return runtime.describeProjectionSemanticsContract({
    tenantId,
    schemaVersion,
    ...overrides
  });
};

test("projections are convenience-only", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionsConvenienceOnly, true);
});

test("projections are derived from committed events", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionsDerivedFromCommittedEvents, true);
});

test("projections are not system of record", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionsSystemOfRecord, false);
});

test("projections are discardable", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionsDiscardable, true);
});

test("projections are rebuildable", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionsRebuildable, true);
});

test("projection rebuild is deterministic", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionRebuildDeterministic, true);
});

test("projection state never overrides replay-derived state", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionStateOverridesReplayDerivedState, false);
});

test("projection state never mutates committed event evidence", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionStateMutatesCommittedEventEvidence, false);
});

test("projection state never mutates snapshot evidence", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionStateMutatesSnapshotEvidence, false);
});

test("projection state does not define aggregate version", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionStateDefinesAggregateVersion, false);
});

test("projection state does not define ownership", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionStateDefinesOwnership, false);
});

test("projection state does not define visibility", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionStateDefinesVisibility, false);
});

test("projection state does not define lifecycle", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionStateDefinesLifecycle, false);
});

test("projection state does not redefine event meaning", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.projectionStateRedefinesEventMeaning, false);
});

test("missing projection state does not block replay", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.missingProjectionStateBlocksReplay, false);
});

test("corrupted projection state is recoverable by rebuild", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.corruptedProjectionStateRecoverableByRebuild, true);
});

test("projection rebuild fails explicitly on corrupted event evidence", () => {
  const result = describeProjectionSemantics();

  assert.equal(
    result.projectionRebuildFailsExplicitlyOnCorruptedEventEvidence,
    true
  );
  assert.equal(
    result.violationCategories.includes(
      ProjectionSemanticsViolationCategory.CorruptedEventEvidence
    ),
    true
  );
});

test("snapshot-assisted projection rebuild remains replay-compatible", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.snapshotAssistedProjectionRebuildReplayCompatible, true);
});

test("external systems do not promote projections to authority", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.externalSystemsPromoteProjectionsToAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      ProjectionSemanticsViolationCategory.ProjectionAuthorityAttempt
    ),
    true
  );
});

test("projection semantics contract remains stable and rarely edited", () => {
  const result = describeProjectionSemantics();

  assert.equal(result.stableRarelyEdited, true);
  assert.equal(result.replayAuthoritative, true);
});
