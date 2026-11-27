import { expect, test } from "bun:test"
import { EnvironmentDriver } from "@k1rothic/core/environment/driver"
import { EnvironmentFiles } from "@k1rothic/core/environment/files"
import { Location as CoreLocation } from "@k1rothic/core/location"
import { Identity } from "@k1rothic/core/machine/identity"
import { WorkerClient } from "@k1rothic/core/machine/worker-client"
import { WorkspaceDriver } from "@k1rothic/core/workspace/driver"
import { SessionInbox as CoreSessionInbox } from "@k1rothic/core/session/inbox"
import { SessionMessage as CoreSessionMessage } from "@k1rothic/core/session/message"
import { Agent } from "@k1rothic/schema/agent"
import { Config } from "@k1rothic/schema/config"
import { Event } from "@k1rothic/schema/event"
import { Location } from "@k1rothic/schema/location"
import { Model } from "@k1rothic/schema/model"
import { Project } from "@k1rothic/schema/project"
import { Provider } from "@k1rothic/schema/provider"
import { WebSearch } from "@k1rothic/schema/websearch"
import { Session } from "@k1rothic/schema/session"
import { SessionInbox } from "@k1rothic/schema/session-inbox"
import { SessionMessage } from "@k1rothic/schema/session-message"
import { Workspace } from "@k1rothic/schema/workspace"
import { Worktree } from "@k1rothic/schema/worktree"
import { Api } from "@k1rothic/server/api"
import { ClientApi, clientNamespace, groupNames, promiseOmitEndpoints } from "@k1rothic/protocol/client"
import { compile, emitPromise } from "@k1rothic/httpapi-codegen"

const SDK = await import("../src/index")
const SDKEffect = await import("../src/effect")
const CoreAgent = await import("@k1rothic/core/agent")
const CoreModel = await import("@k1rothic/core/model")
const CoreProject = await import("@k1rothic/core/project")
const CoreSession = await import("@k1rothic/core/session")
const CoreWorktree = await import("@k1rothic/core/worktree")

test("re-exports canonical contracts directly from Schema", () => {
  expect(SDK.Agent).toBe(Agent)
  expect(SDK.Config).toBe(Config)
  expect(SDK.Event).toBe(Event)
  expect(SDK.Model).toBe(Model)
  expect(SDK.WebSearch).toBe(WebSearch)
  expect(SDK.Session).toBe(Session)
  expect(SDK.Worktree).toBe(Worktree)
  expect(SDK.Workspace).toBe(Workspace)
  expect(Object.keys(SDK).sort()).toEqual([
    "AbsolutePath",
    "Agent",
    "ClientError",
    "Command",
    "Config",
    "Credential",
    "Event",
    "FileSystem",
    "Integration",
    "Location",
    "Model",
    "K1rothic",
    "Permission",
    "PermissionSaved",
    "Project",
    "Prompt",
    "PromptInput",
    "Provider",
    "Pty",
    "Question",
    "Reference",
    "RelativePath",
    "Session",
    "SessionInbox",
    "SessionMessage",
    "Skill",
    "Tool",
    "WebSearch",
    "Workspace",
    "Worktree",
  ])
})

test("Core and Server reuse the authoritative Schema and Protocol values", () => {
  expect(CoreAgent.ID).toBe(Agent.ID)
  expect(CoreLocation.Ref).toBe(Location.Ref)
  expect(CoreModel.Ref).toBe(Model.Ref)
  expect(CoreSession.Info).toBe(Session.Info)
  expect(CoreProject.Current).toBe(Project.Current)
  expect(CoreWorktree.DirectoryUnavailableError).toBeDefined()
  expect(CoreWorktree.List).toBe(Worktree.List)
  expect(CoreWorktree.Info).toBe(Worktree.Info)
  expect(CoreSessionInbox.Item).toBe(SessionInbox.Item)
  expect(CoreSessionInbox.User).toBe(SessionInbox.User)
  expect(CoreSessionInbox.Synthetic).toBe(SessionInbox.Synthetic)
  expect(CoreSessionMessage.Info).toBe(SessionMessage.Info)
  expect(CoreSessionMessage.AssistantText).toBe(SessionMessage.AssistantText)
  expect(Api.groups["server.session"].identifier).toBe("server.session")
  expect(Api.groups["server.project"].identifier).toBe("server.project")
  expect(Object.keys(ClientApi.groups)).toEqual(Object.keys(Api.groups))
  expect(Session.ID.create()).toStartWith("ses_")
  expect(String(Project.ID.global)).toBe("global")
  expect(String(Provider.ID.anthropic)).toBe("anthropic")
  expect(Workspace.ID.create()).toStartWith("wrk_")
})

test("client and Server contracts generate identically", () => {
  const server = compile(Api, { groupNames, omitEndpoints: promiseOmitEndpoints, namespace: clientNamespace })
  const client = compile(ClientApi, { groupNames, omitEndpoints: promiseOmitEndpoints, namespace: clientNamespace })

  expect(emitPromise(client)).toEqual(emitPromise(server))
})

test("re-exports workspace and environment driver contracts from @k1rothic/sdk/effect", () => {
  expect(SDKEffect.WorkspaceDriver).toBe(WorkspaceDriver)
  expect(SDKEffect.EnvironmentDriver).toBe(EnvironmentDriver)
  expect(SDKEffect.EnvironmentFiles).toBe(EnvironmentFiles)
  expect(SDKEffect.Identity).toBe(Identity)
  expect(SDKEffect.WorkerClient).toBe(WorkerClient)
})
