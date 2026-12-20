import type { ActorId, AxTagId, TenantId, Timestamp } from "../core/index.js";
import { LineageRelation } from "../enums/lineage-relation.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import type { LineageDepth } from "./lineage-depth.js";

export interface ParentLineage {
  readonly relation: LineageRelation.Parent;
  readonly parentAxTagId: AxTagId;
}

export interface DuplicateLineage {
  readonly relation: LineageRelation.DuplicateOf;
  readonly duplicateOfAxTagId: AxTagId;
}

export type SingleParentLineage = ParentLineage | DuplicateLineage;

export interface AcyclicLineageRequest<
  TRelation extends SingleParentLineage = SingleParentLineage
> {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly relation: TRelation;
  readonly currentAncestry: readonly AxTagId[];
  readonly requestedDepth: LineageDepth;
}

export interface LineageRecord<
  TRelation extends SingleParentLineage = SingleParentLineage
> {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly relation: TRelation;
  readonly actorId: ActorId;
  readonly occurredAt: Timestamp;
  readonly depth: LineageDepth;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface AppendOnlyAncestry {
  readonly ancestry: readonly LineageRecord[];
}

export type CurrentParentLineage = ParentLineage | undefined;

export interface AxTagLineage extends AppendOnlyAncestry {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly currentParent: CurrentParentLineage;
  readonly depth: LineageDepth;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}
