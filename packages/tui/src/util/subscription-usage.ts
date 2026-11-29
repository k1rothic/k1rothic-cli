import { Schema } from "effect"
import { execFile, spawn } from "node:child_process"
import os from "node:os"
import { createInterface } from "node:readline"
import { promisify } from "node:util"
import { childEnv, locate, type Vendor } from "../official"

export interface SubscriptionWindow {
  label: string
  remaining: number
  resetsAt?: number
}

const CodexWindow = Schema.Struct({
  usedPercent: Schema.Finite,
  windowDurationMins: Schema.optionalKey(Schema.NullOr(Schema.Finite)),
  resetsAt: Schema.optionalKey(Schema.NullOr(Schema.Finite)),
})

const CodexLimit = Schema.Struct({
  limitId: Schema.optionalKey(Schema.NullOr(Schema.String)),
  limitName: Schema.optionalKey(Schema.NullOr(Schema.String)),
  primary: Schema.NullOr(CodexWindow),
  secondary: Schema.NullOr(CodexWindow),
})

const CodexLimits = Schema.Struct({
  rateLimits: CodexLimit,
  rateLimitsByLimitId: Schema.optionalKey(Schema.NullOr(Schema.Record(Schema.String, CodexLimit))),
})

const decodeCodexResponse = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Struct({ id: Schema.Number, result: Schema.optionalKey(Schema.Unknown) })),
)
const decodeCodexLimits = Schema.decodeUnknownOption(CodexLimits)

export async function readCodexUsage(vendor: Vendor, signal: AbortSignal): Promise<SubscriptionWindow[]> {
  const executable = locate(vendor)
  if (!executable) return []
  const shell = process.platform === "win32" && /\.(cmd|bat)$/i.test(executable)
  const child = spawn(shell ? `"${executable}"` : executable, ["app-server"], {
    cwd: os.homedir(),
    env: childEnv(),
    shell,
    stdio: ["pipe", "pipe", "ignore"],
    signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]),
    windowsHide: true,
  })
  const lines = createInterface({ input: child.stdout, crlfDelay: Infinity })
  child.on("error", () => lines.close())
  child.stdin.on("error", () => lines.close())
  try {
    child.stdin.write(
      JSON.stringify({ id: 1, method: "initialize", params: { clientInfo: { name: "k1rothic", version: "1" } } }) + "\n",
    )
    for await (const line of lines) {
      const response = decodeCodexResponse(line)
      if (response._tag === "None") continue
      if (response.value.id === 1) {
        if (response.value.result === undefined) return []
        child.stdin.write('{"method":"initialized"}\n{"id":2,"method":"account/rateLimits/read"}\n')
      }
      if (response.value.id === 2) {
        const limits = decodeCodexLimits(response.value.result)
        if (limits._tag === "None") return []
        const groups = Object.values(limits.value.rateLimitsByLimitId ?? {})
        return (groups.length ? groups : [limits.value.rateLimits]).flatMap((group) =>
          [group.primary, group.secondary].flatMap((window, index) => {
            if (!window) return []
            const duration = formatDuration(window.windowDurationMins ?? 0, index)
            const name = group.limitName || group.limitId
            return [
              {
                label: name && name !== "codex" ? `${name} · ${duration}` : duration,
                remaining: remaining(window.usedPercent),
                resetsAt: window.resetsAt != null ? window.resetsAt * 1000 : undefined,
              },
            ]
          }),
        )
      }
    }
    return []
  } finally {
    lines.close()
    child.stdin.end()
    if (child.exitCode === null && !child.killed) child.kill()
  }
}

const decodeAntigravityUsage = Schema.decodeUnknownOption(
  Schema.fromJsonString(
    Schema.Struct({
      status: Schema.Literal("SUCCESS"),
      num_turns: Schema.Literal(0),
      conversation_id: Schema.Literal(""),
      command: Schema.Struct({
        name: Schema.Literal("usage"),
        data: Schema.Struct({
          groups: Schema.Array(
            Schema.Struct({
              name: Schema.String,
              buckets: Schema.Array(
                Schema.Struct({
                  window: Schema.String,
                  remaining_fraction: Schema.Finite.check(Schema.isBetween({ minimum: 0, maximum: 1 })),
                  reset_time: Schema.optionalKey(Schema.String),
                }),
              ),
            }),
          ),
        }),
      }),
    }),
  ),
)

const exec = promisify(execFile)

export async function readAntigravityUsage(vendor: Vendor, signal: AbortSignal): Promise<SubscriptionWindow[]> {
  const executable = locate(vendor)
  if (!executable) return []
  const shell = process.platform === "win32" && /\.(cmd|bat)$/i.test(executable)
  const run = (args: string[]) =>
    exec(shell ? `"${executable}"` : executable, args, {
      cwd: os.homedir(),
      env: childEnv(),
      shell,
      signal,
      timeout: 8_000,
      windowsHide: true,
    })
  const version = (await run(["--version"])).stdout.trim()
  // Older CLI releases can treat /usage as a model prompt in print mode.
  if (!Bun.semver.satisfies(version, ">=1.1.11")) return []
  const response = await run(["-p", "/usage", "--output-format", "json"])
  const usage = decodeAntigravityUsage(response.stdout)
  if (usage._tag === "None") return []
  return usage.value.command.data.groups.flatMap((group) =>
    group.buckets.map((bucket) => {
      const resetsAt = Date.parse(bucket.reset_time ?? "")
      return {
        label: `${bucket.window === "weekly" ? "7d" : bucket.window} · ${group.name}`,
        remaining: bucket.remaining_fraction * 100,
        resetsAt: Number.isFinite(resetsAt) ? resetsAt : undefined,
      }
    }),
  )
}

function remaining(usedPercent: number) {
  return Math.max(0, Math.min(100, 100 - usedPercent))
}

function formatDuration(minutes: number, index: number) {
  if (minutes <= 0) return index === 0 ? "Primary" : "Secondary"
  if (minutes % 1440 === 0) return `${minutes / 1440}d`
  if (minutes % 60 === 0) return `${minutes / 60}h`
  return `${minutes} min`
}
