import { Agent } from "@k1rothic/core/agent"
import { App } from "@k1rothic/core/app"
import { Artifact } from "@k1rothic/core/artifact"
import { BlobStore } from "@k1rothic/core/blob-store"
import { AISDK } from "@k1rothic/core/aisdk"
import { Automation } from "@k1rothic/core/automation"
import { Command } from "@k1rothic/core/command"
import { Config } from "@k1rothic/core/config"
import { Credential } from "@k1rothic/core/credential"
import { Database } from "@k1rothic/core/database/database"
import { Environment } from "@k1rothic/core/environment/index"
import { FileAccess } from "@k1rothic/core/file-access"
import { Flag } from "@k1rothic/core/flag"
import { LayerNodePlatform } from "@k1rothic/util/effect/app-node-platform"
import { AppProcess } from "@k1rothic/util/process"
import { LayerNode } from "@k1rothic/util/effect/layer-node"
import { Bus } from "@k1rothic/core/bus"
import { FileSystem } from "@k1rothic/core/filesystem"
import { FSUtil } from "@k1rothic/util/fs-util"
import { Global } from "@k1rothic/util/global"
import { Form } from "@k1rothic/core/form"
import { Generate } from "@k1rothic/core/generate"
import { InstructionDiscovery } from "@k1rothic/core/instruction-discovery"
import { Integration } from "@k1rothic/core/integration"
import { Job } from "@k1rothic/core/job"
import { KV } from "@k1rothic/core/kv"
import { Location } from "@k1rothic/core/location"
import { Mcp } from "@k1rothic/core/mcp/index"
import { Model } from "@k1rothic/core/model"
import { ModelsDev } from "@k1rothic/core/models-dev"
import { Npm } from "@k1rothic/util/npm"
import { Plugin } from "@k1rothic/core/plugin"
import { PluginHooks } from "@k1rothic/core/plugin/hooks"
import { Provider } from "@k1rothic/core/provider"
import { Session } from "@k1rothic/core/session"
import { SessionInbox } from "@k1rothic/core/session/inbox"
import { SharedCache } from "@k1rothic/core/shared-cache"
import { InstructionEntry } from "@k1rothic/core/session/instruction-entry"
import { PersistentPty } from "@k1rothic/core/persistent-pty"
import { LocationServiceMap } from "@k1rothic/core/location-service-map"
import { AppNodeBuilder } from "@k1rothic/core/effect/app-node-builder"
import { Permission } from "@k1rothic/core/permission"
import { Reference } from "@k1rothic/core/reference"
import { Rpc } from "@k1rothic/core/rpc"
import { Skill } from "@k1rothic/core/skill"
import { SkillDiscovery } from "@k1rothic/core/skill/discovery"
import { Watcher } from "@k1rothic/core/filesystem/watcher"
import { Tool } from "@k1rothic/core/tool"
import { Vcs } from "@k1rothic/core/vcs"
import { VideoGeneration } from "@k1rothic/core/video-generation"
import { WebSearch } from "@k1rothic/core/websearch"
import { Worktree } from "@k1rothic/core/worktree"
import { WorktreeStrategies } from "@k1rothic/core/worktree/strategies"
import { Effect, Layer } from "effect"
import { tempLocationLayer } from "../fixture/location"
import { emptyMcpLayer } from "../fixture/mcp"
import { offlineModels } from "../fixture/models"

const npmLayer = Layer.succeed(
  Npm.Service,
  Npm.Service.of({
    add: (name) => Effect.succeed({ directory: "", name }),
    resolve: (name) => Effect.succeed({ directory: "", name }),
    check: () => Effect.succeed(false),
    update: (name) => Effect.succeed({ directory: "", name }),
    follows: () => Effect.succeed(false),
    reject: () => Effect.succeed(false),
    which: () => Effect.undefined,
  }),
)

const generateLayer = Layer.succeed(
  Generate.Service,
  Generate.Service.of({
    text: () => Effect.succeed(""),
    image: () => Effect.die("unused"),
    decisions: () => Effect.die("unused"),
    video: {
      start: () => Effect.die("unused"),
      status: () => Effect.die("unused"),
      result: () => Effect.die("unused"),
      cancel: () => Effect.die("unused"),
    },
  }),
)

const configLayer = Config.testLayer()

const permissionLayer = Layer.succeed(
  Permission.Service,
  Permission.Service.of({
    close: Effect.void,
    ask: (input) => Effect.succeed({ id: input.id ?? Permission.ID.create(), effect: "ask" }),
    assert: () => Effect.void,
    assertNotDenied: () => Effect.void,
    allows: () => Effect.succeed(false),
    reply: () => Effect.void,
    get: () => Effect.succeed(undefined),
    forSession: () => Effect.succeed([]),
    list: () => Effect.succeed([]),
    nested: () => Effect.void,
  }),
)

export const makePluginTestLayer = (
  permission = permissionLayer,
  generate = generateLayer,
  replacements: LayerNode.Replacements = [],
) =>
  AppNodeBuilder.build(
    LayerNode.group([
      App.node,
      AppProcess.node,
      FileSystem.node,
      FSUtil.node,
      Location.node,
      Npm.node,
      Credential.node,
      Config.node,
      Flag.node,
      Database.node,
      Environment.node,
      FileAccess.node,
      Global.node,
      Bus.node,
      Form.node,
      Generate.node,
      LayerNodePlatform.httpClient,
      Plugin.node,
      Agent.node,
      Artifact.node,
      AISDK.node,
      Automation.node,
      BlobStore.node,
      Provider.node,
      Model.node,
      ModelsDev.node,
      Command.node,
      InstructionDiscovery.node,
      Integration.node,
      Job.node,
      KV.node,
      Mcp.node,
      SessionInbox.node,
      Session.node,
      SharedCache.node,
      InstructionEntry.node,
      PersistentPty.node,
      LocationServiceMap.node,
      Permission.node,
      PluginHooks.node,
      Reference.node,
      Rpc.node,
      Skill.node,
      SkillDiscovery.node,
      Tool.node,
      Vcs.node,
      VideoGeneration.node,
      Watcher.node,
      WebSearch.node,
      Worktree.node,
      WorktreeStrategies.node,
    ]),
    [
      Location.node.replace(tempLocationLayer),
      Npm.node.replace(npmLayer),
      Config.node.replace(configLayer),
      Mcp.node.replace(emptyMcpLayer),
      Generate.node.replace(generate),
      Permission.node.replace(permission),
      offlineModels,
      ...replacements,
    ],
  ).pipe(Layer.provideMerge(configLayer))

export const PluginTestLayer = makePluginTestLayer()
