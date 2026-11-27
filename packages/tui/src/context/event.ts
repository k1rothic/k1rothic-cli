import type { K1rothicEvent } from "@k1rothic/client"
import { useClient } from "./client"

type EventMetadata = {
  directory: string | undefined
}
type K1rothicEventMap = { [Type in K1rothicEvent["type"]]: Extract<K1rothicEvent, { type: Type }> }

export function useEvent() {
  const client = useClient()

  function subscribe(handler: (event: K1rothicEvent, metadata: EventMetadata) => void) {
    return client.event.listen(({ details }) => {
      if (details.type === "server.connected") return
      handler(details, { directory: details.location?.directory })
    })
  }

  function on<T extends K1rothicEvent["type"]>(
    type: T,
    handler: (event: K1rothicEventMap[T], metadata: EventMetadata) => void,
  ) {
    return client.event.on(type, (event) => {
      handler(event, { directory: event.location?.directory })
    })
  }

  return {
    subscribe,
    on,
  }
}
