import assert from "node:assert/strict";
import test from "node:test";
import {
  LifecycleAuthorityViolationCategory
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-lifecycle-authority-1";
const schemaVersion = 1;

const describeLifecycleAuthority = (overrides = {}) => {
  assert.equal(
    typeof runtime.describeLifecycleAuthorityContract,
    "function",
    "describeLifecycleAuthorityContract is pending implementation"
  );

  return runtime.describeLifecycleAuthorityContract({
    tenantId,
    schemaVersion,
    ...overrides
  });
};

test("lifecycle authority is event-stream scoped", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.eventStreamScopedLifecycleAuthority, true);
});

test("lifecycle state is replay-safe", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.replaySafeLifecycleState, true);
});

test("lifecycle state is derived from authoritative events", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.lifecycleStateDerivedFromAuthoritativeEvents, true);
});

test("snapshots do not define lifecycle authority", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.snapshotsDefineLifecycleAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.SnapshotLifecycleAuthorityAttempt
    ),
    true
  );
});

test("projections do not define lifecycle authority", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.projectionsDefineLifecycleAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.ProjectionLifecycleAuthorityAttempt
    ),
    true
  );
});

test("persistence does not define lifecycle authority", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.persistenceDefinesLifecycleAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.PersistenceLifecycleAuthorityAttempt
    ),
    true
  );
});

test("external systems do not define lifecycle authority", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.externalSystemsDefineLifecycleAuthority, false);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.ExternalLifecycleAuthorityAttempt
    ),
    true
  );
});

test("cold-start restoration preserves lifecycle state", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.coldStartRestorationPreservesLifecycleState, true);
});

test("projection rebuild preserves lifecycle state", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.projectionRebuildPreservesLifecycleState, true);
});

test("snapshot rebuild preserves lifecycle state", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.snapshotRebuildPreservesLifecycleState, true);
});

test("schema evolution preserves lifecycle state", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.schemaEvolutionPreservesLifecycleState, true);
});

test("lifecycle transitions must be deterministic", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.lifecycleTransitionsDeterministic, true);
});

test("invalid lifecycle transitions fail explicitly", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.invalidLifecycleTransitionsFailExplicitly, true);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.InvalidLifecycleTransition
    ),
    true
  );
});

test("terminal lifecycle state blocks further mutable events", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.terminalLifecycleStateBlocksMutableEvents, true);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.TerminalLifecycleMutationAttempt
    ),
    true
  );
});

test("terminal lifecycle state does not change aggregate identity", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.terminalLifecycleStateChangesAggregateIdentity, false);
  assert.equal(result.lifecycleChangesRedefineAggregateIdentity, false);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.TerminalLifecycleIdentityMutationAttempt
    ),
    true
  );
});

test("ownership changes cannot override terminal lifecycle state", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.ownershipChangesOverrideTerminalLifecycleState, false);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.OwnershipTerminalLifecycleOverrideAttempt
    ),
    true
  );
});

test("visibility changes cannot override terminal lifecycle state", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.visibilityChangesOverrideTerminalLifecycleState, false);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.VisibilityTerminalLifecycleOverrideAttempt
    ),
    true
  );
});

test("transfer events cannot override terminal lifecycle state", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.transferEventsOverrideTerminalLifecycleState, false);
  assert.equal(
    result.violationCategories.includes(
      LifecycleAuthorityViolationCategory.TransferTerminalLifecycleOverrideAttempt
    ),
    true
  );
});

test("lifecycle authority violations must be categorized", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.lifecycleAuthorityViolationsCategorized, true);
});

test("lifecycle authority contract remains stable and rarely edited", () => {
  const result = describeLifecycleAuthority();

  assert.equal(result.stableRarelyEdited, true);
});
