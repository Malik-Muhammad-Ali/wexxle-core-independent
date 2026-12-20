import type {
  AggregateVersion,
  AxTagEvent,
  EventId,
  RequestVisibilityTransitionCommand,
  VisibilityTransitionRequestedEvent
} from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import {
  proposeNextAggregateVersion,
  requestAxTagVisibilityTransition
} from "../aggregate/index.js";
import type { CommandFailure } from "../errors/index.js";
import { replayAxTagAggregateFromEvents } from "../replay/index.js";

export interface HandleRequestVisibilityTransitionInput {
  readonly command: RequestVisibilityTransitionCommand;
  readonly events: readonly AxTagEvent[];
  readonly eventId: EventId;
}

export interface RequestVisibilityTransitionAccepted {
  readonly status: "accepted";
  readonly command: RequestVisibilityTransitionCommand;
  readonly expectedAggregateVersion: AggregateVersion;
  readonly proposedAggregateVersion: AggregateVersion;
  readonly event: VisibilityTransitionRequestedEvent;
  readonly updatedSnapshot: AxTagAggregateState;
}

export interface RequestVisibilityTransitionRejected {
  readonly status: "rejected";
  readonly command: RequestVisibilityTransitionCommand;
  readonly failure: CommandFailure;
}

export type RequestVisibilityTransitionResult =
  | RequestVisibilityTransitionAccepted
  | RequestVisibilityTransitionRejected;

export const handleRequestVisibilityTransition = (
  input: HandleRequestVisibilityTransitionInput
): RequestVisibilityTransitionResult => {
  const state = replayAxTagAggregateFromEvents(input.events);

  if (state.aggregateVersion === undefined) {
    return {
      status: "rejected",
      command: input.command,
      failure: {
        code: "AggregateNotFound",
        message: "AxTAG aggregate history is required for visibility transition",
        commandId: input.command.commandId,
        axTagId: input.command.axTagId
      }
    };
  }

  const expectedAggregateVersion = state.aggregateVersion;
  const aggregateResult = requestAxTagVisibilityTransition({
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
