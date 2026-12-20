import type {
  AuditChainHead,
  AxTagAuditAnchor,
  CommandId,
  TraceId
} from "@wexxle/contracts";

export interface AuditAnchorIntent {
  readonly commandId: CommandId;
  readonly traceId: TraceId;
  readonly anchor: AxTagAuditAnchor;
  readonly expectedChainHead?: AuditChainHead | undefined;
}
