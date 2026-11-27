export * as CodeModeApi from "./api.js"

import { makeGlobalNode } from "@k1rothic/util/effect/app-node"
import { Context, Effect, Layer } from "effect"

export interface Interface {
  readonly fetch: (request: Request) => Effect.Effect<Response, Error>
}

/** Sends a Code Mode `k1rothic://` request to this process's K1rothic API. The server provides the real one. */
export class Service extends Context.Service<Service, Interface>()("@k1rothic/CodeModeApi") {}

const failing = (message: string): Interface => ({ fetch: () => Effect.fail(new Error(message)) })

export const unavailable = failing("k1rothic:// URLs are unavailable in this environment.")

export const disabled = failing(
  'k1rothic:// URLs are off. In a local or dev build, enable them with K1ROTHIC_FLAGS=k1rothic_api or "experimental": { "k1rothic_api": true }.',
)

export const node = makeGlobalNode({
  service: Service,
  layer: Layer.succeed(Service, unavailable),
  deps: [],
})

/**
 * The API path and query an `k1rothic:///api/...` URL names, with `/api/session/current` naming the calling session.
 * Only that form is accepted: no host (which keeps `k1rothic://<host>/` free for reaching another server later) and
 * nothing outside `/api/`.
 */
export function path(raw: string, sessionID: string) {
  const parsed = URL.parse(raw)
  if (!parsed || !raw.startsWith("k1rothic:///") || !parsed.pathname.startsWith("/api/"))
    return Effect.fail(
      new TypeError(`Invalid k1rothic URI "${raw}": use k1rothic:///api/..., for example "k1rothic:///api/session".`),
    )
  const pathname = parsed.pathname.replace(/^\/api\/session\/current(?=\/|$)/, `/api/session/${sessionID}`)
  return Effect.succeed(`${pathname}${parsed.search}`)
}
