// TODO: Keep additional network capabilities inside Schema and Protocol as the client grows; /effect must never import
// Core or Server. Preserve these datatype exports so internal model reorganizations do not require caller migrations.
import type { Effect } from "effect"
import type { K1rothic } from "./client.js"

export * from "./generated/index"
export { K1rothic } from "./client.js"
export type {
  AgentApi,
  AppApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcClient,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
export { Agent } from "@k1rothic/schema/agent"
export { Command } from "@k1rothic/schema/command"
export { Config } from "@k1rothic/schema/config"
export { Credential } from "@k1rothic/schema/credential"
export { Event } from "@k1rothic/schema/event"
export { EventLog } from "@k1rothic/schema/event-log"
export { FileSystem } from "@k1rothic/schema/filesystem"
export { Form } from "@k1rothic/schema/form"
export { Integration } from "@k1rothic/schema/integration"
export { Location } from "@k1rothic/schema/location"
export { Model } from "@k1rothic/schema/model"
export { Permission } from "@k1rothic/schema/permission"
export { PermissionSaved } from "@k1rothic/schema/permission-saved"
export { Project } from "@k1rothic/schema/project"
export { Worktree } from "@k1rothic/schema/worktree"
export { Vcs } from "@k1rothic/schema/vcs"
export { Provider } from "@k1rothic/schema/provider"
export { Pty } from "@k1rothic/schema/pty"
export { Question } from "@k1rothic/schema/question"
export { Reference } from "@k1rothic/schema/reference"
export { WebSearch } from "@k1rothic/schema/websearch"
export { AbsolutePath, RelativePath } from "@k1rothic/schema/schema"
export { Session } from "@k1rothic/schema/session"
export { SessionInbox } from "@k1rothic/schema/session-inbox"
export { SessionMessage } from "@k1rothic/schema/session-message"
export { Skill } from "@k1rothic/schema/skill"
export { Prompt } from "@k1rothic/schema/prompt"
export { PromptInput } from "@k1rothic/schema/prompt-input"
export type { K1rothicEvent } from "@k1rothic/protocol/groups/event"
export type K1rothicClient = Effect.Success<ReturnType<typeof K1rothic.make>>
