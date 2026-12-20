import type { AxTagEvent } from "@wexxle/contracts";
import type { AxTagAggregateState } from "../aggregate/index.js";
import {
  applyAxTagEvent,
  createEmptyAxTagAggregateState
} from "../events/index.js";

export const replayAxTagAggregateFromEvents = (
  events: readonly AxTagEvent[]
): AxTagAggregateState =>
  events.reduce<AxTagAggregateState>(
    (state, event) => applyAxTagEvent(state, event),
    createEmptyAxTagAggregateState()
  );
