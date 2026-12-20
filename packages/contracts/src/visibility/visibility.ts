import type { ActorId, AxTagId, TenantId, Timestamp } from "../core/index.js";
import { Visibility } from "../enums/visibility.js";
import { VisibilityTransitionStage } from "../enums/visibility-transition-stage.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import type {
  PublicVisibilityProofReference,
  PublicVisibilityProofRequirement
} from "./proof.js";

export interface BaseVisibilityTransitionRequest<
  TTargetVisibility extends Visibility
> {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly actorId: ActorId;
  readonly from: Visibility;
  readonly to: TTargetVisibility;
  readonly requestedAt: Timestamp;
  readonly schemaVersion: SchemaVersion;
}

export interface PublicVisibilityTransitionRequest
  extends BaseVisibilityTransitionRequest<Visibility.Public> {
  readonly proofReference: PublicVisibilityProofReference;
}

export interface PrivateVisibilityTransitionRequest
  extends BaseVisibilityTransitionRequest<Visibility.Private> {
  readonly proofReference?: never;
}

export interface TenantVisibilityTransitionRequest
  extends BaseVisibilityTransitionRequest<Visibility.Tenant> {
  readonly proofReference?: never;
}

export interface SystemVisibilityTransitionRequest
  extends BaseVisibilityTransitionRequest<Visibility.System> {
  readonly proofReference?: never;
}

export type NonPublicVisibilityTransitionRequest =
  | PrivateVisibilityTransitionRequest
  | TenantVisibilityTransitionRequest
  | SystemVisibilityTransitionRequest;

export type VisibilityTransitionRequest =
  | PublicVisibilityTransitionRequest
  | NonPublicVisibilityTransitionRequest;

export interface BaseVisibilityTransitionRecord<
  TTargetVisibility extends Visibility
> {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly actorId: ActorId;
  readonly from: Visibility;
  readonly to: TTargetVisibility;
  readonly stage: VisibilityTransitionStage;
  readonly occurredAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface PublicVisibilityTransitionRecord
  extends BaseVisibilityTransitionRecord<Visibility.Public> {
  readonly proofReference: PublicVisibilityProofReference;
}

export interface PrivateVisibilityTransitionRecord
  extends BaseVisibilityTransitionRecord<Visibility.Private> {
  readonly proofReference?: never;
}

export interface TenantVisibilityTransitionRecord
  extends BaseVisibilityTransitionRecord<Visibility.Tenant> {
  readonly proofReference?: never;
}

export interface SystemVisibilityTransitionRecord
  extends BaseVisibilityTransitionRecord<Visibility.System> {
  readonly proofReference?: never;
}

export type NonPublicVisibilityTransitionRecord =
  | PrivateVisibilityTransitionRecord
  | TenantVisibilityTransitionRecord
  | SystemVisibilityTransitionRecord;

export type VisibilityTransitionRecord =
  | PublicVisibilityTransitionRecord
  | NonPublicVisibilityTransitionRecord;

export interface AxTagVisibility<TVisibility extends Visibility = Visibility> {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly visibility: TVisibility;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
  readonly history: readonly VisibilityTransitionRecord[];
}

export type PublicVisibilityState =
  AxTagVisibility<Visibility.Public> &
  PublicVisibilityProofRequirement;
