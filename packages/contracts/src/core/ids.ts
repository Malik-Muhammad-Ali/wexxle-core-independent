import type { Brand } from "./brand.js";

export type TenantId = Brand<string, "TenantId">;
export type ActorId = Brand<string, "ActorId">;
export type AxTagId = Brand<string, "AxTagId">;
export type EventId = Brand<string, "EventId">;
export type CommandId = Brand<string, "CommandId">;
export type TraceId = Brand<string, "TraceId">;
