import { describe, expect, test } from "bun:test"
import { normalizeBasePath, stripBasePath, withBasePath } from "./base-path"

describe("normalizeBasePath", () => {
  test("is empty at the root", () => {
    expect(normalizeBasePath(undefined)).toBe("")
    expect(normalizeBasePath("/")).toBe("")
    expect(normalizeBasePath("")).toBe("")
  })

  test("has a leading slash and no trailing slash", () => {
    expect(normalizeBasePath("/k1rothic/")).toBe("/k1rothic")
    expect(normalizeBasePath("k1rothic")).toBe("/k1rothic")
    expect(normalizeBasePath("//a/b//")).toBe("/a/b")
  })
})

describe("withBasePath", () => {
  test("leaves paths alone at the root", () => {
    expect(withBasePath("/new-session?x=1", "")).toBe("/new-session?x=1")
  })

  test("prefixes paths with the base", () => {
    expect(withBasePath("/", "/k1rothic")).toBe("/k1rothic/")
    expect(withBasePath("/server/a/session/b#m", "/k1rothic")).toBe("/k1rothic/server/a/session/b#m")
  })
})

describe("stripBasePath", () => {
  test("leaves paths alone at the root", () => {
    expect(stripBasePath("/new-session", "")).toBe("/new-session")
  })

  test("removes the base", () => {
    expect(stripBasePath("/k1rothic", "/k1rothic")).toBe("/")
    expect(stripBasePath("/k1rothic/", "/k1rothic")).toBe("/")
    expect(stripBasePath("/k1rothic?draftId=1", "/k1rothic")).toBe("/?draftId=1")
    expect(stripBasePath("/k1rothic/new-session#top", "/k1rothic")).toBe("/new-session#top")
  })

  test("keeps paths outside the base", () => {
    expect(stripBasePath("/k1rothic-other/x", "/k1rothic")).toBe("/k1rothic-other/x")
    expect(stripBasePath("/elsewhere", "/k1rothic")).toBe("/elsewhere")
  })

  test("round-trips with withBasePath", () => {
    for (const path of ["/", "/new-session", "/server/a/session/b?q=1#h"])
      expect(stripBasePath(withBasePath(path, "/k1rothic"), "/k1rothic")).toBe(path)
  })
})
