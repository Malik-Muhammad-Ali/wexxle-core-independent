import type {
  AggregateEventStreamRef,
  EventSequenceNumber,
  EventStorePosition
} from "../event-store/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import type { AxTagId, Brand, CommandId, TenantId, Timestamp } from "../core/index.js";

export type ExpectedAggregateVersion = Brand<number, "ExpectedAggregateVersion">;
export type ObservedAggregateVersion = Brand<number, "ObservedAggregateVersion">;
export type ConcurrencyConflictId = Brand<string, "ConcurrencyConflictId">;
export type StaleCommandRejectionId = Brand<string, "StaleCommandRejectionId">;
export type AggregateVersionMismatchId = Brand<string, "AggregateVersionMismatchId">;
export type CommandReadVersionId = Brand<string, "CommandReadVersionId">;

export enum ConcurrentAppendResolution {
  Accepted = "accepted",
  RejectedStaleExpectedVersion = "rejected_stale_expected_version",
  RejectedConcurrentAppendConflict = "rejected_concurrent_append_conflict"
}

export interface CommandReadVersionRef {
  readonly commandReadVersionId: CommandReadVersionId;
  readonly commandId: CommandId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly expectedAggregateVersion: ExpectedAggregateVersion;
  readonly observedAggregateVersion: ObservedAggregateVersion;
  readonly observedAt: Timestamp;
  readonly commandMustDeclareExpectedAggregateVersion: true;
  readonly schemaVersion: SchemaVersion;
}

export interface AggregateVersionMismatchRef {
  readonly mismatchId: AggregateVersionMismatchId;
  readonly commandId: CommandId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly expectedAggregateVersion: ExpectedAggregateVersion;
  readonly observedAggregateVersion: ObservedAggregateVersion;
  readonly currentAggregateVersion: AggregateVersion;
  readonly deterministicStreamOrderingPreserved: true;
  readonly replayAuthorityUnchanged: true;
  readonly schemaVersion: SchemaVersion;
}

export interface ConcurrencyConflictRef {
  readonly conflictId: ConcurrencyConflictId;
  readonly commandId: CommandId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly mismatch: AggregateVersionMismatchRef;
  readonly detectedAtSequenceNumber: EventSequenceNumber;
  readonly detectedAtStorePosition: EventStorePosition;
  readonly explicitConflict: true;
  readonly silentRetryForbidden: true;
  readonly silentMergeForbidden: true;
  readonly lastWriteWinsForbidden: true;
  readonly rejectedCommandsEmitEvents: false;
  readonly replayAuthorityUnchanged: true;
  readonly schemaVersion: SchemaVersion;
}

export interface StaleCommandRejectionRef {
  readonly staleCommandRejectionId: StaleCommandRejectionId;
  readonly commandReadVersion: CommandReadVersionRef;
  readonly conflict: ConcurrencyConflictRef;
  readonly rejectedAt: Timestamp;
  readonly resolution: ConcurrentAppendResolution.RejectedStaleExpectedVersion;
  readonly appendRejected: true;
  readonly eventsEmitted: false;
  readonly silentRetryForbidden: true;
  readonly silentMergeForbidden: true;
  readonly lastWriteWinsForbidden: true;
  readonly schemaVersion: SchemaVersion;
}

export interface AppendConcurrencyCheck {
  readonly commandId: CommandId;
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly stream: AggregateEventStreamRef;
  readonly commandReadVersion: CommandReadVersionRef;
  readonly expectedAggregateVersion: ExpectedAggregateVersion;
  readonly observedAggregateVersion: ObservedAggregateVersion;
  readonly appendMustRejectStaleExpectedVersion: true;
  readonly concurrentAppendConflictsExplicit: true;
  readonly silentRetryForbidden: true;
  readonly silentMergeForbidden: true;
  readonly lastWriteWinsForbidden: true;
  readonly replayAuthorityUnchanged: true;
  readonly deterministicStreamOrderingRequired: true;
  readonly rejectedCommandsEmitEvents: false;
  readonly resolution: ConcurrentAppendResolution;
  readonly conflict: ConcurrencyConflictRef | null;
  readonly staleCommandRejection: StaleCommandRejectionRef | null;
  readonly schemaVersion: SchemaVersion;
}
