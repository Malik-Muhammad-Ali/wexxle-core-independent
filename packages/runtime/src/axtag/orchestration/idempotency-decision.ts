import type {
  CommandId,
  TraceId
} from "@wexxle/contracts";

export interface IdempotencyNotChecked {
  readonly status: "not-checked";
  readonly commandId: CommandId;
  readonly traceId: TraceId;
}

export interface IdempotencyAccepted {
  readonly status: "accepted";
  readonly commandId: CommandId;
  readonly traceId: TraceId;
}

export interface IdempotencyDuplicate {
  readonly status: "duplicate";
  readonly commandId: CommandId;
  readonly traceId: TraceId;
  readonly originalCommandId: CommandId;
}

export interface IdempotencyConflict {
  readonly status: "conflict";
  readonly commandId: CommandId;
  readonly traceId: TraceId;
  readonly originalCommandId: CommandId;
}

export type IdempotencyDecision =
  | IdempotencyNotChecked
  | IdempotencyAccepted
  | IdempotencyDuplicate
  | IdempotencyConflict;
