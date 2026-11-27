import path from "node:path"
import { K1ROTHIC_CHANNEL } from "./version"

export function databasePath(data: string) {
  const filename =
    process.env.K1ROTHIC_DB ??
    (["latest", "dev", "beta", "next", "prod"].includes(K1ROTHIC_CHANNEL) ||
    process.env.K1ROTHIC_DISABLE_CHANNEL_DB === "1" ||
    process.env.K1ROTHIC_DISABLE_CHANNEL_DB === "true"
      ? "opencode.db"
      : `opencode-${K1ROTHIC_CHANNEL.replace(/[^a-zA-Z0-9._-]/g, "-")}.db`)
  return filename === ":memory:" ? filename : path.resolve(data, filename)
}
