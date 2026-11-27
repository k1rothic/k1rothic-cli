import { Plugin } from "@k1rothic/plugin/tui"
import { createMermaidCodeBlockRenderer } from "./markdown.js"
import { resolveK1rothicDiagramPalette } from "./palette.js"

export default Plugin.define({
  id: "k1rothic.merman",
  setup(context) {
    context.markdown.registerCodeBlockRenderer(
      "mermaid",
      createMermaidCodeBlockRenderer(context.renderer, () => ({
        colors: resolveK1rothicDiagramPalette(context.theme, context.themeMode),
      })),
    )
  },
})
