import { expect, test } from "bun:test"
import { selectTheme, selectThemeMode, supportsThemeMode, themeModes } from "@k1rothic/theme/tui"
import { getK1rothicClassicTheme } from "../../../src/theme"

test("selects complete light and dark themes independently", () => {
  const light = selectTheme(getK1rothicClassicTheme(), "light")
  const dark = selectTheme(getK1rothicClassicTheme(), "dark")
  expect(selectTheme(getK1rothicClassicTheme())).toEqual(light)
  expect(light.hue).toEqual(getK1rothicClassicTheme().light.hue)
  expect(dark.text).toEqual(getK1rothicClassicTheme().base.text)
  expect(dark.hue).toEqual(getK1rothicClassicTheme().dark.hue)
  expect(selectThemeMode(getK1rothicClassicTheme(), "dark")).toEqual({ theme: dark, mode: "dark" })
})

test("selects the available mode when the requested mode is missing", () => {
  const lightOnly = { base: getK1rothicClassicTheme().base, light: getK1rothicClassicTheme().light } as const
  const darkOnly = { base: getK1rothicClassicTheme().base, dark: getK1rothicClassicTheme().dark } as const

  expect(themeModes(lightOnly)).toEqual(["light"])
  expect(themeModes(darkOnly)).toEqual(["dark"])
  expect(supportsThemeMode(lightOnly, "light")).toBeTrue()
  expect(supportsThemeMode(lightOnly, "dark")).toBeFalse()
  expect(selectThemeMode(lightOnly, "dark")).toEqual({ theme: selectTheme(getK1rothicClassicTheme(), "light"), mode: "light" })
  expect(selectThemeMode(darkOnly, "light")).toEqual({ theme: selectTheme(getK1rothicClassicTheme(), "dark"), mode: "dark" })
})
