import type { AxTagAggregateSnapshot } from "../aggregate/index.js";
import type {
  AppendConcurrencyCheck,
  ConcurrencyConflictRef,
  ExpectedAggregateVersion,
  ObservedAggregateVersion
} from "../concurrency/index.js";
import type { AxTagEvent } from "../events/index.js";
import type {
  AggregateEventStreamRef,
  EventPersistenceEnvelope,
  EventSequenceNumber,
  EventStorePosition,
  ProjectionRef,
  ReplayCheckpointRef,
  SnapshotRef
} from "../event-store/index.js";
import type { ReplayDeterminismProofRef } from "../replay/index.js";
import type { AxTagId, Brand, TenantId, Timestamp } from "../core/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";

export type EventAppendRequestId = Brand<string, "EventAppendRequestId">;
export type EventAppendResultId = Brand<string, "EventAppendResultId">;
export type EventStreamReadRequestId = Brand<string, "EventStreamReadRequestId">;
export type EventStreamReadResultId = Brand<string, "EventStreamReadResultId">;
export type SnapshotPersistRequestId = Brand<string, "SnapshotPersistRequestId">;
export type SnapshotPersistResultId = Brand<string, "SnapshotPersistResultId">;
export type SnapshotLoadRequestId = Brand<string, "SnapshotLoadRequestId">;
export type SnapshotLoadResultId = Brand<string, "SnapshotLoadResultId">;
export type ReplayCheckpointPersistRequestId = Brand<string, "ReplayCheckpointPersistRequestId">;
export type ReplayCheckpointLoadRequestId = Brand<string, "ReplayCheckpointLoadRequestId">;
export type PersistenceBoundaryFailureId = Brand<string, "PersistenceBoundaryFailureId">;
export type PersistenceAuthorityGuaranteeId = Brand<string, "PersistenceAuthorityGuaranteeId">;
export type FileBackedAppendBoundaryId = Brand<string, "FileBackedAppendBoundaryId">;
export type FileBackedAppendRecordId = Brand<string, "FileBackedAppendRecordId">;
export type FileBackedReloadId = Brand<string, "FileBackedReloadId">;
export type FileBackedInvalidRecordId = Brand<string, "FileBackedInvalidRecordId">;
export type LocalAppendFileRef = Brand<string, "LocalAppendFileRef">;
export type FileBackedSnapshotBoundaryId = Brand<string, "FileBackedSnapshotBoundaryId">;
export type FileBackedSnapshotRecordId = Brand<string, "FileBackedSnapshotRecordId">;
export type FileBackedSnapshotReloadId = Brand<string, "FileBackedSnapshotReloadId">;
export type FileBackedInvalidSnapshotRecordId = Brand<string, "FileBackedInvalidSnapshotRecordId">;
export type LocalSnapshotFileRef = Brand<string, "LocalSnapshotFileRef">;
export type ColdStartReplayRestorationBoundaryId = Brand<string, "ColdStartReplayRestorationBoundaryId">;
export type ColdStartReplayRestorationRequestId = Brand<string, "ColdStartReplayRestorationRequestId">;
export type ColdStartReplayRestorationResultId = Brand<string, "ColdStartReplayRestorationResultId">;
export type ColdStartReplayRestorationFailureId = Brand<string, "ColdStartReplayRestorationFailureId">;
export type RecoveryIntegrityValidationBoundaryId = Brand<string, "RecoveryIntegrityValidationBoundaryId">;
export type RecoveryIntegrityValidationRequestId = Brand<string, "RecoveryIntegrityValidationRequestId">;
export type RecoveryIntegrityValidationResultId = Brand<string, "RecoveryIntegrityValidationResultId">;
export type RecoveryIntegrityValidationFailureId = Brand<string, "RecoveryIntegrityValidationFailureId">;
export type CorruptionDetectionBoundaryId = Brand<string, "CorruptionDetectionBoundaryId">;
export type CorruptionDetectionRequestId = Brand<string, "CorruptionDetectionRequestId">;
export type CorruptionDetectionResultId = Brand<string, "CorruptionDetectionResultId">;
export type CorruptionDetectionFindingId = Brand<string, "CorruptionDetectionFindingId">;
export type ProjectionRebuildRuntimeBoundaryId = Brand<string, "ProjectionRebuildRuntimeBoundaryId">;
export type ProjectionRebuildRuntimeRequestId = Brand<string, "ProjectionRebuildRuntimeRequestId">;
export type ProjectionRebuildRuntimeResultId = Brand<string, "ProjectionRebuildRuntimeResultId">;
export type ProjectionRebuildRuntimeFailureId = Brand<string, "ProjectionRebuildRuntimeFailureId">;
export type ExternalPersistenceBoundaryId = Brand<string, "ExternalPersistenceBoundaryId">;
export type ExternalPersistenceBoundaryRequestId = Brand<string, "ExternalPersistenceBoundaryRequestId">;
export type ExternalPersistenceBoundaryResultId = Brand<string, "ExternalPersistenceBoundaryResultId">;
export type ExternalPersistenceBoundaryFailureId = Brand<string, "ExternalPersistenceBoundaryFailureId">;
export type ExternalPersistenceEvidenceExportId = Brand<string, "ExternalPersistenceEvidenceExportId">;

export enum RecoveryEvidenceCategory {
  AppendEvidence = "append_evidence",
  SnapshotEvidence = "snapshot_evidence"
}

export enum RecoveryIntegrityFailureCode {
  InvalidAppendEvidenceStructure = "invalid_append_evidence_structure",
  InvalidSnapshotEvidenceStructure = "invalid_snapshot_evidence_structure",
  NonMonotonicEventPosition = "non_monotonic_event_position",
  AggregateVersionDiscontinuity = "aggregate_version_discontinuity",
  CorruptedAppendRecord = "corrupted_append_record",
  CorruptedSnapshotRecord = "corrupted_snapshot_record",
  SnapshotAheadOfCommittedEventPosition = "snapshot_ahead_of_committed_event_position",
  InvalidEventOrdering = "invalid_event_ordering"
}

export enum CorruptionDetectionReason {
  MalformedAppendRecord = "malformed_append_record",
  MalformedSnapshotRecord = "malformed_snapshot_record",
  AppendRecordMissingIdentity = "append_record_missing_identity",
  AppendRecordMissingEventPayload = "append_record_missing_event_payload",
  SnapshotRecordMissingAggregateIdentity = "snapshot_record_missing_aggregate_identity",
  SnapshotRecordMissingCapturedPosition = "snapshot_record_missing_captured_position",
  InvalidJsonlAppendLine = "invalid_jsonl_append_line",
  InvalidJsonlSnapshotLine = "invalid_jsonl_snapshot_line",
  DuplicateEventPosition = "duplicate_event_position",
  BackwardEventPosition = "backward_event_position",
  AggregateVersionGap = "aggregate_version_gap",
  SnapshotAheadOfCommittedAppendPosition = "snapshot_ahead_of_committed_append_position",
  SnapshotAggregateMismatch = "snapshot_aggregate_mismatch"
}

export enum ExternalPersistenceFailureCategory {
  StaleExpectedAggregateVersion = "stale_expected_aggregate_version",
  WriteFailure = "write_failure",
  Conflict = "conflict",
  CorruptedEvidence = "corrupted_evidence",
  OrderingViolation = "ordering_violation",
  SnapshotAuthorityAttempt = "snapshot_authority_attempt",
  ProjectionAuthorityAttempt = "projection_authority_attempt"
}

export interface PersistenceAuthorityGuarantee {
  readonly guaranteeId: PersistenceAuthorityGuaranteeId;
  readonly persistenceStoresEvents: true;
  readonly persistenceDefinesTruth: false;
  readonly replayAuthoritySupersedesStoredSnapshots: true;
  readonly snapshotsAuthoritative: false;
  readonly checkpointsReplayAidsOnly: true;
  readonly eventMeaningReinterpretationForbidden: true;
  readonly persistenceFailuresMayNotSilentlyMutateState: true;
  readonly deterministicReadOrderingRequired: true;
  readonly schemaVersion: SchemaVersion;
}

export interface PersistenceBoundaryFailureRef {
  readonly failureId: PersistenceBoundaryFailureId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly occurredAt: Timestamp;
  readonly message: string;
  readonly staleAppend: boolean;
  readonly conflict: ConcurrencyConflictRef | null;
  readonly explicitFailure: true;
  readonly stateMutated: false;
  readonly eventsEmitted: false;
  readonly eventMeaningReinterpreted: false;
  readonly schemaVersion: SchemaVersion;
}

export interface EventAppendRequest {
  readonly requestId: EventAppendRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly expectedAggregateVersion: ExpectedAggregateVersion;
  readonly observedAggregateVersion: ObservedAggregateVersion;
  readonly concurrencyCheck: AppendConcurrencyCheck;
  readonly events: readonly AxTagEvent[];
  readonly authorityGuarantee: PersistenceAuthorityGuarantee;
  readonly mustRequireExpectedAggregateVersion: true;
  readonly eventMeaningReinterpretationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface EventAppendResult {
  readonly resultId: EventAppendResultId;
  readonly request: EventAppendRequest;
  readonly accepted: boolean;
  readonly appendedEvents: readonly EventPersistenceEnvelope[];
  readonly stream: AggregateEventStreamRef;
  readonly aggregateVersionAfterAppend: AggregateVersion;
  readonly failure: PersistenceBoundaryFailureRef | null;
  readonly staleAppendsFailExplicitly: true;
  readonly deterministicStreamOrderingPreserved: true;
  readonly rejectedAppendEmitsEvents: false;
  readonly schemaVersion: SchemaVersion;
}

export interface EventStreamReadRequest {
  readonly requestId: EventStreamReadRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly fromSequenceNumber: EventSequenceNumber;
  readonly throughSequenceNumber: EventSequenceNumber;
  readonly fromStorePosition: EventStorePosition;
  readonly deterministicOrderingRequired: true;
  readonly schemaVersion: SchemaVersion;
}

export interface EventStreamReadResult {
  readonly resultId: EventStreamReadResultId;
  readonly request: EventStreamReadRequest;
  readonly events: readonly EventPersistenceEnvelope[];
  readonly deterministicOrderingPreserved: true;
  readonly eventMeaningReinterpreted: false;
  readonly failure: PersistenceBoundaryFailureRef | null;
  readonly schemaVersion: SchemaVersion;
}

export interface SnapshotPersistRequest {
  readonly requestId: SnapshotPersistRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly snapshot: AxTagAggregateSnapshot;
  readonly replayProof: ReplayDeterminismProofRef;
  readonly optional: true;
  readonly authoritative: false;
  readonly schemaVersion: SchemaVersion;
}

export interface SnapshotPersistResult {
  readonly resultId: SnapshotPersistResultId;
  readonly request: SnapshotPersistRequest;
  readonly snapshot: SnapshotRef | null;
  readonly accepted: boolean;
  readonly authoritative: false;
  readonly replayAuthoritySupersedesStoredSnapshot: true;
  readonly failure: PersistenceBoundaryFailureRef | null;
  readonly schemaVersion: SchemaVersion;
}

export interface SnapshotLoadRequest {
  readonly requestId: SnapshotLoadRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly optional: true;
  readonly schemaVersion: SchemaVersion;
}

export interface SnapshotLoadResult {
  readonly resultId: SnapshotLoadResultId;
  readonly request: SnapshotLoadRequest;
  readonly snapshot: SnapshotRef | null;
  readonly found: boolean;
  readonly authoritative: false;
  readonly replayAuthoritySupersedesLoadedSnapshot: true;
  readonly failure: PersistenceBoundaryFailureRef | null;
  readonly schemaVersion: SchemaVersion;
}

export interface ReplayCheckpointPersistRequest {
  readonly requestId: ReplayCheckpointPersistRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly checkpoint: ReplayCheckpointRef;
  readonly replayAidOnly: true;
  readonly authoritative: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ReplayCheckpointLoadRequest {
  readonly requestId: ReplayCheckpointLoadRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly replayAidOnly: true;
  readonly authoritative: false;
  readonly schemaVersion: SchemaVersion;
}

export interface FileBackedAppendRecordRef {
  readonly recordId: FileBackedAppendRecordId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly fileRef: LocalAppendFileRef;
  readonly eventEnvelope: EventPersistenceEnvelope;
  readonly sequenceNumber: EventSequenceNumber;
  readonly storePosition: EventStorePosition;
  readonly deterministicOrderingPreserved: true;
  readonly eventMeaningReinterpreted: false;
  readonly appendOnly: true;
  readonly schemaVersion: SchemaVersion;
}

export interface FileBackedInvalidRecordRef {
  readonly invalidRecordId: FileBackedInvalidRecordId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly fileRef: LocalAppendFileRef;
  readonly detectedAt: Timestamp;
  readonly explicitFailure: true;
  readonly recoveryMaySkipRecordSilently: false;
  readonly eventMeaningReinterpreted: false;
  readonly stateMutated: false;
  readonly schemaVersion: SchemaVersion;
}

export interface FileBackedReloadRef {
  readonly reloadId: FileBackedReloadId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly fileRef: LocalAppendFileRef;
  readonly reloadedRecords: readonly FileBackedAppendRecordRef[];
  readonly invalidRecord: FileBackedInvalidRecordRef | null;
  readonly deterministicOrderingPreserved: true;
  readonly monotonicPositionsPreserved: true;
  readonly replayReconstructsIdenticalState: true;
  readonly recoveryMaySkipInvalidRecordsSilently: false;
  readonly schemaVersion: SchemaVersion;
}

export interface FileBackedAppendBoundary {
  readonly boundaryId: FileBackedAppendBoundaryId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly fileRef: LocalAppendFileRef;
  readonly authorityGuarantee: PersistenceAuthorityGuarantee;
  readonly appendRequest: EventAppendRequest;
  readonly appendResult: EventAppendResult;
  readonly reload: FileBackedReloadRef;
  readonly snapshotsAuthoritative: false;
  readonly replayAuthoritySupersedesStoredSnapshots: true;
  readonly fileStorageDefinesTruth: false;
  readonly runtimeOwnsMeaning: true;
  readonly persistenceStoresEvidence: true;
  readonly replayProvesTruth: true;
  readonly eventMeaningReinterpretationForbidden: true;
  readonly rejectedAppendWritesRecords: false;
  readonly schemaVersion: SchemaVersion;
}

export interface FileBackedSnapshotRecordRef {
  readonly recordId: FileBackedSnapshotRecordId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly fileRef: LocalSnapshotFileRef;
  readonly snapshot: SnapshotRef;
  readonly capturedThroughSequenceNumber: EventSequenceNumber;
  readonly capturedThroughStorePosition: EventStorePosition;
  readonly capturedThroughAggregateVersion: AggregateVersion;
  readonly replayProof: ReplayDeterminismProofRef;
  readonly authoritative: false;
  readonly rebuildableFromEvents: true;
  readonly matchesReplayAtCapturedPosition: true;
  readonly eventMeaningReinterpreted: false;
  readonly schemaVersion: SchemaVersion;
}

export interface FileBackedInvalidSnapshotRecordRef {
  readonly invalidRecordId: FileBackedInvalidSnapshotRecordId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly fileRef: LocalSnapshotFileRef;
  readonly detectedAt: Timestamp;
  readonly explicitFailure: true;
  readonly recoveryMaySkipRecordSilently: false;
  readonly eventStreamMutated: false;
  readonly eventMeaningReinterpreted: false;
  readonly schemaVersion: SchemaVersion;
}

export interface FileBackedSnapshotReloadRef {
  readonly reloadId: FileBackedSnapshotReloadId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly fileRef: LocalSnapshotFileRef;
  readonly loadedSnapshot: FileBackedSnapshotRecordRef | null;
  readonly invalidRecord: FileBackedInvalidSnapshotRecordRef | null;
  readonly authoritative: false;
  readonly replayAuthoritySupersedesLoadedSnapshot: true;
  readonly recoveryMaySkipInvalidRecordsSilently: false;
  readonly schemaVersion: SchemaVersion;
}

export interface FileBackedSnapshotBoundary {
  readonly boundaryId: FileBackedSnapshotBoundaryId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly fileRef: LocalSnapshotFileRef;
  readonly authorityGuarantee: PersistenceAuthorityGuarantee;
  readonly persistRequest: SnapshotPersistRequest;
  readonly persistResult: SnapshotPersistResult;
  readonly loadRequest: SnapshotLoadRequest;
  readonly loadResult: SnapshotLoadResult;
  readonly reload: FileBackedSnapshotReloadRef;
  readonly eventStream: AggregateEventStreamRef;
  readonly snapshotPositionMayExceedCommittedEventPosition: false;
  readonly snapshotMayOverrideNewerCommittedEvents: false;
  readonly replayAuthoritySupersedesStaleSnapshot: true;
  readonly persistenceStoresEvidence: true;
  readonly eventsAuthoritative: true;
  readonly replayProvesTruth: true;
  readonly eventMeaningReinterpretationForbidden: true;
  readonly snapshotFailureMutatesEventStream: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ColdStartReplayRestorationFailureRef {
  readonly failureId: ColdStartReplayRestorationFailureId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly occurredAt: Timestamp;
  readonly invalidEventRecord: FileBackedInvalidRecordRef | null;
  readonly invalidSnapshotRecord: FileBackedInvalidSnapshotRecordRef | null;
  readonly snapshotAheadOfCommittedEvents: boolean;
  readonly explicitFailure: true;
  readonly appendEvidenceMutated: false;
  readonly eventMeaningReinterpreted: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ColdStartReplayRestorationRequest {
  readonly requestId: ColdStartReplayRestorationRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly appendFileRef: LocalAppendFileRef;
  readonly snapshotFileRef: LocalSnapshotFileRef | null;
  readonly authorityGuarantee: PersistenceAuthorityGuarantee;
  readonly snapshotsMayAccelerateRestoration: true;
  readonly snapshotsDefineTruth: false;
  readonly eventsAuthoritative: true;
  readonly replayProvesTruth: true;
  readonly schemaVersion: SchemaVersion;
}

export interface ColdStartReplayRestorationResult {
  readonly resultId: ColdStartReplayRestorationResultId;
  readonly request: ColdStartReplayRestorationRequest;
  readonly restored: boolean;
  readonly aggregateState: AxTagAggregateSnapshot | null;
  readonly restoredThroughAggregateVersion: AggregateVersion;
  readonly committedEventStream: AggregateEventStreamRef;
  readonly usedSnapshot: SnapshotRef | null;
  readonly snapshotUsedOnlyAsAcceleration: true;
  readonly deterministicReplayStateMatched: true;
  readonly eventOrderingPreserved: true;
  readonly appendEvidenceMutated: false;
  readonly eventMeaningReinterpreted: false;
  readonly failure: ColdStartReplayRestorationFailureRef | null;
  readonly schemaVersion: SchemaVersion;
}

export interface ColdStartReplayRestorationBoundary {
  readonly boundaryId: ColdStartReplayRestorationBoundaryId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly request: ColdStartReplayRestorationRequest;
  readonly result: ColdStartReplayRestorationResult;
  readonly appendReload: FileBackedReloadRef;
  readonly snapshotReload: FileBackedSnapshotReloadRef | null;
  readonly coldStartLoadsCommittedEventEvidence: true;
  readonly stateEqualsDeterministicReplayState: true;
  readonly aggregateVersionRestoredFromCommittedEvents: true;
  readonly staleSnapshotMayNotOverrideNewerEvents: true;
  readonly snapshotAheadOfCommittedEventsFailsExplicitly: true;
  readonly invalidEvidenceMayNotBeSkippedSilently: true;
  readonly appendEvidenceMutated: false;
  readonly eventMeaningReinterpretationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface RecoveryIntegrityValidationFailureRef {
  readonly failureId: RecoveryIntegrityValidationFailureId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly occurredAt: Timestamp;
  readonly evidenceCategory: RecoveryEvidenceCategory;
  readonly failureCode: RecoveryIntegrityFailureCode;
  readonly appendRecord: FileBackedAppendRecordRef | null;
  readonly snapshotRecord: FileBackedSnapshotRecordRef | null;
  readonly explicitFailure: true;
  readonly recoveryMaySkipInvalidRecordsSilently: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly eventMeaningReinterpreted: false;
  readonly replaySemanticsAltered: false;
  readonly schemaVersion: SchemaVersion;
}

export interface RecoveryIntegrityValidationRequest {
  readonly requestId: RecoveryIntegrityValidationRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly appendFileRef: LocalAppendFileRef;
  readonly snapshotFileRef: LocalSnapshotFileRef | null;
  readonly authorityGuarantee: PersistenceAuthorityGuarantee;
  readonly validateAppendEvidenceBeforeRestoration: true;
  readonly validateSnapshotEvidenceBeforeRestoration: true;
  readonly validationReinterpretsEvents: false;
  readonly validationRepairsEvidenceSilently: false;
  readonly replayRemainsAuthoritative: true;
  readonly snapshotsDefineTruth: false;
  readonly schemaVersion: SchemaVersion;
}

export interface RecoveryIntegrityValidationResult {
  readonly resultId: RecoveryIntegrityValidationResultId;
  readonly request: RecoveryIntegrityValidationRequest;
  readonly valid: boolean;
  readonly failures: readonly RecoveryIntegrityValidationFailureRef[];
  readonly appendEvidenceValidated: true;
  readonly snapshotEvidenceValidated: boolean;
  readonly monotonicEventPositionsPreserved: boolean;
  readonly aggregateVersionsContinuous: boolean;
  readonly snapshotPositionNotAheadOfCommittedEvents: boolean;
  readonly eventOrderingValid: boolean;
  readonly invalidRecordsSkippedSilently: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly deterministicForIdenticalEvidenceInput: true;
  readonly eventMeaningReinterpreted: false;
  readonly replaySemanticsAltered: false;
  readonly schemaVersion: SchemaVersion;
}

export interface RecoveryIntegrityValidationBoundary {
  readonly boundaryId: RecoveryIntegrityValidationBoundaryId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly request: RecoveryIntegrityValidationRequest;
  readonly result: RecoveryIntegrityValidationResult;
  readonly appendReload: FileBackedReloadRef;
  readonly snapshotReload: FileBackedSnapshotReloadRef | null;
  readonly validatesEvidenceIntegrityOnly: true;
  readonly validatesBeforeRestoration: true;
  readonly validationMayRepairEvidenceSilently: false;
  readonly replayAuthorityPreserved: true;
  readonly snapshotsAuthoritative: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly eventMeaningReinterpretationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface CorruptionDetectionFindingRef {
  readonly findingId: CorruptionDetectionFindingId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly detectedAt: Timestamp;
  readonly evidenceCategory: RecoveryEvidenceCategory;
  readonly corruptionReason: CorruptionDetectionReason;
  readonly explicitCorruptionDetection: true;
  readonly evidenceSkippedSilently: false;
  readonly evidenceRepairedSilently: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly eventMeaningReinterpreted: false;
  readonly replaySemanticsAltered: false;
  readonly schemaVersion: SchemaVersion;
}

export interface CorruptionDetectionRequest {
  readonly requestId: CorruptionDetectionRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly appendFileRef: LocalAppendFileRef;
  readonly snapshotFileRef: LocalSnapshotFileRef | null;
  readonly authorityGuarantee: PersistenceAuthorityGuarantee;
  readonly classifiesEvidenceFailure: true;
  readonly repairsEvidence: false;
  readonly skipsEvidence: false;
  readonly reinterpretsEventMeaning: false;
  readonly replayAuthoritativeOnlyForValidCommittedEvidence: true;
  readonly snapshotsDefineTruth: false;
  readonly schemaVersion: SchemaVersion;
}

export interface CorruptionDetectionResult {
  readonly resultId: CorruptionDetectionResultId;
  readonly request: CorruptionDetectionRequest;
  readonly corrupted: boolean;
  readonly findings: readonly CorruptionDetectionFindingRef[];
  readonly appendEvidenceChecked: true;
  readonly snapshotEvidenceChecked: boolean;
  readonly deterministicForIdenticalEvidenceInput: true;
  readonly corruptedRecordsSkippedSilently: false;
  readonly evidenceRepairedSilently: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly eventMeaningReinterpreted: false;
  readonly replaySemanticsAltered: false;
  readonly replayAuthoritativeOnlyForValidCommittedEvidence: true;
  readonly schemaVersion: SchemaVersion;
}

export interface CorruptionDetectionBoundary {
  readonly boundaryId: CorruptionDetectionBoundaryId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly request: CorruptionDetectionRequest;
  readonly result: CorruptionDetectionResult;
  readonly detectsBeforeRestoration: true;
  readonly classifiesEvidenceFailureOnly: true;
  readonly detectionMayRepairEvidenceSilently: false;
  readonly detectionMaySkipEvidenceSilently: false;
  readonly replayAuthorityPreserved: true;
  readonly snapshotsAuthoritative: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly eventMeaningReinterpretationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface ProjectionRebuildRuntimeFailureRef {
  readonly failureId: ProjectionRebuildRuntimeFailureId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly occurredAt: Timestamp;
  readonly evidenceCategory: RecoveryEvidenceCategory;
  readonly invalidAppendRecord: FileBackedInvalidRecordRef | null;
  readonly invalidSnapshotRecord: FileBackedInvalidSnapshotRecordRef | null;
  readonly snapshotAheadOfCommittedAppendPosition: boolean;
  readonly explicitFailure: true;
  readonly invalidRecordsSkippedSilently: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly projectionAuthoritative: false;
  readonly eventMeaningReinterpreted: false;
  readonly replaySemanticsAltered: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ProjectionRebuildRuntimeRequest {
  readonly requestId: ProjectionRebuildRuntimeRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly appendFileRef: LocalAppendFileRef;
  readonly snapshotFileRef: LocalSnapshotFileRef | null;
  readonly projection: ProjectionRef;
  readonly authorityGuarantee: PersistenceAuthorityGuarantee;
  readonly rebuildFromCommittedAppendEvidence: true;
  readonly replayOnlyRebuildSupported: true;
  readonly snapshotAssistanceOptional: true;
  readonly projectionsConvenienceOnly: true;
  readonly replayRemainsAuthoritative: true;
  readonly projectionsDefineTruth: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ProjectionRebuildRuntimeResult {
  readonly resultId: ProjectionRebuildRuntimeResultId;
  readonly request: ProjectionRebuildRuntimeRequest;
  readonly rebuilt: boolean;
  readonly projection: ProjectionRef;
  readonly rebuiltProjectionIdentity: ProjectionRef;
  readonly rebuiltFromReplayOnly: boolean;
  readonly snapshotAssisted: boolean;
  readonly replayOnlyProjectionStateMatched: true;
  readonly deterministicEventOrderingPreserved: true;
  readonly aggregateOrderingPreserved: true;
  readonly repeatableForIdenticalEvidenceInput: true;
  readonly missingProjectionTolerated: true;
  readonly invalidRecordsSkippedSilently: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly projectionAuthoritative: false;
  readonly projectionMayBecomeSystemOfRecord: false;
  readonly eventMeaningReinterpreted: false;
  readonly replaySemanticsAltered: false;
  readonly failure: ProjectionRebuildRuntimeFailureRef | null;
  readonly schemaVersion: SchemaVersion;
}

export interface ProjectionRebuildRuntimeBoundary {
  readonly boundaryId: ProjectionRebuildRuntimeBoundaryId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly request: ProjectionRebuildRuntimeRequest;
  readonly result: ProjectionRebuildRuntimeResult;
  readonly appendReload: FileBackedReloadRef;
  readonly snapshotReload: FileBackedSnapshotReloadRef | null;
  readonly rebuildsStrictlyFromCommittedAppendEvidence: true;
  readonly rebuildMayBeDiscardedAndRepeated: true;
  readonly replayAuthorityPreserved: true;
  readonly projectionsConvenienceOnly: true;
  readonly projectionsAuthoritative: false;
  readonly projectionMutationOfEvidenceForbidden: true;
  readonly eventMeaningReinterpretationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface ExternalPersistenceBoundaryFailureRef {
  readonly failureId: ExternalPersistenceBoundaryFailureId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly occurredAt: Timestamp;
  readonly failureCategory: ExternalPersistenceFailureCategory;
  readonly explicitFailure: true;
  readonly failedWriteRetriedSilently: false;
  readonly conflictMergedSilently: false;
  readonly committedEvidenceMutated: false;
  readonly eventPayloadReinterpreted: false;
  readonly snapshotPromotedToAuthority: false;
  readonly projectionAuthorityIntroduced: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ExternalPersistenceEvidenceExportRef {
  readonly exportId: ExternalPersistenceEvidenceExportId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly events: readonly EventPersistenceEnvelope[];
  readonly replayCompatible: true;
  readonly deterministicOrderingPreserved: true;
  readonly monotonicEventPositionsPreserved: true;
  readonly eventPayloadsReinterpreted: false;
  readonly committedEvidenceMutatedDuringExport: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ExternalPersistenceBoundaryRequest {
  readonly requestId: ExternalPersistenceBoundaryRequestId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly authorityGuarantee: PersistenceAuthorityGuarantee;
  readonly evidenceOnly: true;
  readonly engineAgnostic: true;
  readonly engineSpecificBehaviorRequired: false;
  readonly appendOnlyEventSemanticsRequired: true;
  readonly deterministicOrderingRequired: true;
  readonly replayCompatibleEvidenceExportRequired: true;
  readonly projectionAuthorityForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface ExternalPersistenceBoundaryResult {
  readonly resultId: ExternalPersistenceBoundaryResultId;
  readonly request: ExternalPersistenceBoundaryRequest;
  readonly accepted: boolean;
  readonly evidenceExport: ExternalPersistenceEvidenceExportRef | null;
  readonly failures: readonly ExternalPersistenceBoundaryFailureRef[];
  readonly externalPersistenceEvidenceOnly: true;
  readonly appendOnlyEventSemanticsPreserved: true;
  readonly deterministicOrderingPreserved: true;
  readonly staleExpectedAggregateVersionsRejected: true;
  readonly failedWritesRetriedSilently: false;
  readonly conflictsMergedSilently: false;
  readonly eventPayloadsReinterpreted: false;
  readonly snapshotsPromotedToAuthority: false;
  readonly explicitFailureCategoriesExposed: true;
  readonly replayCompatibleEvidenceExportSupported: true;
  readonly engineSpecificBehaviorRequired: false;
  readonly engineAgnostic: true;
  readonly projectionAuthorityIntroduced: false;
  readonly committedEvidenceMutatedDuringReads: false;
  readonly monotonicEventPositionsPreserved: true;
  readonly corruptedEvidenceFailsExplicitly: true;
  readonly replaySemanticsAltered: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ExternalPersistenceBoundary {
  readonly boundaryId: ExternalPersistenceBoundaryId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly request: ExternalPersistenceBoundaryRequest;
  readonly result: ExternalPersistenceBoundaryResult;
  readonly runtimeOwnsMeaning: true;
  readonly persistenceStoresEvidence: true;
  readonly replayProvesTruth: true;
  readonly externalPersistenceDefinesTruth: false;
  readonly eventAuthorityPreserved: true;
  readonly replayAuthorityPreserved: true;
  readonly appendOnlyEventSemanticsPreserved: true;
  readonly deterministicOrderingPreserved: true;
  readonly snapshotAuthorityForbidden: true;
  readonly projectionAuthorityForbidden: true;
  readonly eventPayloadReinterpretationForbidden: true;
  readonly committedEvidenceMutationDuringReadsForbidden: true;
  readonly schemaVersion: SchemaVersion;
}
