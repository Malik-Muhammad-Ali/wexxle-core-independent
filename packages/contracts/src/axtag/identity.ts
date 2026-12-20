import type {
  ActorId,
  AxTagId,
  TenantId,
  Timestamp
} from "../core/index.js";
import { AxTagKind } from "../enums/axtag-kind.js";
import type {
  AggregateVersion,
  SchemaVersion
} from "../versioning/index.js";

export interface AxTagIdentity<TKind extends AxTagKind = AxTagKind> {
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly creatorActorId: ActorId;
  readonly kind: TKind;
  readonly createdAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export type AxTagIdentityFactoryInput<TKind extends AxTagKind = AxTagKind> =
  Readonly<
    Pick<
      AxTagIdentity<TKind>,
      | "axTagId"
      | "tenantId"
      | "creatorActorId"
      | "kind"
      | "createdAt"
      | "schemaVersion"
    >
  >;
