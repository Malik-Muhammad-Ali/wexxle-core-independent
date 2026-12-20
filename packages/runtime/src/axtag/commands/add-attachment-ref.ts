import type {
  AddAttachmentRefCommand,
  AggregateVersion,
  AttachmentAddedEvent,
  AxTagEvent,
  EventId
} from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import {
  addAxTagAttachmentRef,
  proposeNextAggregateVersion
} from "../aggregate/index.js";
import type { CommandFailure } from "../errors/index.js";
import { replayAxTagAggregateFromEvents } from "../replay/index.js";

export interface HandleAddAttachmentRefInput {
  readonly command: AddAttachmentRefCommand;
  readonly events: readonly AxTagEvent[];
  readonly eventId: EventId;
}

export interface AddAttachmentRefAccepted {
  readonly status: "accepted";
  readonly command: AddAttachmentRefCommand;
  readonly expectedAggregateVersion: AggregateVersion;
  readonly proposedAggregateVersion: AggregateVersion;
  readonly event: AttachmentAddedEvent;
  readonly updatedSnapshot: AxTagAggregateState;
}

export interface AddAttachmentRefRejected {
  readonly status: "rejected";
  readonly command: AddAttachmentRefCommand;
  readonly failure: CommandFailure;
}

export type AddAttachmentRefResult =
  | AddAttachmentRefAccepted
  | AddAttachmentRefRejected;

export const handleAddAttachmentRef = (
  input: HandleAddAttachmentRefInput
): AddAttachmentRefResult => {
  const state = replayAxTagAggregateFromEvents(input.events);

  if (state.aggregateVersion === undefined) {
    return {
      status: "rejected",
      command: input.command,
      failure: {
        code: "AggregateNotFound",
        message: "AxTAG aggregate history is required for attachment mutation",
        commandId: input.command.commandId,
        axTagId: input.command.axTagId
      }
    };
  }

  const expectedAggregateVersion = state.aggregateVersion;
  const aggregateResult = addAxTagAttachmentRef({
    state,
    command: input.command,
    eventId: input.eventId
  });

  if (aggregateResult.status === "rejected") {
    return {
      status: "rejected",
      command: input.command,
      failure: aggregateResult.failure
    };
  }

  return {
    status: "accepted",
    command: input.command,
    expectedAggregateVersion,
    proposedAggregateVersion: proposeNextAggregateVersion(
      expectedAggregateVersion
    ),
    event: aggregateResult.event,
    updatedSnapshot: aggregateResult.updatedSnapshot
  };
};
