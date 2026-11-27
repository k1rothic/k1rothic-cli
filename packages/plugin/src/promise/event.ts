import type { K1rothicEvent } from "@k1rothic/client"
import type { SelectedEvent, SubscribeOptions } from "@k1rothic/client/promise/api"

// Space events go only to event stream subscribers of their space, never to plugins.
type EventType = Exclude<K1rothicEvent["type"], "server.connected" | `experimental.space.${string}`>

export interface EventDomain {
  readonly subscribe: <Type extends EventType = EventType>(
    options?: SubscribeOptions<Type>,
  ) => AsyncIterable<SelectedEvent<K1rothicEvent, Type>>
}
