import {
  AxTagEventType,
  EventProducer,
  LifecycleState
} from "@wexxle/contracts";
import type {
  AddAttachmentRefCommand,
  AttachmentAddedEvent,
  AttachmentRefId,
  EventId
} from "@wexxle/contracts";
import type { CommandFailure } from "../errors/index.js";
import { applyAxTagEvent } from "../events/index.js";
import type { AxTagAggregateState } from "./state.js";
import { proposeNextAggregateVersion } from "./lifecycle.js";

export interface AddAttachmentRefAggregateInput {
  readonly state: AxTagAggregateState;
  readonly command: AddAttachmentRefCommand;
  readonly eventId: EventId;
}

export interface AddAttachmentRefAggregateAccepted {
  readonly status: "accepted";
  readonly event: AttachmentAddedEvent;
  readonly updatedSnapshot: AxTagAggregateState;
}

export interface AddAttachmentRefAggregateRejected {
  readonly status: "rejected";
  readonly failure: CommandFailure;
}

export type AddAttachmentRefAggregateResult =
  | AddAttachmentRefAggregateAccepted
  | AddAttachmentRefAggregateRejected;

const hasAttachmentRefId = (
  state: AxTagAggregateState,
  attachmentRefId: AttachmentRefId
): boolean =>
  state.attachments.attachments.some(
    (attachment) => attachment.attachmentRefId === attachmentRefId
  );

export const addAxTagAttachmentRef = (
  input: AddAttachmentRefAggregateInput
): AddAttachmentRefAggregateResult => {
  const { command, state } = input;
  const { attachmentRef } = command;

  if (state.axTagId === undefined || state.lifecycle === undefined) {
    return {
      status: "rejected",
      failure: {
        code: "AggregateNotFound",
        message: "AxTAG aggregate is required for attachment mutation",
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
        message: "Attachment mutation requires complete aggregate metadata",
        commandId: command.commandId,
        invariantName: "CompleteAggregateMetadata"
      }
    };
  }

  if (
    state.axTagId !== command.axTagId ||
    attachmentRef.axTagId !== command.axTagId
  ) {
    return {
      status: "rejected",
      failure: {
        code: "AggregateTypeMismatch",
        message: "Attachment command targets a different AxTAG aggregate",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  if (
    state.tenantId !== command.tenantId ||
    attachmentRef.tenantId !== command.tenantId
  ) {
    return {
      status: "rejected",
      failure: {
        code: "TenantViolation",
        message: "Attachment command tenant does not match aggregate tenant",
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
        message: "Recycled AxTAG aggregate rejects attachment mutation",
        commandId: command.commandId,
        axTagId: command.axTagId
      }
    };
  }

  if (hasAttachmentRefId(state, attachmentRef.attachmentRefId)) {
    return {
      status: "rejected",
      failure: {
        code: "InvariantViolation",
        message: "Attachment ref id already exists for AxTAG aggregate",
        commandId: command.commandId,
        invariantName: "AttachmentRefIdUnique"
      }
    };
  }

  if (
    attachmentRef.supersedes !== undefined &&
    !hasAttachmentRefId(
      state,
      attachmentRef.supersedes.supersedesAttachmentRefId
    )
  ) {
    return {
      status: "rejected",
      failure: {
        code: "InvariantViolation",
        message: "Superseded attachment ref must exist before replacement",
        commandId: command.commandId,
        invariantName: "SupersedesAttachmentRefExists"
      }
    };
  }

  const proposedAggregateVersion = proposeNextAggregateVersion(
    state.aggregateVersion
  );
  const versionedAttachmentRef = {
    ...attachmentRef,
    aggregateVersion: proposedAggregateVersion,
    schemaVersion: command.schemaVersion
  };
  const event: AttachmentAddedEvent = {
    eventId: input.eventId,
    tenantId: command.tenantId,
    actorId: command.actorId,
    axTagId: command.axTagId,
    traceId: command.traceId,
    eventType: AxTagEventType.AttachmentAdded,
    eventProducer: EventProducer.Command,
    causationCommandId: command.commandId,
    aggregateVersion: proposedAggregateVersion,
    schemaVersion: command.schemaVersion,
    occurredAt: command.issuedAt,
    lifecycleState: state.lifecycle.state,
    visibility: state.visibility.visibility,
    attachmentRef: versionedAttachmentRef
  };
  const updatedSnapshot = applyAxTagEvent(state, event);

  return {
    status: "accepted",
    event,
    updatedSnapshot
  };
};
