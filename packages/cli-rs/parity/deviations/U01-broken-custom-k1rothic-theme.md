# U01: a broken custom `k1rothic` theme falls back to the built-in one

**TypeScript.** A custom theme file named `k1rothic` replaces the built-in `k1rothic` theme
(`packages/tui/src/theme/index.ts:42-52`), and `k1rothic` is the theme every failed theme falls back to. When the
custom `k1rothic` is malformed, that fallback fails too: the `selected` memo rethrows for `k1rothic`
(`packages/tui/src/context/theme.tsx:298-308`), so the TUI stops. For example, `setCustomThemes({ k1rothic: { base:
{} } })` makes `parseTheme(allThemes().k1rothic)` throw `Invalid theme: k1rothic value is an invalid value`.

**Rust.** `ThemeState` (`crates/ui/src/theme/state.rs`) shows the failed theme's error toast as for any broken
theme, then loads the built-in `k1rothic` theme and logs `custom theme k1rothic: <message>; using the built-in
k1rothic theme`. This holds whether the broken custom `k1rothic` was selected or was the fallback of another theme
(a broken custom theme, or `system` without a terminal palette).

**Reason.** Defects the TypeScript client shares are fixed in Rust and recorded as deviations. A broken theme file should not stop the client.
