import type { AxTagAggregateSnapshot } from "../aggregate/index.js";
import type { AxTagEvent } from "../events/index.js";
import type {
  AggregateEventStreamRef,
  EventSequenceNumber,
  EventStorePosition,
  ProjectionRef,
  SnapshotRef
} from "../event-store/index.js";
import type { Brand, TenantId, Timestamp } from "../core/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";

export type ReplayDeterminismProofId = Brand<string, "ReplayDeterminismProofId">;
export type SnapshotGenerationId = Brand<string, "SnapshotGenerationId">;
export type SnapshotReplayHash = Brand<string, "SnapshotReplayHash">;
export type AggregateReplayVersion = Brand<number, "AggregateReplayVersion">;
export type ProjectionRebuildId = Brand<string, "ProjectionRebuildId">;
export type ReplayWindowId = Brand<string, "ReplayWindowId">;

export enum ReplayIntegrityStatus {
  Valid = "valid",
  InvalidSnapshot = "invalid_snapshot",
  OrderingMismatch = "ordering_mismatch",
  HashMismatch = "hash_mismatch",
  StateMismatch = "state_mismatch"
}

export enum SnapshotInvalidationReason {
  ReplayHashMismatch = "replay_hash_mismatch",
  ReplayOrderingChanged = "replay_ordering_changed",
  AggregateStateMismatch = "aggregate_state_mismatch",
  SnapshotSchemaSuperseded = "snapshot_schema_superseded",
  ExplicitIntegrityFailure = "explicit_integrity_failure"
}

export interface ReplayWindowRef {
  readonly replayWindowId: ReplayWindowId;
  readonly stream: AggregateEventStreamRef;
  readonly fromSequenceNumber: EventSequenceNumber;
  readonly throughSequenceNumber: EventSequenceNumber;
  readonly fromStorePosition: EventStorePosition;
  readonly throughStorePosition: EventStorePosition;
  readonly stableOrderingRequired: true;
  readonly deterministicReplayRequired: true;
  readonly schemaVersion: SchemaVersion;
}

export interface ReplayDeterminismProofRef {
  readonly proofId: ReplayDeterminismProofId;
  readonly tenantId: TenantId;
  readonly stream: AggregateEventStreamRef;
  readonly replayWindow: ReplayWindowRef;
  readonly aggregateReplayVersion: AggregateReplayVersion;
  readonly replayHash: SnapshotReplayHash;
  readonly reconstructedAggregateVersion: AggregateVersion;
  readonly reconstructedSnapshot: AxTagAggregateSnapshot;
  readonly replayedEvents: readonly AxTagEvent[];
  readonly replayIntegrityStatus: ReplayIntegrityStatus;
  readonly reconstructsIdenticalAggregateState: true;
  readonly replayHashReproducible: true;
  readonly stableOrderingRequired: true;
  readonly explicitIntegrityFailureRequired: true;
  readonly schemaVersion: SchemaVersion;
}

export interface SnapshotGenerationRef {
  readonly snapshotGenerationId: SnapshotGenerationId;
  readonly snapshot: SnapshotRef;
  readonly sourceReplayWindow: ReplayWindowRef;
  readonly sourceReplayHash: SnapshotReplayHash;
  readonly generatedAt: Timestamp;
  readonly aggregateReplayVersion: AggregateReplayVersion;
  readonly deterministicReplayArtifactOnly: true;
  readonly mayBeDeletedAndRebuilt: true;
  readonly authoritative: false;
  readonly invalidSnapshotsAuthoritative: false;
  readonly invalidationReason: SnapshotInvalidationReason | null;
  readonly replayIntegrityStatus: ReplayIntegrityStatus;
  readonly schemaVersion: SchemaVersion;
}

export interface ProjectionRebuildRef {
  readonly projectionRebuildId: ProjectionRebuildId;
  readonly projection: ProjectionRef;
  readonly sourceReplayWindow: ReplayWindowRef;
  readonly sourceReplayHash: SnapshotReplayHash;
  readonly aggregateReplayVersion: AggregateReplayVersion;
  readonly rebuiltFromReplayAuthority: true;
  readonly authoritative: false;
  readonly mayMutateAggregateTruth: false;
  readonly replayIntegrityStatus: ReplayIntegrityStatus;
  readonly schemaVersion: SchemaVersion;
}
