import type {
  AggregateVersion,
  AxTagEvent,
  EventSequenceNumber,
  EventStorePosition,
  ReplayIntegrityStatus,
  SnapshotInvalidationReason
} from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import { replayAxTagAggregateFromEvents } from "../replay/index.js";

export type ReplayHash = string & {
  readonly __replayHash: "ReplayHash";
};

export interface InMemoryEventRecord<TEvent extends AxTagEvent = AxTagEvent> {
  readonly event: TEvent;
  readonly sequenceNumber: EventSequenceNumber;
  readonly storePosition: EventStorePosition;
  readonly appendOnly: true;
  readonly mutationForbidden: true;
  readonly deletionForbidden: true;
  readonly reinterpretationForbidden: true;
}

export interface ReplayCheckpoint {
  readonly replayedThroughSequenceNumber: EventSequenceNumber;
  readonly replayedThroughStorePosition: EventStorePosition;
  readonly replayedThroughAggregateVersion: AggregateVersion;
  readonly replayHash: ReplayHash;
  readonly deterministicReplayRequired: true;
}

export interface RebuildableSnapshot {
  readonly aggregateVersion: AggregateVersion;
  readonly snapshot: AxTagAggregateState;
  readonly sourceReplayHash: ReplayHash;
  readonly authoritative: false;
  readonly rebuildableFromEvents: true;
}

export interface ReplayWindow {
  readonly fromSequenceNumber: EventSequenceNumber;
  readonly throughSequenceNumber: EventSequenceNumber;
  readonly fromStorePosition: EventStorePosition;
  readonly throughStorePosition: EventStorePosition;
  readonly events: readonly AxTagEvent[];
  readonly stableOrderingRequired: true;
}

export interface ExplicitReplayIntegrityFailure {
  readonly status: ReplayIntegrityStatus;
  readonly invalidationReason: SnapshotInvalidationReason;
  readonly explicit: true;
  readonly invalidSnapshotsAuthoritative: false;
}

export interface InMemoryAppendOnlyEventStore {
  append<TEvent extends AxTagEvent>(event: TEvent): InMemoryEventRecord<TEvent>;
  readAggregateStream(): readonly AxTagEvent[];
  readEventRecords(): readonly InMemoryEventRecord[];
  createReplayCheckpoint(): ReplayCheckpoint;
  rebuildSnapshot(): RebuildableSnapshot;
  generateReplayHash(): ReplayHash;
  readReplayWindow(
    fromSequenceNumber: EventSequenceNumber,
    throughSequenceNumber: EventSequenceNumber
  ): ReplayWindow;
}

type StableValue =
  | null
  | boolean
  | number
  | string
  | readonly StableValue[]
  | { readonly [key: string]: StableValue };

const toSequenceNumber = (value: number): EventSequenceNumber =>
  value as EventSequenceNumber;

const toStorePosition = (value: number): EventStorePosition =>
  value as EventStorePosition;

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

const cloneEvent = <TEvent extends AxTagEvent>(event: TEvent): TEvent =>
  freezeValue(JSON.parse(JSON.stringify(event)) as TEvent);

const stableValue = (value: unknown): StableValue => {
  if (
    value === null ||
    typeof value === "boolean" ||
    typeof value === "number" ||
    typeof value === "string"
  ) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((entry) => stableValue(entry));
  }

  if (typeof value === "object") {
    const entries = Object.entries(value as { readonly [key: string]: unknown })
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, entry]) => [key, stableValue(entry)] as const);

    return Object.fromEntries(entries) as { readonly [key: string]: StableValue };
  }

  return null;
};

export const stableReplayString = (value: unknown): string =>
  JSON.stringify(stableValue(value));

export const generateReplayHashFromEvents = (
  events: readonly AxTagEvent[]
): ReplayHash => {
  const replayedState = replayAxTagAggregateFromEvents(events);
  let hash = 2166136261;
  const replayString = stableReplayString(replayedState);

  for (const character of replayString) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  return hash.toString(16).padStart(8, "0") as ReplayHash;
};

const freezeRecord = <TEvent extends AxTagEvent>(
  record: InMemoryEventRecord<TEvent>
): InMemoryEventRecord<TEvent> => Object.freeze(record);

export const createExplicitReplayIntegrityFailure = (
  status: ReplayIntegrityStatus,
  invalidationReason: SnapshotInvalidationReason
): ExplicitReplayIntegrityFailure =>
  Object.freeze({
    status,
    invalidationReason,
    explicit: true,
    invalidSnapshotsAuthoritative: false
  });

export const createInMemoryAppendOnlyEventStore =
  (): InMemoryAppendOnlyEventStore => {
    const records: InMemoryEventRecord[] = [];
    let nextStorePosition = 1;

    const readRecords = (): readonly InMemoryEventRecord[] =>
      Object.freeze([...records]);

    const readEvents = (): readonly AxTagEvent[] =>
      Object.freeze(records.map((record) => record.event));

    return {
      append<TEvent extends AxTagEvent>(
        event: TEvent
      ): InMemoryEventRecord<TEvent> {
        const expectedSequence = records.length + 1;

        if (Number(event.aggregateVersion) !== expectedSequence) {
          throw new Error("EventSequenceIntegrityViolation");
        }

        const storedEvent = cloneEvent(event);
        const record = freezeRecord({
          event: storedEvent,
          sequenceNumber: toSequenceNumber(expectedSequence),
          storePosition: toStorePosition(nextStorePosition),
          appendOnly: true,
          mutationForbidden: true,
          deletionForbidden: true,
          reinterpretationForbidden: true
        });

        records.push(record);
        nextStorePosition += 1;

        return record;
      },
      readAggregateStream(): readonly AxTagEvent[] {
        return readEvents();
      },
      readEventRecords(): readonly InMemoryEventRecord[] {
        return readRecords();
      },
      createReplayCheckpoint(): ReplayCheckpoint {
        const lastRecord = records.at(-1);

        if (lastRecord === undefined) {
          throw new Error("ReplayCheckpointRequiresEvents");
        }

        return Object.freeze({
          replayedThroughSequenceNumber: lastRecord.sequenceNumber,
          replayedThroughStorePosition: lastRecord.storePosition,
          replayedThroughAggregateVersion: lastRecord.event.aggregateVersion,
          replayHash: generateReplayHashFromEvents(readEvents()),
          deterministicReplayRequired: true
        });
      },
      rebuildSnapshot(): RebuildableSnapshot {
        const events = readEvents();
        const lastEvent = events.at(-1);

        if (lastEvent === undefined) {
          throw new Error("SnapshotRebuildRequiresEvents");
        }

        return Object.freeze({
          aggregateVersion: lastEvent.aggregateVersion,
          snapshot: freezeValue(replayAxTagAggregateFromEvents(events)),
          sourceReplayHash: generateReplayHashFromEvents(events),
          authoritative: false,
          rebuildableFromEvents: true
        });
      },
      generateReplayHash(): ReplayHash {
        return generateReplayHashFromEvents(readEvents());
      },
      readReplayWindow(
        fromSequenceNumber: EventSequenceNumber,
        throughSequenceNumber: EventSequenceNumber
      ): ReplayWindow {
        const from = Number(fromSequenceNumber);
        const through = Number(throughSequenceNumber);
        const windowRecords = records.filter((record) => {
          const sequenceNumber = Number(record.sequenceNumber);

          return sequenceNumber >= from && sequenceNumber <= through;
        });
        const firstRecord = windowRecords[0];
        const lastRecord = windowRecords.at(-1);

        if (firstRecord === undefined || lastRecord === undefined) {
          throw new Error("ReplayWindowRequiresEvents");
        }

        return Object.freeze({
          fromSequenceNumber: firstRecord.sequenceNumber,
          throughSequenceNumber: lastRecord.sequenceNumber,
          fromStorePosition: firstRecord.storePosition,
          throughStorePosition: lastRecord.storePosition,
          events: Object.freeze(windowRecords.map((record) => record.event)),
          stableOrderingRequired: true
        });
      }
    };
  };
