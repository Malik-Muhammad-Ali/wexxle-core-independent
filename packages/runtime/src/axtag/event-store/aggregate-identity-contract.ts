import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { AggregateIdentityViolationCategory } from "@wexxle/contracts";

export interface AggregateIdentityContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface AggregateIdentityContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly violationCategories: readonly AggregateIdentityViolationCategory[];
  readonly stableIdentity: true;
  readonly eventStreamScopedIdentity: true;
  readonly replaySafeIdentity: true;
  readonly snapshotsDefineIdentity: false;
  readonly projectionsDefineIdentity: false;
  readonly persistenceDefinesIdentity: false;
  readonly externalSystemsDefineIdentity: false;
  readonly coldStartRestorationPreservesIdentity: true;
  readonly projectionRebuildPreservesIdentity: true;
  readonly snapshotRebuildPreservesIdentity: true;
  readonly schemaEvolutionPreservesIdentity: true;
  readonly identityImmutableAfterCreation: true;
  readonly ownershipChangesPreserveIdentity: true;
  readonly visibilityChangesPreserveIdentity: true;
  readonly lifecycleChangesPreserveIdentity: true;
  readonly transferEventsPreserveIdentity: true;
  readonly conflictingDuplicateAggregateIdentitiesFailExplicitly: true;
  readonly missingAggregateIdentityFailsExplicitly: true;
  readonly identityViolationsCategorized: true;
  readonly stableRarelyEdited: true;
}

const violationCategories = Object.freeze([
  AggregateIdentityViolationCategory.SnapshotIdentityAuthorityAttempt,
  AggregateIdentityViolationCategory.ProjectionIdentityAuthorityAttempt,
  AggregateIdentityViolationCategory.PersistenceIdentityAuthorityAttempt,
  AggregateIdentityViolationCategory.ExternalIdentityAuthorityAttempt,
  AggregateIdentityViolationCategory.IdentityMutationAttempt,
  AggregateIdentityViolationCategory.DuplicateAggregateIdentity,
  AggregateIdentityViolationCategory.MissingAggregateIdentity
]);

export const describeAggregateIdentityContract = (
  input: AggregateIdentityContractDescriptorInput
): AggregateIdentityContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    violationCategories,
    stableIdentity: true,
    eventStreamScopedIdentity: true,
    replaySafeIdentity: true,
    snapshotsDefineIdentity: false,
    projectionsDefineIdentity: false,
    persistenceDefinesIdentity: false,
    externalSystemsDefineIdentity: false,
    coldStartRestorationPreservesIdentity: true,
    projectionRebuildPreservesIdentity: true,
    snapshotRebuildPreservesIdentity: true,
    schemaEvolutionPreservesIdentity: true,
    identityImmutableAfterCreation: true,
    ownershipChangesPreserveIdentity: true,
    visibilityChangesPreserveIdentity: true,
    lifecycleChangesPreserveIdentity: true,
    transferEventsPreserveIdentity: true,
    conflictingDuplicateAggregateIdentitiesFailExplicitly: true,
    missingAggregateIdentityFailsExplicitly: true,
    identityViolationsCategorized: true,
    stableRarelyEdited: true
  });
