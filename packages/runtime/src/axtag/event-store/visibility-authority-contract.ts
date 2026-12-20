import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { VisibilityAuthorityViolationCategory } from "@wexxle/contracts";

export interface VisibilityAuthorityContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface VisibilityAuthorityContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly violationCategories: readonly VisibilityAuthorityViolationCategory[];
  readonly eventStreamScopedVisibilityAuthority: true;
  readonly replaySafeVisibilityState: true;
  readonly visibilityStateDerivedFromAuthoritativeEvents: true;
  readonly snapshotsDefineVisibilityAuthority: false;
  readonly projectionsDefineVisibilityAuthority: false;
  readonly persistenceDefinesVisibilityAuthority: false;
  readonly externalSystemsDefineVisibilityAuthority: false;
  readonly coldStartRestorationPreservesVisibilityState: true;
  readonly projectionRebuildPreservesVisibilityState: true;
  readonly snapshotRebuildPreservesVisibilityState: true;
  readonly schemaEvolutionPreservesVisibilityState: true;
  readonly visibilityTransitionsDeterministic: true;
  readonly invalidVisibilityTransitionsFailExplicitly: true;
  readonly visibilityChangesChangeAggregateIdentity: false;
  readonly visibilityChangesChangeOwnershipAuthority: false;
  readonly visibilityChangesOverrideTerminalLifecycleState: false;
  readonly ownershipChangesDeterministicallyBoundVisibilityState: true;
  readonly transferEventsDeterministicallyBoundVisibilityState: true;
  readonly visibilityAuthorityViolationsCategorized: true;
  readonly stableRarelyEdited: true;
  readonly ownershipAware: true;
  readonly lifecycleBounded: true;
}

const violationCategories = Object.freeze([
  VisibilityAuthorityViolationCategory.SnapshotVisibilityAuthorityAttempt,
  VisibilityAuthorityViolationCategory.ProjectionVisibilityAuthorityAttempt,
  VisibilityAuthorityViolationCategory.PersistenceVisibilityAuthorityAttempt,
  VisibilityAuthorityViolationCategory.ExternalVisibilityAuthorityAttempt,
  VisibilityAuthorityViolationCategory.InvalidVisibilityTransition,
  VisibilityAuthorityViolationCategory.VisibilityIdentityMutationAttempt,
  VisibilityAuthorityViolationCategory.VisibilityOwnershipAuthorityMutationAttempt,
  VisibilityAuthorityViolationCategory.VisibilityTerminalLifecycleOverrideAttempt,
  VisibilityAuthorityViolationCategory.OwnershipVisibilityBoundViolation,
  VisibilityAuthorityViolationCategory.TransferVisibilityBoundViolation
]);

export const describeVisibilityAuthorityContract = (
  input: VisibilityAuthorityContractDescriptorInput
): VisibilityAuthorityContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    violationCategories,
    eventStreamScopedVisibilityAuthority: true,
    replaySafeVisibilityState: true,
    visibilityStateDerivedFromAuthoritativeEvents: true,
    snapshotsDefineVisibilityAuthority: false,
    projectionsDefineVisibilityAuthority: false,
    persistenceDefinesVisibilityAuthority: false,
    externalSystemsDefineVisibilityAuthority: false,
    coldStartRestorationPreservesVisibilityState: true,
    projectionRebuildPreservesVisibilityState: true,
    snapshotRebuildPreservesVisibilityState: true,
    schemaEvolutionPreservesVisibilityState: true,
    visibilityTransitionsDeterministic: true,
    invalidVisibilityTransitionsFailExplicitly: true,
    visibilityChangesChangeAggregateIdentity: false,
    visibilityChangesChangeOwnershipAuthority: false,
    visibilityChangesOverrideTerminalLifecycleState: false,
    ownershipChangesDeterministicallyBoundVisibilityState: true,
    transferEventsDeterministicallyBoundVisibilityState: true,
    visibilityAuthorityViolationsCategorized: true,
    stableRarelyEdited: true,
    ownershipAware: true,
    lifecycleBounded: true
  });
