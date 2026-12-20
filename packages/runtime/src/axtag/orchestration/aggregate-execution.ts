import type {
  AxTagCommand,
  AxTagEvent
} from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import type { CommandFailure } from "../errors/command-failures.js";

export interface AggregateExecutionAccepted<
  TEvent extends AxTagEvent = AxTagEvent
> {
  readonly status: "accepted";
  readonly events: readonly TEvent[];
}

export interface AggregateExecutionRejected {
  readonly status: "rejected";
  readonly failure: CommandFailure;
}

export type AggregateExecutionResult<
  TEvent extends AxTagEvent = AxTagEvent
> = AggregateExecutionAccepted<TEvent> | AggregateExecutionRejected;

export interface AggregateExecutionContract<
  TCommand extends AxTagCommand = AxTagCommand,
  TEvent extends AxTagEvent = AxTagEvent
> {
  execute(
    aggregateState: AxTagAggregateState,
    command: TCommand
  ): AggregateExecutionResult<TEvent>;
}
