import type { AxTagAttachmentRef } from "../attachments/index.js";
import type { AxTagIdentityFactoryInput } from "../axtag/index.js";
import type {
  ActorId,
  AxTagId,
  CommandId,
  TenantId,
  Timestamp,
  TraceId
} from "../core/index.js";
import type {
  AxTagCommandType,
  CommandSource,
  LifecycleState
} from "../enums/index.js";
import type { AllowedLifecycleTransition } from "../lifecycle/index.js";
import type { SingleParentLineage } from "../lineage/index.js";
import type { OwnershipTransferRecord } from "../ownership/index.js";
import type { AxTagSpatialBinding } from "../spatial/index.js";
import type { SchemaVersion } from "../versioning/index.js";
import type { VisibilityTransitionRequest } from "../visibility/index.js";

export interface BaseAxTagCommand<TCommandType extends AxTagCommandType> {
  readonly commandId: CommandId;
  readonly tenantId: TenantId;
  readonly actorId: ActorId;
  readonly axTagId: AxTagId;
  readonly traceId: TraceId;
  readonly commandType: TCommandType;
  readonly commandSource: CommandSource;
  readonly schemaVersion: SchemaVersion;
  readonly issuedAt: Timestamp;
}

export interface CreateQuickTagCommand
  extends BaseAxTagCommand<AxTagCommandType.CreateQuickTag> {
  readonly identity: AxTagIdentityFactoryInput;
}

export interface AddAttachmentRefCommand
  extends BaseAxTagCommand<AxTagCommandType.AddAttachmentRef> {
  readonly attachmentRef: AxTagAttachmentRef;
}

export interface UpdateSpatialBindingCommand
  extends BaseAxTagCommand<AxTagCommandType.UpdateSpatialBinding> {
  readonly spatialBinding: AxTagSpatialBinding;
}

export interface RequestVisibilityTransitionCommand
  extends BaseAxTagCommand<AxTagCommandType.RequestVisibilityTransition> {
  readonly transitionRequest: VisibilityTransitionRequest;
}

export interface TransitionLifecycleCommand<
  TFrom extends LifecycleState = LifecycleState
>
  extends BaseAxTagCommand<AxTagCommandType.TransitionLifecycle> {
  readonly from: TFrom;
  readonly to: AllowedLifecycleTransition<TFrom>;
}

export interface TransferOwnershipCommand
  extends BaseAxTagCommand<AxTagCommandType.TransferOwnership> {
  readonly transfer: OwnershipTransferRecord;
}

export interface DuplicateAxTagCommand
  extends BaseAxTagCommand<AxTagCommandType.DuplicateAxTag> {
  readonly sourceAxTagId: AxTagId;
  readonly duplicateAxTagId: AxTagId;
}

export interface ReparentAxTagCommand
  extends BaseAxTagCommand<AxTagCommandType.ReparentAxTag> {
  readonly lineage: SingleParentLineage;
}

export interface SetAttentionStateCommand
  extends BaseAxTagCommand<AxTagCommandType.SetAttentionState> {
  readonly reservedForFutureUse: true;
}

export interface RecycleAxTagCommand
  extends BaseAxTagCommand<AxTagCommandType.RecycleAxTag> {
  readonly from: LifecycleState;
  readonly to: LifecycleState.Recycled;
}

export type AxTagCommand =
  | CreateQuickTagCommand
  | AddAttachmentRefCommand
  | UpdateSpatialBindingCommand
  | RequestVisibilityTransitionCommand
  | TransitionLifecycleCommand
  | TransferOwnershipCommand
  | DuplicateAxTagCommand
  | ReparentAxTagCommand
  | SetAttentionStateCommand
  | RecycleAxTagCommand;
