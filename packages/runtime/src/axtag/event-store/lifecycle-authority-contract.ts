import type {
  SchemaVersion,
  TenantId
} from "@wexxle/contracts";
import { LifecycleAuthorityViolationCategory } from "@wexxle/contracts";

export interface LifecycleAuthorityContractDescriptorInput {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
}

export interface LifecycleAuthorityContractDescriptor {
  readonly tenantId: TenantId;
  readonly schemaVersion: SchemaVersion | number;
  readonly violationCategories: readonly LifecycleAuthorityViolationCategory[];
  readonly eventStreamScopedLifecycleAuthority: true;
  readonly replaySafeLifecycleState: true;
  readonly lifecycleStateDerivedFromAuthoritativeEvents: true;
  readonly snapshotsDefineLifecycleAuthority: false;
  readonly projectionsDefineLifecycleAuthority: false;
  readonly persistenceDefinesLifecycleAuthority: false;
  readonly externalSystemsDefineLifecycleAuthority: false;
  readonly coldStartRestorationPreservesLifecycleState: true;
  readonly projectionRebuildPreservesLifecycleState: true;
  readonly snapshotRebuildPreservesLifecycleState: true;
  readonly schemaEvolutionPreservesLifecycleState: true;
  readonly lifecycleTransitionsDeterministic: true;
  readonly invalidLifecycleTransitionsFailExplicitly: true;
  readonly terminalLifecycleStateBlocksMutableEvents: true;
  readonly terminalLifecycleStateChangesAggregateIdentity: false;
  readonly ownershipChangesOverrideTerminalLifecycleState: false;
  readonly visibilityChangesOverrideTerminalLifecycleState: false;
  readonly transferEventsOverrideTerminalLifecycleState: false;
  readonly lifecycleAuthorityViolationsCategorized: true;
  readonly stableRarelyEdited: true;
  readonly lifecycleChangesRedefineAggregateIdentity: false;
}

const violationCategories = Object.freeze([
  LifecycleAuthorityViolationCategory.SnapshotLifecycleAuthorityAttempt,
  LifecycleAuthorityViolationCategory.ProjectionLifecycleAuthorityAttempt,
  LifecycleAuthorityViolationCategory.PersistenceLifecycleAuthorityAttempt,
  LifecycleAuthorityViolationCategory.ExternalLifecycleAuthorityAttempt,
  LifecycleAuthorityViolationCategory.InvalidLifecycleTransition,
  LifecycleAuthorityViolationCategory.TerminalLifecycleMutationAttempt,
  LifecycleAuthorityViolationCategory.TerminalLifecycleIdentityMutationAttempt,
  LifecycleAuthorityViolationCategory.OwnershipTerminalLifecycleOverrideAttempt,
  LifecycleAuthorityViolationCategory.VisibilityTerminalLifecycleOverrideAttempt,
  LifecycleAuthorityViolationCategory.TransferTerminalLifecycleOverrideAttempt
]);

export const describeLifecycleAuthorityContract = (
  input: LifecycleAuthorityContractDescriptorInput
): LifecycleAuthorityContractDescriptor =>
  Object.freeze({
    tenantId: input.tenantId,
    schemaVersion: input.schemaVersion,
    violationCategories,
    eventStreamScopedLifecycleAuthority: true,
    replaySafeLifecycleState: true,
    lifecycleStateDerivedFromAuthoritativeEvents: true,
    snapshotsDefineLifecycleAuthority: false,
    projectionsDefineLifecycleAuthority: false,
    persistenceDefinesLifecycleAuthority: false,
    externalSystemsDefineLifecycleAuthority: false,
    coldStartRestorationPreservesLifecycleState: true,
    projectionRebuildPreservesLifecycleState: true,
    snapshotRebuildPreservesLifecycleState: true,
    schemaEvolutionPreservesLifecycleState: true,
    lifecycleTransitionsDeterministic: true,
    invalidLifecycleTransitionsFailExplicitly: true,
    terminalLifecycleStateBlocksMutableEvents: true,
    terminalLifecycleStateChangesAggregateIdentity: false,
    ownershipChangesOverrideTerminalLifecycleState: false,
    visibilityChangesOverrideTerminalLifecycleState: false,
    transferEventsOverrideTerminalLifecycleState: false,
    lifecycleAuthorityViolationsCategorized: true,
    stableRarelyEdited: true,
    lifecycleChangesRedefineAggregateIdentity: false
  });
