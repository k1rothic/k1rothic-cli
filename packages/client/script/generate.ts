import { NodeFileSystem } from "@effect/platform-node"
import { compile, emitEffectImported, emitEffectShape, emitPromise, write } from "@k1rothic/httpapi-codegen"
import {
  ClientApi,
  clientNamespace,
  deprecatedClientPaths,
  effectOmitEndpoints,
  groupNames,
  promiseOmitEndpoints,
} from "@k1rothic/protocol/client"
import { Agent } from "@k1rothic/schema/agent"
import { Artifact } from "@k1rothic/schema/artifact"
import { Automation } from "@k1rothic/schema/automation"
import { Command } from "@k1rothic/schema/command"
import { Config } from "@k1rothic/schema/config"
import { Credential } from "@k1rothic/schema/credential"
import { Event } from "@k1rothic/schema/event"
import { EventLog } from "@k1rothic/schema/event-log"
import { FileDiff } from "@k1rothic/schema/file-diff"
import { FileSystem } from "@k1rothic/schema/filesystem"
import { Form } from "@k1rothic/schema/form"
import { Generate } from "@k1rothic/schema/generate"
import { Instruction } from "@k1rothic/schema/instruction"
import { InstructionEntry } from "@k1rothic/schema/instruction-entry"
import { Integration } from "@k1rothic/schema/integration"
import { Job } from "@k1rothic/schema/job"
import { Location } from "@k1rothic/schema/location"
import { Mcp } from "@k1rothic/schema/mcp"
import { Model } from "@k1rothic/schema/model"
import { Money } from "@k1rothic/schema/money"
import { Permission } from "@k1rothic/schema/permission"
import { PermissionSaved } from "@k1rothic/schema/permission-saved"
import { Plugin } from "@k1rothic/schema/plugin"
import { Project } from "@k1rothic/schema/project"
import { Worktree } from "@k1rothic/schema/worktree"
import { AgentAttachment, FileAttachment, Prompt, PromptMention } from "@k1rothic/schema/prompt"
import { PromptInput } from "@k1rothic/schema/prompt-input"
import { Provider } from "@k1rothic/schema/provider"
import { Pty } from "@k1rothic/schema/pty"
import { Push } from "@k1rothic/schema/push"
import { PtyTicket } from "@k1rothic/schema/pty-ticket"
import { Question } from "@k1rothic/schema/question"
import { Reference } from "@k1rothic/schema/reference"
import { AbsolutePath, RelativePath } from "@k1rothic/schema/schema"
import { Session } from "@k1rothic/schema/session"
import { SessionMessage } from "@k1rothic/schema/session-message"
import { SessionInbox } from "@k1rothic/schema/session-inbox"
import { Shell } from "@k1rothic/schema/shell"
import { Skill } from "@k1rothic/schema/skill"
import { Snapshot } from "@k1rothic/schema/snapshot"
import { UsageLimits } from "@k1rothic/schema/usage-limits"
import { Vcs } from "@k1rothic/schema/vcs"
import { WebSearch } from "@k1rothic/schema/websearch"
import { Workspace } from "@k1rothic/schema/workspace"
import { Effect, Schema } from "effect"
import { fileURLToPath } from "url"

const promiseContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: promiseOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: effectOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectTypeReferences = [
  ...namespaceTypes("Agent", "@k1rothic/schema/agent", Agent),
  ...namespaceTypes("Artifact", "@k1rothic/schema/artifact", Artifact),
  ...namespaceTypes("Automation", "@k1rothic/schema/automation", Automation),
  ...namespaceTypes("Command", "@k1rothic/schema/command", Command),
  ...namespaceTypes("Config", "@k1rothic/schema/config", Config),
  ...namespaceTypes("Credential", "@k1rothic/schema/credential", Credential),
  ...namespaceTypes("Event", "@k1rothic/schema/event", Event),
  ...namespaceTypes("EventLog", "@k1rothic/schema/event-log", EventLog),
  ...namespaceTypes("FileDiff", "@k1rothic/schema/file-diff", FileDiff),
  ...namespaceTypes("FileSystem", "@k1rothic/schema/filesystem", FileSystem),
  ...namespaceTypes("Form", "@k1rothic/schema/form", Form),
  ...namespaceTypes("Generate", "@k1rothic/schema/generate", Generate),
  ...namespaceTypes("Instruction", "@k1rothic/schema/instruction", Instruction),
  ...namespaceTypes("InstructionEntry", "@k1rothic/schema/instruction-entry", InstructionEntry),
  ...namespaceTypes("Integration", "@k1rothic/schema/integration", Integration),
  ...namespaceTypes("Job", "@k1rothic/schema/job", Job),
  typeReference("Location.PublicRef", "@k1rothic/schema/location", Location.PublicRef),
  typeReference("Location.PublicInfo", "@k1rothic/schema/location", Location.PublicInfo),
  ...namespaceTypes("Mcp", "@k1rothic/schema/mcp", Mcp),
  ...namespaceTypes("Model", "@k1rothic/schema/model", Model),
  ...namespaceTypes("Money", "@k1rothic/schema/money", Money),
  ...namespaceTypes("Permission", "@k1rothic/schema/permission", Permission),
  ...namespaceTypes("PermissionSaved", "@k1rothic/schema/permission-saved", PermissionSaved),
  ...namespaceTypes("Plugin", "@k1rothic/schema/plugin", Plugin),
  ...namespaceTypes("Project", "@k1rothic/schema/project", Project),
  ...namespaceTypes("Worktree", "@k1rothic/schema/worktree", Worktree),
  ...namespaceTypes("PromptInput", "@k1rothic/schema/prompt-input", PromptInput),
  ...namespaceTypes("Provider", "@k1rothic/schema/provider", Provider),
  ...namespaceTypes("Pty", "@k1rothic/schema/pty", Pty),
  ...namespaceTypes("Push", "@k1rothic/schema/push", Push),
  ...namespaceTypes("PtyTicket", "@k1rothic/schema/pty-ticket", PtyTicket),
  ...namespaceTypes("Question", "@k1rothic/schema/question", Question),
  ...namespaceTypes("Reference", "@k1rothic/schema/reference", Reference),
  ...namespaceTypes("Session", "@k1rothic/schema/session", Session),
  ...namespaceTypes("SessionMessage", "@k1rothic/schema/session-message", SessionMessage),
  ...namespaceTypes("SessionInbox", "@k1rothic/schema/session-inbox", SessionInbox),
  ...namespaceTypes("Shell", "@k1rothic/schema/shell", Shell),
  ...namespaceTypes("Skill", "@k1rothic/schema/skill", Skill),
  ...namespaceTypes("Snapshot", "@k1rothic/schema/snapshot", Snapshot),
  ...namespaceTypes("UsageLimits", "@k1rothic/schema/usage-limits", UsageLimits),
  ...namespaceTypes("Vcs", "@k1rothic/schema/vcs", Vcs),
  ...namespaceTypes("WebSearch", "@k1rothic/schema/websearch", WebSearch),
  ...namespaceTypes("Workspace", "@k1rothic/schema/workspace", Workspace),
  typeReference("Prompt", "@k1rothic/schema/prompt", Prompt),
  typeReference("PromptMention", "@k1rothic/schema/prompt", PromptMention),
  typeReference("FileAttachment", "@k1rothic/schema/prompt", FileAttachment),
  typeReference("AgentAttachment", "@k1rothic/schema/prompt", AgentAttachment),
  typeReference("AbsolutePath", "@k1rothic/schema/schema", AbsolutePath),
  typeReference("RelativePath", "@k1rothic/schema/schema", RelativePath),
]

await Effect.runPromise(
  Effect.all(
    [
      write(
        emitPromise(promiseContract, {
          mutableOutputs: true,
        }),
        fileURLToPath(new URL("../src/promise/generated", import.meta.url)),
      ),
      write(
        emitEffectImported(effectContract, {
          module: "../../contract",
          api: "ClientApi",
          shapeModule: "../api/api.js",
        }),
        fileURLToPath(new URL("../src/effect/generated", import.meta.url)),
      ),
      write(
        emitEffectShape(effectContract, {
          typeReferences: effectTypeReferences,
          outputTypes: {
            "event.subscribe": {
              name: "K1rothicEvent",
              import: 'import type { K1rothicEvent } from "@k1rothic/protocol/groups/event"',
            },
          },
        }),
        fileURLToPath(new URL("../src/effect/api", import.meta.url)),
      ),
    ],
    { concurrency: 3, discard: true },
  ).pipe(Effect.provide(NodeFileSystem.layer)),
)

function namespaceTypes(namespace: string, module: string, values: object) {
  return Object.entries(values).flatMap(([name, schema]) =>
    Schema.isSchema(schema) ? [typeReference(`${namespace}.${name}`, module, schema)] : [],
  )
}

function typeReference(name: string, module: string, schema: Schema.Top) {
  return {
    schema,
    name,
    import: `import type { ${name.split(".")[0]} } from ${JSON.stringify(module)}`,
  }
}
