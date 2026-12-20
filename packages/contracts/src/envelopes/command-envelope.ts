import type {
  ActorId,
  AxTagId,
  CommandId,
  TenantId,
  Timestamp,
  TraceId
} from "../core/index.js";
import type { SchemaVersion } from "../versioning/index.js";

export interface CommandEnvelopeBase<
  TCommandType extends string,
  TCommandPayload = never
> {
  readonly commandId: CommandId;
  readonly tenantId: TenantId;
  readonly actorId: ActorId;
  readonly axTagId: AxTagId;
  readonly traceId: TraceId;
  readonly commandType: TCommandType;
  readonly schemaVersion: SchemaVersion;
  readonly issuedAt: Timestamp;
  readonly payload: TCommandPayload;
}
