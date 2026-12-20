import type { ActorId, AxTagId, TenantId, Timestamp } from "../core/index.js";
import { OwnershipRole } from "../enums/ownership-role.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";

export interface ImmutableTenantOwnership {
  readonly tenantId: TenantId;
  readonly ownershipRole: OwnershipRole.Owner;
}

export interface ActorOfRecord {
  readonly actorId: ActorId;
  readonly ownershipRole: OwnershipRole.ActorOfRecord;
}

export interface CustodianRef {
  readonly actorId: ActorId;
  readonly role: OwnershipRole.Custodian;
}

export interface Custodianship {
  readonly custodians: readonly CustodianRef[];
}

export interface SameTenantTransfer<
  TFromTenant extends TenantId = TenantId,
  TToTenant extends TFromTenant = TFromTenant
> {
  readonly fromTenantId: TFromTenant;
  readonly toTenantId: TToTenant;
}

export interface OwnershipTransferRecord<
  TFromTenant extends TenantId = TenantId,
  TToTenant extends TFromTenant = TFromTenant
> extends SameTenantTransfer<TFromTenant, TToTenant> {
  readonly axTagId: AxTagId;
  readonly fromActorId: ActorId;
  readonly toActorId: ActorId;
  readonly occurredAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface AxTagOwnership
  extends Custodianship {
  readonly axTagId: AxTagId;
  readonly tenantOwnership: ImmutableTenantOwnership;
  readonly actorOfRecord: ActorOfRecord;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
  readonly history: readonly OwnershipTransferRecord[];
}
