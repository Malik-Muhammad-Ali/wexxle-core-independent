import assert from "node:assert/strict";
import test from "node:test";
import {
  dropAxTagForPickup,
  finalizeAxTagPickupAfterRecallWindow,
  pickupDroppedAxTag,
  reclaimPickedUpAxTag,
  replayAxTagTransferGovernance,
  transferAxTagOwnership
} from "../dist/index.js";
import {
  AxTagDropState,
  AxTagKind,
  AxTagPickupPrivacyRule,
  LifecycleState,
  OwnershipRole,
  OwnershipTransferBasis,
  SpatialKind,
  TransferMechanism,
  Visibility
} from "../../contracts/dist/index.js";

const tenantId = "tenant-1";
const axTagId = "axtag-transfer-1";
const priorOwnerActorId = "actor-prior-owner";
const currentHolderActorId = "actor-holder";
const pickupActorId = "actor-pickup";
const schemaVersion = 1;

const identity = {
  axTagId,
  tenantId,
  creatorActorId: priorOwnerActorId,
  kind: AxTagKind.Rich,
  createdAt: "2026-05-06T00:00:00.000Z",
  aggregateVersion: 1,
  schemaVersion
};

const lifecycle = (state = LifecycleState.Active) =>
  state === LifecycleState.Recycled
    ? {
        axTagId,
        tenantId,
        state: LifecycleState.Recycled,
        aggregateVersion: 1,
        schemaVersion,
        history: [],
        terminal: {
          state: LifecycleState.Recycled,
          allowedTransitions: []
        }
      }
    : {
        axTagId,
        tenantId,
        state,
        aggregateVersion: 1,
        schemaVersion,
        history: []
      };

const visibility = (value = Visibility.Private, aggregateVersion = 1) => ({
  axTagId,
  tenantId,
  visibility: value,
  aggregateVersion,
  schemaVersion,
  history: []
});

const ownership = (actorId = priorOwnerActorId, history = []) => ({
  axTagId,
  tenantOwnership: {
    tenantId,
    ownershipRole: OwnershipRole.Owner
  },
  actorOfRecord: {
    actorId,
    ownershipRole: OwnershipRole.ActorOfRecord
  },
  aggregateVersion: 1,
  schemaVersion,
  custodians: [
    {
      actorId,
      role: OwnershipRole.Custodian
    }
  ],
  history
});

const location = (label, aggregateVersion = 1) => ({
  axTagId,
  tenantId,
  spatialKind: SpatialKind.Point,
  geometry: {
    latitude: 40,
    longitude: -73
  },
  label,
  validatedAt: "2026-05-06T00:00:00.000Z",
  aggregateVersion,
  schemaVersion
});

const dropGovernance = (holderActorId = priorOwnerActorId) => ({
  axTagId,
  tenantId,
  holderActorId,
  dropState: AxTagDropState.Owned,
  ownedInteractionRangeMeters: 100,
  droppedDiscoveryRangeMeters: 3,
  pickupProximityMeters: 3,
  droppedItemsVisibility: Visibility.Public,
  carriedItemsVisibility: Visibility.Private,
  pickupPrivacyRule: AxTagPickupPrivacyRule.PrivatizeOnPickup,
  recallWindowMinutes: 30,
  firstValidPickupEstablishesControl: true,
  pickupStartsNewLocationHistory: true,
  aggregateVersion: 1,
  schemaVersion
});

const baseState = (
  ownerActorId = priorOwnerActorId,
  lifecycleState = LifecycleState.Active
) => ({
  axTagId,
  tenantId,
  identity,
  lifecycle: lifecycle(lifecycleState),
  visibility: visibility(),
  ownership: ownership(ownerActorId),
  spatial: [location("pre-transfer")],
  trackingRights: {
    [ownerActorId]: true
  },
  shareVisibility: {
    [ownerActorId]: true
  },
  dropGovernance: dropGovernance(ownerActorId),
  recallRequests: []
});

const receiptGhost = (state = baseState()) => ({
  receiptGhostId: "receipt-ghost-1",
  sourceAxTagId: axTagId,
  tenantId,
  priorOwnerActorId,
  transferActorId: currentHolderActorId,
  createdAt: "2026-05-06T00:01:00.000Z",
  aggregateVersion: 2,
  schemaVersion,
  immutablePreTransferState: {
    identity: state.identity,
    lifecycle: state.lifecycle,
    visibility: state.visibility,
    ownership: state.ownership,
    spatial: state.spatial
  }
});

const xwitnessAttestation = () => ({
  attestationId: "xwitness-transfer-1",
  axTagId,
  tenantId,
  fromActorId: priorOwnerActorId,
  toActorId: currentHolderActorId,
  attestedAt: "2026-05-06T00:01:00.000Z",
  mechanism: TransferMechanism.XwitnessAttested,
  aggregateVersion: 2,
  schemaVersion
});

const transferRequest = (overrides = {}) => ({
  axTagId,
  tenantId,
  fromActorId: priorOwnerActorId,
  toActorId: currentHolderActorId,
  basis: OwnershipTransferBasis.DirectTransfer,
  mechanism: TransferMechanism.XwitnessAttested,
  receiptGhost: receiptGhost(),
  attestation: xwitnessAttestation(),
  occurredAt: "2026-05-06T00:01:00.000Z",
  aggregateVersion: 2,
  schemaVersion,
  ...overrides
});

const pickupAxTag = (state, observedDistanceMeters = 2) =>
  pickupDroppedAxTag(state, pickupActorId, observedDistanceMeters);

const replayGovernance = (events) =>
  replayAxTagTransferGovernance(baseState(), events);

test("owned AxTAG allows broader configured interaction range", () => {
  const state = baseState();

  assert.equal(state.dropGovernance.dropState, AxTagDropState.Owned);
  assert.equal(state.dropGovernance.ownedInteractionRangeMeters, 100);
});

test("transfer preserves aggregate identity", () => {
  const result = transferAxTagOwnership(baseState(), transferRequest());

  assert.equal(result.status, "accepted");
  assert.equal(result.state.axTagId, axTagId);
  assert.equal(result.state.tenantId, tenantId);
});

test("transfer requires receipt ghost ref", () => {
  const result = transferAxTagOwnership(
    baseState(),
    transferRequest({ receiptGhost: undefined })
  );

  assert.equal(result.status, "rejected");
  assert.equal(result.reason, "ReceiptGhostRequired");
});

test("transfer requires xwitness transfer attestation ref", () => {
  const result = transferAxTagOwnership(
    baseState(),
    transferRequest({ attestation: undefined })
  );

  assert.equal(result.status, "rejected");
  assert.equal(result.reason, "XwitnessAttestationRequired");
});

test("transfer preserves immutable ownership lineage", () => {
  const state = baseState();
  const result = transferAxTagOwnership(
    state,
    transferRequest({ receiptGhost: receiptGhost(state) })
  );

  assert.equal(result.status, "accepted");
  assert.deepEqual(
    result.transfer.receiptGhost.immutablePreTransferState.ownership,
    state.ownership
  );
  assert.equal(result.state.ownership.history.length, 1);
});

test("transfer rejects recycled aggregate", () => {
  const result = transferAxTagOwnership(
    baseState(priorOwnerActorId, LifecycleState.Recycled),
    transferRequest()
  );

  assert.equal(result.status, "rejected");
  assert.equal(result.reason, "AggregateRecycled");
});

test("dropped AxTAG becomes public and discoverable nearby", () => {
  const state = dropAxTagForPickup(baseState());

  assert.equal(state.visibility.visibility, Visibility.Public);
  assert.equal(state.dropGovernance.dropState, AxTagDropState.DroppedPublic);
  assert.equal(state.dropGovernance.droppedDiscoveryRangeMeters, 3);
});

test("dropped AxTAG may appear on map or AR surfaces", () => {
  const state = dropAxTagForPickup(baseState());

  assert.equal(state.dropGovernance.mapDiscoverable, true);
  assert.equal(state.dropGovernance.arDiscoverable, true);
});

test("pickup rejects remote claiming outside proximity", () => {
  const result = pickupAxTag(dropAxTagForPickup(baseState()), 10);

  assert.equal(result.status, "rejected");
  assert.equal(result.reason, "PickupProximityRequired");
});

test("pickup privatizes dropped public AxTAG immediately", () => {
  const result = pickupAxTag(dropAxTagForPickup(baseState()));

  assert.equal(result.status, "accepted");
  assert.equal(result.state.visibility.visibility, Visibility.Private);
  assert.equal(result.state.publicDiscoveryActive, false);
});

test("pickup resets location-history origin", () => {
  const result = pickupAxTag(dropAxTagForPickup(baseState()));

  assert.equal(result.status, "accepted");
  assert.equal(result.state.spatial.length, 1);
  assert.equal(result.state.spatial[0].label, "pickup-origin");
});

test("first valid pickup establishes pending recall control", () => {
  const result = pickupAxTag(dropAxTagForPickup(baseState()));

  assert.equal(result.status, "accepted");
  assert.equal(result.state.ownership.actorOfRecord.actorId, pickupActorId);
  assert.equal(result.state.dropGovernance.dropState, AxTagDropState.PickedUpPendingRecall);
});

test("subsequent pickup attempts reject during pending recall", () => {
  const first = pickupAxTag(dropAxTagForPickup(baseState()));
  const second = pickupDroppedAxTag(first.state, "actor-late-pickup", 1);

  assert.equal(first.status, "accepted");
  assert.equal(second.status, "rejected");
  assert.equal(second.reason, "AlreadyClaimed");
});

test("pickup creates original-owner recall opportunity", () => {
  const result = pickupAxTag(dropAxTagForPickup(baseState()));

  assert.equal(result.status, "accepted");
  assert.equal(result.state.recallRequests[0].requestOnly, true);
  assert.equal(result.state.recallRequests[0].reclaimWindowMinutes, 30);
});

test("recall cannot forcibly repossess ownership", () => {
  const result = pickupAxTag(dropAxTagForPickup(baseState()));

  assert.equal(result.status, "accepted");
  assert.equal(result.state.recallRequests[0].automaticRepossession, false);
  assert.equal(result.state.ownership.actorOfRecord.actorId, pickupActorId);
});

test("original owner may reclaim within recall window", () => {
  const pickedUp = pickupAxTag(dropAxTagForPickup(baseState()));
  const reclaimed = reclaimPickedUpAxTag(pickedUp.state, priorOwnerActorId);

  assert.equal(reclaimed.status, "accepted");
  assert.equal(reclaimed.state.ownership.actorOfRecord.actorId, priorOwnerActorId);
  assert.equal(reclaimed.state.dropGovernance.dropState, AxTagDropState.Owned);
});

test("if no reclaim occurs pickup finalizes as transferred", () => {
  const pickedUp = pickupAxTag(dropAxTagForPickup(baseState()));
  const finalized = finalizeAxTagPickupAfterRecallWindow(pickedUp.state);

  assert.equal(finalized.status, "accepted");
  assert.equal(finalized.state.dropGovernance.dropState, AxTagDropState.Transferred);
  assert.equal(finalized.state.ownership.actorOfRecord.actorId, pickupActorId);
});

test("finalization removes prior owner tracking and sharing", () => {
  const pickedUp = pickupAxTag(dropAxTagForPickup(baseState()));
  const finalized = finalizeAxTagPickupAfterRecallWindow(pickedUp.state);

  assert.equal(finalized.status, "accepted");
  assert.equal(finalized.state.trackingRights[priorOwnerActorId], false);
  assert.equal(finalized.state.shareVisibility[priorOwnerActorId], false);
});

test("replay preserves deterministic transfer ordering", () => {
  const state = replayGovernance([
    {
      kind: "transfer",
      request: transferRequest()
    }
  ]);

  assert.equal(state.ownership.actorOfRecord.actorId, currentHolderActorId);
  assert.equal(state.ownership.history[0].aggregateVersion, 2);
});

test("replay preserves pickup/drop visibility transitions", () => {
  const state = replayGovernance([
    {
      kind: "drop"
    },
    {
      kind: "pickup",
      actorId: pickupActorId,
      observedDistanceMeters: 2
    },
    {
      kind: "finalizePickup"
    }
  ]);

  assert.equal(state.dropGovernance.dropState, AxTagDropState.Transferred);
  assert.equal(state.visibility.visibility, Visibility.Private);
  assert.equal(state.publicDiscoveryActive, false);
  assert.equal(state.spatial[0].label, "pickup-origin");
});
