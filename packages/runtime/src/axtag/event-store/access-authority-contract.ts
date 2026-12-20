import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { AccessAuthorityViolationCategory } from "@wexxle/contracts";

export interface AccessAuthorityContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface AccessAuthorityContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly violationCategories: readonly AccessAuthorityViolationCategory[];
  readonly eventStreamScopedAccessAuthority: true;
  readonly replaySafeAccessState: true;
  readonly accessStateDerivedFromAuthoritativeEvents: true;
  readonly snapshotsDefineAccessAuthority: false;
  readonly projectionsDefineAccessAuthority: false;
  readonly persistenceDefinesAccessAuthority: false;
  readonly externalSystemsDefineAccessAuthority: false;
  readonly coldStartRestorationPreservesAccessState: true;
  readonly projectionRebuildPreservesAccessState: true;
  readonly snapshotRebuildPreservesAccessState: true;
  readonly schemaEvolutionPreservesAccessState: true;
  readonly accessTransitionsDeterministic: true;
  readonly invalidAccessTransitionsFailExplicitly: true;
  readonly accessChangesPreserveAggregateIdentity: true;
  readonly accessChangesOverrideTerminalLifecycleState: false;
  readonly accessChangesOverrideOwnershipAuthority: false;
  readonly accessExceedsVisibilityBounds: false;
  readonly transferEventsDeterministicallyBoundAccessState: true;
  readonly accessAuthorityViolationsCategorized: true;
  readonly stableRarelyEdited: true;
  readonly ownershipAware: true;
  readonly visibilityBounded: true;
  readonly lifecycleBounded: true;
  readonly transferAware: true;
}

const violationCategories = Object.freeze([
  AccessAuthorityViolationCategory.SnapshotAccessAuthorityAttempt,
  AccessAuthorityViolationCategory.ProjectionAccessAuthorityAttempt,
  AccessAuthorityViolationCategory.PersistenceAccessAuthorityAttempt,
  AccessAuthorityViolationCategory.ExternalAccessAuthorityAttempt,
  AccessAuthorityViolationCategory.InvalidAccessTransition,
  AccessAuthorityViolationCategory.AccessIdentityMutationAttempt,
  AccessAuthorityViolationCategory.AccessTerminalLifecycleOverrideAttempt,
  AccessAuthorityViolationCategory.AccessOwnershipAuthorityOverrideAttempt,
  AccessAuthorityViolationCategory.AccessVisibilityBoundsExceeded,
  AccessAuthorityViolationCategory.TransferAccessBoundViolation
]);

export const describeAccessAuthorityContract = (
  input: AccessAuthorityContractDescriptorInput
): AccessAuthorityContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    violationCategories,
    eventStreamScopedAccessAuthority: true,
    replaySafeAccessState: true,
    accessStateDerivedFromAuthoritativeEvents: true,
    snapshotsDefineAccessAuthority: false,
    projectionsDefineAccessAuthority: false,
    persistenceDefinesAccessAuthority: false,
    externalSystemsDefineAccessAuthority: false,
    coldStartRestorationPreservesAccessState: true,
    projectionRebuildPreservesAccessState: true,
    snapshotRebuildPreservesAccessState: true,
    schemaEvolutionPreservesAccessState: true,
    accessTransitionsDeterministic: true,
    invalidAccessTransitionsFailExplicitly: true,
    accessChangesPreserveAggregateIdentity: true,
    accessChangesOverrideTerminalLifecycleState: false,
    accessChangesOverrideOwnershipAuthority: false,
    accessExceedsVisibilityBounds: false,
    transferEventsDeterministicallyBoundAccessState: true,
    accessAuthorityViolationsCategorized: true,
    stableRarelyEdited: true,
    ownershipAware: true,
    visibilityBounded: true,
    lifecycleBounded: true,
    transferAware: true
  });
