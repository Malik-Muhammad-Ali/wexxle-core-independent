import { LifecycleState } from "../enums/lifecycle-state.js";

export interface LifecycleStateTransitionMap {
  readonly [LifecycleState.Draft]: readonly [
    LifecycleState.Active,
    LifecycleState.Archived,
    LifecycleState.Recycled
  ];
  readonly [LifecycleState.Active]: readonly [
    LifecycleState.Archived,
    LifecycleState.Recycled
  ];
  readonly [LifecycleState.Archived]: readonly [
    LifecycleState.Active,
    LifecycleState.Recycled
  ];
  readonly [LifecycleState.Recycled]: readonly [];
}

export type AllowedLifecycleTransition<
  TFrom extends LifecycleState = LifecycleState
> = LifecycleStateTransitionMap[TFrom][number];

export interface RecycledLifecycleTerminal {
  readonly state: LifecycleState.Recycled;
  readonly allowedTransitions: readonly [];
}
