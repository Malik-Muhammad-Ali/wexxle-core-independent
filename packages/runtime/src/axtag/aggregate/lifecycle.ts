import {
  AxTagEventType,
  EventProducer,
  LifecycleState
} from "@wexxle/contracts";
import type {
  AggregateVersion,
  EventId,
  LifecycleTransitionedEvent,
  TransitionLifecycleCommand
} from "@wexxle/contracts";
import type { CommandFailure } from "../errors/index.js";
import { applyAxTagEvent } from "../events/index.js";
import type { AxTagAggregateState } from "./state.js";

export interface TransitionLifecycleAggregateInput {
  readonly state: AxTagAggregateState;
  readonly command: TransitionLifecycleCommand;
  readonly eventId: EventId;
}

export interface TransitionLifecycleAggregateAccepted {
  readonly status: "accepted";
  readonly event: LifecycleTransitionedEvent;
  readonly updatedSnapshot: AxTagAggregateState;
}

export interface TransitionLifecycleAggregateRejected {
  readonly status: "rejected";
  readonly failure: CommandFailure;
}

export type TransitionLifecycleAggregateResult =
  | TransitionLifecycleAggregateAccepted
  | TransitionLifecycleAggregateRejected;

const toVersionNumber = (version: AggregateVersion): number => Number(version);

const toAggregateVersion = (version: number): AggregateVersion =>
  version as AggregateVersion;

export const proposeNextAggregateVersion = (
  currentAggregateVersion: AggregateVersion
): AggregateVersion =>
  toAggregateVersion(toVersionNumber(currentAggregateVersion) + 1);

const isAllowedLifecycleTransition = (
  from: LifecycleState,
  to: LifecycleState
): boolean => {
  if (from === LifecycleState.Draft) {
    return (
      to === LifecycleState.Active ||
      to === LifecycleState.Archived ||
      to === LifecycleState.Recycled
    );
  }

  if (from === LifecycleState.Active) {
    return to === LifecycleState.Archived || to === LifecycleState.Recycled;
  }

  if (from === LifecycleState.Archived) {
    return to === LifecycleState.Active || to === LifecycleState.Recycled;
  }

  return false;
};

export const transitionAxTagLifecycle = (
  input: TransitionLifecycleAggregateInput
): TransitionLifecycleAggregateResult => {
  const { command, state } = input;

  if (state.axTagId === undefined || state.lifecycle === undefined) {
    return {
      status: "rejected",
      failure: {
        code: "AggregateNotFound",
        message: "AxTAG aggregate is required for lifecycle transition",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  if (state.axTagId !== command.axTagId) {
    return {
      status: "rejected",
      failure: {
        code: "AggregateTypeMismatch",
        message: "Lifecycle command targets a different AxTAG aggregate",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  if (
    state.tenantId === undefined ||
    state.aggregateVersion === undefined ||
    state.schemaVersion === undefined ||
    state.visibility === undefined
  ) {
    return {
      status: "rejected",
      failure: {
        code: "InvariantViolation",
        message: "Lifecycle transition requires complete aggregate metadata",
        commandId: command.commandId,
        invariantName: "CompleteAggregateMetadata"
      }
    };
  }

  if (state.tenantId !== command.tenantId) {
    return {
      status: "rejected",
      failure: {
        code: "TenantViolation",
        message: "Lifecycle command tenant does not match aggregate tenant",
        commandId: command.commandId,
        expectedTenantId: state.tenantId,
        actualTenantId: command.tenantId
      }
    };
  }

  if (state.lifecycle.state === LifecycleState.Recycled) {
    return {
      status: "rejected",
      failure: {
        code: "AggregateRecycled",
        message: "Recycled AxTAG aggregate rejects lifecycle mutation",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  if (state.lifecycle.state !== command.from) {
    return {
      status: "rejected",
      failure: {
        code: "InvariantViolation",
        message: "Lifecycle command from-state does not match aggregate state",
        commandId: command.commandId,
        invariantName: "LifecycleFromStateMatchesAggregate"
      }
    };
  }

  if (!isAllowedLifecycleTransition(command.from, command.to)) {
    return {
      status: "rejected",
      failure: {
        code: "InvariantViolation",
        message: "Lifecycle transition is not allowed",
        commandId: command.commandId,
        invariantName: "AllowedLifecycleTransition"
      }
    };
  }

  const proposedAggregateVersion = proposeNextAggregateVersion(
    state.aggregateVersion
  );
  const event: LifecycleTransitionedEvent = {
    eventId: input.eventId,
    tenantId: command.tenantId,
    actorId: command.actorId,
    axTagId: command.axTagId,
    traceId: command.traceId,
    eventType: AxTagEventType.LifecycleTransitioned,
    eventProducer: EventProducer.Command,
    causationCommandId: command.commandId,
    aggregateVersion: proposedAggregateVersion,
    schemaVersion: command.schemaVersion,
    occurredAt: command.issuedAt,
    lifecycleState: command.to,
    visibility: state.visibility.visibility,
    from: command.from,
    to: command.to
  };
  const updatedSnapshot = applyAxTagEvent(state, event);

  return {
    status: "accepted",
    event,
    updatedSnapshot
  };
};
