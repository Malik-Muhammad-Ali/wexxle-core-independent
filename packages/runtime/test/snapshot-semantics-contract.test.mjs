import assert from "node:assert/strict";
import test from "node:test";
import {
  SnapshotSemanticsViolationCategory
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-snapshot-semantics-1";
const schemaVersion = 1;

const describeSnapshotSemantics = (overrides = {}) => {
  assert.equal(
    typeof runtime.describeSnapshotSemanticsContract,
    "function",
    "describeSnapshotSemanticsContract is pending implementation"
  );

  return runtime.describeSnapshotSemanticsContract({
    tenantId,
    schemaVersion,
    ...overrides
  });
};

test("snapshots are optimization-only", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotsOptimizationOnly, true);
});

test("snapshots are replay-derived", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotsReplayDerived, true);
});

test("snapshots are not system of record", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotsSystemOfRecord, false);
});

test("snapshots are discardable", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotsDiscardable, true);
});

test("snapshots are rebuildable", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotsRebuildable, true);
});

test("replay remains authoritative over snapshots", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.replayAuthoritativeOverSnapshots, true);
});

test("snapshot state never overrides replay-derived state", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotStateOverridesReplayDerivedState, false);
});

test("snapshot state never mutates committed event evidence", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotStateMutatesCommittedEventEvidence, false);
});

test("snapshot state never defines aggregate version authority", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotStateDefinesAggregateVersionAuthority, false);
});

test("snapshot state never defines ownership", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotStateDefinesOwnership, false);
});

test("snapshot state never defines visibility", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotStateDefinesVisibility, false);
});

test("snapshot state never defines lifecycle", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.snapshotStateDefinesLifecycle, false);
});

test("snapshot restoration never moves ahead of committed event position", () => {
  const result = describeSnapshotSemantics();

  assert.equal(
    result.snapshotRestorationMovesAheadOfCommittedEventPosition,
    false
  );
  assert.equal(
    result.violationCategories.includes(
      SnapshotSemanticsViolationCategory.CommittedPositionOverrun
    ),
    true
  );
});

test("snapshot restoration fails explicitly on corrupted evidence", () => {
  const result = describeSnapshotSemantics();

  assert.equal(
    result.snapshotRestorationFailsExplicitlyOnCorruptedEvidence,
    true
  );
  assert.equal(
    result.violationCategories.includes(
      SnapshotSemanticsViolationCategory.CorruptedSnapshotEvidence
    ),
    true
  );
});

test("snapshot restoration fails explicitly on version discontinuities", () => {
  const result = describeSnapshotSemantics();

  assert.equal(
    result.snapshotRestorationFailsExplicitlyOnVersionDiscontinuities,
    true
  );
  assert.equal(
    result.violationCategories.includes(
      SnapshotSemanticsViolationCategory.VersionDiscontinuity
    ),
    true
  );
});

test("missing snapshot state does not block replay", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.missingSnapshotStateBlocksReplay, false);
});

test("corrupted snapshot state is recoverable by replay rebuild", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.corruptedSnapshotStateRecoverableByReplayRebuild, true);
});

test("schema evolution may invalidate snapshots explicitly", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.schemaEvolutionMayInvalidateSnapshotsExplicitly, true);
});

test("external systems do not promote snapshots to authority", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.externalSystemsPromoteSnapshotsToAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      SnapshotSemanticsViolationCategory.ExternalSnapshotAuthorityAttempt
    ),
    true
  );
});

test("snapshot semantics contract remains stable and rarely edited", () => {
  const result = describeSnapshotSemantics();

  assert.equal(result.stableRarelyEdited, true);
  assert.equal(result.replayAuthoritative, true);
});
