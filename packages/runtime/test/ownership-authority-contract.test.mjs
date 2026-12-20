import assert from "node:assert/strict";
import test from "node:test";
import {
  OwnershipAuthorityViolationCategory
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-ownership-authority-1";
const schemaVersion = 1;

const describeOwnershipAuthority = (overrides = {}) => {
  assert.equal(
    typeof runtime.describeOwnershipAuthorityContract,
    "function",
    "describeOwnershipAuthorityContract is pending implementation"
  );

  return runtime.describeOwnershipAuthorityContract({
    tenantId,
    schemaVersion,
    ...overrides
  });
};

test("ownership authority is event-stream scoped", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.eventStreamScopedOwnershipAuthority, true);
});

test("ownership state is replay-safe", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.replaySafeOwnershipState, true);
});

test("ownership state is derived from authoritative events", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.ownershipStateDerivedFromAuthoritativeEvents, true);
});

test("snapshots do not define ownership authority", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.snapshotsDefineOwnershipAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.SnapshotOwnershipAuthorityAttempt
    ),
    true
  );
});

test("projections do not define ownership authority", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.projectionsDefineOwnershipAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.ProjectionOwnershipAuthorityAttempt
    ),
    true
  );
});

test("persistence does not define ownership authority", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.persistenceDefinesOwnershipAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.PersistenceOwnershipAuthorityAttempt
    ),
    true
  );
});

test("external systems do not define ownership authority", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.externalSystemsDefineOwnershipAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.ExternalOwnershipAuthorityAttempt
    ),
    true
  );
});

test("cold-start restoration preserves ownership state", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.coldStartRestorationPreservesOwnershipState, true);
});

test("projection rebuild preserves ownership state", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.projectionRebuildPreservesOwnershipState, true);
});

test("snapshot rebuild preserves ownership state", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.snapshotRebuildPreservesOwnershipState, true);
});

test("schema evolution preserves ownership state", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.schemaEvolutionPreservesOwnershipState, true);
});

test("ownership transitions must be deterministic", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.ownershipTransitionsDeterministic, true);
});

test("invalid ownership transitions fail explicitly", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.invalidOwnershipTransitionsFailExplicitly, true);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.InvalidOwnershipTransition
    ),
    true
  );
});

test("ownership changes must not change aggregate identity", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.ownershipChangesChangeAggregateIdentity, false);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.OwnershipIdentityMutationAttempt
    ),
    true
  );
});

test("ownership changes cannot override terminal lifecycle state", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.ownershipChangesOverrideTerminalLifecycleState, false);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.OwnershipTerminalLifecycleOverrideAttempt
    ),
    true
  );
});

test("transfer events must preserve aggregate identity", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.transferEventsPreserveAggregateIdentity, true);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.TransferIdentityMutationAttempt
    ),
    true
  );
});

test("transfer events must produce deterministic ownership outcomes", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.transferEventsProduceDeterministicOwnershipOutcomes, true);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.NondeterministicTransferOutcome
    ),
    true
  );
});

test("ownership conflicts must fail explicitly", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.ownershipConflictsFailExplicitly, true);
  assert.equal(
    result.violationCategories.includes(
      OwnershipAuthorityViolationCategory.OwnershipConflict
    ),
    true
  );
});

test("ownership authority violations must be categorized", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.ownershipAuthorityViolationsCategorized, true);
});

test("ownership authority contract remains stable and rarely edited", () => {
  const result = describeOwnershipAuthority();

  assert.equal(result.stableRarelyEdited, true);
});
