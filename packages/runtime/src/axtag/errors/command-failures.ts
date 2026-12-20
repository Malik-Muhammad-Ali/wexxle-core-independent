import type {
  AggregateVersion,
  AxTagCommand,
  AxTagId,
  CommandId,
  EventId,
  TenantId
} from "@wexxle/contracts";

export type CommandFailureCode =
  | "CommandMalformed"
  | "TenantViolation"
  | "Unauthorized"
  | "IdempotencyConflict"
  | "DuplicateCommand"
  | "AggregateNotFound"
  | "AggregateTypeMismatch"
  | "AggregateRecycled"
  | "InvariantViolation"
  | "VisibilityProofMissing"
  | "VisibilityProofInvalid"
  | "VersionConflict"
  | "EventContractViolation"
  | "AuditAnchorMissing"
  | "UnhandledCommandError";

interface BaseCommandFailure<TCode extends CommandFailureCode> {
  readonly code: TCode;
  readonly message: string;
  readonly commandId: CommandId;
}

export interface CommandMalformedFailure
  extends BaseCommandFailure<"CommandMalformed"> {
  readonly fieldPath?: string | undefined;
}

export interface TenantViolationFailure
  extends BaseCommandFailure<"TenantViolation"> {
  readonly expectedTenantId: TenantId;
  readonly actualTenantId: TenantId;
}

export interface UnauthorizedFailure
  extends BaseCommandFailure<"Unauthorized"> {
  readonly command: AxTagCommand;
}

export interface IdempotencyConflictFailure
  extends BaseCommandFailure<"IdempotencyConflict"> {
  readonly originalCommandId: CommandId;
}

export interface DuplicateCommandFailure
  extends BaseCommandFailure<"DuplicateCommand"> {
  readonly originalCommandId: CommandId;
}

export interface AggregateNotFoundFailure
  extends BaseCommandFailure<"AggregateNotFound"> {
  readonly axTagId: AxTagId;
}

export interface AggregateTypeMismatchFailure
  extends BaseCommandFailure<"AggregateTypeMismatch"> {
  readonly axTagId: AxTagId;
}

export interface AggregateRecycledFailure
  extends BaseCommandFailure<"AggregateRecycled"> {
  readonly axTagId: AxTagId;
}

export interface InvariantViolationFailure
  extends BaseCommandFailure<"InvariantViolation"> {
  readonly invariantName: string;
}

export interface VisibilityProofMissingFailure
  extends BaseCommandFailure<"VisibilityProofMissing"> {
  readonly axTagId: AxTagId;
}

export interface VisibilityProofInvalidFailure
  extends BaseCommandFailure<"VisibilityProofInvalid"> {
  readonly axTagId: AxTagId;
}

export interface VersionConflictFailure
  extends BaseCommandFailure<"VersionConflict"> {
  readonly expectedAggregateVersion: AggregateVersion;
  readonly actualAggregateVersion: AggregateVersion;
}

export interface EventContractViolationFailure
  extends BaseCommandFailure<"EventContractViolation"> {
  readonly eventId?: EventId | undefined;
}

export interface AuditAnchorMissingFailure
  extends BaseCommandFailure<"AuditAnchorMissing"> {
  readonly axTagId: AxTagId;
}

export interface UnhandledCommandErrorFailure
  extends BaseCommandFailure<"UnhandledCommandError"> {
  readonly errorName: string;
}

export type CommandFailure =
  | CommandMalformedFailure
  | TenantViolationFailure
  | UnauthorizedFailure
  | IdempotencyConflictFailure
  | DuplicateCommandFailure
  | AggregateNotFoundFailure
  | AggregateTypeMismatchFailure
  | AggregateRecycledFailure
  | InvariantViolationFailure
  | VisibilityProofMissingFailure
  | VisibilityProofInvalidFailure
  | VersionConflictFailure
  | EventContractViolationFailure
  | AuditAnchorMissingFailure
  | UnhandledCommandErrorFailure;
