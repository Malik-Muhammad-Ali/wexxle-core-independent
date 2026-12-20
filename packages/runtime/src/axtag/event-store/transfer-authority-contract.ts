import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { TransferAuthorityViolationCategory } from "@wexxle/contracts";

export interface TransferAuthorityContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface TransferAuthorityContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly violationCategories: readonly TransferAuthorityViolationCategory[];
  readonly eventStreamScopedTransferAuthority: true;
  readonly replaySafeTransferState: true;
  readonly transferStateDerivedFromAuthoritativeEvents: true;
  readonly snapshotsDefineTransferAuthority: false;
  readonly projectionsDefineTransferAuthority: false;
  readonly persistenceDefinesTransferAuthority: false;
  readonly externalSystemsDefineTransferAuthority: false;
  readonly coldStartRestorationPreservesTransferState: true;
  readonly projectionRebuildPreservesTransferState: true;
  readonly snapshotRebuildPreservesTransferState: true;
  readonly schemaEvolutionPreservesTransferState: true;
  readonly transferTransitionsDeterministic: true;
  readonly invalidTransferTransitionsFailExplicitly: true;
  readonly transferEventsPreserveAggregateIdentity: true;
  readonly transferEventsProduceDeterministicOwnershipOutcomes: true;
  readonly transferEventsDeterministicallyBoundVisibilityState: true;
  readonly transferEventsOverrideTerminalLifecycleState: false;
  readonly transferConflictsFailExplicitly: true;
  readonly transferAuthorityViolationsCategorized: true;
  readonly stableRarelyEdited: true;
  readonly lifecycleBounded: true;
  readonly ownershipAuthoritative: true;
  readonly visibilityBounding: true;
}

const violationCategories = Object.freeze([
  TransferAuthorityViolationCategory.SnapshotTransferAuthorityAttempt,
  TransferAuthorityViolationCategory.ProjectionTransferAuthorityAttempt,
  TransferAuthorityViolationCategory.PersistenceTransferAuthorityAttempt,
  TransferAuthorityViolationCategory.ExternalTransferAuthorityAttempt,
  TransferAuthorityViolationCategory.InvalidTransferTransition,
  TransferAuthorityViolationCategory.TransferIdentityMutationAttempt,
  TransferAuthorityViolationCategory.NondeterministicOwnershipOutcome,
  TransferAuthorityViolationCategory.TransferVisibilityBoundViolation,
  TransferAuthorityViolationCategory.TransferTerminalLifecycleOverrideAttempt,
  TransferAuthorityViolationCategory.TransferConflict
]);

export const describeTransferAuthorityContract = (
  input: TransferAuthorityContractDescriptorInput
): TransferAuthorityContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    violationCategories,
    eventStreamScopedTransferAuthority: true,
    replaySafeTransferState: true,
    transferStateDerivedFromAuthoritativeEvents: true,
    snapshotsDefineTransferAuthority: false,
    projectionsDefineTransferAuthority: false,
    persistenceDefinesTransferAuthority: false,
    externalSystemsDefineTransferAuthority: false,
    coldStartRestorationPreservesTransferState: true,
    projectionRebuildPreservesTransferState: true,
    snapshotRebuildPreservesTransferState: true,
    schemaEvolutionPreservesTransferState: true,
    transferTransitionsDeterministic: true,
    invalidTransferTransitionsFailExplicitly: true,
    transferEventsPreserveAggregateIdentity: true,
    transferEventsProduceDeterministicOwnershipOutcomes: true,
    transferEventsDeterministicallyBoundVisibilityState: true,
    transferEventsOverrideTerminalLifecycleState: false,
    transferConflictsFailExplicitly: true,
    transferAuthorityViolationsCategorized: true,
    stableRarelyEdited: true,
    lifecycleBounded: true,
    ownershipAuthoritative: true,
    visibilityBounding: true
  });
