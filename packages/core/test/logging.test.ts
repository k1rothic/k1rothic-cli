import { describe, expect, test } from "bun:test"
import path from "path"
import { Global } from "@k1rothic/util/global"
import { Logging } from "@k1rothic/util/observability/logging"

describe("Logging", () => {
  test("uses a local-specific log file for local installs", () => {
    expect(Logging.file(true, "local")).toBe(path.join(Global.Path.log, "k1rothic-local.log"))
  })

  test("keeps non-local installs on the default log file", () => {
    expect(Logging.file(false, "next")).toBe(path.join(Global.Path.log, "k1rothic.log"))
  })
})
