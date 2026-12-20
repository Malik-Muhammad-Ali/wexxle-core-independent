import { existsSync, readFileSync } from "node:fs";
import type {
  AggregateVersion,
  AxTagEvent,
  AxTagId,
  TenantId
} from "@wexxle/contracts";
import {
  CorruptionDetectionReason,
  RecoveryEvidenceCategory
} from "@wexxle/contracts";
import type { RebuildableSnapshot } from "../event-store/index.js";

export interface DurableEvidenceCorruptionDetectionInput {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly appendPath: string;
  readonly snapshotPath?: string | undefined;
}

export interface DurableEvidenceCorruptionFinding {
  readonly findingId: string;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly detectedAt: string;
  readonly evidenceCategory: RecoveryEvidenceCategory;
  readonly corruptionReason: CorruptionDetectionReason;
  readonly explicitCorruptionDetection: true;
  readonly evidenceSkippedSilently: false;
  readonly evidenceRepairedSilently: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly eventMeaningReinterpreted: false;
  readonly replaySemanticsAltered: false;
}

export interface DurableEvidenceCorruptionDetectionResult {
  readonly resultId: string;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly corrupted: boolean;
  readonly findings: readonly DurableEvidenceCorruptionFinding[];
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
}

interface DurableAppendRecord {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly expectedAggregateVersion: AggregateVersion;
  readonly event: AxTagEvent;
}

interface DurableSnapshotRecord {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly snapshot: RebuildableSnapshot;
}

const detectedAt = "1970-01-01T00:00:00.000Z";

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

const readEvidenceLines = (path: string | undefined): readonly string[] => {
  if (path === undefined || !existsSync(path)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    readFileSync(path, "utf8").split("\n").filter((line) => line.length > 0)
  );
};

const finding = (
  input: DurableEvidenceCorruptionDetectionInput,
  evidenceCategory: RecoveryEvidenceCategory,
  corruptionReason: CorruptionDetectionReason,
  index: number
): DurableEvidenceCorruptionFinding =>
  Object.freeze({
    findingId: `${evidenceCategory}:${corruptionReason}:${index}`,
    axTagId: input.axTagId,
    tenantId: input.tenantId,
    detectedAt,
    evidenceCategory,
    corruptionReason,
    explicitCorruptionDetection: true,
    evidenceSkippedSilently: false,
    evidenceRepairedSilently: false,
    appendEvidenceMutated: false,
    snapshotEvidenceMutated: false,
    eventMeaningReinterpreted: false,
    replaySemanticsAltered: false
  });

const hasObjectShape = (value: unknown): value is { readonly [key: string]: unknown } =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const parseAppendRecord = (
  line: string
): DurableAppendRecord | CorruptionDetectionReason => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(line);
  } catch (error) {
    return CorruptionDetectionReason.InvalidJsonlAppendLine;
  }

  if (!hasObjectShape(parsed)) {
    return CorruptionDetectionReason.MalformedAppendRecord;
  }

  if (typeof parsed.axTagId !== "string" || typeof parsed.tenantId !== "string") {
    return CorruptionDetectionReason.AppendRecordMissingIdentity;
  }

  if (!hasObjectShape(parsed.event)) {
    return CorruptionDetectionReason.AppendRecordMissingEventPayload;
  }

  if (typeof parsed.expectedAggregateVersion !== "number") {
    return CorruptionDetectionReason.MalformedAppendRecord;
  }

  const event = parsed.event;

  if (
    event.axTagId !== parsed.axTagId ||
    event.tenantId !== parsed.tenantId ||
    typeof event.aggregateVersion !== "number"
  ) {
    return CorruptionDetectionReason.MalformedAppendRecord;
  }

  return freezeValue({
    axTagId: parsed.axTagId as AxTagId,
    tenantId: parsed.tenantId as TenantId,
    expectedAggregateVersion: parsed.expectedAggregateVersion as AggregateVersion,
    event: event as unknown as AxTagEvent
  });
};

const parseSnapshotRecord = (
  line: string
): DurableSnapshotRecord | CorruptionDetectionReason => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(line);
  } catch (error) {
    return CorruptionDetectionReason.InvalidJsonlSnapshotLine;
  }

  if (!hasObjectShape(parsed)) {
    return CorruptionDetectionReason.MalformedSnapshotRecord;
  }

  if (typeof parsed.axTagId !== "string" || typeof parsed.tenantId !== "string") {
    return CorruptionDetectionReason.SnapshotRecordMissingAggregateIdentity;
  }

  if (!hasObjectShape(parsed.snapshot)) {
    return CorruptionDetectionReason.MalformedSnapshotRecord;
  }

  const snapshot = parsed.snapshot;

  if (typeof snapshot.aggregateVersion !== "number") {
    return CorruptionDetectionReason.SnapshotRecordMissingCapturedPosition;
  }

  if (
    !hasObjectShape(snapshot.snapshot) ||
    typeof snapshot.sourceReplayHash !== "string" ||
    snapshot.authoritative !== false ||
    snapshot.rebuildableFromEvents !== true
  ) {
    return CorruptionDetectionReason.MalformedSnapshotRecord;
  }

  return freezeValue({
    axTagId: parsed.axTagId as AxTagId,
    tenantId: parsed.tenantId as TenantId,
    snapshot: snapshot as unknown as RebuildableSnapshot
  });
};

export const detectDurableEvidenceCorruption = (
  input: DurableEvidenceCorruptionDetectionInput
): DurableEvidenceCorruptionDetectionResult => {
  const findings: DurableEvidenceCorruptionFinding[] = [];
  const appendRecords: DurableAppendRecord[] = [];
  const snapshotRecords: DurableSnapshotRecord[] = [];

  readEvidenceLines(input.appendPath).forEach((line, index) => {
    const parsed = parseAppendRecord(line);

    if (typeof parsed === "string") {
      findings.push(
        finding(input, RecoveryEvidenceCategory.AppendEvidence, parsed, index + 1)
      );
      return;
    }

    appendRecords.push(parsed);
  });

  readEvidenceLines(input.snapshotPath).forEach((line, index) => {
    const parsed = parseSnapshotRecord(line);

    if (typeof parsed === "string") {
      findings.push(
        finding(input, RecoveryEvidenceCategory.SnapshotEvidence, parsed, index + 1)
      );
      return;
    }

    snapshotRecords.push(parsed);
  });

  const seenEventPositions = new Set<number>();
  const hasBackwardEventPosition = appendRecords.some((record, index) => {
    const previous = appendRecords[index - 1];

    return (
      previous !== undefined &&
      Number(record.event.aggregateVersion) <
        Number(previous.event.aggregateVersion)
    );
  });

  appendRecords.forEach((record, index) => {
    const position = Number(record.event.aggregateVersion);
    const previous = appendRecords[index - 1];

    if (seenEventPositions.has(position)) {
      findings.push(
        finding(
          input,
          RecoveryEvidenceCategory.AppendEvidence,
          CorruptionDetectionReason.DuplicateEventPosition,
          index + 1
        )
      );
    }

    if (
      previous !== undefined &&
      position < Number(previous.event.aggregateVersion)
    ) {
      findings.push(
        finding(
          input,
          RecoveryEvidenceCategory.AppendEvidence,
          CorruptionDetectionReason.BackwardEventPosition,
          index + 1
        )
      );
    }

    if (
      !hasBackwardEventPosition &&
      (position > index + 1 || Number(record.expectedAggregateVersion) > index)
    ) {
      findings.push(
        finding(
          input,
          RecoveryEvidenceCategory.AppendEvidence,
          CorruptionDetectionReason.AggregateVersionGap,
          index + 1
        )
      );
    }

    seenEventPositions.add(position);
  });

  const committedAppendPosition = appendRecords.length;

  snapshotRecords.forEach((record, index) => {
    if (record.axTagId !== input.axTagId || record.tenantId !== input.tenantId) {
      findings.push(
        finding(
          input,
          RecoveryEvidenceCategory.SnapshotEvidence,
          CorruptionDetectionReason.SnapshotAggregateMismatch,
          index + 1
        )
      );
      return;
    }

    if (Number(record.snapshot.aggregateVersion) > committedAppendPosition) {
      findings.push(
        finding(
          input,
          RecoveryEvidenceCategory.SnapshotEvidence,
          CorruptionDetectionReason.SnapshotAheadOfCommittedAppendPosition,
          index + 1
        )
      );
    }
  });

  return freezeValue({
    resultId: "durable-evidence-corruption-detection",
    axTagId: input.axTagId,
    tenantId: input.tenantId,
    corrupted: findings.length > 0,
    findings,
    appendEvidenceChecked: true,
    snapshotEvidenceChecked: input.snapshotPath !== undefined,
    deterministicForIdenticalEvidenceInput: true,
    corruptedRecordsSkippedSilently: false,
    evidenceRepairedSilently: false,
    appendEvidenceMutated: false,
    snapshotEvidenceMutated: false,
    eventMeaningReinterpreted: false,
    replaySemanticsAltered: false,
    replayAuthoritativeOnlyForValidCommittedEvidence: true
  });
};
