import type { AxTagAggregateSnapshot } from "../aggregate/index.js";
import type { AxTagEvent } from "../events/index.js";
import type { AxTagId, Brand, EventId, TenantId, Timestamp } from "../core/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";

export type EventStorePosition = Brand<number, "EventStorePosition">;
export type EventSequenceNumber = Brand<number, "EventSequenceNumber">;
export type AggregateEventStreamId = Brand<string, "AggregateEventStreamId">;
export type EventCommitId = Brand<string, "EventCommitId">;
export type SnapshotId = Brand<string, "SnapshotId">;
export type ProjectionId = Brand<string, "ProjectionId">;
export type ReplayCheckpointId = Brand<string, "ReplayCheckpointId">;

export interface AggregateEventStreamRef {
  readonly streamId: AggregateEventStreamId;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly appendOnly: true;
  readonly eventsAuthoritative: true;
  readonly mutationForbidden: true;
  readonly deletionForbidden: true;
  readonly currentAggregateVersion: AggregateVersion;
  readonly lastSequenceNumber: EventSequenceNumber;
  readonly lastStorePosition: EventStorePosition;
  readonly schemaVersion: SchemaVersion;
}

export interface EventCommitRef {
  readonly commitId: EventCommitId;
  readonly stream: AggregateEventStreamRef;
  readonly firstSequenceNumber: EventSequenceNumber;
  readonly lastSequenceNumber: EventSequenceNumber;
  readonly firstStorePosition: EventStorePosition;
  readonly lastStorePosition: EventStorePosition;
  readonly committedAt: Timestamp;
  readonly eventIds: readonly EventId[];
  readonly deterministicOrdering: true;
  readonly appendOnly: true;
  readonly mutationForbidden: true;
  readonly deletionForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface EventPersistenceEnvelope<TEvent extends AxTagEvent = AxTagEvent> {
  readonly event: TEvent;
  readonly stream: AggregateEventStreamRef;
  readonly commit: EventCommitRef;
  readonly sequenceNumber: EventSequenceNumber;
  readonly storePosition: EventStorePosition;
  readonly aggregateVersion: AggregateVersion;
  readonly eventsAuthoritative: true;
  readonly deterministicOrdering: true;
  readonly mutationForbidden: true;
  readonly deletionForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface SnapshotRef {
  readonly snapshotId: SnapshotId;
  readonly stream: AggregateEventStreamRef;
  readonly aggregateVersion: AggregateVersion;
  readonly capturedAtSequenceNumber: EventSequenceNumber;
  readonly capturedAtStorePosition: EventStorePosition;
  readonly snapshot: AxTagAggregateSnapshot;
  readonly rebuildableFromEvents: true;
  readonly authoritative: false;
  readonly schemaVersion: SchemaVersion;
}

export interface ProjectionRef {
  readonly projectionId: ProjectionId;
  readonly name: string;
  readonly stream: AggregateEventStreamRef;
  readonly builtThroughSequenceNumber: EventSequenceNumber;
  readonly builtThroughStorePosition: EventStorePosition;
  readonly authoritative: false;
  readonly mayMutateAggregateTruth: false;
  readonly rebuildableFromEvents: true;
  readonly schemaVersion: SchemaVersion;
}

export interface ReplayCheckpointRef {
  readonly checkpointId: ReplayCheckpointId;
  readonly stream: AggregateEventStreamRef;
  readonly replayedThroughSequenceNumber: EventSequenceNumber;
  readonly replayedThroughStorePosition: EventStorePosition;
  readonly replayedThroughAggregateVersion: AggregateVersion;
  readonly deterministicReplayRequired: true;
  readonly reconstructsIdenticalAggregateState: true;
  readonly eventsAuthoritative: true;
  readonly snapshotsRebuildable: true;
  readonly projectionsAuthoritative: false;
  readonly projectionMutationForbidden: true;
  readonly schemaVersion: SchemaVersion;
}
