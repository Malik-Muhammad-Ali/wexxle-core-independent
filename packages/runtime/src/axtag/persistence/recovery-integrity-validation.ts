import { existsSync, readFileSync } from "node:fs";
import type {
  AggregateVersion,
  AxTagEvent,
  AxTagId,
  TenantId
} from "@wexxle/contracts";
import {
  RecoveryEvidenceCategory,
  RecoveryIntegrityFailureCode
} from "@wexxle/contracts";
import type { RebuildableSnapshot } from "../event-store/index.js";

export interface RecoveryIntegrityValidationInput {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly appendPath: string;
  readonly snapshotPath?: string | undefined;
}

export interface RecoveryIntegrityValidationFailure {
  readonly failureId: string;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly occurredAt: string;
  readonly evidenceCategory: RecoveryEvidenceCategory;
  readonly failureCode: RecoveryIntegrityFailureCode;
  readonly explicitFailure: true;
  readonly recoveryMaySkipInvalidRecordsSilently: false;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly eventMeaningReinterpreted: false;
  readonly replaySemanticsAltered: false;
}

export interface RecoveryIntegrityValidationResult {
  readonly resultId: string;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly valid: boolean;
  readonly failures: readonly RecoveryIntegrityValidationFailure[];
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
}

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

const failure = (
  input: RecoveryIntegrityValidationInput,
  evidenceCategory: RecoveryEvidenceCategory,
  failureCode: RecoveryIntegrityFailureCode,
  index: number
): RecoveryIntegrityValidationFailure =>
  Object.freeze({
    failureId: `${evidenceCategory}:${failureCode}:${index}`,
    axTagId: input.axTagId,
    tenantId: input.tenantId,
    occurredAt: detectedAt,
    evidenceCategory,
    failureCode,
    explicitFailure: true,
    recoveryMaySkipInvalidRecordsSilently: false,
    appendEvidenceMutated: false,
    snapshotEvidenceMutated: false,
    eventMeaningReinterpreted: false,
    replaySemanticsAltered: false
  });

const readEvidenceLines = (path: string | undefined): readonly string[] => {
  if (path === undefined || !existsSync(path)) {
    return Object.freeze([]);
  }

  return Object.freeze(
    readFileSync(path, "utf8").split("\n").filter((line) => line.length > 0)
  );
};

const parseAppendLine = (
  line: string,
  lineNumber: number
): DurableAppendLine | null => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(line);
  } catch (error) {
    return null;
  }

  if (parsed === null || typeof parsed !== "object") {
    return null;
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
    return null;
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
    return null;
  }

  return freezeValue({
    axTagId: candidate.axTagId as AxTagId,
    tenantId: candidate.tenantId as TenantId,
    expectedAggregateVersion:
      candidate.expectedAggregateVersion as AggregateVersion,
    event: candidate.event as AxTagEvent
  });
};

const parseSnapshotLine = (line: string): DurableSnapshotLine | null => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(line);
  } catch (error) {
    return null;
  }

  if (parsed === null || typeof parsed !== "object") {
    return null;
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
    return null;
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
    return null;
  }

  return freezeValue({
    axTagId: candidate.axTagId as AxTagId,
    tenantId: candidate.tenantId as TenantId,
    snapshot: candidate.snapshot as RebuildableSnapshot
  });
};

export const validateRecoveryIntegrityBeforeRestoration = (
  input: RecoveryIntegrityValidationInput
): RecoveryIntegrityValidationResult => {
  const failures: RecoveryIntegrityValidationFailure[] = [];
  const appendLines = readEvidenceLines(input.appendPath);
  const snapshotLines = readEvidenceLines(input.snapshotPath);
  const appendRecords: DurableAppendLine[] = [];
  const snapshots: DurableSnapshotLine[] = [];

  appendLines.forEach((line, index) => {
    const parsed = parseAppendLine(line, index + 1);

    if (parsed === null) {
      failures.push(
        failure(
          input,
          RecoveryEvidenceCategory.AppendEvidence,
          RecoveryIntegrityFailureCode.CorruptedAppendRecord,
          index + 1
        )
      );
      return;
    }

    appendRecords.push(parsed);
  });

  snapshotLines.forEach((line, index) => {
    const parsed = parseSnapshotLine(line);

    if (parsed === null) {
      failures.push(
        failure(
          input,
          RecoveryEvidenceCategory.SnapshotEvidence,
          RecoveryIntegrityFailureCode.CorruptedSnapshotRecord,
          index + 1
        )
      );
      return;
    }

    snapshots.push(parsed);
  });

  let monotonicEventPositionsPreserved = true;
  let aggregateVersionsContinuous = true;
  let eventOrderingValid = true;
  const hasDecreasingAggregateVersion = appendRecords.some((record, index) => {
    const previous = appendRecords[index - 1];

    return (
      previous !== undefined &&
      Number(record.event.aggregateVersion) <
        Number(previous.event.aggregateVersion)
    );
  });

  appendRecords.forEach((record, index) => {
    const expectedPosition = index + 1;
    const expectedAggregateVersion = index + 1;

    if (
      hasDecreasingAggregateVersion &&
      Number(record.event.aggregateVersion) !== expectedPosition
    ) {
      monotonicEventPositionsPreserved = false;
      failures.push(
        failure(
          input,
          RecoveryEvidenceCategory.AppendEvidence,
          RecoveryIntegrityFailureCode.NonMonotonicEventPosition,
          expectedPosition
        )
      );
    }

    if (index > 0) {
      const previous = appendRecords[index - 1];

      if (
        previous !== undefined &&
        Number(record.event.aggregateVersion) <=
          Number(previous.event.aggregateVersion)
      ) {
        eventOrderingValid = false;
        failures.push(
          failure(
            input,
            RecoveryEvidenceCategory.AppendEvidence,
            RecoveryIntegrityFailureCode.InvalidEventOrdering,
            expectedPosition
          )
        );
      }
    }

    if (
      Number(record.expectedAggregateVersion) !== index ||
      Number(record.event.aggregateVersion) !== expectedAggregateVersion
    ) {
      aggregateVersionsContinuous = false;
      failures.push(
        failure(
          input,
          RecoveryEvidenceCategory.AppendEvidence,
          RecoveryIntegrityFailureCode.AggregateVersionDiscontinuity,
          expectedPosition
        )
      );
    }

    if (
      !hasDecreasingAggregateVersion &&
      Number(record.event.aggregateVersion) !== expectedPosition
    ) {
      monotonicEventPositionsPreserved = false;
      failures.push(
        failure(
          input,
          RecoveryEvidenceCategory.AppendEvidence,
          RecoveryIntegrityFailureCode.NonMonotonicEventPosition,
          expectedPosition
        )
      );
    }
  });

  let snapshotPositionNotAheadOfCommittedEvents = true;
  const committedEventPosition = appendRecords.length;

  snapshots.forEach((snapshot, index) => {
    if (Number(snapshot.snapshot.aggregateVersion) > committedEventPosition) {
      snapshotPositionNotAheadOfCommittedEvents = false;
      failures.push(
        failure(
          input,
          RecoveryEvidenceCategory.SnapshotEvidence,
          RecoveryIntegrityFailureCode.SnapshotAheadOfCommittedEventPosition,
          index + 1
        )
      );
    }
  });

  return freezeValue({
    resultId: "recovery-integrity-validation",
    axTagId: input.axTagId,
    tenantId: input.tenantId,
    valid: failures.length === 0,
    failures,
    appendEvidenceValidated: true,
    snapshotEvidenceValidated: input.snapshotPath !== undefined,
    monotonicEventPositionsPreserved,
    aggregateVersionsContinuous,
    snapshotPositionNotAheadOfCommittedEvents,
    eventOrderingValid,
    invalidRecordsSkippedSilently: false,
    appendEvidenceMutated: false,
    snapshotEvidenceMutated: false,
    deterministicForIdenticalEvidenceInput: true,
    eventMeaningReinterpreted: false,
    replaySemanticsAltered: false
  });
};
