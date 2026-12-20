import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { SnapshotSemanticsViolationCategory } from "@wexxle/contracts";

export interface SnapshotSemanticsContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface SnapshotSemanticsContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly violationCategories: readonly SnapshotSemanticsViolationCategory[];
  readonly snapshotsOptimizationOnly: true;
  readonly snapshotsReplayDerived: true;
  readonly snapshotsSystemOfRecord: false;
  readonly snapshotsDiscardable: true;
  readonly snapshotsRebuildable: true;
  readonly replayAuthoritativeOverSnapshots: true;
  readonly snapshotStateOverridesReplayDerivedState: false;
  readonly snapshotStateMutatesCommittedEventEvidence: false;
  readonly snapshotStateDefinesAggregateVersionAuthority: false;
  readonly snapshotStateDefinesOwnership: false;
  readonly snapshotStateDefinesVisibility: false;
  readonly snapshotStateDefinesLifecycle: false;
  readonly snapshotRestorationMovesAheadOfCommittedEventPosition: false;
  readonly snapshotRestorationFailsExplicitlyOnCorruptedEvidence: true;
  readonly snapshotRestorationFailsExplicitlyOnVersionDiscontinuities: true;
  readonly missingSnapshotStateBlocksReplay: false;
  readonly corruptedSnapshotStateRecoverableByReplayRebuild: true;
  readonly schemaEvolutionMayInvalidateSnapshotsExplicitly: true;
  readonly externalSystemsPromoteSnapshotsToAuthority: false;
  readonly stableRarelyEdited: true;
  readonly replayAuthoritative: true;
}

const violationCategories = Object.freeze([
  SnapshotSemanticsViolationCategory.SnapshotAuthorityAttempt,
  SnapshotSemanticsViolationCategory.ReplayOverrideAttempt,
  SnapshotSemanticsViolationCategory.EventEvidenceMutationAttempt,
  SnapshotSemanticsViolationCategory.AggregateVersionAuthorityAttempt,
  SnapshotSemanticsViolationCategory.OwnershipDefinitionAttempt,
  SnapshotSemanticsViolationCategory.VisibilityDefinitionAttempt,
  SnapshotSemanticsViolationCategory.LifecycleDefinitionAttempt,
  SnapshotSemanticsViolationCategory.CommittedPositionOverrun,
  SnapshotSemanticsViolationCategory.CorruptedSnapshotEvidence,
  SnapshotSemanticsViolationCategory.VersionDiscontinuity,
  SnapshotSemanticsViolationCategory.ExternalSnapshotAuthorityAttempt
]);

export const describeSnapshotSemanticsContract = (
  input: SnapshotSemanticsContractDescriptorInput
): SnapshotSemanticsContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    violationCategories,
    snapshotsOptimizationOnly: true,
    snapshotsReplayDerived: true,
    snapshotsSystemOfRecord: false,
    snapshotsDiscardable: true,
    snapshotsRebuildable: true,
    replayAuthoritativeOverSnapshots: true,
    snapshotStateOverridesReplayDerivedState: false,
    snapshotStateMutatesCommittedEventEvidence: false,
    snapshotStateDefinesAggregateVersionAuthority: false,
    snapshotStateDefinesOwnership: false,
    snapshotStateDefinesVisibility: false,
    snapshotStateDefinesLifecycle: false,
    snapshotRestorationMovesAheadOfCommittedEventPosition: false,
    snapshotRestorationFailsExplicitlyOnCorruptedEvidence: true,
    snapshotRestorationFailsExplicitlyOnVersionDiscontinuities: true,
    missingSnapshotStateBlocksReplay: false,
    corruptedSnapshotStateRecoverableByReplayRebuild: true,
    schemaEvolutionMayInvalidateSnapshotsExplicitly: true,
    externalSystemsPromoteSnapshotsToAuthority: false,
    stableRarelyEdited: true,
    replayAuthoritative: true
  });
