import { expect, test } from "bun:test"
import { InputRenderable, TextareaRenderable } from "@opentui/core"
import { createAppFixture } from "./fixture/app"
import { directory, json } from "./fixture/tui-client"

test("hover reveals quota details and switching providers prepares an unsent draft", async () => {
  const location = { directory, project: { id: "project", directory, canonical: directory } }
  const session = {
    id: "ses_handoff",
    projectID: "project",
    title: "Parser repair",
    agent: "build",
    model: { providerID: "vibe-agent", id: "original" },
    location: { directory },
    cost: 0,
    tokens: { input: 0, output: 0, reasoning: 0, cache: { read: 0, write: 0 } },
    time: { created: 1, updated: 1 },
  }
  const posts: string[] = []
  await using app = await createAppFixture({
    args: { sessionID: session.id },
    width: 100,
    height: 36,
    config: { animations: false, keybinds: { "model.list": "f8", "prompt.clear": "f9" } },
    fetch: (url, request) => {
      if (request.method === "POST" && url.pathname.startsWith("/api/session")) posts.push(url.pathname)
      if (url.pathname === "/api/location") return json(location)
      if ([`/api/session/${session.id}/inbox`, `/api/session/${session.id}/permission`].includes(url.pathname))
        return json({ data: [] })
      if (url.pathname === "/api/agent")
        return json({ location, data: [{ id: "build", mode: "primary", hidden: false, permissions: [] }] })
      if (url.pathname === "/api/provider")
        return json({
          location,
          data: [
            { id: "vibe-agent", name: "Vibe" },
            { id: "demo", name: "Demo" },
          ],
        })
      if (url.pathname === "/api/model")
        return json({
          location,
          data: [session.model, { providerID: "demo", id: "destination" }].map((model) => ({
            ...model,
            name: model.id,
            variants: [],
            cost: [],
            time: { released: 0 },
          })),
        })
      if (url.pathname === `/api/session/${session.id}`) return json({ data: session })
      if (url.pathname === `/api/session/${session.id}/message`)
        return json({
          data: [{ type: "user", id: "msg_1", text: "Repair the parser", time: { created: 1 } }],
          cursor: {},
        })
    },
  })
  await app.ready
  await app.waitForFrame((frame) => frame.includes("limit —"))
  const rows = app.captureCharFrame().split("\n")
  const y = rows.findIndex((line) => line.includes("limit —"))
  await app.mockMouse.moveTo(rows[y]!.indexOf("limit —") + 1, y)
  await app.waitForFrame((frame) => frame.includes("Account quota unavailable"))
  const menu = app.captureCharFrame().split("\n")
  const action = menu.findIndex((line) => line.includes("View all limits"))
  expect(action).toBeGreaterThan(y)
  expect(menu.findIndex((line) => line.includes("Repair the parser"))).toBe(
    rows.findIndex((line) => line.includes("Repair the parser")),
  )
  await app.mockMouse.moveTo(menu[action]!.indexOf("View all limits") + 1, action)
  await app.mockMouse.click(menu[action]!.indexOf("View all limits") + 1, action)
  await app.waitForFrame((frame) => frame.includes("Subscription limits"))
  app.mockInput.pressEscape()
  await app.mockMouse.moveTo(0, 0)
  await app.waitForFrame((frame) => !frame.includes("Account quota unavailable"))
  app.mockInput.pressKey("F8")
  await app.waitForFrame(
    (frame) => frame.includes("Select model") && app.renderer.currentFocusedRenderable instanceof InputRenderable,
  )
  await app.mockInput.typeText("destination")
  await app.renderOnce()
  app.mockInput.pressEnter()
  await app.waitForFrame((frame) => frame.includes("New chat with editable summary"))
  app.mockInput.pressArrow("down")
  app.mockInput.pressEnter()
  await app.waitForFrame(
    () =>
      app.renderer.currentFocusedRenderable instanceof TextareaRenderable &&
      app.renderer.currentFocusedRenderable.plainText.includes("Repair the parser"),
  )
  expect(app.captureCharFrame()).toContain("destination")
  expect(posts).toEqual([])
  app.mockInput.pressKey("F9")
  await app.waitForFrame(
    () =>
      app.renderer.currentFocusedRenderable instanceof TextareaRenderable &&
      !app.renderer.currentFocusedRenderable.plainText,
  )
})
