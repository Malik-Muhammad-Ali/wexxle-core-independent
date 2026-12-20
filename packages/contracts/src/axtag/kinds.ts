import { AxTagKind } from "../enums/axtag-kind.js";

export interface AxTagKindDiscriminator<TKind extends AxTagKind = AxTagKind> {
  readonly kind: TKind;
}

export interface QuickTagKind extends AxTagKindDiscriminator<AxTagKind.QuickTag> {}

export interface RichTagKind extends AxTagKindDiscriminator<AxTagKind.RichTag> {}

export interface PlaceTagKind extends AxTagKindDiscriminator<AxTagKind.PlaceTag> {}

export interface EventTagKind extends AxTagKindDiscriminator<AxTagKind.EventTag> {}

export interface SystemTagKind extends AxTagKindDiscriminator<AxTagKind.SystemTag> {}
