import { Option, Schema } from "effect"

declare const K1ROTHIC_VERSION: string
declare const K1ROTHIC_CHANNEL: string
declare const K1ROTHIC_ARTIFACT: string
declare const K1ROTHIC_RELEASE_HIGHLIGHTS: string

const version = typeof K1ROTHIC_VERSION === "string" ? K1ROTHIC_VERSION : "local"
const channel = typeof K1ROTHIC_CHANNEL === "string" ? K1ROTHIC_CHANNEL : "local"
const artifact = typeof K1ROTHIC_ARTIFACT === "string" ? K1ROTHIC_ARTIFACT : "cli"
// Stable release builds embed the release notes' Highlights; every other build has none.
const highlights =
  typeof K1ROTHIC_RELEASE_HIGHLIGHTS === "string"
    ? Option.getOrElse(
        Schema.decodeUnknownOption(
          Schema.fromJsonString(Schema.Array(Schema.Struct({ title: Schema.String, body: Schema.String }))),
        )(K1ROTHIC_RELEASE_HIGHLIGHTS),
        () => [],
      )
    : []

export {
  version as K1ROTHIC_VERSION,
  channel as K1ROTHIC_CHANNEL,
  artifact as K1ROTHIC_ARTIFACT,
  highlights as K1ROTHIC_HIGHLIGHTS,
}
export const K1ROTHIC_LOCAL = channel === "local"
