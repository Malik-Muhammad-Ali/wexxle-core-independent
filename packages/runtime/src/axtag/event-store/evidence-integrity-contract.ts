import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { EvidenceIntegrityFailureCategory } from "@wexxle/contracts";

export interface EvidenceIntegrityContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface EvidenceIntegrityContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly failureCategories: readonly EvidenceIntegrityFailureCategory[];
  readonly durableEvidenceStructurallyValid: true;
  readonly appendEvidencePreservesRequiredIdentityFields: true;
  readonly appendEvidencePreservesEventPayload: true;
  readonly snapshotEvidencePreservesAggregateIdentity: true;
  readonly snapshotEvidencePreservesCapturedPosition: true;
  readonly snapshotEvidencePreservesCapturedVersion: true;
  readonly invalidJsonEvidenceFailsExplicitly: true;
  readonly malformedEvidenceRecordsFailExplicitly: true;
  readonly duplicateEventPositionsFailExplicitly: true;
  readonly backwardEventPositionsFailExplicitly: true;
  readonly aggregateVersionGapsFailExplicitly: true;
  readonly snapshotPositionsAheadOfCommittedEventsFailExplicitly: true;
  readonly evidenceValidationDeterministic: true;
  readonly evidenceValidationMutatesAppendEvidence: false;
  readonly evidenceValidationMutatesSnapshotEvidence: false;
  readonly evidenceValidationSilentlySkipsInvalidRecords: false;
  readonly evidenceValidationRepairsEvidence: false;
  readonly evidenceValidationReinterpretsEventMeaning: false;
  readonly evidenceFailuresIdentifyCategoryAndReason: true;
  readonly stableRarelyEdited: true;
}

const failureCategories = Object.freeze([
  EvidenceIntegrityFailureCategory.InvalidDurableEvidenceStructure,
  EvidenceIntegrityFailureCategory.MissingAppendIdentityFields,
  EvidenceIntegrityFailureCategory.MissingAppendEventPayload,
  EvidenceIntegrityFailureCategory.MissingSnapshotAggregateIdentity,
  EvidenceIntegrityFailureCategory.MissingSnapshotCapturedPosition,
  EvidenceIntegrityFailureCategory.MissingSnapshotCapturedVersion,
  EvidenceIntegrityFailureCategory.InvalidJsonEvidence,
  EvidenceIntegrityFailureCategory.MalformedEvidenceRecord,
  EvidenceIntegrityFailureCategory.DuplicateEventPosition,
  EvidenceIntegrityFailureCategory.BackwardEventPosition,
  EvidenceIntegrityFailureCategory.AggregateVersionGap,
  EvidenceIntegrityFailureCategory.SnapshotAheadOfCommittedEvents,
  EvidenceIntegrityFailureCategory.InvalidRecordSkipAttempt,
  EvidenceIntegrityFailureCategory.EvidenceRepairAttempt,
  EvidenceIntegrityFailureCategory.EventMeaningReinterpretationAttempt
]);

export const describeEvidenceIntegrityContract = (
  input: EvidenceIntegrityContractDescriptorInput
): EvidenceIntegrityContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    failureCategories,
    durableEvidenceStructurallyValid: true,
    appendEvidencePreservesRequiredIdentityFields: true,
    appendEvidencePreservesEventPayload: true,
    snapshotEvidencePreservesAggregateIdentity: true,
    snapshotEvidencePreservesCapturedPosition: true,
    snapshotEvidencePreservesCapturedVersion: true,
    invalidJsonEvidenceFailsExplicitly: true,
    malformedEvidenceRecordsFailExplicitly: true,
    duplicateEventPositionsFailExplicitly: true,
    backwardEventPositionsFailExplicitly: true,
    aggregateVersionGapsFailExplicitly: true,
    snapshotPositionsAheadOfCommittedEventsFailExplicitly: true,
    evidenceValidationDeterministic: true,
    evidenceValidationMutatesAppendEvidence: false,
    evidenceValidationMutatesSnapshotEvidence: false,
    evidenceValidationSilentlySkipsInvalidRecords: false,
    evidenceValidationRepairsEvidence: false,
    evidenceValidationReinterpretsEventMeaning: false,
    evidenceFailuresIdentifyCategoryAndReason: true,
    stableRarelyEdited: true
  });
