import type {
  AxTagCommand,
  AxTagEvent
} from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import type { AuditAnchorIntent } from "../orchestration/audit-anchor-intent.js";
import type { AggregateExecutionContract } from "../orchestration/aggregate-execution.js";
import type { IdempotencyDecision } from "../orchestration/idempotency-decision.js";
import type { VersionAssignmentContract } from "../orchestration/version-assignment.js";
import type { CommandResult } from "./command-result.js";

export interface CommandHandlerContext<
  TCommand extends AxTagCommand = AxTagCommand,
  TEvent extends AxTagEvent = AxTagEvent
> {
  readonly command: TCommand;
  readonly aggregateState: AxTagAggregateState;
  readonly auditAnchorIntent: AuditAnchorIntent;
  readonly idempotencyDecision: IdempotencyDecision;
  readonly aggregateExecution: AggregateExecutionContract<TCommand, TEvent>;
  readonly versionAssignment: VersionAssignmentContract<TEvent>;
}

export interface CommandHandler<
  TCommand extends AxTagCommand = AxTagCommand,
  TEvent extends AxTagEvent = AxTagEvent
> {
  handle(commandContext: CommandHandlerContext<TCommand, TEvent>): CommandResult<
    TCommand,
    TEvent
  >;
}
