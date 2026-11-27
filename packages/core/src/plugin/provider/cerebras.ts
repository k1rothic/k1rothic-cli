import { Effect } from "effect"
import { define } from "@k1rothic/plugin/effect/plugin"

export const CerebrasPlugin = define({
  id: "k1rothic.provider.cerebras",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.provider.transform((evt) => {
      for (const item of evt.list()) {
        if (item.provider.package !== "@k1rothic/ai/providers/cerebras") continue
        evt.update(item.provider.id, (provider) => {
          provider.headers = { ...provider.headers, "X-Cerebras-3rd-Party-Integration": "k1rothic" }
        })
      }
    })
  }),
})
