import type {
  EventPersistenceEnvelope,
  ProjectionRef,
  SnapshotRef
} from "../event-store/index.js";
import type {
  ReplayDeterminismProofRef,
  ReplayIntegrityStatus
} from "../replay/index.js";
import type { Brand, TenantId, Timestamp } from "../core/index.js";
import type { SchemaVersion } from "../versioning/index.js";

export type StorageAuthorityBoundaryId = Brand<string, "StorageAuthorityBoundaryId">;
export type AuthoritativeEventRecordId = Brand<string, "AuthoritativeEventRecordId">;
export type NonAuthoritativeSnapshotRecordId = Brand<string, "NonAuthoritativeSnapshotRecordId">;
export type NonAuthoritativeProjectionRecordId = Brand<string, "NonAuthoritativeProjectionRecordId">;
export type StorageMutationBoundaryRuleId = Brand<string, "StorageMutationBoundaryRuleId">;
export type EventAppendOnlyGuaranteeId = Brand<string, "EventAppendOnlyGuaranteeId">;
export type ReplayAuthorityGuaranteeId = Brand<string, "ReplayAuthorityGuaranteeId">;
export type RuntimeAuthorityContractId = Brand<string, "RuntimeAuthorityContractId">;
export type RuntimeAuthorityFailureCategoryId = Brand<string, "RuntimeAuthorityFailureCategoryId">;
export type TemporalOrderingContractId = Brand<string, "TemporalOrderingContractId">;
export type TemporalOrderingViolationCategoryId = Brand<string, "TemporalOrderingViolationCategoryId">;
export type ProjectionSemanticsContractId = Brand<string, "ProjectionSemanticsContractId">;
export type ProjectionSemanticsViolationCategoryId = Brand<string, "ProjectionSemanticsViolationCategoryId">;
export type SnapshotSemanticsContractId = Brand<string, "SnapshotSemanticsContractId">;
export type SnapshotSemanticsViolationCategoryId = Brand<string, "SnapshotSemanticsViolationCategoryId">;
export type EvidenceIntegrityContractId = Brand<string, "EvidenceIntegrityContractId">;
export type EvidenceIntegrityFailureCategoryId = Brand<string, "EvidenceIntegrityFailureCategoryId">;
export type AggregateIdentityContractId = Brand<string, "AggregateIdentityContractId">;
export type AggregateIdentityViolationCategoryId = Brand<string, "AggregateIdentityViolationCategoryId">;
export type LifecycleAuthorityContractId = Brand<string, "LifecycleAuthorityContractId">;
export type LifecycleAuthorityViolationCategoryId = Brand<string, "LifecycleAuthorityViolationCategoryId">;
export type OwnershipAuthorityContractId = Brand<string, "OwnershipAuthorityContractId">;
export type OwnershipAuthorityViolationCategoryId = Brand<string, "OwnershipAuthorityViolationCategoryId">;
export type VisibilityAuthorityContractId = Brand<string, "VisibilityAuthorityContractId">;
export type VisibilityAuthorityViolationCategoryId = Brand<string, "VisibilityAuthorityViolationCategoryId">;
export type TransferAuthorityContractId = Brand<string, "TransferAuthorityContractId">;
export type TransferAuthorityViolationCategoryId = Brand<string, "TransferAuthorityViolationCategoryId">;
export type AccessAuthorityContractId = Brand<string, "AccessAuthorityContractId">;
export type AccessAuthorityViolationCategoryId = Brand<string, "AccessAuthorityViolationCategoryId">;

export enum RuntimeAuthorityFailureCategory {
  StaleExpectedVersion = "stale_expected_version",
  CorruptedEvidence = "corrupted_evidence",
  ConflictMergeAttempt = "conflict_merge_attempt",
  RejectedWriteRetryAttempt = "rejected_write_retry_attempt",
  InvalidRecordSkipAttempt = "invalid_record_skip_attempt",
  EventMeaningReinterpretationAttempt = "event_meaning_reinterpretation_attempt",
  CommittedEvidenceMutationAttempt = "committed_evidence_mutation_attempt",
  SnapshotAuthorityAttempt = "snapshot_authority_attempt",
  ProjectionAuthorityAttempt = "projection_authority_attempt",
  UnversionedSchemaEvolution = "unversioned_schema_evolution"
}

export enum TemporalOrderingViolationCategory {
  CorruptedOrdering = "corrupted_ordering",
  VersionDiscontinuity = "version_discontinuity",
  DuplicatePosition = "duplicate_position",
  SilentReorderAttempt = "silent_reorder_attempt",
  PersistenceOrderingRedefinitionAttempt = "persistence_ordering_redefinition_attempt",
  ExternalOrderingAuthorityAttempt = "external_ordering_authority_attempt",
  ClockAuthorityAttempt = "clock_authority_attempt",
  NonAppendOnlyOrderingAttempt = "non_append_only_ordering_attempt"
}

export enum ProjectionSemanticsViolationCategory {
  ProjectionAuthorityAttempt = "projection_authority_attempt",
  ReplayOverrideAttempt = "replay_override_attempt",
  EventEvidenceMutationAttempt = "event_evidence_mutation_attempt",
  SnapshotEvidenceMutationAttempt = "snapshot_evidence_mutation_attempt",
  AggregateVersionDefinitionAttempt = "aggregate_version_definition_attempt",
  OwnershipDefinitionAttempt = "ownership_definition_attempt",
  VisibilityDefinitionAttempt = "visibility_definition_attempt",
  LifecycleDefinitionAttempt = "lifecycle_definition_attempt",
  EventMeaningRedefinitionAttempt = "event_meaning_redefinition_attempt",
  CorruptedEventEvidence = "corrupted_event_evidence"
}

export enum SnapshotSemanticsViolationCategory {
  SnapshotAuthorityAttempt = "snapshot_authority_attempt",
  ReplayOverrideAttempt = "replay_override_attempt",
  EventEvidenceMutationAttempt = "event_evidence_mutation_attempt",
  AggregateVersionAuthorityAttempt = "aggregate_version_authority_attempt",
  OwnershipDefinitionAttempt = "ownership_definition_attempt",
  VisibilityDefinitionAttempt = "visibility_definition_attempt",
  LifecycleDefinitionAttempt = "lifecycle_definition_attempt",
  CommittedPositionOverrun = "committed_position_overrun",
  CorruptedSnapshotEvidence = "corrupted_snapshot_evidence",
  VersionDiscontinuity = "version_discontinuity",
  ExternalSnapshotAuthorityAttempt = "external_snapshot_authority_attempt"
}

export enum EvidenceIntegrityFailureCategory {
  InvalidDurableEvidenceStructure = "invalid_durable_evidence_structure",
  MissingAppendIdentityFields = "missing_append_identity_fields",
  MissingAppendEventPayload = "missing_append_event_payload",
  MissingSnapshotAggregateIdentity = "missing_snapshot_aggregate_identity",
  MissingSnapshotCapturedPosition = "missing_snapshot_captured_position",
  MissingSnapshotCapturedVersion = "missing_snapshot_captured_version",
  InvalidJsonEvidence = "invalid_json_evidence",
  MalformedEvidenceRecord = "malformed_evidence_record",
  DuplicateEventPosition = "duplicate_event_position",
  BackwardEventPosition = "backward_event_position",
  AggregateVersionGap = "aggregate_version_gap",
  SnapshotAheadOfCommittedEvents = "snapshot_ahead_of_committed_events",
  InvalidRecordSkipAttempt = "invalid_record_skip_attempt",
  EvidenceRepairAttempt = "evidence_repair_attempt",
  EventMeaningReinterpretationAttempt = "event_meaning_reinterpretation_attempt"
}

export enum AggregateIdentityViolationCategory {
  SnapshotIdentityAuthorityAttempt = "snapshot_identity_authority_attempt",
  ProjectionIdentityAuthorityAttempt = "projection_identity_authority_attempt",
  PersistenceIdentityAuthorityAttempt = "persistence_identity_authority_attempt",
  ExternalIdentityAuthorityAttempt = "external_identity_authority_attempt",
  IdentityMutationAttempt = "identity_mutation_attempt",
  DuplicateAggregateIdentity = "duplicate_aggregate_identity",
  MissingAggregateIdentity = "missing_aggregate_identity"
}

export enum LifecycleAuthorityViolationCategory {
  SnapshotLifecycleAuthorityAttempt = "snapshot_lifecycle_authority_attempt",
  ProjectionLifecycleAuthorityAttempt = "projection_lifecycle_authority_attempt",
  PersistenceLifecycleAuthorityAttempt = "persistence_lifecycle_authority_attempt",
  ExternalLifecycleAuthorityAttempt = "external_lifecycle_authority_attempt",
  InvalidLifecycleTransition = "invalid_lifecycle_transition",
  TerminalLifecycleMutationAttempt = "terminal_lifecycle_mutation_attempt",
  TerminalLifecycleIdentityMutationAttempt = "terminal_lifecycle_identity_mutation_attempt",
  OwnershipTerminalLifecycleOverrideAttempt = "ownership_terminal_lifecycle_override_attempt",
  VisibilityTerminalLifecycleOverrideAttempt = "visibility_terminal_lifecycle_override_attempt",
  TransferTerminalLifecycleOverrideAttempt = "transfer_terminal_lifecycle_override_attempt"
}

export enum OwnershipAuthorityViolationCategory {
  SnapshotOwnershipAuthorityAttempt = "snapshot_ownership_authority_attempt",
  ProjectionOwnershipAuthorityAttempt = "projection_ownership_authority_attempt",
  PersistenceOwnershipAuthorityAttempt = "persistence_ownership_authority_attempt",
  ExternalOwnershipAuthorityAttempt = "external_ownership_authority_attempt",
  InvalidOwnershipTransition = "invalid_ownership_transition",
  OwnershipIdentityMutationAttempt = "ownership_identity_mutation_attempt",
  OwnershipTerminalLifecycleOverrideAttempt = "ownership_terminal_lifecycle_override_attempt",
  TransferIdentityMutationAttempt = "transfer_identity_mutation_attempt",
  NondeterministicTransferOutcome = "nondeterministic_transfer_outcome",
  OwnershipConflict = "ownership_conflict"
}

export enum VisibilityAuthorityViolationCategory {
  SnapshotVisibilityAuthorityAttempt = "snapshot_visibility_authority_attempt",
  ProjectionVisibilityAuthorityAttempt = "projection_visibility_authority_attempt",
  PersistenceVisibilityAuthorityAttempt = "persistence_visibility_authority_attempt",
  ExternalVisibilityAuthorityAttempt = "external_visibility_authority_attempt",
  InvalidVisibilityTransition = "invalid_visibility_transition",
  VisibilityIdentityMutationAttempt = "visibility_identity_mutation_attempt",
  VisibilityOwnershipAuthorityMutationAttempt = "visibility_ownership_authority_mutation_attempt",
  VisibilityTerminalLifecycleOverrideAttempt = "visibility_terminal_lifecycle_override_attempt",
  OwnershipVisibilityBoundViolation = "ownership_visibility_bound_violation",
  TransferVisibilityBoundViolation = "transfer_visibility_bound_violation"
}

export enum TransferAuthorityViolationCategory {
  SnapshotTransferAuthorityAttempt = "snapshot_transfer_authority_attempt",
  ProjectionTransferAuthorityAttempt = "projection_transfer_authority_attempt",
  PersistenceTransferAuthorityAttempt = "persistence_transfer_authority_attempt",
  ExternalTransferAuthorityAttempt = "external_transfer_authority_attempt",
  InvalidTransferTransition = "invalid_transfer_transition",
  TransferIdentityMutationAttempt = "transfer_identity_mutation_attempt",
  NondeterministicOwnershipOutcome = "nondeterministic_ownership_outcome",
  TransferVisibilityBoundViolation = "transfer_visibility_bound_violation",
  TransferTerminalLifecycleOverrideAttempt = "transfer_terminal_lifecycle_override_attempt",
  TransferConflict = "transfer_conflict"
}

export enum AccessAuthorityViolationCategory {
  SnapshotAccessAuthorityAttempt = "snapshot_access_authority_attempt",
  ProjectionAccessAuthorityAttempt = "projection_access_authority_attempt",
  PersistenceAccessAuthorityAttempt = "persistence_access_authority_attempt",
  ExternalAccessAuthorityAttempt = "external_access_authority_attempt",
  InvalidAccessTransition = "invalid_access_transition",
  AccessIdentityMutationAttempt = "access_identity_mutation_attempt",
  AccessTerminalLifecycleOverrideAttempt = "access_terminal_lifecycle_override_attempt",
  AccessOwnershipAuthorityOverrideAttempt = "access_ownership_authority_override_attempt",
  AccessVisibilityBoundsExceeded = "access_visibility_bounds_exceeded",
  TransferAccessBoundViolation = "transfer_access_bound_violation"
}

export interface EventAppendOnlyGuarantee {
  readonly guaranteeId: EventAppendOnlyGuaranteeId;
  readonly eventRecordAppendOnly: true;
  readonly eventRecordMutationForbidden: true;
  readonly eventRecordDeletionForbidden: true;
  readonly eventMeaningReinterpretationForbidden: true;
  readonly deterministicOrderingRequired: true;
  readonly schemaVersion: SchemaVersion;
}

export interface ReplayAuthorityGuarantee {
  readonly guaranteeId: ReplayAuthorityGuaranteeId;
  readonly replayFinalAuthorityForAggregateState: true;
  readonly replayReconstructsAggregateTruth: true;
  readonly storageMayNotCreateBehavior: true;
  readonly storageMayNotMutateAggregateTruth: true;
  readonly storageFailuresMustBeExplicit: true;
  readonly storageFailuresMayNotAlterSystemMeaning: true;
  readonly schemaVersion: SchemaVersion;
}

export interface StorageMutationBoundaryRule {
  readonly ruleId: StorageMutationBoundaryRuleId;
  readonly eventRecordsAppendOnly: true;
  readonly eventReinterpretationForbidden: true;
  readonly aggregateTruthMutationForbidden: true;
  readonly behaviorCreationForbidden: true;
  readonly snapshotAuthorityForbidden: true;
  readonly projectionAuthorityForbidden: true;
  readonly silentMeaningAlterationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface AuthoritativeEventRecordRef {
  readonly recordId: AuthoritativeEventRecordId;
  readonly tenantId: TenantId;
  readonly eventEnvelope: EventPersistenceEnvelope;
  readonly recordedAt: Timestamp;
  readonly authoritative: true;
  readonly mayPersistEvent: true;
  readonly appendOnly: true;
  readonly reinterpretationForbidden: true;
  readonly aggregateTruthMutationForbidden: true;
  readonly behaviorCreationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface NonAuthoritativeSnapshotRecordRef {
  readonly recordId: NonAuthoritativeSnapshotRecordId;
  readonly tenantId: TenantId;
  readonly snapshot: SnapshotRef;
  readonly recordedAt: Timestamp;
  readonly authoritative: false;
  readonly rebuildableFromReplay: true;
  readonly aggregateTruthMutationForbidden: true;
  readonly behaviorCreationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface NonAuthoritativeProjectionRecordRef {
  readonly recordId: NonAuthoritativeProjectionRecordId;
  readonly tenantId: TenantId;
  readonly projection: ProjectionRef;
  readonly recordedAt: Timestamp;
  readonly authoritative: false;
  readonly rebuildableFromReplay: true;
  readonly mayMutateAggregateTruth: false;
  readonly behaviorCreationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface StorageAuthorityBoundary {
  readonly boundaryId: StorageAuthorityBoundaryId;
  readonly tenantId: TenantId;
  readonly mutationBoundaryRule: StorageMutationBoundaryRule;
  readonly eventAppendOnlyGuarantee: EventAppendOnlyGuarantee;
  readonly replayAuthorityGuarantee: ReplayAuthorityGuarantee;
  readonly replayDeterminismProof: ReplayDeterminismProofRef;
  readonly replayIntegrityStatus: ReplayIntegrityStatus;
  readonly eventRecords: readonly AuthoritativeEventRecordRef[];
  readonly snapshotRecords: readonly NonAuthoritativeSnapshotRecordRef[];
  readonly projectionRecords: readonly NonAuthoritativeProjectionRecordRef[];
  readonly storageMayPersistEvents: true;
  readonly storageMayNotReinterpretEvents: true;
  readonly storageMayNotMutateAggregateTruth: true;
  readonly storageMayNotCreateBehavior: true;
  readonly snapshotsAuthoritative: false;
  readonly projectionsAuthoritative: false;
  readonly replayFinalAuthorityForAggregateState: true;
  readonly storageFailuresMustBeExplicit: true;
  readonly storageFailuresMayNotSilentlyAlterSystemMeaning: true;
  readonly schemaVersion: SchemaVersion;
}

export interface RuntimeAuthorityFailureCategoryRef {
  readonly categoryId: RuntimeAuthorityFailureCategoryId;
  readonly category: RuntimeAuthorityFailureCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly silentCompensationAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface RuntimeAuthorityContract {
  readonly contractId: RuntimeAuthorityContractId;
  readonly tenantId: TenantId;
  readonly failureCategories: readonly RuntimeAuthorityFailureCategoryRef[];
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
  readonly replayBehaviorAltered: false;
  readonly appendBehaviorAltered: false;
  readonly snapshotBehaviorAltered: false;
  readonly projectionBehaviorAltered: false;
  readonly migrationBehaviorIntroduced: false;
  readonly schemaVersion: SchemaVersion;
}

export interface TemporalOrderingViolationCategoryRef {
  readonly categoryId: TemporalOrderingViolationCategoryId;
  readonly category: TemporalOrderingViolationCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly silentReorderingAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface TemporalOrderingContract {
  readonly contractId: TemporalOrderingContractId;
  readonly tenantId: TenantId;
  readonly violationCategories: readonly TemporalOrderingViolationCategoryRef[];
  readonly temporalOrderingAuthoritative: true;
  readonly eventPositionsMonotonic: true;
  readonly eventOrderingDeterministic: true;
  readonly aggregateStreamOrderingPreserved: true;
  readonly replayOrderEqualsAppendOrder: true;
  readonly rebuildOrderEqualsReplayOrder: true;
  readonly restorationOrderEqualsReplayOrder: true;
  readonly snapshotRestorationMovesAheadOfCommittedEventPosition: false;
  readonly corruptedOrderingFailsExplicitly: true;
  readonly versionDiscontinuitiesFailExplicitly: true;
  readonly duplicatePositionsFailExplicitly: true;
  readonly replaySilentlyReordersEvents: false;
  readonly persistenceLayersRedefineOrdering: false;
  readonly externalSystemsDefineAuthorityOrdering: false;
  readonly eventTimestampsAuthoritative: false;
  readonly eventTimestampsInformational: true;
  readonly orderingSurvivesColdStartRestoration: true;
  readonly orderingSurvivesProjectionRebuild: true;
  readonly orderingSurvivesSchemaEvolution: true;
  readonly orderingSemanticsAppendOnly: true;
  readonly orderingViolationsExplicitAndCategorized: true;
  readonly stableRarelyEdited: true;
  readonly clocksAuthoritative: false;
  readonly wallClockConflictResolutionAllowed: false;
  readonly distributedCoordinationRequired: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ProjectionSemanticsViolationCategoryRef {
  readonly categoryId: ProjectionSemanticsViolationCategoryId;
  readonly category: ProjectionSemanticsViolationCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly projectionAuthorityAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ProjectionSemanticsContract {
  readonly contractId: ProjectionSemanticsContractId;
  readonly tenantId: TenantId;
  readonly violationCategories: readonly ProjectionSemanticsViolationCategoryRef[];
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
  readonly schemaVersion: SchemaVersion;
}

export interface SnapshotSemanticsViolationCategoryRef {
  readonly categoryId: SnapshotSemanticsViolationCategoryId;
  readonly category: SnapshotSemanticsViolationCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly snapshotAuthorityAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface SnapshotSemanticsContract {
  readonly contractId: SnapshotSemanticsContractId;
  readonly tenantId: TenantId;
  readonly violationCategories: readonly SnapshotSemanticsViolationCategoryRef[];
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
  readonly schemaVersion: SchemaVersion;
}

export interface EvidenceIntegrityFailureCategoryRef {
  readonly categoryId: EvidenceIntegrityFailureCategoryId;
  readonly category: EvidenceIntegrityFailureCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly silentCompensationAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface EvidenceIntegrityContract {
  readonly contractId: EvidenceIntegrityContractId;
  readonly tenantId: TenantId;
  readonly failureCategories: readonly EvidenceIntegrityFailureCategoryRef[];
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
  readonly schemaVersion: SchemaVersion;
}

export interface AggregateIdentityViolationCategoryRef {
  readonly categoryId: AggregateIdentityViolationCategoryId;
  readonly category: AggregateIdentityViolationCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly identityAuthorityAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface AggregateIdentityContract {
  readonly contractId: AggregateIdentityContractId;
  readonly tenantId: TenantId;
  readonly violationCategories: readonly AggregateIdentityViolationCategoryRef[];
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
  readonly schemaVersion: SchemaVersion;
}

export interface LifecycleAuthorityViolationCategoryRef {
  readonly categoryId: LifecycleAuthorityViolationCategoryId;
  readonly category: LifecycleAuthorityViolationCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly lifecycleAuthorityAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface LifecycleAuthorityContract {
  readonly contractId: LifecycleAuthorityContractId;
  readonly tenantId: TenantId;
  readonly violationCategories: readonly LifecycleAuthorityViolationCategoryRef[];
  readonly eventStreamScopedLifecycleAuthority: true;
  readonly replaySafeLifecycleState: true;
  readonly lifecycleStateDerivedFromAuthoritativeEvents: true;
  readonly snapshotsDefineLifecycleAuthority: false;
  readonly projectionsDefineLifecycleAuthority: false;
  readonly persistenceDefinesLifecycleAuthority: false;
  readonly externalSystemsDefineLifecycleAuthority: false;
  readonly coldStartRestorationPreservesLifecycleState: true;
  readonly projectionRebuildPreservesLifecycleState: true;
  readonly snapshotRebuildPreservesLifecycleState: true;
  readonly schemaEvolutionPreservesLifecycleState: true;
  readonly lifecycleTransitionsDeterministic: true;
  readonly invalidLifecycleTransitionsFailExplicitly: true;
  readonly terminalLifecycleStateBlocksMutableEvents: true;
  readonly terminalLifecycleStateChangesAggregateIdentity: false;
  readonly ownershipChangesOverrideTerminalLifecycleState: false;
  readonly visibilityChangesOverrideTerminalLifecycleState: false;
  readonly transferEventsOverrideTerminalLifecycleState: false;
  readonly lifecycleAuthorityViolationsCategorized: true;
  readonly stableRarelyEdited: true;
  readonly lifecycleChangesRedefineAggregateIdentity: false;
  readonly schemaVersion: SchemaVersion;
}

export interface OwnershipAuthorityViolationCategoryRef {
  readonly categoryId: OwnershipAuthorityViolationCategoryId;
  readonly category: OwnershipAuthorityViolationCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly ownershipAuthorityAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface OwnershipAuthorityContract {
  readonly contractId: OwnershipAuthorityContractId;
  readonly tenantId: TenantId;
  readonly violationCategories: readonly OwnershipAuthorityViolationCategoryRef[];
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
  readonly schemaVersion: SchemaVersion;
}

export interface VisibilityAuthorityViolationCategoryRef {
  readonly categoryId: VisibilityAuthorityViolationCategoryId;
  readonly category: VisibilityAuthorityViolationCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly visibilityAuthorityAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface VisibilityAuthorityContract {
  readonly contractId: VisibilityAuthorityContractId;
  readonly tenantId: TenantId;
  readonly violationCategories: readonly VisibilityAuthorityViolationCategoryRef[];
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
  readonly schemaVersion: SchemaVersion;
}

export interface TransferAuthorityViolationCategoryRef {
  readonly categoryId: TransferAuthorityViolationCategoryId;
  readonly category: TransferAuthorityViolationCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly transferAuthorityAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface TransferAuthorityContract {
  readonly contractId: TransferAuthorityContractId;
  readonly tenantId: TenantId;
  readonly violationCategories: readonly TransferAuthorityViolationCategoryRef[];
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
  readonly schemaVersion: SchemaVersion;
}

export interface AccessAuthorityViolationCategoryRef {
  readonly categoryId: AccessAuthorityViolationCategoryId;
  readonly category: AccessAuthorityViolationCategory;
  readonly explicit: true;
  readonly categorized: true;
  readonly accessAuthorityAllowed: false;
  readonly schemaVersion: SchemaVersion;
}

export interface AccessAuthorityContract {
  readonly contractId: AccessAuthorityContractId;
  readonly tenantId: TenantId;
  readonly violationCategories: readonly AccessAuthorityViolationCategoryRef[];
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
  readonly schemaVersion: SchemaVersion;
}
