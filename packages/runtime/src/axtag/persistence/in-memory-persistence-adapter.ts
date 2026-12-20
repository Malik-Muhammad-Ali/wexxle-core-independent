import type {
  AggregateVersion,
  AxTagEvent,
  AxTagId,
  TenantId
} from "@wexxle/contracts";
import type {
  InMemoryAppendOnlyEventStore,
  InMemoryEventRecord,
  RebuildableSnapshot,
  ReplayCheckpoint
} from "../event-store/index.js";
import { createInMemoryAppendOnlyEventStore } from "../event-store/index.js";

export type PersistenceBoundaryFailureCode =
  | "StaleExpectedAggregateVersion"
  | "StreamNotFound"
  | "ArtifactNotFound";

export interface InMemoryPersistenceBoundaryFailure {
  readonly code: PersistenceBoundaryFailureCode;
  readonly axTagId: AxTagId;
  readonly expectedAggregateVersion?: AggregateVersion | undefined;
  readonly observedAggregateVersion?: AggregateVersion | undefined;
  readonly explicitFailure: true;
  readonly stateMutated: false;
  readonly eventsEmitted: false;
  readonly eventMeaningReinterpreted: false;
}

export interface InMemoryEventAppendRequest {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly expectedAggregateVersion: AggregateVersion;
  readonly events: readonly AxTagEvent[];
}

export interface InMemoryEventAppendAccepted {
  readonly status: "accepted";
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly expectedAggregateVersion: AggregateVersion;
  readonly observedAggregateVersion: AggregateVersion;
  readonly aggregateVersionAfterAppend: AggregateVersion;
  readonly appendedRecords: readonly InMemoryEventRecord[];
  readonly deterministicOrderingPreserved: true;
  readonly eventMeaningReinterpreted: false;
}

export interface InMemoryEventAppendRejected {
  readonly status: "rejected";
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly expectedAggregateVersion: AggregateVersion;
  readonly observedAggregateVersion: AggregateVersion;
  readonly failure: InMemoryPersistenceBoundaryFailure;
  readonly appendedRecords: readonly [];
  readonly staleAppendsFailExplicitly: true;
  readonly silentRetryForbidden: true;
  readonly silentMergeForbidden: true;
  readonly lastWriteWinsForbidden: true;
}

export type InMemoryEventAppendResult =
  | InMemoryEventAppendAccepted
  | InMemoryEventAppendRejected;

export interface InMemoryEventStreamReadResult {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly events: readonly AxTagEvent[];
  readonly records: readonly InMemoryEventRecord[];
  readonly deterministicOrderingPreserved: true;
  readonly eventMeaningReinterpreted: false;
}

export interface InMemorySnapshotPersistResult {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly snapshot: RebuildableSnapshot;
  readonly authoritative: false;
  readonly replayAuthoritySupersedesSnapshot: true;
}

export interface InMemorySnapshotLoadResult {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly snapshot: RebuildableSnapshot | null;
  readonly found: boolean;
  readonly authoritative: false;
  readonly replayAuthoritySupersedesSnapshot: true;
}

export interface InMemoryReplayCheckpointPersistResult {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly checkpoint: ReplayCheckpoint;
  readonly replayAidOnly: true;
  readonly authoritative: false;
}

export interface InMemoryReplayCheckpointLoadResult {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly checkpoint: ReplayCheckpoint | null;
  readonly found: boolean;
  readonly replayAidOnly: true;
  readonly authoritative: false;
}

export interface InMemoryPersistenceAdapter {
  appendEvents(request: InMemoryEventAppendRequest): InMemoryEventAppendResult;
  readEventStream(
    axTagId: AxTagId,
    tenantId: TenantId
  ): InMemoryEventStreamReadResult;
  persistSnapshot(
    axTagId: AxTagId,
    tenantId: TenantId
  ): InMemorySnapshotPersistResult;
  loadSnapshot(
    axTagId: AxTagId,
    tenantId: TenantId
  ): InMemorySnapshotLoadResult;
  persistReplayCheckpoint(
    axTagId: AxTagId,
    tenantId: TenantId
  ): InMemoryReplayCheckpointPersistResult;
  loadReplayCheckpoint(
    axTagId: AxTagId,
    tenantId: TenantId
  ): InMemoryReplayCheckpointLoadResult;
}

interface StreamState {
  readonly tenantId: TenantId;
  readonly events: InMemoryAppendOnlyEventStore;
}

const toAggregateVersion = (value: number): AggregateVersion =>
  value as AggregateVersion;

const freezeValue = <TValue>(value: TValue): TValue => {
  if (value === null || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    for (const entry of value) {
      freezeValue(entry);
    }

    return Object.freeze(value);
  }

  for (const entry of Object.values(value as { readonly [key: string]: unknown })) {
    freezeValue(entry);
  }

  return Object.freeze(value);
};

const createFailure = (
  axTagId: AxTagId,
  expectedAggregateVersion: AggregateVersion | undefined,
  observedAggregateVersion: AggregateVersion | undefined,
  code: PersistenceBoundaryFailureCode
): InMemoryPersistenceBoundaryFailure =>
  Object.freeze({
    code,
    axTagId,
    expectedAggregateVersion,
    observedAggregateVersion,
    explicitFailure: true,
    stateMutated: false,
    eventsEmitted: false,
    eventMeaningReinterpreted: false
  });

export const createInMemoryPersistenceAdapter =
  (): InMemoryPersistenceAdapter => {
    const streams = new Map<AxTagId, StreamState>();
    const snapshots = new Map<AxTagId, RebuildableSnapshot>();
    const checkpoints = new Map<AxTagId, ReplayCheckpoint>();

    const getOrCreateStream = (
      axTagId: AxTagId,
      tenantId: TenantId
    ): StreamState => {
      const existing = streams.get(axTagId);

      if (existing !== undefined) {
        return existing;
      }

      const created: StreamState = {
        tenantId,
        events: createInMemoryAppendOnlyEventStore()
      };

      streams.set(axTagId, created);

      return created;
    };

    const getStream = (axTagId: AxTagId): StreamState | undefined =>
      streams.get(axTagId);

    const currentVersion = (stream: StreamState): AggregateVersion =>
      toAggregateVersion(stream.events.readAggregateStream().length);

    return {
      appendEvents(request: InMemoryEventAppendRequest): InMemoryEventAppendResult {
        const stream = getOrCreateStream(request.axTagId, request.tenantId);
        const observedAggregateVersion = currentVersion(stream);

        if (request.expectedAggregateVersion !== observedAggregateVersion) {
          return Object.freeze({
            status: "rejected",
            axTagId: request.axTagId,
            tenantId: request.tenantId,
            expectedAggregateVersion: request.expectedAggregateVersion,
            observedAggregateVersion,
            failure: createFailure(
              request.axTagId,
              request.expectedAggregateVersion,
              observedAggregateVersion,
              "StaleExpectedAggregateVersion"
            ),
            appendedRecords: [] as readonly [],
            staleAppendsFailExplicitly: true,
            silentRetryForbidden: true,
            silentMergeForbidden: true,
            lastWriteWinsForbidden: true
          });
        }

        const appendedRecords = request.events.map((event) =>
          stream.events.append(event)
        );

        return Object.freeze({
          status: "accepted",
          axTagId: request.axTagId,
          tenantId: request.tenantId,
          expectedAggregateVersion: request.expectedAggregateVersion,
          observedAggregateVersion,
          aggregateVersionAfterAppend: currentVersion(stream),
          appendedRecords: Object.freeze(appendedRecords),
          deterministicOrderingPreserved: true,
          eventMeaningReinterpreted: false
        });
      },
      readEventStream(
        axTagId: AxTagId,
        tenantId: TenantId
      ): InMemoryEventStreamReadResult {
        const stream = getOrCreateStream(axTagId, tenantId);

        return Object.freeze({
          axTagId,
          tenantId: stream.tenantId,
          events: stream.events.readAggregateStream(),
          records: stream.events.readEventRecords(),
          deterministicOrderingPreserved: true,
          eventMeaningReinterpreted: false
        });
      },
      persistSnapshot(
        axTagId: AxTagId,
        tenantId: TenantId
      ): InMemorySnapshotPersistResult {
        const stream = getOrCreateStream(axTagId, tenantId);
        const snapshot = stream.events.rebuildSnapshot();

        snapshots.set(axTagId, snapshot);

        return Object.freeze({
          axTagId,
          tenantId: stream.tenantId,
          snapshot,
          authoritative: false,
          replayAuthoritySupersedesSnapshot: true
        });
      },
      loadSnapshot(
        axTagId: AxTagId,
        tenantId: TenantId
      ): InMemorySnapshotLoadResult {
        const snapshot = snapshots.get(axTagId);

        return Object.freeze({
          axTagId,
          tenantId,
          snapshot: snapshot === undefined ? null : snapshot,
          found: snapshot !== undefined,
          authoritative: false,
          replayAuthoritySupersedesSnapshot: true
        });
      },
      persistReplayCheckpoint(
        axTagId: AxTagId,
        tenantId: TenantId
      ): InMemoryReplayCheckpointPersistResult {
        const stream = getOrCreateStream(axTagId, tenantId);
        const checkpoint = stream.events.createReplayCheckpoint();

        checkpoints.set(axTagId, checkpoint);

        return Object.freeze({
          axTagId,
          tenantId: stream.tenantId,
          checkpoint,
          replayAidOnly: true,
          authoritative: false
        });
      },
      loadReplayCheckpoint(
        axTagId: AxTagId,
        tenantId: TenantId
      ): InMemoryReplayCheckpointLoadResult {
        const checkpoint = checkpoints.get(axTagId);

        return Object.freeze({
          axTagId,
          tenantId,
          checkpoint: checkpoint === undefined ? null : checkpoint,
          found: checkpoint !== undefined,
          replayAidOnly: true,
          authoritative: false
        });
      }
    };
  };
