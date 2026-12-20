import type {
  AggregateVersion,
  AxTagId,
  EventId
} from "@wexxle/contracts";

export class ReplayOrderError extends Error {
  public constructor(
    public readonly expectedAggregateVersion: AggregateVersion,
    public readonly actualAggregateVersion: AggregateVersion,
    public readonly eventId: EventId
  ) {
    super("AxTAG replay event order violation");
    this.name = "ReplayOrderError";
  }
}

export class VersionConflictError extends Error {
  public constructor(
    public readonly currentAggregateVersion: AggregateVersion,
    public readonly attemptedAggregateVersion: AggregateVersion
  ) {
    super("AxTAG aggregate version conflict");
    this.name = "VersionConflictError";
  }
}

export class AggregateIdentityMismatchError extends Error {
  public constructor(
    public readonly expectedAxTagId: AxTagId,
    public readonly actualAxTagId: AxTagId,
    public readonly eventId: EventId
  ) {
    super("AxTAG aggregate identity mismatch");
    this.name = "AggregateIdentityMismatchError";
  }
}

export class RecycledAggregateTerminalError extends Error {
  public constructor(
    public readonly axTagId: AxTagId,
    public readonly eventId: EventId
  ) {
    super("AxTAG recycled aggregate is terminal");
    this.name = "RecycledAggregateTerminalError";
  }
}
