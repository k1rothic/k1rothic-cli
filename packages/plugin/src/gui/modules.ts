// The module lists only: `gui()` reads them at build time, so this file imports nothing.

/**
 * The modules a plugin's `./gui-experimental` bundle may require that both processes provide, each its own instance.
 * Main maps `@k1rothic/plugin/gui` to the main SDK and a window maps `@k1rothic/plugin/gui/main` to the window SDK:
 * both export the same `Plugin`, `Store`, `Ipc`, `Contract` and `Registry`, so one definition and contract serve both
 * processes. `@k1rothic/plugin/rpc` is here because a plugin's `./rpc` contract imports it, and its GUI imports that
 * contract.
 */
export const pluginSharedModules = [
  "effect",
  "@k1rothic/plugin/gui",
  "@k1rothic/plugin/gui/main",
  "@k1rothic/plugin/rpc",
  "@k1rothic/schema/rpc",
  "@k1rothic/client",
  "@k1rothic/client/effect",
] as const

/**
 * The modules only a window provides to a plugin's `./gui-experimental` bundle; main gives the bundle an inert
 * placeholder.
 */
export const pluginWindowModules = [
  "solid-js",
  "solid-js/web",
  "solid-js/store",
  "@k1rothic/plugin/gui/file",
  "@k1rothic/plugin/gui/review",
  "@k1rothic/plugin/gui/browser",
  "@k1rothic/client/solid",
] as const

/** A module name in `pluginSharedModules` or `pluginWindowModules`. */
export type PluginModule = (typeof pluginSharedModules)[number] | (typeof pluginWindowModules)[number]
