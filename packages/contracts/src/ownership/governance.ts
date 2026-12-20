import type { AxTagIdentity } from "../axtag/index.js";
import type { ActorId, AxTagId, Brand, TenantId, Timestamp } from "../core/index.js";
import type {
  AxTagDropState,
  AxTagPickupPrivacyRule,
  OwnershipTransferBasis,
  TransferMechanism,
  Visibility
} from "../enums/index.js";
import type { AxTagLifecycleState } from "../lifecycle/index.js";
import type { AxTagOwnership } from "./ownership.js";
import type { AxTagSpatialBinding } from "../spatial/index.js";
import type { AxTagVisibility } from "../visibility/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";

export type ReceiptGhostId = Brand<string, "ReceiptGhostId">;
export type RecallRequestId = Brand<string, "RecallRequestId">;
export type XwitnessTransferAttestationId = Brand<
  string,
  "XwitnessTransferAttestationId"
>;

export interface ReceiptGhostRef {
  readonly receiptGhostId: ReceiptGhostId;
  readonly sourceAxTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly priorOwnerActorId: ActorId;
  readonly transferActorId: ActorId;
  readonly createdAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
  readonly immutablePreTransferState: ReceiptGhostPreTransferState;
}

export interface ReceiptGhostPreTransferState {
  readonly identity: AxTagIdentity;
  readonly lifecycle: AxTagLifecycleState;
  readonly visibility: AxTagVisibility;
  readonly ownership: AxTagOwnership;
  readonly spatial: readonly AxTagSpatialBinding[];
}

export interface RecallRequestRef {
  readonly recallRequestId: RecallRequestId;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly requestedByActorId: ActorId;
  readonly currentHolderActorId: ActorId;
  readonly requestedAt: Timestamp;
  readonly requestOnly: true;
  readonly automaticRepossession: false;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface XwitnessTransferAttestationRef {
  readonly attestationId: XwitnessTransferAttestationId;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly fromActorId: ActorId;
  readonly toActorId: ActorId;
  readonly attestedAt: Timestamp;
  readonly mechanism: TransferMechanism.XwitnessAttested;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface PriorOwnerTrackingTermination {
  readonly priorOwnerActorId: ActorId;
  readonly losesTrackingAfterTransfer: true;
  readonly terminatedAt: Timestamp;
}

export interface AxTagDropGovernance {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly holderActorId: ActorId;
  readonly dropState: AxTagDropState;
  readonly ownedInteractionRangeMeters: number;
  readonly droppedDiscoveryRangeMeters: number;
  readonly pickupProximityMeters: number;
  readonly droppedItemsVisibility: Visibility.Public;
  readonly carriedItemsVisibility: Visibility.Private;
  readonly mapDiscoverable?: boolean | undefined;
  readonly arDiscoverable?: boolean | undefined;
  readonly pickupPrivacyRule: AxTagPickupPrivacyRule;
  readonly recallWindowMinutes: 30;
  readonly firstValidPickupEstablishesControl: true;
  readonly pickupStartsNewLocationHistory: true;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface XwitnessGovernedOwnershipTransfer {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly fromActorId: ActorId;
  readonly toActorId: ActorId;
  readonly basis: OwnershipTransferBasis;
  readonly mechanism: TransferMechanism.XwitnessAttested;
  readonly attestation: XwitnessTransferAttestationRef;
  readonly receiptGhost: ReceiptGhostRef;
  readonly priorOwnerTracking: PriorOwnerTrackingTermination;
  readonly dropGovernance?: AxTagDropGovernance;
  readonly recallRequest?: RecallRequestRef;
  readonly occurredAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}
