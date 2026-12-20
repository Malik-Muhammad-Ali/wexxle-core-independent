import {
  AxTagEventType,
  EventProducer,
  LifecycleState,
  Visibility
} from "@wexxle/contracts";
import type {
  EventId,
  PublicVisibilityTransitionRequest,
  RequestVisibilityTransitionCommand,
  VisibilityTransitionRequest,
  VisibilityTransitionRequestedEvent
} from "@wexxle/contracts";
import type { CommandFailure } from "../errors/index.js";
import { applyAxTagEvent } from "../events/index.js";
import type { AxTagAggregateState } from "./state.js";
import { proposeNextAggregateVersion } from "./lifecycle.js";

export interface RequestVisibilityTransitionAggregateInput {
  readonly state: AxTagAggregateState;
  readonly command: RequestVisibilityTransitionCommand;
  readonly eventId: EventId;
}

export interface RequestVisibilityTransitionAggregateAccepted {
  readonly status: "accepted";
  readonly event: VisibilityTransitionRequestedEvent;
  readonly updatedSnapshot: AxTagAggregateState;
}

export interface RequestVisibilityTransitionAggregateRejected {
  readonly status: "rejected";
  readonly failure: CommandFailure;
}

export type RequestVisibilityTransitionAggregateResult =
  | RequestVisibilityTransitionAggregateAccepted
  | RequestVisibilityTransitionAggregateRejected;

const hasPublicProofReference = (
  request: VisibilityTransitionRequest
): request is PublicVisibilityTransitionRequest => "proofReference" in request;

export const requestAxTagVisibilityTransition = (
  input: RequestVisibilityTransitionAggregateInput
): RequestVisibilityTransitionAggregateResult => {
  const { command, state } = input;
  const { transitionRequest } = command;

  if (state.axTagId === undefined || state.visibility === undefined) {
    return {
      status: "rejected",
      failure: {
        code: "AggregateNotFound",
        message: "AxTAG aggregate is required for visibility transition",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  if (
    state.tenantId === undefined ||
    state.aggregateVersion === undefined ||
    state.schemaVersion === undefined ||
    state.lifecycle === undefined
  ) {
    return {
      status: "rejected",
      failure: {
        code: "InvariantViolation",
        message: "Visibility transition requires complete aggregate metadata",
        commandId: command.commandId,
        invariantName: "CompleteAggregateMetadata"
      }
    };
  }

  if (
    state.axTagId !== command.axTagId ||
    transitionRequest.axTagId !== command.axTagId
  ) {
    return {
      status: "rejected",
      failure: {
        code: "AggregateTypeMismatch",
        message: "Visibility command targets a different AxTAG aggregate",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  if (
    state.tenantId !== command.tenantId ||
    transitionRequest.tenantId !== command.tenantId
  ) {
    return {
      status: "rejected",
      failure: {
        code: "TenantViolation",
        message: "Visibility command tenant does not match aggregate tenant",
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
        message: "Recycled AxTAG aggregate rejects visibility mutation",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  if (transitionRequest.actorId !== command.actorId) {
    return {
      status: "rejected",
      failure: {
        code: "InvariantViolation",
        message: "Visibility transition actor does not match command actor",
        commandId: command.commandId,
        invariantName: "VisibilityActorMatchesCommand"
      }
    };
  }

  if (transitionRequest.from !== state.visibility.visibility) {
    return {
      status: "rejected",
      failure: {
        code: "InvariantViolation",
        message: "Visibility transition from-state does not match aggregate visibility",
        commandId: command.commandId,
        invariantName: "VisibilityFromStateMatchesAggregate"
      }
    };
  }

  if (
    transitionRequest.to === Visibility.Public &&
    !hasPublicProofReference(transitionRequest)
  ) {
    return {
      status: "rejected",
      failure: {
        code: "VisibilityProofMissing",
        message: "Public visibility transition requires proof reference",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  if (
    transitionRequest.to !== Visibility.Public &&
    hasPublicProofReference(transitionRequest)
  ) {
    return {
      status: "rejected",
      failure: {
        code: "VisibilityProofInvalid",
        message: "Non-public visibility transition forbids proof reference",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  const proposedAggregateVersion = proposeNextAggregateVersion(
    state.aggregateVersion
  );
  const event: VisibilityTransitionRequestedEvent = {
    eventId: input.eventId,
    tenantId: command.tenantId,
    actorId: command.actorId,
    axTagId: command.axTagId,
    traceId: command.traceId,
    eventType: AxTagEventType.VisibilityTransitionRequested,
    eventProducer: EventProducer.Command,
    causationCommandId: command.commandId,
    aggregateVersion: proposedAggregateVersion,
    schemaVersion: command.schemaVersion,
    occurredAt: command.issuedAt,
    lifecycleState: state.lifecycle.state,
    visibility: transitionRequest.to,
    transitionRequest
  };
  const updatedSnapshot = applyAxTagEvent(state, event);

  return {
    status: "accepted",
    event,
    updatedSnapshot
  };
};
