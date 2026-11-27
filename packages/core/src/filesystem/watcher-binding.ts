import { createRequire } from "node:module"

declare const K1ROTHIC_LIBC: string | undefined

// Lazy: on workerd import.meta.url is undefined and the watcher is never
// loaded, so createRequire must not run at module scope.
export default function load() {
  const require = createRequire(import.meta.url)
  const libc = typeof K1ROTHIC_LIBC === "undefined" ? undefined : K1ROTHIC_LIBC
  return require(
    process.env.K1ROTHIC_PARCEL_WATCHER_PATH ??
      `@parcel/watcher-${process.platform}-${process.arch}${process.platform === "linux" ? `-${libc || "glibc"}` : ""}`,
  )
}
