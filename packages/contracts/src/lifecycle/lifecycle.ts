import type { ActorId, AxTagId, TenantId, Timestamp } from "../core/index.js";
import { LifecycleState } from "../enums/lifecycle-state.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import type {
  AllowedLifecycleTransition,
  RecycledLifecycleTerminal
} from "./transitions.js";

export interface DraftExpiration {
  readonly state: LifecycleState.Draft;
  readonly expiresAt: Timestamp;
}

export interface LifecycleTransitionRecord<
  TFrom extends LifecycleState = LifecycleState
> {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly from: TFrom;
  readonly to: AllowedLifecycleTransition<TFrom>;
  readonly actorId: ActorId;
  readonly occurredAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface AxTagLifecycle<TState extends LifecycleState = LifecycleState> {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly state: TState;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
  readonly draftExpiration?: DraftExpiration;
  readonly history: readonly LifecycleTransitionRecord[];
}

export interface DraftAxTagLifecycle
  extends AxTagLifecycle<LifecycleState.Draft> {
  readonly draftExpiration: DraftExpiration;
}

export interface ActiveAxTagLifecycle
  extends AxTagLifecycle<LifecycleState.Active> {
  readonly draftExpiration?: never;
}

export interface ArchivedAxTagLifecycle
  extends AxTagLifecycle<LifecycleState.Archived> {
  readonly draftExpiration?: never;
}

export interface RecycledAxTagLifecycle
  extends AxTagLifecycle<LifecycleState.Recycled> {
  readonly draftExpiration?: never;
  readonly terminal: RecycledLifecycleTerminal;
}

export type AxTagLifecycleState =
  | DraftAxTagLifecycle
  | ActiveAxTagLifecycle
  | ArchivedAxTagLifecycle
  | RecycledAxTagLifecycle;
