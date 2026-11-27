import { ensurePluginRuntime, provides } from "@k1rothic/plugin/runtime"
import { Plugin, PluginContextProvider, usePlugin } from "@k1rothic/plugin/tui"
import { ensureRuntimePluginSupport } from "@opentui/solid/runtime-plugin-support/configure"

ensurePluginRuntime()
ensureRuntimePluginSupport({
  additional: {
    "@k1rothic/plugin/tui": { Plugin, PluginContextProvider, usePlugin },
  },
  preserve: provides,
})
