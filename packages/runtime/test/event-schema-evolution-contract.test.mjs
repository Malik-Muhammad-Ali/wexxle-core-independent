import assert from "node:assert/strict";
import test from "node:test";
import {
  AxTagEventType,
  EventSchemaChangeKind,
  EventSchemaEvolutionFailureCode
} from "../../contracts/dist/index.js";

const runtime = await import("../dist/index.js");

const schemaVersion = 1;
const eventType = AxTagEventType.LifecycleTransitioned;

const assertSchemaEvolutionContractAvailable = () => {
  assert.equal(
    typeof runtime.describeEventSchemaEvolutionContract,
    "function",
    "describeEventSchemaEvolutionContract is pending implementation"
  );
};

const describeContract = (overrides = {}) => {
  assertSchemaEvolutionContractAvailable();

  return runtime.describeEventSchemaEvolutionContract({
    eventType,
    schemaVersion,
    ...overrides
  });
};

test("existing committed events are immutable", () => {
  const result = describeContract();

  assert.equal(result.existingCommittedEventsImmutable, true);
  assert.equal(result.schemaEvolutionMutatesCommittedEvidence, false);
});

test("event meaning cannot be rewritten", () => {
  const result = describeContract();

  assert.equal(result.eventMeaningCanBeRewritten, false);
});

test("new event fields are additive by default", () => {
  const result = describeContract();

  assert.equal(result.newEventFieldsAdditiveByDefault, true);
  assert.equal(result.allowedChangeKinds.includes(EventSchemaChangeKind.Additive), true);
});

test("breaking event changes require a new event version", () => {
  const result = describeContract({
    changeKind: EventSchemaChangeKind.Breaking
  });

  assert.equal(result.breakingChangesRequireNewEventVersion, true);
});

test("replay remains compatible with committed evidence", () => {
  const result = describeContract();

  assert.equal(result.replayCompatibleWithCommittedEvidence, true);
});

test("deprecated events remain replayable", () => {
  const result = describeContract({
    changeKind: EventSchemaChangeKind.Deprecation
  });

  assert.equal(result.deprecatedEventsRemainReplayable, true);
});

test("event aliases must not change meaning", () => {
  const result = describeContract({
    changeKind: EventSchemaChangeKind.Alias
  });

  assert.equal(result.eventAliasesMayChangeMeaning, false);
});

test("snapshot invalidation occurs when event interpretation changes", () => {
  const result = describeContract({
    changeKind: EventSchemaChangeKind.InterpretationChange
  });

  assert.equal(result.snapshotInvalidationRequiredWhenInterpretationChanges, true);
});

test("projection rebuild tolerates versioned event history", () => {
  const result = describeContract();

  assert.equal(result.projectionRebuildToleratesVersionedEventHistory, true);
});

test("unknown event versions fail explicitly", () => {
  const result = describeContract({
    failureCode: EventSchemaEvolutionFailureCode.UnknownEventVersion
  });

  assert.equal(result.unknownEventVersionsFailExplicitly, true);
  assert.equal(
    result.failureCodes.includes(
      EventSchemaEvolutionFailureCode.UnknownEventVersion
    ),
    true
  );
});

test("no silent event migration occurs during replay", () => {
  const result = describeContract({
    failureCode: EventSchemaEvolutionFailureCode.SilentEventMigrationAttempted
  });

  assert.equal(result.silentEventMigrationDuringReplay, false);
  assert.equal(
    result.failureCodes.includes(
      EventSchemaEvolutionFailureCode.SilentEventMigrationAttempted
    ),
    true
  );
});

test("schema evolution does not mutate committed evidence", () => {
  const result = describeContract({
    failureCode: EventSchemaEvolutionFailureCode.CommittedEvidenceMutationAttempted
  });

  assert.equal(result.schemaEvolutionMutatesCommittedEvidence, false);
  assert.equal(
    result.failureCodes.includes(
      EventSchemaEvolutionFailureCode.CommittedEvidenceMutationAttempted
    ),
    true
  );
});
