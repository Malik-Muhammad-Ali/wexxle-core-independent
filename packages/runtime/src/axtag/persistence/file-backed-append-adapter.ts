import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import type {
  AggregateVersion,
  AxTagEvent,
  AxTagId,
  TenantId
} from "@wexxle/contracts";
import type {
  InMemoryEventAppendAccepted,
  InMemoryEventAppendRejected,
  InMemoryEventAppendRequest,
  InMemoryEventAppendResult,
  InMemoryEventStreamReadResult,
  InMemoryPersistenceAdapter,
  InMemoryPersistenceBoundaryFailure,
  InMemoryReplayCheckpointLoadResult,
  InMemoryReplayCheckpointPersistResult,
  InMemorySnapshotLoadResult,
  InMemorySnapshotPersistResult,
  PersistenceBoundaryFailureCode
} from "./in-memory-persistence-adapter.js";
import type { RebuildableSnapshot } from "../event-store/index.js";
import {
  createInMemoryPersistenceAdapter
} from "./in-memory-persistence-adapter.js";

export interface FileBackedAppendAdapterInput {
  readonly appendPath: string;
  readonly snapshotPath?: string | undefined;
}

export type FileBackedAppendAdapter = InMemoryPersistenceAdapter;

interface DurableAppendLine {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly expectedAggregateVersion: AggregateVersion;
  readonly event: AxTagEvent;
}

interface DurableSnapshotLine {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly snapshot: RebuildableSnapshot;
}

const toAggregateVersion = (value: number): AggregateVersion =>
  value as AggregateVersion;

const cloneValue = <TValue>(value: TValue): TValue =>
  JSON.parse(JSON.stringify(value)) as TValue;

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

const cloneEvent = (event: AxTagEvent): AxTagEvent =>
  freezeValue(cloneValue(event));

const cloneSnapshot = (snapshot: RebuildableSnapshot): RebuildableSnapshot =>
  freezeValue(cloneValue(snapshot));

const createFailure = (
  axTagId: AxTagId,
  expectedAggregateVersion: AggregateVersion,
  observedAggregateVersion: AggregateVersion,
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

const parseLine = (line: string, lineNumber: number): DurableAppendLine => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(line);
  } catch (error) {
    throw new Error(`InvalidAppendRecord:${lineNumber}`);
  }

  if (parsed === null || typeof parsed !== "object") {
    throw new Error(`InvalidAppendRecord:${lineNumber}`);
  }

  const candidate = parsed as {
    readonly axTagId?: unknown;
    readonly tenantId?: unknown;
    readonly expectedAggregateVersion?: unknown;
    readonly event?: unknown;
  };

  if (
    typeof candidate.axTagId !== "string" ||
    typeof candidate.tenantId !== "string" ||
    typeof candidate.expectedAggregateVersion !== "number" ||
    candidate.event === null ||
    typeof candidate.event !== "object"
  ) {
    throw new Error(`InvalidAppendRecord:${lineNumber}`);
  }

  const event = candidate.event as {
    readonly axTagId?: unknown;
    readonly tenantId?: unknown;
    readonly aggregateVersion?: unknown;
  };

  if (
    event.axTagId !== candidate.axTagId ||
    event.tenantId !== candidate.tenantId ||
    typeof event.aggregateVersion !== "number"
  ) {
    throw new Error(`InvalidAppendRecord:${lineNumber}`);
  }

  return Object.freeze({
    axTagId: candidate.axTagId as AxTagId,
    tenantId: candidate.tenantId as TenantId,
    expectedAggregateVersion:
      candidate.expectedAggregateVersion as AggregateVersion,
    event: freezeValue(candidate.event as AxTagEvent)
  });
};

const parseSnapshotLine = (
  line: string,
  lineNumber: number
): DurableSnapshotLine => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(line);
  } catch (error) {
    throw new Error(`InvalidSnapshotRecord:${lineNumber}`);
  }

  if (parsed === null || typeof parsed !== "object") {
    throw new Error(`InvalidSnapshotRecord:${lineNumber}`);
  }

  const candidate = parsed as {
    readonly axTagId?: unknown;
    readonly tenantId?: unknown;
    readonly snapshot?: unknown;
  };

  if (
    typeof candidate.axTagId !== "string" ||
    typeof candidate.tenantId !== "string" ||
    candidate.snapshot === null ||
    typeof candidate.snapshot !== "object"
  ) {
    throw new Error(`InvalidSnapshotRecord:${lineNumber}`);
  }

  const snapshot = candidate.snapshot as {
    readonly aggregateVersion?: unknown;
    readonly snapshot?: unknown;
    readonly sourceReplayHash?: unknown;
    readonly authoritative?: unknown;
    readonly rebuildableFromEvents?: unknown;
  };

  if (
    typeof snapshot.aggregateVersion !== "number" ||
    snapshot.snapshot === null ||
    typeof snapshot.snapshot !== "object" ||
    typeof snapshot.sourceReplayHash !== "string" ||
    snapshot.authoritative !== false ||
    snapshot.rebuildableFromEvents !== true
  ) {
    throw new Error(`InvalidSnapshotRecord:${lineNumber}`);
  }

  return Object.freeze({
    axTagId: candidate.axTagId as AxTagId,
    tenantId: candidate.tenantId as TenantId,
    snapshot: freezeValue(candidate.snapshot as RebuildableSnapshot)
  });
};

const readAppendLines = (appendPath: string): readonly DurableAppendLine[] => {
  if (!existsSync(appendPath)) {
    return Object.freeze([]);
  }

  const contents = readFileSync(appendPath, "utf8");
  const lines = contents.split("\n").filter((line) => line.length > 0);

  return Object.freeze(
    lines.map((line, index) => parseLine(line, index + 1))
  );
};

const appendLine = (appendPath: string, line: DurableAppendLine): void => {
  mkdirSync(dirname(appendPath), { recursive: true });
  appendFileSync(appendPath, `${JSON.stringify(line)}\n`, "utf8");
};

const readSnapshotLines = (
  snapshotPath: string
): readonly DurableSnapshotLine[] => {
  if (!existsSync(snapshotPath)) {
    return Object.freeze([]);
  }

  const contents = readFileSync(snapshotPath, "utf8");
  const lines = contents.split("\n").filter((line) => line.length > 0);

  return Object.freeze(
    lines.map((line, index) => parseSnapshotLine(line, index + 1))
  );
};

const appendSnapshotLine = (
  snapshotPath: string,
  line: DurableSnapshotLine
): void => {
  mkdirSync(dirname(snapshotPath), { recursive: true });
  appendFileSync(snapshotPath, `${JSON.stringify(line)}\n`, "utf8");
};

const hydrateAdapter = (appendPath: string): InMemoryPersistenceAdapter => {
  const adapter = createInMemoryPersistenceAdapter();

  for (const line of readAppendLines(appendPath)) {
    const result = adapter.appendEvents({
      axTagId: line.axTagId,
      tenantId: line.tenantId,
      expectedAggregateVersion: line.expectedAggregateVersion,
      events: [line.event]
    });

    if (result.status === "rejected") {
      throw new Error("InvalidAppendRecord:ordering");
    }
  }

  return adapter;
};

export const createFileBackedAppendAdapter = (
  input: FileBackedAppendAdapterInput
): FileBackedAppendAdapter => {
  const appendPath = input.appendPath;
  const snapshotPath = input.snapshotPath ?? `${input.appendPath}.snapshots`;

  return {
    appendEvents(request: InMemoryEventAppendRequest): InMemoryEventAppendResult {
      const adapter = hydrateAdapter(appendPath);
      const observedAggregateVersion = toAggregateVersion(
        adapter.readEventStream(request.axTagId, request.tenantId).events.length
      );

      if (request.expectedAggregateVersion !== observedAggregateVersion) {
        const rejected: InMemoryEventAppendRejected = Object.freeze({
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

        return rejected;
      }

      for (const [index, event] of request.events.entries()) {
        appendLine(appendPath, {
          axTagId: request.axTagId,
          tenantId: request.tenantId,
          expectedAggregateVersion: toAggregateVersion(
            Number(request.expectedAggregateVersion) + index
          ),
          event: cloneEvent(event)
        });
      }

      const reloaded = hydrateAdapter(appendPath);
      const stream = reloaded.readEventStream(request.axTagId, request.tenantId);
      const appendedRecords = stream.records.slice(
        stream.records.length - request.events.length
      );
      const result: InMemoryEventAppendAccepted = Object.freeze({
        status: "accepted",
        axTagId: request.axTagId,
        tenantId: request.tenantId,
        expectedAggregateVersion: request.expectedAggregateVersion,
        observedAggregateVersion,
        aggregateVersionAfterAppend: toAggregateVersion(stream.events.length),
        appendedRecords: Object.freeze(appendedRecords),
        deterministicOrderingPreserved: true,
        eventMeaningReinterpreted: false
      });

      return result;
    },
    readEventStream(
      axTagId: AxTagId,
      tenantId: TenantId
    ): InMemoryEventStreamReadResult {
      return hydrateAdapter(appendPath).readEventStream(axTagId, tenantId);
    },
    persistSnapshot(
      axTagId: AxTagId,
      tenantId: TenantId
    ): InMemorySnapshotPersistResult {
      readSnapshotLines(snapshotPath);
      const adapter = hydrateAdapter(appendPath);
      const result = adapter.persistSnapshot(axTagId, tenantId);
      const stream = adapter.readEventStream(axTagId, tenantId);

      if (Number(result.snapshot.aggregateVersion) > stream.events.length) {
        throw new Error("InvalidSnapshotRecord:position");
      }

      appendSnapshotLine(snapshotPath, {
        axTagId,
        tenantId: result.tenantId,
        snapshot: cloneSnapshot(result.snapshot)
      });

      return result;
    },
    loadSnapshot(
      axTagId: AxTagId,
      tenantId: TenantId
    ): InMemorySnapshotLoadResult {
      const snapshots = readSnapshotLines(snapshotPath).filter(
        (line) => line.axTagId === axTagId && line.tenantId === tenantId
      );
      const snapshot = snapshots.at(-1)?.snapshot ?? null;

      return Object.freeze({
        axTagId,
        tenantId,
        snapshot,
        found: snapshot !== null,
        authoritative: false,
        replayAuthoritySupersedesSnapshot: true
      });
    },
    persistReplayCheckpoint(
      axTagId: AxTagId,
      tenantId: TenantId
    ): InMemoryReplayCheckpointPersistResult {
      return hydrateAdapter(appendPath).persistReplayCheckpoint(axTagId, tenantId);
    },
    loadReplayCheckpoint(
      axTagId: AxTagId,
      tenantId: TenantId
    ): InMemoryReplayCheckpointLoadResult {
      return hydrateAdapter(appendPath).loadReplayCheckpoint(axTagId, tenantId);
    }
  };
};
