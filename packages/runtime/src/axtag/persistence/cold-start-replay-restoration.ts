import type {
  AxTagEvent,
  AxTagId,
  TenantId
} from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import { replayAxTagAggregateFromEvents } from "../replay/index.js";
import { createFileBackedAppendAdapter } from "./file-backed-append-adapter.js";

export interface ColdStartReplayRestorationInput {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly appendPath: string;
  readonly snapshotPath?: string | undefined;
}

export interface ColdStartReplayRestorationResult {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly events: readonly AxTagEvent[];
  readonly aggregate: AxTagAggregateState;
  readonly snapshotAuthoritative: false;
  readonly replayAuthoritySupersedesSnapshot: true;
  readonly appendEvidenceMutated: false;
  readonly eventMeaningReinterpreted: false;
}

export const restoreAxTagFromColdStart = (
  input: ColdStartReplayRestorationInput
): ColdStartReplayRestorationResult => {
  const adapter = createFileBackedAppendAdapter({
    appendPath: input.appendPath,
    snapshotPath: input.snapshotPath
  });
  const stream = adapter.readEventStream(input.axTagId, input.tenantId);
  const snapshot = adapter.loadSnapshot(input.axTagId, input.tenantId).snapshot;

  if (
    snapshot !== null &&
    Number(snapshot.aggregateVersion) > stream.events.length
  ) {
    throw new Error("InvalidSnapshotRecord:AheadOfCommittedEvents");
  }

  return Object.freeze({
    axTagId: input.axTagId,
    tenantId: input.tenantId,
    events: stream.events,
    aggregate: replayAxTagAggregateFromEvents(stream.events),
    snapshotAuthoritative: false,
    replayAuthoritySupersedesSnapshot: true,
    appendEvidenceMutated: false,
    eventMeaningReinterpreted: false
  });
};
