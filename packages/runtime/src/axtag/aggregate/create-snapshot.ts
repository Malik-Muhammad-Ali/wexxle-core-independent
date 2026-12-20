import type { AxTagAggregateSnapshot } from "@wexxle/contracts";
import type { CreateAxTagSnapshotInput } from "./state.js";

export const createAxTagSnapshot = (
  input: CreateAxTagSnapshotInput
): AxTagAggregateSnapshot => ({
  identity: input.state.identity,
  lifecycle: input.state.lifecycle,
  visibility: input.state.visibility,
  ownership: input.state.ownership,
  lineage: input.state.lineage,
  spatial: [...input.state.spatial],
  attachments: {
    attachments: [...input.state.attachments.attachments]
  },
  attention: [...input.state.attention],
  auditAnchor: input.state.auditAnchor,
  proofAnchor: input.state.proofAnchor,
  aggregateVersion: input.state.aggregateVersion,
  snapshotVersion: input.snapshotVersion,
  aggregateSchemaVersion: input.aggregateSchemaVersion,
  schemaVersion: input.state.schemaVersion
});
