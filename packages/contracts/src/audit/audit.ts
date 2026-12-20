import type { AxTagId, Brand, TenantId, Timestamp } from "../core/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";

export type AuditId = Brand<string, "AuditId">;

export interface AuditChainHead {
  readonly auditId: AuditId;
}

export interface AxTagAuditAnchor extends AuditChainHead {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly anchoredAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}
