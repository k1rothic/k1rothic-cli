import type { FileSystem } from "@k1rothic/core/filesystem"
import { Bus } from "@k1rothic/core/bus"
import { Image } from "@k1rothic/core/image"
import { LocationServiceMap } from "@k1rothic/core/location-service-map"
import type { LocationServices } from "@k1rothic/core/location-services"
import { Plugin } from "@k1rothic/core/plugin"
import { PluginHooks } from "@k1rothic/core/plugin/hooks"
import { Skill } from "@k1rothic/core/skill"
import type { Location } from "@k1rothic/schema/location"
import { makeGlobalNode } from "@k1rothic/util/effect/app-node"
import { LayerNode } from "@k1rothic/util/effect/layer-node"
import { Effect, Layer } from "effect"

// Plain-prompt unit fixtures use virtual directories.
export const promptLocationNode = makeGlobalNode({
  service: LocationServiceMap.Service,
  layer: Layer.effect(
    LocationServiceMap.Service,
    Effect.gen(function* () {
      const bus = yield* Bus.Service
      return yield* LocationServiceMap.make(
        (_ref: Location.Ref) =>
          LayerNode.compile(LayerNode.group([PluginHooks.node, Image.node, Skill.node, Plugin.node]), {
            replacements: [
              Bus.node.replace(Layer.succeed(Bus.Service, bus)),
              Plugin.node.replace(Layer.mock(Plugin.Service, { awaitActivation: Effect.void })),
            ],
          }) as unknown as Layer.Layer<LocationServices, FileSystem.DirectoryNotFoundError>,
      )
    }),
  ),
  deps: [Bus.node],
})
