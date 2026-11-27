import type { install } from "./console-api"

/** Set when a visitor quits K1rothic Lite: it no longer starts on its own in this browser until k1rothic.try(). */
export const liteQuitKey = "k1rothic-lite-quit"

/**
 * window.k1rothic before anyone uses it: one line in the console, and a getter that loads the console
 * API (console-api.ts) the first time `k1rothic` is read there. Until it has loaded, a call on any
 * path (k1rothic.help(), k1rothic.install.pick()) waits for it, so the first command typed works.
 * On desktop, Text.js's onConsoleIntent also starts K1rothic Lite once the visitor shows they want
 * the console (console-api.ts).
 */
export function installConsoleStub() {
  if (Object.hasOwn(window, "k1rothic")) return
  let loading: Promise<ReturnType<typeof install>> | undefined
  const load = () =>
    (loading ??= import("./console-api").then((module) => {
      delete (window as { k1rothic?: unknown }).k1rothic
      return module.install()
    }))
  let greeted = false
  const greet = () =>
    void load().then((loaded) => {
      if (greeted) return
      greeted = true
      loaded.greet()
    })
  const later = (path: string[]): unknown =>
    new Proxy(() => {}, {
      // Never a thenable, so `await k1rothic` doesn't wait forever.
      get: (_, key) => (typeof key === "string" && key !== "then" ? later([...path, key]) : undefined),
      apply: (_, __, args: unknown[]) =>
        load().then((loaded) =>
          (
            path.reduce<unknown>((object, key) => (object as Record<string, unknown>)[key], loaded.api) as (
              ...args: unknown[]
            ) => unknown
          )(...args),
        ),
    })
  Object.defineProperty(window, "k1rothic", {
    configurable: true,
    get: () => {
      greet()
      return later([])
    },
  })
  console.log("Type k1rothic to install, download or try K1rothic from here.")
  if (matchMedia("(hover: none) and (pointer: coarse)").matches || localStorage.getItem(liteQuitKey)) return
  void import("@textjs/core/experimental").then((textjs) =>
    textjs.onConsoleIntent(
      // Settings › Other › Console API removes window.k1rothic when it's turned off, and Lite may have
      // been started by hand and quit since this page loaded. If Lite can't load, the greeting shows.
      (event) =>
        Object.hasOwn(window, "k1rothic") &&
        !localStorage.getItem(liteQuitKey) &&
        void load().then((loaded) => loaded.startLite(event.reason).catch(greet)),
      { engageSelector: false },
    ),
    () => undefined,
  )
}
