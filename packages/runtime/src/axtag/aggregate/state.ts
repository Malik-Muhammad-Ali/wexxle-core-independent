import type {
  AppendOnlyAttachmentRefs,
  AggregateSchemaVersion,
  AggregateVersion,
  AxTagAggregateSnapshot,
  AxTagAttention,
  AxTagAuditAnchor,
  AxTagEvent,
  AxTagId,
  AxTagIdentity,
  AxTagLifecycleState,
  AxTagLineage,
  AxTagOwnership,
  AxTagProofAnchor,
  AxTagSpatialBinding,
  AxTagVisibility,
  SchemaVersion,
  SnapshotVersion,
  TenantId
} from "@wexxle/contracts";

export interface AxTagAggregateState {
  readonly axTagId?: AxTagId | undefined;
  readonly tenantId?: TenantId | undefined;
  readonly aggregateVersion?: AggregateVersion | undefined;
  readonly schemaVersion?: SchemaVersion | undefined;
  readonly identity?: AxTagIdentity | undefined;
  readonly lifecycle?: AxTagLifecycleState | undefined;
  readonly visibility?: AxTagVisibility | undefined;
  readonly ownership?: AxTagOwnership | undefined;
  readonly lineage?: AxTagLineage | undefined;
  readonly spatial: readonly AxTagSpatialBinding[];
  readonly attachments: AppendOnlyAttachmentRefs;
  readonly attention: readonly AxTagAttention[];
  readonly auditAnchor?: AxTagAuditAnchor | undefined;
  readonly proofAnchor?: AxTagProofAnchor | undefined;
  readonly appliedEvents: readonly AxTagEvent[];
}

export interface CompleteAxTagAggregateState extends AxTagAggregateState {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
  readonly identity: AxTagIdentity;
  readonly lifecycle: AxTagLifecycleState;
  readonly visibility: AxTagVisibility;
  readonly ownership: AxTagOwnership;
  readonly lineage: AxTagLineage;
  readonly auditAnchor: AxTagAuditAnchor;
  readonly proofAnchor: AxTagProofAnchor;
}

export interface CreateAxTagSnapshotInput {
  readonly state: CompleteAxTagAggregateState;
  readonly snapshotVersion: SnapshotVersion;
  readonly aggregateSchemaVersion: AggregateSchemaVersion;
}

export type AxTagSnapshotFactory = (
  input: CreateAxTagSnapshotInput
) => AxTagAggregateSnapshot;
