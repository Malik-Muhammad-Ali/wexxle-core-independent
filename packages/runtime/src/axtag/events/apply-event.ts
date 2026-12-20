import {
  AxTagEventType,
  LifecycleState,
  LineageRelation,
  Visibility,
  VisibilityTransitionStage
} from "@wexxle/contracts";
import type {
  AggregateVersion,
  AxTagEvent,
  AxTagLifecycleState,
  LifecycleTransitionRecord,
  VisibilityTransitionRecord
} from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import {
  AggregateIdentityMismatchError,
  RecycledAggregateTerminalError,
  ReplayOrderError,
  VersionConflictError
} from "../errors/index.js";

const emptyState: AxTagAggregateState = {
  spatial: [],
  attachments: {
    attachments: []
  },
  attention: [],
  appliedEvents: []
};

const toVersionNumber = (version: AggregateVersion): number => Number(version);

const toAggregateVersion = (version: number): AggregateVersion =>
  version as AggregateVersion;

const enforceAggregateIdentity = (
  state: AxTagAggregateState,
  event: AxTagEvent
): void => {
  if (state.axTagId !== undefined && state.axTagId !== event.axTagId) {
    throw new AggregateIdentityMismatchError(
      state.axTagId,
      event.axTagId,
      event.eventId
    );
  }
};

const enforceAggregateVersion = (
  state: AxTagAggregateState,
  event: AxTagEvent
): void => {
  const expected = toAggregateVersion(
    state.aggregateVersion === undefined
      ? 1
      : toVersionNumber(state.aggregateVersion) + 1
  );

  if (event.aggregateVersion === expected) {
    return;
  }

  if (toVersionNumber(event.aggregateVersion) < toVersionNumber(expected)) {
    throw new VersionConflictError(
      state.aggregateVersion ?? toAggregateVersion(0),
      event.aggregateVersion
    );
  }

  throw new ReplayOrderError(expected, event.aggregateVersion, event.eventId);
};

const enforceRecycledTerminal = (
  state: AxTagAggregateState,
  event: AxTagEvent
): void => {
  if (state.lifecycle?.state === LifecycleState.Recycled) {
    throw new RecycledAggregateTerminalError(
      state.lifecycle.axTagId,
      event.eventId
    );
  }
};

const applyLifecycleTransition = (
  state: AxTagAggregateState,
  event: AxTagEvent
): AxTagLifecycleState | undefined => {
  if (
    event.eventType !== AxTagEventType.LifecycleTransitioned &&
    event.eventType !== AxTagEventType.AxTagRecycled
  ) {
    return state.lifecycle;
  }

  const transition: LifecycleTransitionRecord = {
    axTagId: event.axTagId,
    tenantId: event.tenantId,
    from: event.from,
    to: event.to as LifecycleTransitionRecord["to"],
    actorId: event.actorId,
    occurredAt: event.occurredAt,
    aggregateVersion: event.aggregateVersion,
    schemaVersion: event.schemaVersion
  };
  const history = [...(state.lifecycle?.history ?? []), transition];
  const base = {
    axTagId: event.axTagId,
    tenantId: event.tenantId,
    state: event.to,
    aggregateVersion: event.aggregateVersion,
    schemaVersion: event.schemaVersion,
    history
  };

  if (event.to === LifecycleState.Recycled) {
    return {
      ...base,
      state: LifecycleState.Recycled,
      terminal: {
        state: LifecycleState.Recycled,
        allowedTransitions: []
      }
    };
  }

  if (event.to === LifecycleState.Active) {
    return {
      ...base,
      state: LifecycleState.Active
    };
  }

  if (event.to === LifecycleState.Archived) {
    return {
      ...base,
      state: LifecycleState.Archived
    };
  }

  return state.lifecycle;
};

const applyVisibilityTransition = (
  state: AxTagAggregateState,
  event: AxTagEvent
): AxTagAggregateState["visibility"] => {
  if (event.eventType !== AxTagEventType.VisibilityTransitionRequested) {
    return state.visibility;
  }

  const base = {
    axTagId: event.axTagId,
    tenantId: event.tenantId,
    actorId: event.actorId,
    from: event.transitionRequest.from,
    to: event.transitionRequest.to,
    stage: VisibilityTransitionStage.Requested,
    occurredAt: event.occurredAt,
    aggregateVersion: event.aggregateVersion,
    schemaVersion: event.schemaVersion
  };
  const record: VisibilityTransitionRecord =
    event.transitionRequest.to === Visibility.Public
      ? {
          ...base,
          to: Visibility.Public,
          proofReference: event.transitionRequest.proofReference
        }
      : {
          ...base,
          to: event.transitionRequest.to
        };

  return {
    axTagId: event.axTagId,
    tenantId: event.tenantId,
    visibility: event.transitionRequest.to,
    aggregateVersion: event.aggregateVersion,
    schemaVersion: event.schemaVersion,
    history: [...(state.visibility?.history ?? []), record]
  };
};

export const applyAxTagEvent = (
  state: AxTagAggregateState,
  event: AxTagEvent
): AxTagAggregateState => {
  enforceAggregateIdentity(state, event);
  enforceAggregateVersion(state, event);
  enforceRecycledTerminal(state, event);

  const nextState: AxTagAggregateState = {
    ...state,
    axTagId: event.axTagId,
    tenantId: event.tenantId,
    aggregateVersion: event.aggregateVersion,
    schemaVersion: event.schemaVersion,
    lifecycle: applyLifecycleTransition(state, event),
    visibility: applyVisibilityTransition(state, event),
    appliedEvents: [...state.appliedEvents, event]
  };

  if (
    event.eventType === AxTagEventType.AxTagCreated ||
    event.eventType === AxTagEventType.QuickTagCaptured
  ) {
    return {
      ...nextState,
      identity: event.identity
    };
  }

  if (event.eventType === AxTagEventType.AttachmentAdded) {
    return {
      ...nextState,
      attachments: {
        attachments: [
          ...nextState.attachments.attachments,
          event.attachmentRef
        ]
      }
    };
  }

  if (event.eventType === AxTagEventType.SpatialUpdated) {
    return {
      ...nextState,
      spatial: [...nextState.spatial, event.spatialBinding]
    };
  }

  if (event.eventType === AxTagEventType.OwnershipTransferred) {
    return {
      ...nextState,
      ownership: nextState.ownership === undefined
        ? undefined
        : {
            ...nextState.ownership,
            aggregateVersion: event.aggregateVersion,
            schemaVersion: event.schemaVersion,
            history: [...nextState.ownership.history, event.transfer]
          }
    };
  }

  if (event.eventType === AxTagEventType.AxTagReparented) {
    return {
      ...nextState,
      lineage: nextState.lineage === undefined
        ? undefined
        : {
            ...nextState.lineage,
            currentParent:
              event.lineage.relation === LineageRelation.Parent
                ? event.lineage
                : nextState.lineage.currentParent,
            aggregateVersion: event.aggregateVersion,
            schemaVersion: event.schemaVersion,
            ancestry: [
              ...nextState.lineage.ancestry,
              {
                axTagId: event.axTagId,
                tenantId: event.tenantId,
                relation: event.lineage,
                actorId: event.actorId,
                occurredAt: event.occurredAt,
                depth: nextState.lineage.depth,
                aggregateVersion: event.aggregateVersion,
                schemaVersion: event.schemaVersion
              }
            ]
          }
    };
  }

  return nextState;
};

export const createEmptyAxTagAggregateState = (): AxTagAggregateState => ({
  ...emptyState
});
