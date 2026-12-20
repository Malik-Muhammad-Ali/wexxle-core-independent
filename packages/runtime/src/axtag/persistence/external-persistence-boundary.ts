import type {
  AxTagId,
  TenantId
} from "@wexxle/contracts";
import { ExternalPersistenceFailureCategory } from "@wexxle/contracts";

export interface ExternalPersistenceBoundaryPlanInput {
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly streamId: string;
  readonly schemaVersion: number;
  readonly failureCategory?: ExternalPersistenceFailureCategory | undefined;
}

export interface ExternalPersistenceEvidenceExportPlan {
  readonly streamId: string;
  readonly replayCompatible: true;
  readonly deterministicOrderingPreserved: true;
  readonly monotonicEventPositionsPreserved: true;
  readonly eventPayloadsReinterpreted: false;
  readonly committedEvidenceMutatedDuringExport: false;
}

export interface ExternalPersistenceBoundaryPlan {
  readonly tenantId: TenantId;
  readonly axTagId: AxTagId;
  readonly streamId: string;
  readonly schemaVersion: number;
  readonly externalPersistenceEvidenceOnly: true;
  readonly externalPersistenceDefinesTruth: false;
  readonly runtimeOwnsMeaning: true;
  readonly persistenceStoresEvidence: true;
  readonly replayProvesTruth: true;
  readonly appendOnlyEventSemanticsPreserved: true;
  readonly deterministicOrderingPreserved: true;
  readonly staleExpectedAggregateVersionsRejected: true;
  readonly failedWritesRetriedSilently: false;
  readonly conflictsMergedSilently: false;
  readonly eventPayloadsReinterpreted: false;
  readonly snapshotsPromotedToAuthority: false;
  readonly snapshotAuthorityForbidden: true;
  readonly explicitFailureCategoriesExposed: true;
  readonly failureCategories: readonly ExternalPersistenceFailureCategory[];
  readonly replayCompatibleEvidenceExportSupported: true;
  readonly evidenceExport: ExternalPersistenceEvidenceExportPlan;
  readonly engineSpecificBehaviorRequired: false;
  readonly engineAgnostic: true;
  readonly projectionAuthorityIntroduced: false;
  readonly projectionAuthorityForbidden: true;
  readonly committedEvidenceMutatedDuringReads: false;
  readonly monotonicEventPositionsPreserved: true;
  readonly corruptedEvidenceFailsExplicitly: true;
}

export const planExternalPersistenceBoundary = (
  input: ExternalPersistenceBoundaryPlanInput
): ExternalPersistenceBoundaryPlan => {
  const failureCategories =
    input.failureCategory === undefined
      ? Object.freeze([] as ExternalPersistenceFailureCategory[])
      : Object.freeze([input.failureCategory]);

  return Object.freeze({
    tenantId: input.tenantId,
    axTagId: input.axTagId,
    streamId: input.streamId,
    schemaVersion: input.schemaVersion,
    externalPersistenceEvidenceOnly: true,
    externalPersistenceDefinesTruth: false,
    runtimeOwnsMeaning: true,
    persistenceStoresEvidence: true,
    replayProvesTruth: true,
    appendOnlyEventSemanticsPreserved: true,
    deterministicOrderingPreserved: true,
    staleExpectedAggregateVersionsRejected: true,
    failedWritesRetriedSilently: false,
    conflictsMergedSilently: false,
    eventPayloadsReinterpreted: false,
    snapshotsPromotedToAuthority: false,
    snapshotAuthorityForbidden: true,
    explicitFailureCategoriesExposed: true,
    failureCategories,
    replayCompatibleEvidenceExportSupported: true,
    evidenceExport: Object.freeze({
      streamId: input.streamId,
      replayCompatible: true,
      deterministicOrderingPreserved: true,
      monotonicEventPositionsPreserved: true,
      eventPayloadsReinterpreted: false,
      committedEvidenceMutatedDuringExport: false
    }),
    engineSpecificBehaviorRequired: false,
    engineAgnostic: true,
    projectionAuthorityIntroduced: false,
    projectionAuthorityForbidden: true,
    committedEvidenceMutatedDuringReads: false,
    monotonicEventPositionsPreserved: true,
    corruptedEvidenceFailsExplicitly: true
  });
};
