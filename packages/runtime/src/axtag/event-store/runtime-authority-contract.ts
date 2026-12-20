import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { RuntimeAuthorityFailureCategory } from "@wexxle/contracts";

export interface RuntimeAuthorityContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface RuntimeAuthorityContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly failureCategories: readonly RuntimeAuthorityFailureCategory[];
  readonly runtimeOwnsEventMeaning: true;
  readonly eventsAuthoritative: true;
  readonly replayProvesAggregateTruth: true;
  readonly persistenceStoresEvidenceOnly: true;
  readonly snapshotsRebuildableOptimizationArtifacts: true;
  readonly projectionsConvenienceOnly: true;
  readonly externalSystemsDefineRuntimeTruth: false;
  readonly staleExpectedVersionsRejectedExplicitly: true;
  readonly corruptedEvidenceRejectedExplicitly: true;
  readonly conflictsMergedSilently: false;
  readonly rejectedWritesRetriedSilently: false;
  readonly invalidRecordsSkippedSilently: false;
  readonly deterministicEventOrderingPreserved: true;
  readonly monotonicEventPositionsPreserved: true;
  readonly appendOnlyEventSemanticsPreserved: true;
  readonly committedEventMeaningReinterpreted: false;
  readonly committedEvidenceMutatedDuringReadsValidationRestorationOrProjectionRebuild: false;
  readonly schemaEvolutionExplicitAndVersioned: true;
  readonly snapshotsSubordinateToReplay: true;
  readonly projectionsSubordinateToReplay: true;
  readonly authorityFailuresExplicitAndCategorized: true;
  readonly stableBoringRarelyEdited: true;
}

const failureCategories = Object.freeze([
  RuntimeAuthorityFailureCategory.StaleExpectedVersion,
  RuntimeAuthorityFailureCategory.CorruptedEvidence,
  RuntimeAuthorityFailureCategory.ConflictMergeAttempt,
  RuntimeAuthorityFailureCategory.RejectedWriteRetryAttempt,
  RuntimeAuthorityFailureCategory.InvalidRecordSkipAttempt,
  RuntimeAuthorityFailureCategory.EventMeaningReinterpretationAttempt,
  RuntimeAuthorityFailureCategory.CommittedEvidenceMutationAttempt,
  RuntimeAuthorityFailureCategory.SnapshotAuthorityAttempt,
  RuntimeAuthorityFailureCategory.ProjectionAuthorityAttempt,
  RuntimeAuthorityFailureCategory.UnversionedSchemaEvolution
]);

export const describeRuntimeAuthorityContract = (
  input: RuntimeAuthorityContractDescriptorInput
): RuntimeAuthorityContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    failureCategories,
    runtimeOwnsEventMeaning: true,
    eventsAuthoritative: true,
    replayProvesAggregateTruth: true,
    persistenceStoresEvidenceOnly: true,
    snapshotsRebuildableOptimizationArtifacts: true,
    projectionsConvenienceOnly: true,
    externalSystemsDefineRuntimeTruth: false,
    staleExpectedVersionsRejectedExplicitly: true,
    corruptedEvidenceRejectedExplicitly: true,
    conflictsMergedSilently: false,
    rejectedWritesRetriedSilently: false,
    invalidRecordsSkippedSilently: false,
    deterministicEventOrderingPreserved: true,
    monotonicEventPositionsPreserved: true,
    appendOnlyEventSemanticsPreserved: true,
    committedEventMeaningReinterpreted: false,
    committedEvidenceMutatedDuringReadsValidationRestorationOrProjectionRebuild: false,
    schemaEvolutionExplicitAndVersioned: true,
    snapshotsSubordinateToReplay: true,
    projectionsSubordinateToReplay: true,
    authorityFailuresExplicitAndCategorized: true,
    stableBoringRarelyEdited: true
  });
