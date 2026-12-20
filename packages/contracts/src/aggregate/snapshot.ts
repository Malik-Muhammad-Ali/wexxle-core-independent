import type { AppendOnlyAttachmentRefs } from "../attachments/index.js";
import type { AxTagAttention } from "../attention/index.js";
import type { AxTagAuditAnchor } from "../audit/index.js";
import type { AxTagIdentity } from "../axtag/index.js";
import type { Brand } from "../core/index.js";
import type { AxTagLifecycle } from "../lifecycle/index.js";
import type { AxTagLineage } from "../lineage/index.js";
import type { AxTagOwnership } from "../ownership/index.js";
import type { AxTagProofAnchor } from "../proof/index.js";
import type { AxTagSpatialBinding } from "../spatial/index.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import type { AxTagVisibility } from "../visibility/index.js";

export type SnapshotVersion = Brand<number, "SnapshotVersion">;
export type AggregateSchemaVersion = Brand<string, "AggregateSchemaVersion">;

export interface AxTagAggregateSnapshot {
  readonly identity: AxTagIdentity;
  readonly lifecycle: AxTagLifecycle;
  readonly visibility: AxTagVisibility;
  readonly ownership: AxTagOwnership;
  readonly lineage: AxTagLineage;
  readonly spatial: readonly AxTagSpatialBinding[];
  readonly attachments: AppendOnlyAttachmentRefs;
  readonly attention: readonly AxTagAttention[];
  readonly auditAnchor: AxTagAuditAnchor;
  readonly proofAnchor: AxTagProofAnchor;
  readonly aggregateVersion: AggregateVersion;
  readonly snapshotVersion: SnapshotVersion;
  readonly aggregateSchemaVersion: AggregateSchemaVersion;
  readonly schemaVersion: SchemaVersion;
}
