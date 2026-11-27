export * as Provider from "./provider.js"

import { Context, Effect, Layer, Option, Schema, Stream, Struct } from "effect"
import { Provider } from "@k1rothic/schema/provider"
import { Model } from "@k1rothic/schema/model"
import { makeLocationNode } from "@k1rothic/util/effect/app-node"
import { HttpTimeout, type ProviderPackage } from "@k1rothic/ai/effect"
import { Npm } from "@k1rothic/util/npm"
import type { DeepMutable } from "./schema.js"
import { importModule, resolveModule } from "@k1rothic/util/runtime-import"
import { Bus } from "./bus.js"
import { Integration } from "./integration.js"
import { State } from "./state.js"
import { IntegrationConnection } from "./integration/connection.js"
import { Credential } from "@k1rothic/schema/credential"
import { Location } from "./location.js"
import { freeze } from "immer"
import { AISDKNative } from "./aisdk-native.js"

export { AISDK_PREFIX, aisdk, isAISDK, mergeHeaders, mergeOverlay, packageName } from "./aisdk-native.js"

export const ID = Provider.ID
export type ID = typeof ID.Type

export class LoadError extends Schema.TaggedError<LoadError>()("Provider.LoadError", {
  package: Schema.String,
  cause: Schema.Defect(),
}) {}

const packages = new Map<string, Promise<unknown>>()
const builtins = new Map<string, () => Promise<unknown>>([
  ["@k1rothic/ai/providers/alibaba", () => import("@k1rothic/ai/providers/alibaba")],
  ["@k1rothic/ai/providers/alibaba/chat", () => import("@k1rothic/ai/providers/alibaba/chat")],
  ["@k1rothic/ai/providers/alibaba/messages", () => import("@k1rothic/ai/providers/alibaba/messages")],
  ["@k1rothic/ai/providers/alibaba/responses", () => import("@k1rothic/ai/providers/alibaba/responses")],
  ["@k1rothic/ai/providers/alibaba/images", () => import("@k1rothic/ai/providers/alibaba/images")],
  ["@k1rothic/ai/providers/alibaba/embeddings", () => import("@k1rothic/ai/providers/alibaba/embeddings")],
  ["@k1rothic/ai/providers/amazon-bedrock", () => import("@k1rothic/ai/providers/amazon-bedrock")],
  ["@k1rothic/ai/providers/amazon-bedrock/mantle", () => import("@k1rothic/ai/providers/amazon-bedrock/mantle")],
  [
    "@k1rothic/ai/providers/amazon-bedrock/mantle/chat",
    () => import("@k1rothic/ai/providers/amazon-bedrock/mantle/chat"),
  ],
  [
    "@k1rothic/ai/providers/amazon-bedrock/mantle/messages",
    () => import("@k1rothic/ai/providers/amazon-bedrock/mantle/messages"),
  ],
  [
    "@k1rothic/ai/providers/amazon-bedrock/mantle/responses",
    () => import("@k1rothic/ai/providers/amazon-bedrock/mantle/responses"),
  ],
  ["@k1rothic/ai/providers/anthropic", () => import("@k1rothic/ai/providers/anthropic")],
  ["@k1rothic/ai/providers/anthropic-compatible", () => import("@k1rothic/ai/providers/anthropic-compatible")],
  ["@k1rothic/ai/providers/azure", () => import("@k1rothic/ai/providers/azure")],
  ["@k1rothic/ai/providers/azure/chat", () => import("@k1rothic/ai/providers/azure/chat")],
  ["@k1rothic/ai/providers/azure/responses", () => import("@k1rothic/ai/providers/azure/responses")],
  ["@k1rothic/ai/providers/azure/images", () => import("@k1rothic/ai/providers/azure/images")],
  ["@k1rothic/ai/providers/azure/embeddings", () => import("@k1rothic/ai/providers/azure/embeddings")],
  ["@k1rothic/ai/providers/azure/messages", () => import("@k1rothic/ai/providers/azure/messages")],
  ["@k1rothic/ai/providers/baseten", () => import("@k1rothic/ai/providers/baseten")],
  ["@k1rothic/ai/providers/baseten/decisions", () => import("@k1rothic/ai/providers/baseten/decisions")],
  ["@k1rothic/ai/providers/byteplus/videos", () => import("@k1rothic/ai/providers/byteplus/videos")],
  ["@k1rothic/ai/providers/cerebras", () => import("@k1rothic/ai/providers/cerebras")],
  ["@k1rothic/ai/providers/cloudflare-ai-gateway", () => import("@k1rothic/ai/providers/cloudflare-ai-gateway")],
  [
    "@k1rothic/ai/providers/cloudflare-ai-gateway/decisions",
    () => import("@k1rothic/ai/providers/cloudflare-ai-gateway/decisions"),
  ],
  ["@k1rothic/ai/providers/cloudflare-workers-ai", () => import("@k1rothic/ai/providers/cloudflare-workers-ai")],
  [
    "@k1rothic/ai/providers/cloudflare-workers-ai/decisions",
    () => import("@k1rothic/ai/providers/cloudflare-workers-ai/decisions"),
  ],
  [
    "@k1rothic/ai/providers/cloudflare-workers-ai/images",
    () => import("@k1rothic/ai/providers/cloudflare-workers-ai/images"),
  ],
  ["@k1rothic/ai/providers/cohere", () => import("@k1rothic/ai/providers/cohere")],
  ["@k1rothic/ai/providers/cohere/chat", () => import("@k1rothic/ai/providers/cohere/chat")],
  ["@k1rothic/ai/providers/cohere/embeddings", () => import("@k1rothic/ai/providers/cohere/embeddings")],
  ["@k1rothic/ai/providers/deepinfra", () => import("@k1rothic/ai/providers/deepinfra")],
  ["@k1rothic/ai/providers/deepinfra/embeddings", () => import("@k1rothic/ai/providers/deepinfra/embeddings")],
  ["@k1rothic/ai/providers/deepseek", () => import("@k1rothic/ai/providers/deepseek")],
  ["@k1rothic/ai/providers/digitalocean", () => import("@k1rothic/ai/providers/digitalocean")],
  ["@k1rothic/ai/providers/digitalocean/decisions", () => import("@k1rothic/ai/providers/digitalocean/decisions")],
  ["@k1rothic/ai/providers/digitalocean/embeddings", () => import("@k1rothic/ai/providers/digitalocean/embeddings")],
  ["@k1rothic/ai/providers/digitalocean/images", () => import("@k1rothic/ai/providers/digitalocean/images")],
  ["@k1rothic/ai/providers/digitalocean/responses", () => import("@k1rothic/ai/providers/digitalocean/responses")],
  ["@k1rothic/ai/providers/fireworks", () => import("@k1rothic/ai/providers/fireworks")],
  ["@k1rothic/ai/providers/fireworks/embeddings", () => import("@k1rothic/ai/providers/fireworks/embeddings")],
  ["@k1rothic/ai/providers/google", () => import("@k1rothic/ai/providers/google")],
  ["@k1rothic/ai/providers/google/decisions", () => import("@k1rothic/ai/providers/google/decisions")],
  ["@k1rothic/ai/providers/google/interactions", () => import("@k1rothic/ai/providers/google/interactions")],
  ["@k1rothic/ai/providers/google/embeddings", () => import("@k1rothic/ai/providers/google/embeddings")],
  ["@k1rothic/ai/providers/google/images", () => import("@k1rothic/ai/providers/google/images")],
  ["@k1rothic/ai/providers/google/videos", () => import("@k1rothic/ai/providers/google/videos")],
  ["@k1rothic/ai/providers/google-vertex", () => import("@k1rothic/ai/providers/google-vertex")],
  ["@k1rothic/ai/providers/google-vertex/chat", () => import("@k1rothic/ai/providers/google-vertex/chat")],
  ["@k1rothic/ai/providers/google-vertex/gemini", () => import("@k1rothic/ai/providers/google-vertex/gemini")],
  [
    "@k1rothic/ai/providers/google-vertex/interactions",
    () => import("@k1rothic/ai/providers/google-vertex/interactions"),
  ],
  ["@k1rothic/ai/providers/google-vertex/messages", () => import("@k1rothic/ai/providers/google-vertex/messages")],
  ["@k1rothic/ai/providers/google-vertex/mistral", () => import("@k1rothic/ai/providers/google-vertex/mistral")],
  ["@k1rothic/ai/providers/google-vertex/responses", () => import("@k1rothic/ai/providers/google-vertex/responses")],
  ["@k1rothic/ai/providers/google-vertex/embeddings", () => import("@k1rothic/ai/providers/google-vertex/embeddings")],
  ["@k1rothic/ai/providers/google-vertex/images", () => import("@k1rothic/ai/providers/google-vertex/images")],
  ["@k1rothic/ai/providers/google-vertex-messages", () => import("@k1rothic/ai/providers/google-vertex-messages")],
  ["@k1rothic/ai/providers/groq", () => import("@k1rothic/ai/providers/groq")],
  ["@k1rothic/ai/providers/meta", () => import("@k1rothic/ai/providers/meta")],
  ["@k1rothic/ai/providers/meta/chat", () => import("@k1rothic/ai/providers/meta/chat")],
  ["@k1rothic/ai/providers/meta/images", () => import("@k1rothic/ai/providers/meta/images")],
  ["@k1rothic/ai/providers/meta/messages", () => import("@k1rothic/ai/providers/meta/messages")],
  ["@k1rothic/ai/providers/meta/responses", () => import("@k1rothic/ai/providers/meta/responses")],
  ["@k1rothic/ai/providers/minimax", () => import("@k1rothic/ai/providers/minimax")],
  ["@k1rothic/ai/providers/minimax/chat", () => import("@k1rothic/ai/providers/minimax/chat")],
  ["@k1rothic/ai/providers/minimax/images", () => import("@k1rothic/ai/providers/minimax/images")],
  ["@k1rothic/ai/providers/minimax/messages", () => import("@k1rothic/ai/providers/minimax/messages")],
  ["@k1rothic/ai/providers/minimax/responses", () => import("@k1rothic/ai/providers/minimax/responses")],
  ["@k1rothic/ai/providers/minimax/videos", () => import("@k1rothic/ai/providers/minimax/videos")],
  ["@k1rothic/ai/providers/mistral", () => import("@k1rothic/ai/providers/mistral")],
  ["@k1rothic/ai/providers/moonshot", () => import("@k1rothic/ai/providers/moonshot")],
  ["@k1rothic/ai/providers/moonshot/chat", () => import("@k1rothic/ai/providers/moonshot/chat")],
  ["@k1rothic/ai/providers/moonshot/messages", () => import("@k1rothic/ai/providers/moonshot/messages")],
  ["@k1rothic/ai/providers/moonshot/responses", () => import("@k1rothic/ai/providers/moonshot/responses")],
  ["@k1rothic/ai/providers/openai", () => import("@k1rothic/ai/providers/openai")],
  ["@k1rothic/ai/providers/openai/chat", () => import("@k1rothic/ai/providers/openai/chat")],
  ["@k1rothic/ai/providers/openai/responses", () => import("@k1rothic/ai/providers/openai/responses")],
  ["@k1rothic/ai/providers/openai/images", () => import("@k1rothic/ai/providers/openai/images")],
  ["@k1rothic/ai/providers/openai/embeddings", () => import("@k1rothic/ai/providers/openai/embeddings")],
  ["@k1rothic/ai/providers/openai-compatible", () => import("@k1rothic/ai/providers/openai-compatible")],
  [
    "@k1rothic/ai/providers/openai-compatible/responses",
    () => import("@k1rothic/ai/providers/openai-compatible/responses"),
  ],
  ["@k1rothic/ai/providers/openai-compatible/images", () => import("@k1rothic/ai/providers/openai-compatible/images")],
  [
    "@k1rothic/ai/providers/openai-compatible/decisions",
    () => import("@k1rothic/ai/providers/openai-compatible/decisions"),
  ],
  [
    "@k1rothic/ai/providers/openai-compatible/embeddings",
    () => import("@k1rothic/ai/providers/openai-compatible/embeddings"),
  ],
  [
    "@k1rothic/ai/providers/openai-compatible-responses",
    () => import("@k1rothic/ai/providers/openai-compatible-responses"),
  ],
  ["@k1rothic/ai/providers/k1rothic/decisions", () => import("@k1rothic/ai/providers/k1rothic/decisions")],
  ["@k1rothic/ai/providers/openrouter", () => import("@k1rothic/ai/providers/openrouter")],
  ["@k1rothic/ai/providers/openrouter/decisions", () => import("@k1rothic/ai/providers/openrouter/decisions")],
  ["@k1rothic/ai/providers/openrouter/embeddings", () => import("@k1rothic/ai/providers/openrouter/embeddings")],
  ["@k1rothic/ai/providers/openrouter/images", () => import("@k1rothic/ai/providers/openrouter/images")],
  ["@k1rothic/ai/providers/openrouter/videos", () => import("@k1rothic/ai/providers/openrouter/videos")],
  ["@k1rothic/ai/providers/openrouter/responses", () => import("@k1rothic/ai/providers/openrouter/responses")],
  ["@k1rothic/ai/providers/togetherai", () => import("@k1rothic/ai/providers/togetherai")],
  ["@k1rothic/ai/providers/typesafe-ai/decisions", () => import("@k1rothic/ai/providers/typesafe-ai/decisions")],
  ["@k1rothic/ai/providers/venice", () => import("@k1rothic/ai/providers/venice")],
  ["@k1rothic/ai/providers/venice/responses", () => import("@k1rothic/ai/providers/venice/responses")],
  ["@k1rothic/ai/providers/volcengine/videos", () => import("@k1rothic/ai/providers/volcengine/videos")],
  ["@k1rothic/ai/providers/vercel-ai-gateway", () => import("@k1rothic/ai/providers/vercel-ai-gateway")],
  ["@k1rothic/ai/providers/vercel-ai-gateway/chat", () => import("@k1rothic/ai/providers/vercel-ai-gateway/chat")],
  [
    "@k1rothic/ai/providers/vercel-ai-gateway/messages",
    () => import("@k1rothic/ai/providers/vercel-ai-gateway/messages"),
  ],
  [
    "@k1rothic/ai/providers/vercel-ai-gateway/responses",
    () => import("@k1rothic/ai/providers/vercel-ai-gateway/responses"),
  ],
  [
    "@k1rothic/ai/providers/vercel-ai-gateway/decisions",
    () => import("@k1rothic/ai/providers/vercel-ai-gateway/decisions"),
  ],
  ["@k1rothic/ai/providers/vercel-ai-gateway/images", () => import("@k1rothic/ai/providers/vercel-ai-gateway/images")],
  [
    "@k1rothic/ai/providers/vercel-ai-gateway/embeddings",
    () => import("@k1rothic/ai/providers/vercel-ai-gateway/embeddings"),
  ],
  ["@k1rothic/ai/providers/xai", () => import("@k1rothic/ai/providers/xai")],
  ["@k1rothic/ai/providers/xai/images", () => import("@k1rothic/ai/providers/xai/images")],
  ["@k1rothic/ai/providers/xai/videos", () => import("@k1rothic/ai/providers/xai/videos")],
  ["@k1rothic/ai/providers/zai", () => import("@k1rothic/ai/providers/zai")],
  ["@k1rothic/ai/providers/zai/chat", () => import("@k1rothic/ai/providers/zai/chat")],
  ["@k1rothic/ai/providers/zai/images", () => import("@k1rothic/ai/providers/zai/images")],
  ["@k1rothic/ai/providers/zai-coding-plan", () => import("@k1rothic/ai/providers/zai-coding-plan")],
  ["@k1rothic/ai/providers/zai-coding-plan/chat", () => import("@k1rothic/ai/providers/zai-coding-plan/chat")],
  ["@k1rothic/ai/providers/zai-coding-plan/messages", () => import("@k1rothic/ai/providers/zai-coding-plan/messages")],
  [
    "@k1rothic/ai/providers/zai-coding-plan/responses",
    () => import("@k1rothic/ai/providers/zai-coding-plan/responses"),
  ],
])

/** Native `@k1rothic/ai/providers/*` entrypoints bundled with Core and loadable by name from config. */
export const builtinPackages: ReadonlySet<string> = new Set(builtins.keys())

export const loadPackage = Effect.fn("Provider.loadPackage")(function* (input: string, npm?: Npm.Interface) {
  const specifier = AISDKNative.packageName(input)
  const builtin = builtins.get(specifier)
  if (builtin) return yield* importPackage(specifier, specifier, builtin)
  const resolved = yield* Effect.sync(() => {
    if (specifier.startsWith("file://") || specifier.startsWith("@k1rothic/ai/")) return specifier
    try {
      return import.meta.resolve(specifier)
    } catch {
      return undefined
    }
  })
  if (resolved) return yield* importPackage(specifier, resolved)
  if (!npm) {
    return yield* new LoadError({
      package: specifier,
      cause: new Error(`Provider package ${specifier} is not installed`),
    })
  }
  const parts = specifier.split("/")
  const root = specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier)
  const installed = yield* npm.add(root).pipe(Effect.mapError((cause) => new LoadError({ package: specifier, cause })))
  const entrypoint = yield* Effect.try({
    try: () => resolveModule(specifier, installed.directory),
    catch: (cause) => new LoadError({ package: specifier, cause }),
  })
  return yield* importPackage(specifier, entrypoint)
})

const settingsKeys = Struct.keys(Provider.Settings.schema.fields)
const providerOnlyKeys = settingsKeys.filter((key) => !(key in Model.Settings.schema.fields))

/** The provider options: every settings key K1rothic doesn't read itself. */
export function nativeSettings(settings: Settings) {
  return Struct.omit(settings, settingsKeys)
}

/** Settings a model inherits from its provider. */
export function modelSettings(settings: Settings | undefined) {
  return settings && Struct.omit(settings, providerOnlyKeys)
}

const decodeTimeout = Schema.decodeUnknownOption(HttpTimeout)

/** Applied to `headerTimeout` when provider settings leave it unset or invalid. */
export const DEFAULT_TIMEOUT_MS = 300_000

/**
 * Applied to `chunkTimeout` when provider settings leave it unset or invalid. Some providers, such as DeepSeek, have
 * specifically asked clients to allow at least 15 minutes, because their models can stream nothing for minutes while
 * they reason.
 */
export const DEFAULT_CHUNK_TIMEOUT_MS = 900_000

/** One timeout setting without a default; invalid values are dropped. */
export function timeout(value: unknown) {
  return Option.getOrUndefined(decodeTimeout(value))
}

/** Request timeouts from provider settings, resolved for every route. `timeout` has no default. */
export function timeouts(settings: Readonly<Record<string, unknown>>) {
  return {
    timeout: timeout(settings.timeout),
    headerTimeout: timeout(settings.headerTimeout) ?? DEFAULT_TIMEOUT_MS,
    chunkTimeout: timeout(settings.chunkTimeout) ?? DEFAULT_CHUNK_TIMEOUT_MS,
  }
}

const decodeEncoding = Schema.decodeUnknownOption(Provider.Encoding)

/** Request body encoding from provider or model settings; invalid values are dropped. */
export function encoding(settings: Readonly<Record<string, unknown>>) {
  return Option.getOrUndefined(decodeEncoding(settings.encoding))
}

const decodeTls = Schema.decodeUnknownOption(Provider.Tls)

/** Client certificate from provider settings. An empty `cert` or `key`, such as a missing `{file:}`, leaves it unset. */
export function tls(settings: Readonly<Record<string, unknown>>) {
  const value = Option.getOrUndefined(decodeTls(settings.tls))
  return value?.cert && value.key ? value : undefined
}

export const Request = Provider.Request
export type Request = Provider.Request

export const Compaction = Provider.Compaction
export type Compaction = Provider.Compaction

export const Cache = Provider.Cache
export type Cache = Provider.Cache

export const Transport = Provider.Transport
export type Transport = Provider.Transport

export const Settings = Provider.Settings
export type Settings = Provider.Settings

export const Info = Provider.Info
export type Info = Provider.Info

export type MutableInfo = DeepMutable<Info>

export { Event } from "@k1rothic/schema/provider"

/** Provider metadata owns its drafts; model definitions remain immutable inputs. */
export type Definition = {
  readonly provider: Info
  readonly models: ReadonlyMap<Model.ID, Model.Info>
  readonly sourceConnection?: IntegrationConnection.Info
}

export interface Editor {
  readonly list: () => readonly Definition[]
  readonly get: (providerID: ID) => Definition | undefined
  readonly add: (definition: {
    readonly info: Info
    readonly models: readonly Model.Info[]
    readonly sourceConnection?: IntegrationConnection.Info
  }) => void
  readonly update: (providerID: ID, update: (provider: MutableInfo) => void) => void
  readonly remove: (providerID: ID) => void
  readonly models: {
    readonly set: (providerID: ID, models: readonly Model.Info[]) => void
    readonly update: (providerID: ID, modelID: Model.ID, update: (model: DeepMutable<Model.Info>) => void) => void
    readonly remove: (providerID: ID, modelID: Model.ID) => void
  }
}

export interface Snapshot {
  readonly records: ReadonlyMap<ID, Definition>
  readonly available: readonly Definition[]
  readonly providers: readonly Info[]
}

export interface Interface extends State.Transformable<Editor> {
  readonly get: (providerID: ID) => Effect.Effect<Info | undefined>
  readonly all: () => Effect.Effect<readonly Info[]>
  readonly available: () => Effect.Effect<readonly Info[]>
  /** Internal definition/access snapshot; raw model inventories never cross the HTTP API. */
  readonly snapshot: () => Effect.Effect<Snapshot>
}

export class Service extends Context.Service<Service, Interface>()("@k1rothic/Provider") {}

// Every location references the same index for a shared immutable definition array.
const definitions = new WeakMap<readonly Model.Info[], Map<ID, ReadonlyMap<Model.ID, Model.Info>>>()
function index(providerID: ID, models: readonly Model.Info[]) {
  const indexes = definitions.get(models) ?? new Map<ID, ReadonlyMap<Model.ID, Model.Info>>()
  const cached = indexes.get(providerID)
  if (cached) return cached
  // Model shares these definitions without copying, so a foreign definition takes this provider's identity here.
  const result = freeze(
    new Map(models.map((model) => [model.id, model.providerID === providerID ? model : { ...model, providerID }])),
    true,
  )
  indexes.set(providerID, result)
  definitions.set(models, indexes)
  return result
}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const bus = yield* Bus.Service
    const integrations = yield* Integration.Service
    const location = yield* Location.Service
    const state = State.create<
      Map<
        ID,
        {
          provider: MutableInfo
          models: ReadonlyMap<Model.ID, Model.Info>
          sourceConnection?: IntegrationConnection.Info
        }
      >,
      Editor
    >({
      name: "provider",
      initial: () => new Map(),
      editor: (records) => {
        const maps = new WeakSet<ReadonlyMap<Model.ID, Model.Info>>()
        const models = new WeakSet<Model.Info>()
        const entry = (id: ID) => {
          const current = records.get(id)
          if (current) return current
          const added = { provider: Info.empty(id) as MutableInfo, models: new Map<Model.ID, Model.Info>() }
          records.set(id, added)
          maps.add(added.models)
          return added
        }
        const writable = (id: ID) => {
          const record = entry(id)
          if (maps.has(record.models)) return record.models as Map<Model.ID, Model.Info>
          const owned = new Map(record.models)
          record.models = owned
          maps.add(owned)
          return owned
        }
        return {
          list: () => Array.from(records.values()),
          get: (id) => records.get(id),
          add: (definition) => {
            records.set(definition.info.id, {
              provider: structuredClone(definition.info) as MutableInfo,
              models: index(definition.info.id, definition.models),
              sourceConnection: definition.sourceConnection,
            })
          },
          update: (id, update) => {
            const record = entry(id)
            update(record.provider)
            record.provider.id = id
            AISDKNative.rewrite(record.provider, {
              builtins: builtinPackages,
              specifier: record.provider.package,
              providerID: id,
              canonical: record.provider.canonical,
            })
          },
          remove: (id) => {
            records.delete(id)
          },
          models: {
            set: (id, values) => {
              entry(id).models = index(id, values)
            },
            update: (providerID, modelID, update) => {
              const record = entry(providerID)
              const target = writable(providerID)
              const current = target.get(modelID)
              const model = // An earlier add/set can publish and freeze an owned model within this fold.
                (
                  current && models.has(current) && !Object.isFrozen(current)
                    ? current
                    : current
                      ? structuredClone(current)
                      : Model.Info.default(providerID, modelID)
                ) as DeepMutable<Model.Info>
              update(model)
              model.id = modelID
              model.providerID = providerID
              AISDKNative.rewrite(model, {
                builtins: builtinPackages,
                specifier: model.package ?? record.provider.package,
                providerID,
                canonical: model.canonical ?? record.provider.canonical,
                modelID: model.modelID ?? modelID,
              })
              models.add(model)
              target.set(modelID, model)
            },
            remove: (providerID, modelID) => {
              if (!records.has(providerID)) return
              writable(providerID).delete(modelID)
            },
          },
        }
      },
      notify: () => notify,
    })
    // Registrations may outlive a borrowed service layer; their later disposal must
    // not query dependencies that have already closed.
    yield* Effect.addFinalizer(() => State.shutdown(state.reload()))
    let cached: { records: Snapshot["records"]; value: Snapshot } | undefined
    const snapshot = Effect.fn("Provider.snapshot")(function* () {
      while (true) {
        const revision = integrations.revision()
        const records = state.get()
        // Connection presence decides availability; resolving OAuth tokens belongs to execution.
        const connections = yield* integrations.list()
        // Either fold can disable a plugin that also contributed to the other domain.
        if (revision !== integrations.revision() || records !== state.get()) continue
        const byID = new Map(connections.map((integration) => [integration.id, integration]))
        const available = Array.from(records.values()).filter((record) => {
          if (record.provider.activation === "disabled") return false
          const integration = byID.get(record.provider.integrationID ?? Integration.ID.make(record.provider.id))
          // Never combine the previous account's discovered endpoints/models with a new connection.
          if (
            record.sourceConnection &&
            IntegrationConnection.key(record.sourceConnection) !==
              IntegrationConnection.key(integration?.connections[0])
          )
            return false
          if (record.provider.activation === "enabled") return true
          if (integration?.connections.length) return true
          return record.provider.integrationID === undefined && !integration
        })
        // A credential change that leaves the same definitions available is not a catalog change.
        if (
          cached?.records === records &&
          cached.value.available.length === available.length &&
          cached.value.available.every((record, index) => record === available[index])
        )
          return cached.value
        const value = freeze({ records, available, providers: available.map((record) => record.provider) }, true)
        cached = { records, value }
        return value
      }
    })
    let published: Snapshot | undefined
    const notify: Effect.Effect<void> = Effect.gen(function* () {
      const value = yield* snapshot()
      if (value === published) return
      published = value
      yield* bus.publish(
        Provider.Event.Updated,
        {},
        {
          location: { directory: location.directory, workspaceID: location.workspaceID },
        },
      )
    })
    yield* bus.subscribe([Integration.Event.Updated, Credential.Event.Switched]).pipe(
      Stream.runForEach(() => notify),
      Effect.forkScoped({ startImmediately: true }),
    )
    return Service.of({
      transform: state.transform,
      reload: state.reload,
      get: Effect.fn("Provider.get")((id) => Effect.sync(() => freeze(state.get().get(id)?.provider, true))),
      all: Effect.fn("Provider.all")(() =>
        Effect.sync(() => Array.from(state.get().values(), (record) => freeze(record.provider, true))),
      ),
      available: Effect.fn("Provider.available")(() => snapshot().pipe(Effect.map((value) => value.providers))),
      snapshot,
    })
  }),
)

export const node = makeLocationNode({ service: Service, layer, deps: [Bus.node, Integration.node, Location.node] })

const importPackage = Effect.fn("Provider.importPackage")(function* (
  specifier: string,
  entrypoint: string,
  load = () => importModule(entrypoint),
) {
  const module = yield* Effect.tryPromise({
    try: () => {
      const existing = packages.get(entrypoint)
      if (existing) return existing
      const loaded = load()
      packages.set(entrypoint, loaded)
      return loaded
    },
    catch: (cause) => new LoadError({ package: specifier, cause }),
  })
  if (typeof module !== "object" || module === null || typeof (module as { model?: unknown }).model !== "function") {
    return yield* new LoadError({
      package: specifier,
      cause: new Error(`Provider package ${specifier} does not export model(modelID, settings)`),
    })
  }
  return module as ProviderPackage.Definition
})
