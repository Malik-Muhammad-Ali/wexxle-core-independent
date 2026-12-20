import type { AxTagId, TenantId, Timestamp } from "../core/index.js";
import { AttachmentMime } from "../enums/attachment-mime.js";
import { AttachmentSource } from "../enums/attachment-source.js";
import { HashAlgorithm } from "../enums/hash-algorithm.js";
import type { AggregateVersion, SchemaVersion } from "../versioning/index.js";
import type { AttachmentRefId, ContentHash } from "./attachment-ids.js";

export interface AttachmentSupersedesLineage {
  readonly supersedesAttachmentRefId: AttachmentRefId;
}

export interface AxTagAttachmentRef {
  readonly attachmentRefId: AttachmentRefId;
  readonly axTagId: AxTagId;
  readonly tenantId: TenantId;
  readonly source: AttachmentSource;
  readonly mime: AttachmentMime;
  readonly hashAlgorithm: HashAlgorithm;
  readonly contentHash: ContentHash;
  readonly createdAt: Timestamp;
  readonly aggregateVersion: AggregateVersion;
  readonly schemaVersion: SchemaVersion;
  readonly supersedes?: AttachmentSupersedesLineage;
}

export interface AppendOnlyAttachmentRefs {
  readonly attachments: readonly AxTagAttachmentRef[];
}
