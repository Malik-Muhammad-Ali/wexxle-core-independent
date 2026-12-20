import type { AxTagAttachmentRef } from "../attachments/index.js";
import type { AxTagIdentity } from "../axtag/index.js";
import type {
  ActorId,
  AxTagId,
  Brand,
  CommandId,
  EventId,
  TenantId,
  Timestamp,
  TraceId
} from "../core/index.js";
import type {
  AxTagEventType,
  EventProducer,
  LifecycleState,
  Visibility
} from "../enums/index.js";
import type { SingleParentLineage } from "../lineage/index.js";
import type { OwnershipTransferRecord } from "../ownership/index.js";
import type { AxTagSpatialBinding } from "../spatial/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import type { VisibilityTransitionRequest } from "../visibility/index.js";

export type EventSchemaEvolutionPolicyId = Brand<string, "EventSchemaEvolutionPolicyId">;
export type EventSchemaVersionRefId = Brand<string, "EventSchemaVersionRefId">;
export type EventAliasRefId = Brand<string, "EventAliasRefId">;
export type EventSchemaEvolutionFailureId = Brand<string, "EventSchemaEvolutionFailureId">;

export enum EventSchemaChangeKind {
  Additive = "additive",
  Breaking = "breaking",
  Deprecation = "deprecation",
  Alias = "alias",
  InterpretationChange = "interpretation_change"
}

export enum EventSchemaEvolutionFailureCode {
  UnknownEventVersion = "unknown_event_version",
  SilentEventMigrationAttempted = "silent_event_migration_attempted",
  EventMeaningRewriteAttempted = "event_meaning_rewrite_attempted",
  CommittedEvidenceMutationAttempted = "committed_evidence_mutation_attempted",
  SnapshotInvalidationRequired = "snapshot_invalidation_required"
}

export interface BaseAxTagEvent<TEventType extends AxTagEventType> {
  readonly eventId: EventId;
  readonly tenantId: TenantId;
  readonly actorId: ActorId;
  readonly axTagId: AxTagId;
  readonly traceId: TraceId;
  readonly eventType: TEventType;
  readonly eventProducer: EventProducer;
  readonly causationCommandId: CommandId;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
  readonly occurredAt: Timestamp;
  readonly lifecycleState: LifecycleState;
  readonly visibility: Visibility;
}

export interface AxTagCreatedEvent
  extends BaseAxTagEvent<AxTagEventType.AxTagCreated> {
  readonly identity: AxTagIdentity;
}

export interface QuickTagCapturedEvent
  extends BaseAxTagEvent<AxTagEventType.QuickTagCaptured> {
  readonly identity: AxTagIdentity;
}

export interface AttachmentAddedEvent
  extends BaseAxTagEvent<AxTagEventType.AttachmentAdded> {
  readonly attachmentRef: AxTagAttachmentRef;
}

export interface SpatialUpdatedEvent
  extends BaseAxTagEvent<AxTagEventType.SpatialUpdated> {
  readonly spatialBinding: AxTagSpatialBinding;
}

export interface VisibilityTransitionRequestedEvent
  extends BaseAxTagEvent<AxTagEventType.VisibilityTransitionRequested> {
  readonly transitionRequest: VisibilityTransitionRequest;
}

export interface LifecycleTransitionedEvent
  extends BaseAxTagEvent<AxTagEventType.LifecycleTransitioned> {
  readonly from: LifecycleState;
  readonly to: LifecycleState;
}

export interface OwnershipTransferredEvent
  extends BaseAxTagEvent<AxTagEventType.OwnershipTransferred> {
  readonly transfer: OwnershipTransferRecord;
}

export interface AxTagDuplicatedEvent
  extends BaseAxTagEvent<AxTagEventType.AxTagDuplicated> {
  readonly sourceAxTagId: AxTagId;
  readonly duplicateAxTagId: AxTagId;
}

export interface AxTagReparentedEvent
  extends BaseAxTagEvent<AxTagEventType.AxTagReparented> {
  readonly lineage: SingleParentLineage;
}

export interface AxTagRecycledEvent
  extends BaseAxTagEvent<AxTagEventType.AxTagRecycled> {
  readonly from: LifecycleState;
  readonly to: LifecycleState.Recycled;
}

export type AxTagEvent =
  | AxTagCreatedEvent
  | QuickTagCapturedEvent
  | AttachmentAddedEvent
  | SpatialUpdatedEvent
  | VisibilityTransitionRequestedEvent
  | LifecycleTransitionedEvent
  | OwnershipTransferredEvent
  | AxTagDuplicatedEvent
  | AxTagReparentedEvent
  | AxTagRecycledEvent;

export interface EventSchemaVersionRef {
  readonly versionRefId: EventSchemaVersionRefId;
  readonly eventType: AxTagEventType;
  readonly schemaVersion: SchemaVersion;
  readonly deprecated: boolean;
  readonly replayable: true;
  readonly committedEvidenceImmutable: true;
  readonly eventMeaningRewritten: false;
}

export interface EventAliasRef {
  readonly aliasId: EventAliasRefId;
  readonly eventType: AxTagEventType;
  readonly alias: string;
  readonly targetVersion: EventSchemaVersionRef;
  readonly meaningChangedByAlias: false;
  readonly replayCompatible: true;
}

export interface EventSchemaEvolutionFailureRef {
  readonly failureId: EventSchemaEvolutionFailureId;
  readonly eventType: AxTagEventType;
  readonly failureCode: EventSchemaEvolutionFailureCode;
  readonly explicitFailure: true;
  readonly committedEvidenceMutated: false;
  readonly eventMeaningRewritten: false;
  readonly silentMigrationDuringReplay: false;
  readonly schemaVersion: SchemaVersion;
}

export interface EventSchemaEvolutionPolicy {
  readonly policyId: EventSchemaEvolutionPolicyId;
  readonly eventType: AxTagEventType;
  readonly currentVersion: EventSchemaVersionRef;
  readonly supportedVersions: readonly EventSchemaVersionRef[];
  readonly aliases: readonly EventAliasRef[];
  readonly allowedChangeKinds: readonly EventSchemaChangeKind[];
  readonly failures: readonly EventSchemaEvolutionFailureRef[];
  readonly existingCommittedEventsImmutable: true;
  readonly eventMeaningCanBeRewritten: false;
  readonly newEventFieldsAdditiveByDefault: true;
  readonly breakingChangesRequireNewEventVersion: true;
  readonly replayCompatibleWithCommittedEvidence: true;
  readonly deprecatedEventsRemainReplayable: true;
  readonly eventAliasesMayChangeMeaning: false;
  readonly snapshotInvalidationRequiredWhenInterpretationChanges: true;
  readonly projectionRebuildToleratesVersionedEventHistory: true;
  readonly unknownEventVersionsFailExplicitly: true;
  readonly silentEventMigrationDuringReplay: false;
  readonly schemaEvolutionMutatesCommittedEvidence: false;
  readonly schemaVersion: SchemaVersion;
}
