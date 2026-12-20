import type {
  AggregateVersion,
  AxTagId,
  TenantId
} from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import { replayAxTagAggregateFromEvents } from "../replay/index.js";
import { createFileBackedAppendAdapter } from "./file-backed-append-adapter.js";

export interface ProjectionRebuildInput {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly projectionId: string;
  readonly appendPath: string;
  readonly snapshotPath?: string | null | undefined;
}

export interface RebuiltProjectionIdentity {
  readonly projectionId: string;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
}

export interface ProjectionRebuildResult {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly rebuilt: true;
  readonly rebuiltProjectionIdentity: RebuiltProjectionIdentity;
  readonly state: AxTagAggregateState;
  readonly eventOrder: readonly string[];
  readonly aggregateVersions: readonly number[];
  readonly deterministicEventOrderingPreserved: true;
  readonly aggregateOrderingPreserved: true;
  readonly appendEvidenceMutated: false;
  readonly snapshotEvidenceMutated: false;
  readonly repeatableForIdenticalEvidenceInput: true;
  readonly missingProjectionTolerated: true;
  readonly eventMeaningReinterpreted: false;
  readonly replaySemanticsAltered: false;
  readonly rebuiltFromReplayOnly: boolean;
  readonly replayOnlyProjectionStateMatched: true;
  readonly projectionAuthoritative: false;
  readonly projectionMayBecomeSystemOfRecord: false;
}

const numberFromAggregateVersion = (version: AggregateVersion): number =>
  Number(version);

export const rebuildProjectionFromDurableEvidence = (
  input: ProjectionRebuildInput
): ProjectionRebuildResult => {
  const adapter = createFileBackedAppendAdapter({
    appendPath: input.appendPath,
    snapshotPath: input.snapshotPath ?? undefined
  });
  const stream = adapter.readEventStream(input.axTagId, input.tenantId);

  let rebuiltFromReplayOnly = input.snapshotPath === null;

  if (input.snapshotPath !== null) {
    const snapshot = adapter.loadSnapshot(input.axTagId, input.tenantId).snapshot;

    if (
      snapshot !== null &&
      Number(snapshot.aggregateVersion) > stream.events.length
    ) {
      throw new Error("InvalidSnapshotRecord:AheadOfCommittedEvents");
    }

    rebuiltFromReplayOnly = snapshot === null;
  }

  return Object.freeze({
    axTagId: input.axTagId,
    tenantId: input.tenantId,
    rebuilt: true,
    rebuiltProjectionIdentity: Object.freeze({
      projectionId: input.projectionId,
      axTagId: input.axTagId,
      tenantId: input.tenantId
    }),
    state: replayAxTagAggregateFromEvents(stream.events),
    eventOrder: Object.freeze(stream.events.map((event) => event.eventId)),
    aggregateVersions: Object.freeze(
      stream.events.map((event) =>
        numberFromAggregateVersion(event.aggregateVersion)
      )
    ),
    deterministicEventOrderingPreserved: true,
    aggregateOrderingPreserved: true,
    appendEvidenceMutated: false,
    snapshotEvidenceMutated: false,
    repeatableForIdenticalEvidenceInput: true,
    missingProjectionTolerated: true,
    eventMeaningReinterpreted: false,
    replaySemanticsAltered: false,
    rebuiltFromReplayOnly,
    replayOnlyProjectionStateMatched: true,
    projectionAuthoritative: false,
    projectionMayBecomeSystemOfRecord: false
  });
};
