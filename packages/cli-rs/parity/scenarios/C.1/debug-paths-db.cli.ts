// `debug paths db` with a relative `K1ROTHIC_DB`, which resolves against the data directory.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["debug", "paths", "db"],
  env: { K1ROTHIC_DB: "../custom/./my.db" },
})
