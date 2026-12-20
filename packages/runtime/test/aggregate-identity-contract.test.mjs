import assert from "node:assert/strict";
import test from "node:test";
import {
  AggregateIdentityViolationCategory
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const tenantId = "tenant-aggregate-identity-1";
const schemaVersion = 1;

const describeAggregateIdentity = (overrides = {}) => {
  assert.equal(
    typeof runtime.describeAggregateIdentityContract,
    "function",
    "describeAggregateIdentityContract is pending implementation"
  );

  return runtime.describeAggregateIdentityContract({
    tenantId,
    schemaVersion,
    ...overrides
  });
};

test("aggregate identity is stable", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.stableIdentity, true);
});

test("aggregate identity is event-stream scoped", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.eventStreamScopedIdentity, true);
});

test("aggregate identity is replay-safe", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.replaySafeIdentity, true);
});

test("snapshots do not define aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.snapshotsDefineIdentity, false);
  assert.equal(
    result.violationCategories.includes(
      AggregateIdentityViolationCategory.SnapshotIdentityAuthorityAttempt
    ),
    true
  );
});

test("projections do not define aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.projectionsDefineIdentity, false);
  assert.equal(
    result.violationCategories.includes(
      AggregateIdentityViolationCategory.ProjectionIdentityAuthorityAttempt
    ),
    true
  );
});

test("persistence does not define aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.persistenceDefinesIdentity, false);
  assert.equal(
    result.violationCategories.includes(
      AggregateIdentityViolationCategory.PersistenceIdentityAuthorityAttempt
    ),
    true
  );
});

test("external systems do not define aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.externalSystemsDefineIdentity, false);
  assert.equal(
    result.violationCategories.includes(
      AggregateIdentityViolationCategory.ExternalIdentityAuthorityAttempt
    ),
    true
  );
});

test("cold-start restoration preserves aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.coldStartRestorationPreservesIdentity, true);
});

test("projection rebuild preserves aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.projectionRebuildPreservesIdentity, true);
});

test("snapshot rebuild preserves aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.snapshotRebuildPreservesIdentity, true);
});

test("schema evolution preserves aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.schemaEvolutionPreservesIdentity, true);
});

test("aggregate identity is immutable after creation", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.identityImmutableAfterCreation, true);
  assert.equal(
    result.violationCategories.includes(
      AggregateIdentityViolationCategory.IdentityMutationAttempt
    ),
    true
  );
});

test("ownership changes preserve aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.ownershipChangesPreserveIdentity, true);
});

test("visibility changes preserve aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.visibilityChangesPreserveIdentity, true);
});

test("lifecycle changes preserve aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.lifecycleChangesPreserveIdentity, true);
});

test("transfer events preserve aggregate identity", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.transferEventsPreserveIdentity, true);
});

test("conflicting duplicate aggregate identities fail explicitly", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.conflictingDuplicateAggregateIdentitiesFailExplicitly, true);
  assert.equal(
    result.violationCategories.includes(
      AggregateIdentityViolationCategory.DuplicateAggregateIdentity
    ),
    true
  );
});

test("missing aggregate identity fails explicitly", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.missingAggregateIdentityFailsExplicitly, true);
  assert.equal(
    result.violationCategories.includes(
      AggregateIdentityViolationCategory.MissingAggregateIdentity
    ),
    true
  );
});

test("aggregate identity violations are categorized", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.identityViolationsCategorized, true);
});

test("aggregate identity contract remains stable and rarely edited", () => {
  const result = describeAggregateIdentity();

  assert.equal(result.stableRarelyEdited, true);
});
