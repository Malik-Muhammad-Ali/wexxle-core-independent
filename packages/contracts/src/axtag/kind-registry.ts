import { AxTagKind } from "../enums/axtag-kind.js";
import type {
  EventTagKind,
  PlaceTagKind,
  QuickTagKind,
  RichTagKind,
  SystemTagKind
} from "./kinds.js";

export interface AxTagKindRegistry {
  readonly [AxTagKind.QuickTag]: QuickTagKind;
  readonly [AxTagKind.RichTag]: RichTagKind;
  readonly [AxTagKind.PlaceTag]: PlaceTagKind;
  readonly [AxTagKind.EventTag]: EventTagKind;
  readonly [AxTagKind.SystemTag]: SystemTagKind;
}

export type AxTagKindRegistration<TKind extends AxTagKind = AxTagKind> =
  AxTagKindRegistry[TKind];
