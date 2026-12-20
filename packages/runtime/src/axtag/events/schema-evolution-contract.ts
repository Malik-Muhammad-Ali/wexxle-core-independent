import type {
  AxTagEventType,
  SchemaVersion
} from "@wexxle/contracts";
import {
  EventSchemaChangeKind,
  EventSchemaEvolutionFailureCode
} from "@wexxle/contracts";

export interface EventSchemaEvolutionContractInput {
  readonly eventType: AxTagEventType;
  readonly schemaVersion: SchemaVersion | number;
  readonly changeKind?: EventSchemaChangeKind | undefined;
  readonly failureCode?: EventSchemaEvolutionFailureCode | undefined;
}

export interface EventSchemaEvolutionContractDescriptor {
  readonly eventType: AxTagEventType;
  readonly schemaVersion: SchemaVersion | number;
  readonly allowedChangeKinds: readonly EventSchemaChangeKind[];
  readonly requestedChangeKind: EventSchemaChangeKind | null;
  readonly failureCodes: readonly EventSchemaEvolutionFailureCode[];
  readonly existingCommittedEventsImmutable: true;
  readonly eventMeaningCanBeRewritten: false;
  readonly newEventFieldsAdditiveByDefault: true;
  readonly breakingChangesRequireNewEventVersion: true;
  readonly replayCompatibleWithCommittedEvidence: true;
  readonly deprecatedEventsRemainReplayable: true;
  readonly eventAliasesMayChangeMeaning: false;
  readonly snapshotInvalidationRequiredWhenInterpretationChanges: true;
  readonly projectionRebuildToleratesVersionedEventHistory: true;
  readonly unknownEventVersionsFailExplicitly: true;
  readonly silentEventMigrationDuringReplay: false;
  readonly schemaEvolutionMutatesCommittedEvidence: false;
}

const allowedChangeKinds = Object.freeze([
  EventSchemaChangeKind.Additive,
  EventSchemaChangeKind.Breaking,
  EventSchemaChangeKind.Deprecation,
  EventSchemaChangeKind.Alias,
  EventSchemaChangeKind.InterpretationChange
]);

export const describeEventSchemaEvolutionContract = (
  input: EventSchemaEvolutionContractInput
): EventSchemaEvolutionContractDescriptor => {
  const failureCodes =
    input.failureCode === undefined
      ? Object.freeze([] as EventSchemaEvolutionFailureCode[])
      : Object.freeze([input.failureCode]);

  return Object.freeze({
    eventType: input.eventType,
    schemaVersion: input.schemaVersion,
    allowedChangeKinds,
    requestedChangeKind: input.changeKind ?? null,
    failureCodes,
    existingCommittedEventsImmutable: true,
    eventMeaningCanBeRewritten: false,
    newEventFieldsAdditiveByDefault: true,
    breakingChangesRequireNewEventVersion: true,
    replayCompatibleWithCommittedEvidence: true,
    deprecatedEventsRemainReplayable: true,
    eventAliasesMayChangeMeaning: false,
    snapshotInvalidationRequiredWhenInterpretationChanges: true,
    projectionRebuildToleratesVersionedEventHistory: true,
    unknownEventVersionsFailExplicitly: true,
    silentEventMigrationDuringReplay: false,
    schemaEvolutionMutatesCommittedEvidence: false
  });
};
