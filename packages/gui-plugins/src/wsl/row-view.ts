import type { WslK1rothicCheck, WslServersState } from "./contract"

/** A configured distro's settings row, from main's state alone. A server still starting can be updated or removed. */
export function wslRowView(state: WslServersState | undefined, distro: string) {
  const job = state?.distroJobs[distro]
  const check = state?.k1rothicChecks[distro]
  const action = k1rothicAction(check)
  const runtime = state?.servers.find((item) => item.config.distro === distro)?.runtime.kind
  const free = !job || job === "starting"

  return {
    version: check?.version ?? null,
    button: action ? { label: job === "updating" ? "server.updating" : action, disabled: !free } : null,
    retry: !job && (runtime === "failed" || runtime === "stopped"),
    removable: free,
  }
}

function k1rothicAction(check: WslK1rothicCheck | undefined) {
  if (!check) return

  if (!check.resolvedPath) return "onboarding.installK1rothic"

  if (check.matchesDesktop === false) return "onboarding.updateK1rothic"
}
