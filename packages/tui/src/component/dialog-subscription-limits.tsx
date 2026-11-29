import { openUrl } from "@k1rothic/util/open"
import { useTerminalDimensions } from "@opentui/solid"
import { createSignal, onCleanup, onMount } from "solid-js"
import { locate, vendors, type VendorID } from "../official"
import { useDialog } from "../ui/dialog"
import { DialogSelect, type DialogSelectOption } from "../ui/dialog-select"
import { useToast } from "../ui/toast"
import { readAntigravityUsage, readCodexUsage, type SubscriptionWindow } from "../util/subscription-usage"
import { formatReset } from "../util/usage-limits"

export function DialogSubscriptionLimits() {
  const dialog = useDialog()
  const dimensions = useTerminalDimensions()
  const toast = useToast()
  const abort = new AbortController()
  const [quotas, setQuotas] = createSignal<Partial<Record<VendorID, SubscriptionWindow[]>>>({})
  onMount(() => {
    dialog.setSize("large")
    dialog.setCentered(true)
    for (const vendor of vendors) {
      if (vendor.id !== "codex" && vendor.id !== "agy") continue
      const read = vendor.id === "codex" ? readCodexUsage : readAntigravityUsage
      const save = (windows: SubscriptionWindow[]) => {
        if (!abort.signal.aborted) setQuotas((current) => ({ ...current, [vendor.id]: windows }))
      }
      void read(vendor, abort.signal).then(save, () => save([]))
    }
  })
  onCleanup(() => abort.abort())

  const options = () =>
    vendors.flatMap<DialogSelectOption<string>>((vendor) => {
      if (vendor.id === "claude")
        return [
          {
            title: "Open Claude account usage",
            category: vendor.name,
            value: vendor.id,
            onSelect: () => void openUrl("https://claude.ai/settings/usage").catch(toast.error),
          },
        ]
      if (vendor.id === "vibe") return [{ title: "Account quota unavailable", category: vendor.name, value: vendor.id }]
      const windows = quotas()[vendor.id]
      if (windows?.length)
        return windows.map((window, index) => ({
          title: `${Number(window.remaining.toFixed(1))}% left · ${window.label}`,
          category: vendor.name,
          value: `${vendor.id}/${index}`,
          details: window.resetsAt === undefined ? undefined : [`Resets ${formatReset(window.resetsAt)}`],
        }))
      const status = windows === undefined ? "Checking account quota…" : "Account quota unavailable"
      return [{ title: locate(vendor) ? status : "CLI not installed", category: vendor.name, value: vendor.id }]
    })

  return (
    <DialogSelect
      title="Subscription limits"
      placeholder="Search providers or quota windows"
      maxListHeight={Math.max(1, dimensions().height - 8)}
      options={options()}
    />
  )
}
