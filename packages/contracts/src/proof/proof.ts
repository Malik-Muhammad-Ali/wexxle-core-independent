import type { AxTagId, Brand, TenantId, Timestamp } from "../core/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import { ProofPurpose } from "./proof-purpose.js";

export type ProofId = Brand<string, "ProofId">;

export interface ProofRef {
  readonly proofId: ProofId;
  readonly purpose: ProofPurpose;
  readonly createdAt: Timestamp;
  readonly schemaVersion: SchemaVersion;
}

export interface AxTagProofAnchor {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly proofs: readonly ProofRef[];
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}
