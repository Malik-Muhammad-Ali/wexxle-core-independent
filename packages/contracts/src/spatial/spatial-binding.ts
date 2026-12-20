import type { AxTagId, TenantId, Timestamp } from "../core/index.js";
import { SpatialKind } from "../enums/spatial-kind.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import type {
  Accuracy,
  Altitude,
  Bearing,
  Latitude,
  Longitude
} from "./coordinates.js";
import type { QTagGeometry } from "./geometry.js";

export interface SpatialValidationRef {
  readonly validatedByAxViewRef: AxTagId;
  readonly validatedAt: Timestamp;
  readonly schemaVersion: SchemaVersion;
}

export interface PointSpatialBinding {
  readonly kind: SpatialKind.Point;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly latitude: Latitude;
  readonly longitude: Longitude;
  readonly altitude?: Altitude;
  readonly accuracy?: Accuracy;
  readonly bearing?: Bearing;
  readonly validation: SpatialValidationRef;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export interface AreaSpatialBinding {
  readonly kind: SpatialKind.Area;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly qTagGeometry: QTagGeometry;
  readonly validation: SpatialValidationRef;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
}

export type AxTagSpatialBinding =
  | PointSpatialBinding
  | AreaSpatialBinding;
