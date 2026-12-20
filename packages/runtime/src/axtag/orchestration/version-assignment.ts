import type {
  AggregateVersion,
  AxTagEvent
} from "@wexxle/contracts";

export interface AssignedEventVersion<TEvent extends AxTagEvent = AxTagEvent> {
  readonly event: TEvent;
  readonly aggregateVersion: AggregateVersion;
}

export interface VersionAssignment<TEvent extends AxTagEvent = AxTagEvent> {
  readonly expectedAggregateVersion: AggregateVersion;
  readonly assignedEvents: readonly AssignedEventVersion<TEvent>[];
}

export interface VersionAssignmentContract<
  TEvent extends AxTagEvent = AxTagEvent
> {
  assignVersions(
    currentAggregateVersion: AggregateVersion,
    events: readonly TEvent[]
  ): VersionAssignment<TEvent>;
}
