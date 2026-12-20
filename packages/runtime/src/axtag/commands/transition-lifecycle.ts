import type {
  AggregateVersion,
  AxTagEvent,
  EventId,
  LifecycleTransitionedEvent,
  TransitionLifecycleCommand
} from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import {
  proposeNextAggregateVersion,
  transitionAxTagLifecycle
} from "../aggregate/index.js";
import type { CommandFailure } from "../errors/index.js";
import { replayAxTagAggregateFromEvents } from "../replay/index.js";

export interface HandleTransitionLifecycleInput {
  readonly command: TransitionLifecycleCommand;
  readonly events: readonly AxTagEvent[];
  readonly eventId: EventId;
}

export interface TransitionLifecycleAccepted {
  readonly status: "accepted";
  readonly command: TransitionLifecycleCommand;
  readonly expectedAggregateVersion: AggregateVersion;
  readonly proposedAggregateVersion: AggregateVersion;
  readonly event: LifecycleTransitionedEvent;
  readonly updatedSnapshot: AxTagAggregateState;
}

export interface TransitionLifecycleRejected {
  readonly status: "rejected";
  readonly command: TransitionLifecycleCommand;
  readonly failure: CommandFailure;
}

export type TransitionLifecycleResult =
  | TransitionLifecycleAccepted
  | TransitionLifecycleRejected;

export const handleTransitionLifecycle = (
  input: HandleTransitionLifecycleInput
): TransitionLifecycleResult => {
  const state = replayAxTagAggregateFromEvents(input.events);

  if (state.aggregateVersion === undefined) {
    return {
      status: "rejected",
      command: input.command,
      failure: {
        code: "AggregateNotFound",
        message: "AxTAG aggregate history is required for lifecycle transition",
        commandId: input.command.commandId,
        axTagId: input.command.axTagId
      }
    };
  }

  const expectedAggregateVersion = state.aggregateVersion;
  const aggregateResult = transitionAxTagLifecycle({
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
