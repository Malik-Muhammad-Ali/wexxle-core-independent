import {
  AxTagDropState,
  LifecycleState,
  OwnershipRole,
  Visibility
} from "@wexxle/contracts";
import type {
  ActorId,
  AxTagId,
  AxTagDropGovernance,
  AxTagIdentity,
  AxTagLifecycleState,
  AxTagOwnership,
  AxTagSpatialBinding,
  AxTagVisibility,
  RecallRequestRef,
  ReceiptGhostRef,
  AggregateVersion,
  SchemaVersion,
  TenantId,
  Timestamp,
  XwitnessTransferAttestationRef
} from "@wexxle/contracts";

export interface AxTagTrackingRights {
  readonly [actorId: string]: boolean | undefined;
}

export interface AxTagShareVisibilityRights {
  readonly [actorId: string]: boolean | undefined;
}

export type GovernedSpatialBinding = AxTagSpatialBinding & {
  readonly label?: string | undefined;
};

export interface AxTagRecallGovernanceRef extends RecallRequestRef {
  readonly reclaimWindowMinutes: 30;
  readonly holderResponse: "Pending" | "Reclaimed" | "Expired";
}

export interface AxTagTransferGovernanceState {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly identity: AxTagIdentity;
  readonly lifecycle: AxTagLifecycleState;
  readonly visibility: AxTagVisibility;
  readonly ownership: AxTagOwnership;
  readonly spatial: readonly GovernedSpatialBinding[];
  readonly trackingRights: AxTagTrackingRights;
  readonly shareVisibility: AxTagShareVisibilityRights;
  readonly dropGovernance: AxTagDropGovernance;
  readonly recallRequests: readonly AxTagRecallGovernanceRef[];
  readonly publicDiscoveryActive?: boolean | undefined;
}

export interface AxTagOwnershipTransferRequest {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly fromActorId: ActorId;
  readonly toActorId: ActorId;
  readonly receiptGhost?: ReceiptGhostRef | undefined;
  readonly attestation?: XwitnessTransferAttestationRef | undefined;
  readonly occurredAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface PriorOwnerTrackingGovernance {
  readonly priorOwnerActorId: ActorId;
  readonly losesTrackingAfterTransfer: true;
  readonly terminatedAt: Timestamp;
}

export interface AcceptedOwnershipTransfer {
  readonly status: "accepted";
  readonly transfer: AxTagOwnershipTransferRequest & {
    readonly receiptGhost: ReceiptGhostRef;
    readonly attestation: XwitnessTransferAttestationRef;
    readonly priorOwnerTracking: PriorOwnerTrackingGovernance;
  };
  readonly state: AxTagTransferGovernanceState;
}

export interface RejectedOwnershipTransfer {
  readonly status: "rejected";
  readonly reason:
    | "AggregateRecycled"
    | "InvalidCurrentOwner"
    | "ReceiptGhostRequired"
    | "XwitnessAttestationRequired";
}

export type OwnershipTransferGovernanceResult =
  | AcceptedOwnershipTransfer
  | RejectedOwnershipTransfer;

export interface AcceptedPickup {
  readonly status: "accepted";
  readonly state: AxTagTransferGovernanceState;
}

export interface RejectedPickup {
  readonly status: "rejected";
  readonly reason: "AlreadyClaimed" | "PickupProximityRequired";
}

export type PickupGovernanceResult = AcceptedPickup | RejectedPickup;

export interface AcceptedRecallResolution {
  readonly status: "accepted";
  readonly state: AxTagTransferGovernanceState;
}

export interface RejectedRecallResolution {
  readonly status: "rejected";
  readonly reason: "RecallWindowNotOpen";
}

export type RecallResolutionResult =
  | AcceptedRecallResolution
  | RejectedRecallResolution;

export interface TransferGovernanceEvent {
  readonly kind: "transfer";
  readonly request: AxTagOwnershipTransferRequest;
}

export interface DropGovernanceEvent {
  readonly kind: "drop";
}

export interface PickupGovernanceEvent {
  readonly kind: "pickup";
  readonly actorId: ActorId;
  readonly observedDistanceMeters: number;
}

export interface ReclaimGovernanceEvent {
  readonly kind: "reclaim";
  readonly actorId: ActorId;
}

export interface FinalizePickupGovernanceEvent {
  readonly kind: "finalizePickup";
}

export type TransferGovernanceReplayEvent =
  | TransferGovernanceEvent
  | DropGovernanceEvent
  | PickupGovernanceEvent
  | ReclaimGovernanceEvent
  | FinalizePickupGovernanceEvent;

const toVersionNumber = (version: AggregateVersion): number => Number(version);

const toAggregateVersion = (version: number): AggregateVersion =>
  version as AggregateVersion;

const nextAggregateVersion = (
  currentAggregateVersion: AggregateVersion
): AggregateVersion =>
  toAggregateVersion(toVersionNumber(currentAggregateVersion) + 1);

export const transferAxTagOwnership = (
  state: AxTagTransferGovernanceState,
  request: AxTagOwnershipTransferRequest
): OwnershipTransferGovernanceResult => {
  if (state.lifecycle.state === LifecycleState.Recycled) {
    return {
      status: "rejected",
      reason: "AggregateRecycled"
    };
  }

  if (state.ownership.actorOfRecord.actorId !== request.fromActorId) {
    return {
      status: "rejected",
      reason: "InvalidCurrentOwner"
    };
  }

  if (request.receiptGhost === undefined) {
    return {
      status: "rejected",
      reason: "ReceiptGhostRequired"
    };
  }

  if (request.attestation === undefined) {
    return {
      status: "rejected",
      reason: "XwitnessAttestationRequired"
    };
  }

  const transferRecord = {
    axTagId: request.axTagId,
    fromTenantId: request.tenantId,
    toTenantId: request.tenantId,
    fromActorId: request.fromActorId,
    toActorId: request.toActorId,
    occurredAt: request.occurredAt,
    aggregateVersion: request.aggregateVersion,
    schemaVersion: request.schemaVersion
  };

  return {
    status: "accepted",
    transfer: {
      ...request,
      receiptGhost: request.receiptGhost,
      attestation: request.attestation,
      priorOwnerTracking: {
        priorOwnerActorId: request.fromActorId,
        losesTrackingAfterTransfer: true,
        terminatedAt: request.occurredAt
      }
    },
    state: {
      ...state,
      ownership: {
        ...state.ownership,
        actorOfRecord: {
          actorId: request.toActorId,
          ownershipRole: OwnershipRole.ActorOfRecord
        },
        custodians: [
          {
            actorId: request.toActorId,
            role: OwnershipRole.Custodian
          }
        ],
        history: [...state.ownership.history, transferRecord]
      },
      trackingRights: {
        [request.fromActorId]: false,
        [request.toActorId]: true
      },
      shareVisibility: {
        ...state.shareVisibility,
        [request.fromActorId]: false,
        [request.toActorId]: true
      }
    }
  };
};

export const dropAxTagForPickup = (
  state: AxTagTransferGovernanceState
): AxTagTransferGovernanceState => ({
  ...state,
  visibility: {
    ...state.visibility,
    visibility: Visibility.Public,
    aggregateVersion: nextAggregateVersion(state.visibility.aggregateVersion)
  },
  publicDiscoveryActive: true,
  dropGovernance: {
    ...state.dropGovernance,
    dropState: AxTagDropState.DroppedPublic,
    holderActorId: state.ownership.actorOfRecord.actorId,
    mapDiscoverable: true,
    arDiscoverable: true,
    aggregateVersion: nextAggregateVersion(
      state.dropGovernance.aggregateVersion
    )
  }
});

export const pickupDroppedAxTag = (
  state: AxTagTransferGovernanceState,
  actorId: ActorId,
  observedDistanceMeters: number
): PickupGovernanceResult => {
  if (state.dropGovernance.dropState !== AxTagDropState.DroppedPublic) {
    return {
      status: "rejected",
      reason: "AlreadyClaimed"
    };
  }

  if (observedDistanceMeters > state.dropGovernance.pickupProximityMeters) {
    return {
      status: "rejected",
      reason: "PickupProximityRequired"
    };
  }

  const proposedAggregateVersion = nextAggregateVersion(
    state.dropGovernance.aggregateVersion
  );
  const recallRequest: AxTagRecallGovernanceRef = {
    recallRequestId: "recall-pending" as AxTagRecallGovernanceRef["recallRequestId"],
    axTagId: state.axTagId,
    tenantId: state.tenantId,
    requestedByActorId: state.ownership.actorOfRecord.actorId,
    currentHolderActorId: actorId,
    requestedAt: "1970-01-01T00:00:00.000Z" as Timestamp,
    requestOnly: true,
    automaticRepossession: false,
    reclaimWindowMinutes: 30,
    aggregateVersion: proposedAggregateVersion,
    schemaVersion: state.dropGovernance.schemaVersion,
    holderResponse: "Pending"
  };

  return {
    status: "accepted",
    state: {
      ...state,
      visibility: {
        ...state.visibility,
        visibility: Visibility.Private,
        aggregateVersion: proposedAggregateVersion
      },
      publicDiscoveryActive: false,
      ownership: {
        ...state.ownership,
        actorOfRecord: {
          actorId,
          ownershipRole: OwnershipRole.ActorOfRecord
        },
        custodians: [
          {
            actorId,
            role: OwnershipRole.Custodian
          }
        ]
      },
      spatial: state.spatial.slice(-1).map((binding) => ({
        ...binding,
        label: "pickup-origin",
        aggregateVersion: proposedAggregateVersion
      })),
      trackingRights: {
        ...state.trackingRights,
        [state.ownership.actorOfRecord.actorId]: false,
        [actorId]: true
      },
      shareVisibility: {
        ...state.shareVisibility,
        [state.ownership.actorOfRecord.actorId]: false,
        [actorId]: true
      },
      dropGovernance: {
        ...state.dropGovernance,
        dropState: AxTagDropState.PickedUpPendingRecall,
        holderActorId: actorId,
        mapDiscoverable: false,
        arDiscoverable: false,
        aggregateVersion: proposedAggregateVersion
      },
      recallRequests: [...state.recallRequests, recallRequest]
    }
  };
};

export const requestAxTagRecall = (
  state: AxTagTransferGovernanceState,
  recallRequest: AxTagRecallGovernanceRef
): AxTagTransferGovernanceState => ({
  ...state,
  recallRequests: [...state.recallRequests, recallRequest]
});

export const denyAxTagRecall = (
  state: AxTagTransferGovernanceState
): AxTagTransferGovernanceState => ({
  ...state,
  recallRequests: state.recallRequests.map((request) => ({
    ...request,
    holderResponse: "Expired"
  }))
});

export const requireExchangeBeforeRecallRelease = (
  state: AxTagTransferGovernanceState
): AxTagTransferGovernanceState => ({
  ...state,
  recallRequests: state.recallRequests.map((request) => ({
    ...request,
    holderResponse: "Expired"
  }))
});

export const reclaimPickedUpAxTag = (
  state: AxTagTransferGovernanceState,
  actorId: ActorId
): RecallResolutionResult => {
  if (state.dropGovernance.dropState !== AxTagDropState.PickedUpPendingRecall) {
    return {
      status: "rejected",
      reason: "RecallWindowNotOpen"
    };
  }

  return {
    status: "accepted",
    state: {
      ...state,
      ownership: {
        ...state.ownership,
        actorOfRecord: {
          actorId,
          ownershipRole: OwnershipRole.ActorOfRecord
        },
        custodians: [
          {
            actorId,
            role: OwnershipRole.Custodian
          }
        ]
      },
      trackingRights: {
        ...state.trackingRights,
        [actorId]: true
      },
      shareVisibility: {
        ...state.shareVisibility,
        [actorId]: true
      },
      dropGovernance: {
        ...state.dropGovernance,
        dropState: AxTagDropState.Owned,
        holderActorId: actorId
      },
      recallRequests: state.recallRequests.map((request) => ({
        ...request,
        holderResponse: "Reclaimed"
      }))
    }
  };
};

export const finalizeAxTagPickupAfterRecallWindow = (
  state: AxTagTransferGovernanceState
): RecallResolutionResult => {
  if (state.dropGovernance.dropState !== AxTagDropState.PickedUpPendingRecall) {
    return {
      status: "rejected",
      reason: "RecallWindowNotOpen"
    };
  }

  const priorOwnerActorId = state.recallRequests[0]?.requestedByActorId;

  return {
    status: "accepted",
    state: {
      ...state,
      trackingRights:
        priorOwnerActorId === undefined
          ? state.trackingRights
          : {
              ...state.trackingRights,
              [priorOwnerActorId]: false
            },
      shareVisibility:
        priorOwnerActorId === undefined
          ? state.shareVisibility
          : {
              ...state.shareVisibility,
              [priorOwnerActorId]: false
            },
      dropGovernance: {
        ...state.dropGovernance,
        dropState: AxTagDropState.Transferred
      },
      recallRequests: state.recallRequests.map((request) => ({
        ...request,
        holderResponse: "Expired"
      }))
    }
  };
};

export const replayAxTagTransferGovernance = (
  initialState: AxTagTransferGovernanceState,
  events: readonly TransferGovernanceReplayEvent[]
): AxTagTransferGovernanceState =>
  events.reduce<AxTagTransferGovernanceState>((state, event) => {
    if (event.kind === "transfer") {
      const result = transferAxTagOwnership(state, event.request);
      if (result.status === "accepted") {
        return result.state;
      }

      throw new Error(result.reason);
    }

    if (event.kind === "drop") {
      return dropAxTagForPickup(state);
    }

    if (event.kind === "reclaim") {
      const result = reclaimPickedUpAxTag(state, event.actorId);
      if (result.status === "accepted") {
        return result.state;
      }

      throw new Error(result.reason);
    }

    if (event.kind === "finalizePickup") {
      const result = finalizeAxTagPickupAfterRecallWindow(state);
      if (result.status === "accepted") {
        return result.state;
      }

      throw new Error(result.reason);
    }

    const result = pickupDroppedAxTag(
      state,
      event.actorId,
      event.observedDistanceMeters
    );
    if (result.status === "accepted") {
      return result.state;
    }

    throw new Error(result.reason);
  }, initialState);
