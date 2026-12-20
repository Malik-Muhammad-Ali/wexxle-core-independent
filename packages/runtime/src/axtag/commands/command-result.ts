import type {
  AggregateVersion,
  AxTagCommand,
  AxTagEvent,
  CommandId,
  TraceId
} from "@wexxle/contracts";
import type { AuditAnchorIntent } from "../orchestration/audit-anchor-intent.js";
import type { CommandFailure } from "../errors/command-failures.js";
import type { IdempotencyDecision } from "../orchestration/idempotency-decision.js";
import type { VersionAssignment } from "../orchestration/version-assignment.js";

export interface CommandAcceptedResult<
  TCommand extends AxTagCommand = AxTagCommand,
  TEvent extends AxTagEvent = AxTagEvent
> {
  readonly status: "accepted";
  readonly command: TCommand;
  readonly commandId: CommandId;
  readonly traceId: TraceId;
  readonly expectedAggregateVersion: AggregateVersion;
  readonly events: readonly TEvent[];
  readonly auditAnchorIntent: AuditAnchorIntent;
  readonly idempotencyDecision: IdempotencyDecision;
  readonly versionAssignment: VersionAssignment<TEvent>;
}

export interface CommandRejectedResult<
  TCommand extends AxTagCommand = AxTagCommand
> {
  readonly status: "rejected";
  readonly command: TCommand;
  readonly commandId: CommandId;
  readonly traceId: TraceId;
  readonly failure: CommandFailure;
  readonly idempotencyDecision?: IdempotencyDecision | undefined;
}

export type CommandResult<
  TCommand extends AxTagCommand = AxTagCommand,
  TEvent extends AxTagEvent = AxTagEvent
> =
  | CommandAcceptedResult<TCommand, TEvent>
  | CommandRejectedResult<TCommand>;
