import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { OwnershipAuthorityViolationCategory } from "@wexxle/contracts";

export interface OwnershipAuthorityContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface OwnershipAuthorityContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly violationCategories: readonly OwnershipAuthorityViolationCategory[];
  readonly eventStreamScopedOwnershipAuthority: true;
  readonly replaySafeOwnershipState: true;
  readonly ownershipStateDerivedFromAuthoritativeEvents: true;
  readonly snapshotsDefineOwnershipAuthority: false;
  readonly projectionsDefineOwnershipAuthority: false;
  readonly persistenceDefinesOwnershipAuthority: false;
  readonly externalSystemsDefineOwnershipAuthority: false;
  readonly coldStartRestorationPreservesOwnershipState: true;
  readonly projectionRebuildPreservesOwnershipState: true;
  readonly snapshotRebuildPreservesOwnershipState: true;
  readonly schemaEvolutionPreservesOwnershipState: true;
  readonly ownershipTransitionsDeterministic: true;
  readonly invalidOwnershipTransitionsFailExplicitly: true;
  readonly ownershipChangesChangeAggregateIdentity: false;
  readonly ownershipChangesOverrideTerminalLifecycleState: false;
  readonly transferEventsPreserveAggregateIdentity: true;
  readonly transferEventsProduceDeterministicOwnershipOutcomes: true;
  readonly ownershipConflictsFailExplicitly: true;
  readonly ownershipAuthorityViolationsCategorized: true;
  readonly stableRarelyEdited: true;
  readonly lifecycleBounded: true;
}

const violationCategories = Object.freeze([
  OwnershipAuthorityViolationCategory.SnapshotOwnershipAuthorityAttempt,
  OwnershipAuthorityViolationCategory.ProjectionOwnershipAuthorityAttempt,
  OwnershipAuthorityViolationCategory.PersistenceOwnershipAuthorityAttempt,
  OwnershipAuthorityViolationCategory.ExternalOwnershipAuthorityAttempt,
  OwnershipAuthorityViolationCategory.InvalidOwnershipTransition,
  OwnershipAuthorityViolationCategory.OwnershipIdentityMutationAttempt,
  OwnershipAuthorityViolationCategory.OwnershipTerminalLifecycleOverrideAttempt,
  OwnershipAuthorityViolationCategory.TransferIdentityMutationAttempt,
  OwnershipAuthorityViolationCategory.NondeterministicTransferOutcome,
  OwnershipAuthorityViolationCategory.OwnershipConflict
]);

export const describeOwnershipAuthorityContract = (
  input: OwnershipAuthorityContractDescriptorInput
): OwnershipAuthorityContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    violationCategories,
    eventStreamScopedOwnershipAuthority: true,
    replaySafeOwnershipState: true,
    ownershipStateDerivedFromAuthoritativeEvents: true,
    snapshotsDefineOwnershipAuthority: false,
    projectionsDefineOwnershipAuthority: false,
    persistenceDefinesOwnershipAuthority: false,
    externalSystemsDefineOwnershipAuthority: false,
    coldStartRestorationPreservesOwnershipState: true,
    projectionRebuildPreservesOwnershipState: true,
    snapshotRebuildPreservesOwnershipState: true,
    schemaEvolutionPreservesOwnershipState: true,
    ownershipTransitionsDeterministic: true,
    invalidOwnershipTransitionsFailExplicitly: true,
    ownershipChangesChangeAggregateIdentity: false,
    ownershipChangesOverrideTerminalLifecycleState: false,
    transferEventsPreserveAggregateIdentity: true,
    transferEventsProduceDeterministicOwnershipOutcomes: true,
    ownershipConflictsFailExplicitly: true,
    ownershipAuthorityViolationsCategorized: true,
    stableRarelyEdited: true,
    lifecycleBounded: true
  });
