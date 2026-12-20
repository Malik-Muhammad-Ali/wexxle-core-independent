import assert from "node:assert/strict";
import test from "node:test";
import {
  addAxTagAttachmentRef,
  handleAddAttachmentRef,
  handleRequestVisibilityTransition,
  handleTransitionLifecycle,
  replayAxTagAggregateFromEvents
} from "../dist/index.js";
import {
  AttachmentMime,
  AttachmentSource,
  AxTagCommandType,
  AxTagEventType,
  CommandSource,
  EventProducer,
  HashAlgorithm,
  LifecycleState,
  Visibility
} from "../../contracts/dist/index.js";

const tenantId = "tenant-1";
const actorId = "actor-1";
const axTagId = "axtag-1";
const traceId = "trace-1";
const schemaVersion = 1;

const lifecycleEvent = (aggregateVersion, from, to, eventId) => ({
  eventId,
  tenantId,
  actorId,
  axTagId,
  traceId,
  eventType: AxTagEventType.LifecycleTransitioned,
  eventProducer: EventProducer.Command,
  causationCommandId: `command-${eventId}`,
  aggregateVersion,
  schemaVersion,
  occurredAt: `2026-05-06T00:00:0${aggregateVersion}.000Z`,
  lifecycleState: to,
  visibility: Visibility.Private,
  from,
  to
});

const recycledEvent = (aggregateVersion) => ({
  eventId: "event-recycled",
  tenantId,
  actorId,
  axTagId,
  traceId,
  eventType: AxTagEventType.AxTagRecycled,
  eventProducer: EventProducer.Command,
  causationCommandId: "command-recycled",
  aggregateVersion,
  schemaVersion,
  occurredAt: "2026-05-06T00:00:03.000Z",
  lifecycleState: LifecycleState.Recycled,
  visibility: Visibility.Tenant,
  from: LifecycleState.Active,
  to: LifecycleState.Recycled
});

const visibilityRequest = (from, to, proofReference) => {
  const base = {
    axTagId,
    tenantId,
    actorId,
    from,
    to,
    requestedAt: "2026-05-06T00:00:02.000Z",
    schemaVersion
  };

  return proofReference === undefined
    ? base
    : {
        ...base,
        proofReference
      };
};

const visibilityEvent = (aggregateVersion, from, to, proofReference) => ({
  eventId: `event-visibility-${aggregateVersion}`,
  tenantId,
  actorId,
  axTagId,
  traceId,
  eventType: AxTagEventType.VisibilityTransitionRequested,
  eventProducer: EventProducer.Command,
  causationCommandId: `command-visibility-${aggregateVersion}`,
  aggregateVersion,
  schemaVersion,
  occurredAt: `2026-05-06T00:00:0${aggregateVersion}.000Z`,
  lifecycleState: LifecycleState.Active,
  visibility: to,
  transitionRequest: visibilityRequest(from, to, proofReference)
});

const attachmentRef = (attachmentRefId, supersedesAttachmentRefId) => {
  const base = {
    attachmentRefId,
    axTagId,
    tenantId,
    source: AttachmentSource.UserProvided,
    mime: AttachmentMime.TextPlain,
    hashAlgorithm: HashAlgorithm.Sha256,
    contentHash: `sha256-${attachmentRefId}`,
    createdAt: "2026-05-06T00:00:04.000Z",
    aggregateVersion: 0,
    schemaVersion
  };

  return supersedesAttachmentRefId === undefined
    ? base
    : {
        ...base,
        supersedes: {
          supersedesAttachmentRefId
        }
      };
};

const attachmentEvent = (aggregateVersion, attachmentRefId) => ({
  eventId: `event-attachment-${aggregateVersion}`,
  tenantId,
  actorId,
  axTagId,
  traceId,
  eventType: AxTagEventType.AttachmentAdded,
  eventProducer: EventProducer.Command,
  causationCommandId: `command-attachment-${aggregateVersion}`,
  aggregateVersion,
  schemaVersion,
  occurredAt: `2026-05-06T00:00:0${aggregateVersion}.000Z`,
  lifecycleState: LifecycleState.Active,
  visibility: Visibility.Tenant,
  attachmentRef: {
    ...attachmentRef(attachmentRefId),
    aggregateVersion
  }
});

const baseEvents = () => [
  lifecycleEvent(1, LifecycleState.Draft, LifecycleState.Active, "event-life-1"),
  visibilityEvent(2, Visibility.Private, Visibility.Tenant)
];

const lifecycleCommand = (from, to) => ({
  commandId: "command-lifecycle",
  tenantId,
  actorId,
  axTagId,
  traceId,
  commandType: AxTagCommandType.TransitionLifecycle,
  commandSource: CommandSource.User,
  schemaVersion,
  issuedAt: "2026-05-06T00:01:00.000Z",
  from,
  to
});

const visibilityCommand = (from, to, proofReference) => ({
  commandId: "command-visibility",
  tenantId,
  actorId,
  axTagId,
  traceId,
  commandType: AxTagCommandType.RequestVisibilityTransition,
  commandSource: CommandSource.User,
  schemaVersion,
  issuedAt: "2026-05-06T00:01:00.000Z",
  transitionRequest: visibilityRequest(from, to, proofReference)
});

const attachmentCommand = (attachmentRefId, supersedesAttachmentRefId) => ({
  commandId: "command-attachment",
  tenantId,
  actorId,
  axTagId,
  traceId,
  commandType: AxTagCommandType.AddAttachmentRef,
  commandSource: CommandSource.User,
  schemaVersion,
  issuedAt: "2026-05-06T00:01:00.000Z",
  attachmentRef: attachmentRef(attachmentRefId, supersedesAttachmentRefId)
});

test("TransitionLifecycleCommand accepts a valid transition", () => {
  const result = handleTransitionLifecycle({
    command: lifecycleCommand(LifecycleState.Active, LifecycleState.Archived),
    events: baseEvents(),
    eventId: "event-life-3"
  });

  assert.equal(result.status, "accepted");
  assert.equal(result.expectedAggregateVersion, 2);
  assert.equal(result.proposedAggregateVersion, 3);
  assert.equal(result.event.eventType, AxTagEventType.LifecycleTransitioned);
  assert.equal(result.event.from, LifecycleState.Active);
  assert.equal(result.event.to, LifecycleState.Archived);
  assert.equal(result.updatedSnapshot.lifecycle.state, LifecycleState.Archived);
});

test("TransitionLifecycleCommand rejects an invalid transition", () => {
  const result = handleTransitionLifecycle({
    command: lifecycleCommand(LifecycleState.Active, LifecycleState.Draft),
    events: baseEvents(),
    eventId: "event-life-invalid"
  });

  assert.equal(result.status, "rejected");
  assert.equal(result.failure.code, "InvariantViolation");
  assert.equal(result.failure.invariantName, "AllowedLifecycleTransition");
});

test("TransitionLifecycleCommand rejects recycled aggregates", () => {
  const result = handleTransitionLifecycle({
    command: lifecycleCommand(LifecycleState.Recycled, LifecycleState.Active),
    events: [...baseEvents(), recycledEvent(3)],
    eventId: "event-life-recycled"
  });

  assert.equal(result.status, "rejected");
  assert.equal(result.failure.code, "AggregateRecycled");
});

test("RequestVisibilityTransitionCommand accepts a non-public transition without proof", () => {
  const result = handleRequestVisibilityTransition({
    command: visibilityCommand(Visibility.Tenant, Visibility.Private),
    events: baseEvents(),
    eventId: "event-visibility-3"
  });

  assert.equal(result.status, "accepted");
  assert.equal(result.expectedAggregateVersion, 2);
  assert.equal(result.proposedAggregateVersion, 3);
  assert.equal(result.event.eventType, AxTagEventType.VisibilityTransitionRequested);
  assert.equal(result.event.transitionRequest.to, Visibility.Private);
  assert.equal(result.updatedSnapshot.visibility.visibility, Visibility.Private);
  assert.equal(result.updatedSnapshot.visibility.history.length, 2);
});

test("RequestVisibilityTransitionCommand rejects public transitions without proof", () => {
  const result = handleRequestVisibilityTransition({
    command: visibilityCommand(Visibility.Tenant, Visibility.Public),
    events: baseEvents(),
    eventId: "event-visibility-public-no-proof"
  });

  assert.equal(result.status, "rejected");
  assert.equal(result.failure.code, "VisibilityProofMissing");
});

test("RequestVisibilityTransitionCommand rejects proof on non-public transitions", () => {
  const result = handleRequestVisibilityTransition({
    command: visibilityCommand(
      Visibility.Tenant,
      Visibility.Private,
      "public-proof-1"
    ),
    events: baseEvents(),
    eventId: "event-visibility-private-proof"
  });

  assert.equal(result.status, "rejected");
  assert.equal(result.failure.code, "VisibilityProofInvalid");
});

test("AddAttachmentRefCommand accepts a unique attachment ref", () => {
  const result = handleAddAttachmentRef({
    command: attachmentCommand("attachment-1"),
    events: baseEvents(),
    eventId: "event-attachment-3"
  });

  assert.equal(result.status, "accepted");
  assert.equal(result.expectedAggregateVersion, 2);
  assert.equal(result.proposedAggregateVersion, 3);
  assert.equal(result.event.eventType, AxTagEventType.AttachmentAdded);
  assert.equal(result.event.attachmentRef.attachmentRefId, "attachment-1");
  assert.equal(result.event.attachmentRef.aggregateVersion, 3);
  assert.equal(result.updatedSnapshot.attachments.attachments.length, 1);
});

test("AddAttachmentRefCommand rejects duplicate attachment refs", () => {
  const result = handleAddAttachmentRef({
    command: attachmentCommand("attachment-1"),
    events: [...baseEvents(), attachmentEvent(3, "attachment-1")],
    eventId: "event-attachment-duplicate"
  });

  assert.equal(result.status, "rejected");
  assert.equal(result.failure.code, "InvariantViolation");
  assert.equal(result.failure.invariantName, "AttachmentRefIdUnique");
});

test("AddAttachmentRefCommand rejects missing supersedes refs", () => {
  const result = handleAddAttachmentRef({
    command: attachmentCommand("attachment-2", "attachment-missing"),
    events: baseEvents(),
    eventId: "event-attachment-supersedes"
  });

  assert.equal(result.status, "rejected");
  assert.equal(result.failure.code, "InvariantViolation");
  assert.equal(result.failure.invariantName, "SupersedesAttachmentRefExists");
});

test("replay preserves deterministic aggregateVersion ordering", () => {
  const state = replayAxTagAggregateFromEvents([
    ...baseEvents(),
    attachmentEvent(3, "attachment-1")
  ]);

  assert.equal(state.aggregateVersion, 3);
  assert.equal(state.appliedEvents.length, 3);
  assert.equal(state.lifecycle.state, LifecycleState.Active);
  assert.equal(state.visibility.visibility, Visibility.Tenant);
  assert.equal(state.attachments.attachments[0].aggregateVersion, 3);
});
