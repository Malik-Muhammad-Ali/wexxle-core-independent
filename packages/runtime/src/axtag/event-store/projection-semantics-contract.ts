import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { ProjectionSemanticsViolationCategory } from "@wexxle/contracts";

export interface ProjectionSemanticsContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface ProjectionSemanticsContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly violationCategories: readonly ProjectionSemanticsViolationCategory[];
  readonly projectionsConvenienceOnly: true;
  readonly projectionsDerivedFromCommittedEvents: true;
  readonly projectionsSystemOfRecord: false;
  readonly projectionsDiscardable: true;
  readonly projectionsRebuildable: true;
  readonly projectionRebuildDeterministic: true;
  readonly projectionStateOverridesReplayDerivedState: false;
  readonly projectionStateMutatesCommittedEventEvidence: false;
  readonly projectionStateMutatesSnapshotEvidence: false;
  readonly projectionStateDefinesAggregateVersion: false;
  readonly projectionStateDefinesOwnership: false;
  readonly projectionStateDefinesVisibility: false;
  readonly projectionStateDefinesLifecycle: false;
  readonly projectionStateRedefinesEventMeaning: false;
  readonly missingProjectionStateBlocksReplay: false;
  readonly corruptedProjectionStateRecoverableByRebuild: true;
  readonly projectionRebuildFailsExplicitlyOnCorruptedEventEvidence: true;
  readonly snapshotAssistedProjectionRebuildReplayCompatible: true;
  readonly externalSystemsPromoteProjectionsToAuthority: false;
  readonly stableRarelyEdited: true;
  readonly replayAuthoritative: true;
}

const violationCategories = Object.freeze([
  ProjectionSemanticsViolationCategory.ProjectionAuthorityAttempt,
  ProjectionSemanticsViolationCategory.ReplayOverrideAttempt,
  ProjectionSemanticsViolationCategory.EventEvidenceMutationAttempt,
  ProjectionSemanticsViolationCategory.SnapshotEvidenceMutationAttempt,
  ProjectionSemanticsViolationCategory.AggregateVersionDefinitionAttempt,
  ProjectionSemanticsViolationCategory.OwnershipDefinitionAttempt,
  ProjectionSemanticsViolationCategory.VisibilityDefinitionAttempt,
  ProjectionSemanticsViolationCategory.LifecycleDefinitionAttempt,
  ProjectionSemanticsViolationCategory.EventMeaningRedefinitionAttempt,
  ProjectionSemanticsViolationCategory.CorruptedEventEvidence
]);

export const describeProjectionSemanticsContract = (
  input: ProjectionSemanticsContractDescriptorInput
): ProjectionSemanticsContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    violationCategories,
    projectionsConvenienceOnly: true,
    projectionsDerivedFromCommittedEvents: true,
    projectionsSystemOfRecord: false,
    projectionsDiscardable: true,
    projectionsRebuildable: true,
    projectionRebuildDeterministic: true,
    projectionStateOverridesReplayDerivedState: false,
    projectionStateMutatesCommittedEventEvidence: false,
    projectionStateMutatesSnapshotEvidence: false,
    projectionStateDefinesAggregateVersion: false,
    projectionStateDefinesOwnership: false,
    projectionStateDefinesVisibility: false,
    projectionStateDefinesLifecycle: false,
    projectionStateRedefinesEventMeaning: false,
    missingProjectionStateBlocksReplay: false,
    corruptedProjectionStateRecoverableByRebuild: true,
    projectionRebuildFailsExplicitlyOnCorruptedEventEvidence: true,
    snapshotAssistedProjectionRebuildReplayCompatible: true,
    externalSystemsPromoteProjectionsToAuthority: false,
    stableRarelyEdited: true,
    replayAuthoritative: true
  });
