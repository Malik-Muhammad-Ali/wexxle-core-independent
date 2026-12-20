import type {
  ActorId,
  AxTagId,
  EventId,
  TenantId,
  Timestamp,
  TraceId
} from "../core/index.js";
import type { LifecycleState, Visibility } from "../enums/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";

export interface EventEnvelopeBase<
  TEventType extends string,
  TEventPayload = never
> {
  readonly eventId: EventId;
  readonly tenantId: TenantId;
  readonly actorId: ActorId;
  readonly axTagId: AxTagId;
  readonly traceId: TraceId;
  readonly eventType: TEventType;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
  readonly occurredAt: Timestamp;
  readonly lifecycleState: LifecycleState;
  readonly visibility: Visibility;
  readonly payload: TEventPayload;
}
