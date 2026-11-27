// The environment of the D.1 scenarios: `k1rothic-native` delegates to the TS CLI from source (`bin/k1rothic`),
// so both sides run the same TypeScript and must print the same thing. The TS side ignores these variables.
import path from "node:path"

const cli = path.resolve(import.meta.dir, "../../../../cli")

export const env = {
  K1ROTHIC_TS_BIN: path.join(import.meta.dir, "bin/k1rothic"),
  D1_CLI: cli,
  D1_PRELOAD: Bun.resolveSync("@opentui/solid/preload", cli),
}
