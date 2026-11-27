import { Plugin } from "@k1rothic/plugin/tui"

// A dialog that throws while rendering (anomalyco/k1rothic#61101).
export default Plugin.define({
  id: "fixture.dialog-throw",
  setup(context) {
    context.ui.dialog.show(() => {
      throw new Error("dialog exploded")
    })
  },
})
