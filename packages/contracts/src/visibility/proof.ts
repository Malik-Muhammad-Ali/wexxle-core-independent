import type { Brand } from "../core/index.js";
import { Visibility } from "../enums/visibility.js";

export type PublicVisibilityProofReference = Brand<
  string,
  "PublicVisibilityProofReference"
>;

export interface PublicVisibilityProofRequirement {
  readonly visibility: Visibility.Public;
  readonly proofReference: PublicVisibilityProofReference;
}
