import { defineCli } from "../../cli/run"

// `mcp add --global` in a home without `~/.config/k1rothic`: the directory is created, as TS's
// `Global.Service` does, and the server goes into a new `opencode.json`.
export default defineCli({
  args: ["mcp", "add", "remote", "--global", "--url", "https://mcp.example.test/mcp"],
  collect: ["home/.config/k1rothic/k1rothic.json", "work/k1rothic.json"],
})
