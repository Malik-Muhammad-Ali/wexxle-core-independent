import type { ActorId, AxTagId, TenantId, Timestamp } from "../core/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import { AttentionState } from "./attention-state.js";

export interface PerActorAttention {
  readonly actorId: ActorId;
}

export interface AttentionRecord extends PerActorAttention {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly state: AttentionState;
  readonly occurredAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface AxTagAttention extends PerActorAttention {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly state: AttentionState;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
  readonly history: readonly AttentionRecord[];
}

export interface AppendOnlyAttention {
  readonly attention: readonly AxTagAttention[];
}
