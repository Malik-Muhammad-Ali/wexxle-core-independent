import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { TemporalOrderingViolationCategory } from "@wexxle/contracts";

export interface TemporalOrderingContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface TemporalOrderingContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly violationCategories: readonly TemporalOrderingViolationCategory[];
  readonly temporalOrderingAuthoritative: true;
  readonly eventPositionsMonotonic: true;
  readonly eventOrderingDeterministic: true;
  readonly aggregateStreamOrderingPreserved: true;
  readonly replayOrderEqualsAppendOrder: true;
  readonly rebuildOrderEqualsReplayOrder: true;
  readonly restorationOrderEqualsReplayOrder: true;
  readonly snapshotRestorationMovesAheadOfCommittedEventPosition: false;
  readonly corruptedOrderingFailsExplicitly: true;
  readonly versionDiscontinuitiesFailExplicitly: true;
  readonly duplicatePositionsFailExplicitly: true;
  readonly replaySilentlyReordersEvents: false;
  readonly persistenceLayersRedefineOrdering: false;
  readonly externalSystemsDefineAuthorityOrdering: false;
  readonly eventTimestampsAuthoritative: false;
  readonly eventTimestampsInformational: true;
  readonly orderingSurvivesColdStartRestoration: true;
  readonly orderingSurvivesProjectionRebuild: true;
  readonly orderingSurvivesSchemaEvolution: true;
  readonly orderingSemanticsAppendOnly: true;
  readonly orderingViolationsExplicitAndCategorized: true;
  readonly stableRarelyEdited: true;
  readonly clocksAuthoritative: false;
  readonly wallClockConflictResolutionAllowed: false;
  readonly distributedCoordinationRequired: false;
}

const violationCategories = Object.freeze([
  TemporalOrderingViolationCategory.CorruptedOrdering,
  TemporalOrderingViolationCategory.VersionDiscontinuity,
  TemporalOrderingViolationCategory.DuplicatePosition,
  TemporalOrderingViolationCategory.SilentReorderAttempt,
  TemporalOrderingViolationCategory.PersistenceOrderingRedefinitionAttempt,
  TemporalOrderingViolationCategory.ExternalOrderingAuthorityAttempt,
  TemporalOrderingViolationCategory.ClockAuthorityAttempt,
  TemporalOrderingViolationCategory.NonAppendOnlyOrderingAttempt
]);

export const describeTemporalOrderingContract = (
  input: TemporalOrderingContractDescriptorInput
): TemporalOrderingContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    violationCategories,
    temporalOrderingAuthoritative: true,
    eventPositionsMonotonic: true,
    eventOrderingDeterministic: true,
    aggregateStreamOrderingPreserved: true,
    replayOrderEqualsAppendOrder: true,
    rebuildOrderEqualsReplayOrder: true,
    restorationOrderEqualsReplayOrder: true,
    snapshotRestorationMovesAheadOfCommittedEventPosition: false,
    corruptedOrderingFailsExplicitly: true,
    versionDiscontinuitiesFailExplicitly: true,
    duplicatePositionsFailExplicitly: true,
    replaySilentlyReordersEvents: false,
    persistenceLayersRedefineOrdering: false,
    externalSystemsDefineAuthorityOrdering: false,
    eventTimestampsAuthoritative: false,
    eventTimestampsInformational: true,
    orderingSurvivesColdStartRestoration: true,
    orderingSurvivesProjectionRebuild: true,
    orderingSurvivesSchemaEvolution: true,
    orderingSemanticsAppendOnly: true,
    orderingViolationsExplicitAndCategorized: true,
    stableRarelyEdited: true,
    clocksAuthoritative: false,
    wallClockConflictResolutionAllowed: false,
    distributedCoordinationRequired: false
  });
