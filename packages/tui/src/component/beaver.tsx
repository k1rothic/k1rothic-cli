// k1rothic: a small pixel beaver head that sits on the prompt box's top-right border and acts out what the agent is
// doing. Terminals with image support show it as a sharp image; others draw it with half-block characters, where
// every terminal cell holds two vertical pixels.
import { NativeImage, resolveImageRenderProtocol, RGBA } from "@opentui/core"
import { useRenderer } from "@opentui/solid"
import { createEffect, createMemo, createSignal, Index, on, onCleanup, Show } from "solid-js"
import { useData } from "../context/data"
import { useTheme } from "../context/theme"

export type BeaverState =
  | "idle"
  | "thinking"
  | "coding"
  | "searching"
  | "reading"
  | "permission"
  | "done"
  | "error"
  | "sleeping"

/** Canvas size in pixels; the head sits on the right and props use the space on its left. */
const WIDTH = 18
const HEIGHT = 8
/** Terminal cells the beaver covers; it is absolutely positioned, so it takes no layout space. */
export const BEAVER_ROWS = HEIGHT / 2
export const BEAVER_COLUMNS = WIDTH

const HX = 6
const HEAD = [
  ".bb......bb.",
  "bbaaaaaaaabb",
  ".aaaaaaaaaa.",
  ".aaaaaaaaaa.",
  "aaaaaaaaaaaa",
  "aaaccnnccaaa",
  ".acccwwccca.",
  "...aawwaa...",
]

// Pixel-art colors are part of the drawing, not UI roles, so they are fixed rather than theme tokens.
const color = {
  fur: RGBA.fromHex("#b07142"),
  ear: RGBA.fromHex("#7a4527"),
  muzzle: RGBA.fromHex("#e0b48a"),
  nose: RGBA.fromHex("#2b1b12"),
  tooth: RGBA.fromHex("#fbf7ee"),
  eye: RGBA.fromHex("#1a1210"),
  blush: RGBA.fromHex("#ff8fa3"),
  bubble: RGBA.fromHex("#c9c9d1"),
  lens: RGBA.fromHex("#d8ecff"),
  rim: RGBA.fromHex("#cfd6e0"),
  shine: RGBA.fromHex("#ffffff"),
  handle: RGBA.fromHex("#6b6b78"),
  page: RGBA.fromHex("#e8e4d8"),
  ink: RGBA.fromHex("#9a958a"),
  mark: RGBA.fromHex("#3d6fa8"),
  star: RGBA.fromHex("#ffd35a"),
  glow: RGBA.fromHex("#a88a2a"),
  alarm: RGBA.fromHex("#ff5a5a"),
  drop: RGBA.fromHex("#6fa8ff"),
  snore: RGBA.fromHex("#a8d8ff"),
  zFar: RGBA.fromHex("#6b6b78"),
  zNear: RGBA.fromHex("#8a8a96"),
  chips: ["#7fd28f", "#6fa8ff", "#c7a0ff"].map((hex) => RGBA.fromHex(hex)),
}
const headColor: Record<string, RGBA> = {
  a: color.fur,
  b: color.ear,
  c: color.muzzle,
  n: color.nose,
  w: color.tooth,
}

/** How long the happy face stays after a turn, and how long before the beaver dozes off. */
const DONE_MS = 6_000
const SLEEP_MS = 5 * 60_000
const FRAME_MS = 240

/** Each drawing pixel becomes a SCALE×SCALE block in the image, so terminals keep the pixel-art edges sharp. */
const SCALE = 8

export function Beaver(props: { sessionID?: string }) {
  const renderer = useRenderer()
  const theme = useTheme()
  const state = useBeaverState(() => props.sessionID)
  const [tick, setTick] = createSignal(0)
  const timer = setInterval(() => setTick((value) => value + 1), FRAME_MS)
  onCleanup(() => clearInterval(timer))
  const canvas = createMemo(() => drawBeaver(state(), tick()))
  const frame = createMemo(() => toImage(canvas(), theme.background.base))
  // Terminals that can show images get the same drawing at half the size; the rest fall back to half-blocks, which
  // can't go smaller than one pixel per half cell. Capabilities arrive after startup, so this is re-read every frame.
  const graphics = createMemo(() => {
    tick()
    return resolveImageRenderProtocol("auto", renderer.capabilities, renderer.resolution !== null) !== "blocks"
  })
  return (
    <box
      flexDirection="column"
      flexShrink={0}
      width={WIDTH}
      height={BEAVER_ROWS}
      justifyContent="flex-end"
      alignItems="flex-end"
    >
      <Show
        when={graphics()}
        fallback={
          <Index each={toCells(canvas())}>
            {(row) => (
              <text wrapMode="none" width={WIDTH} height={1}>
                <Index each={row()}>
                  {(cell) => <span style={{ fg: cell().fg, bg: cell().bg }}>{cell().char}</span>}
                </Index>
              </text>
            )}
          </Index>
        }
      >
        <image source={frame().image} fit="fill" protocol="auto" width={frame().columns} height={BEAVER_ROWS / 2} />
      </Show>
    </box>
  )
}

const images = new Map<string, { image: NativeImage; columns: number }>()

/**
 * Rasterizes a drawing into a sharp, scaled-up image; drawings repeat across frames, so each is built once.
 * Windows Terminal shows a sixel image's empty pixels as a dark box, so the image is cropped to the columns that hold
 * something (two drawing pixels per terminal column) and the gaps left inside take the app background.
 */
function toImage(canvas: Canvas, background: RGBA) {
  const key = `${background}|${canvas.map((row) => row.map((pixel) => pixel?.toString() ?? "-").join(",")).join("|")}`
  const cached = images.get(key)
  if (cached) return cached
  const used = canvas.flatMap((row) => row.flatMap((pixel, x) => (pixel ? [x] : [])))
  const left = Math.floor(Math.min(...used) / 2) * 2
  const columns = (WIDTH - left) / 2
  const width = (WIDTH - left) * SCALE
  const pixels = new Uint8Array(width * HEIGHT * SCALE * 4)
  canvas.forEach((row, y) =>
    row.slice(left).forEach((pixel, x) => {
      const [r, g, b] = (pixel ?? background).toInts()
      for (let dy = 0; dy < SCALE; dy++)
        for (let dx = 0; dx < SCALE; dx++) {
          const i = ((y * SCALE + dy) * width + x * SCALE + dx) * 4
          pixels.set([r, g, b, 255], i)
        }
    }),
  )
  const image = { image: NativeImage.fromRgba(pixels, width, HEIGHT * SCALE), columns }
  images.set(key, image)
  return image
}

/** Maps the session's live activity to a beaver state. */
function useBeaverState(sessionID: () => string | undefined) {
  const data = useData()
  const now = useClock(1_000)
  const [settledAt, setSettledAt] = createSignal(Date.now())
  const running = createMemo(() => {
    const id = sessionID()
    return id ? data.session.status(id) === "running" : false
  })
  // Restart the done and sleep timers whenever a run ends or the session changes.
  createEffect(on([running, sessionID], () => setSettledAt(Date.now())))

  return createMemo<BeaverState>(() => {
    const id = sessionID()
    if (!id) return now() - settledAt() > SLEEP_MS ? "sleeping" : "idle"
    if ((data.session.permission.list(id)?.length ?? 0) > 0) return "permission"
    const messages = data.session.message.list(id)
    if (running()) return activity(messages)
    const last = messages.findLast((message) => message.type === "idle")
    const quiet = now() - settledAt()
    if (last?.type === "idle" && last.outcome === "failed" && quiet < SLEEP_MS) return "error"
    if (last?.type === "idle" && last.outcome === "succeeded" && quiet < DONE_MS) return "done"
    return quiet > SLEEP_MS ? "sleeping" : "idle"
  })
}

type Messages = ReturnType<ReturnType<typeof useData>["session"]["message"]["list"]>

function activity(messages: Messages): BeaverState {
  const userIndex = messages.findLastIndex((message) => message.type === "user")
  const assistant = messages.slice(userIndex + 1).findLast((message) => message.type === "assistant")
  if (assistant?.type !== "assistant") return "thinking"
  const part = assistant.content.at(-1)
  if (part?.type !== "tool") return "thinking"
  if (part.state.status === "completed" || part.state.status === "error") return "thinking"
  return toolState(part.name)
}

function toolState(name: string): BeaverState {
  if (name === "read") return "reading"
  if (["grep", "glob", "search", "websearch", "webfetch", "session_search", "list"].includes(name)) return "searching"
  if (["edit", "write", "patch", "apply_patch", "shell", "bash"].includes(name)) return "coding"
  return "thinking"
}

function useClock(ms: number) {
  const [now, setNow] = createSignal(Date.now())
  const timer = setInterval(() => setNow(Date.now()), ms)
  onCleanup(() => clearInterval(timer))
  return now
}

type Canvas = (RGBA | undefined)[][]

/** Draws one animation frame of the given state. Exported for the TUI story. */
export function drawBeaver(state: BeaverState, t: number): Canvas {
  const canvas: Canvas = Array.from({ length: HEIGHT }, () => Array<RGBA | undefined>(WIDTH).fill(undefined))
  const put = (x: number, y: number, fill: RGBA | undefined) => {
    if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return
    canvas[y]![x] = fill
  }
  const head = (x: number, y: number, fill: RGBA | undefined) => put(HX + x, y, fill)
  const droop = state === "error"

  HEAD.forEach((row, y) =>
    [...row].forEach((char, x) => {
      if (char === "." || (droop && y === 0)) return
      head(x, y, headColor[char])
    }),
  )

  if (droop) {
    head(0, 2, color.ear)
    head(11, 2, color.ear)
  }

  // Eyes are 1×2 pixels at columns 3 and 8, on rows 3–4.
  const eyes = (mode: "open" | "closed" | "happy" | "squeeze" | "wide", dx = 0, dy = 0) => {
    const points = {
      open: [
        [3 + dx, 3 + dy],
        [3 + dx, 4 + dy],
        [8 + dx, 3 + dy],
        [8 + dx, 4 + dy],
      ],
      closed: [
        [2, 4],
        [3, 4],
        [8, 4],
        [9, 4],
      ],
      happy: [
        [2, 4],
        [3, 3],
        [4, 4],
        [7, 4],
        [8, 3],
        [9, 4],
      ],
      squeeze: [
        [2, 2],
        [3, 3],
        [2, 4],
        [9, 2],
        [8, 3],
        [9, 4],
      ],
      wide: [
        [3, 3],
        [4, 3],
        [3, 4],
        [4, 4],
        [7, 3],
        [8, 3],
        [7, 4],
        [8, 4],
      ],
    }[mode]
    points.forEach(([x, y]) => head(x!, y!, color.eye))
    if (mode === "wide") {
      head(3, 3, color.tooth)
      head(7, 3, color.tooth)
    }
  }

  if (state === "idle") {
    eyes(t % 16 === 0 ? "closed" : "open")
    // Now and then an ear twitches.
    if (t % 16 >= 8 && t % 16 < 10) {
      head(2, 0, undefined)
      head(0, 0, color.ear)
    }
  }

  if (state === "thinking") {
    eyes("open", 1, -1)
    // Dots fill in one by one beside the head, then clear.
    const dots = t % 4
    for (let i = 0; i < dots; i++) put(2 * i, 4, color.bubble)
  }

  if (state === "coding") {
    eyes("open", -1)
    // The beaver gnaws on code: its teeth chomp and colored chips fly out.
    if (t % 2) {
      head(5, 7, undefined)
      head(6, 7, undefined)
    }
    color.chips.forEach((fill, index) => {
      const age = (t + index * 3) % 9
      put(HX + 3 - age, 6 - Math.round(age * 1.3 - age * age * 0.14), fill)
    })
  }

  if (state === "searching") {
    // A magnifying glass over one eye while the other squints; it switches eyes every few seconds.
    const right = Math.floor(t / 10) % 2 === 1
    const lens = right ? 8 : 3
    const squint = right ? 3 : 8
    head(lens, 3, color.eye)
    head(lens, 4, color.eye)
    head(squint - 1, 4, color.eye)
    head(squint, 4, color.eye)
    const ring = [
      [-1, 2],
      [0, 2],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
      [0, 5],
      [-1, 5],
      [-1, 4],
      [-1, 3],
    ]
    ring.forEach(([a, b]) => head(lens + a!, b!, color.rim))
    const shine = ring[t % ring.length]!
    head(lens + shine[0]!, shine[1]!, color.shine)
    head(right ? lens + 2 : lens - 2, 6, color.handle)
    head(right ? lens + 3 : lens - 3, 7, color.handle)
  }

  if (state === "reading") {
    eyes("open", t % 12 < 6 ? -1 : 0)
    // An open book beside the head; a line lights up and a page turns now and then.
    for (let y = 4; y < 8; y++) for (let x = 0; x < 5; x++) put(x, y, x === 2 ? color.ink : color.page)
    ;[5, 7].forEach((y) => [0, 1, 3, 4].forEach((x) => put(x, y, color.ink)))
    const line = Math.floor(t / 2) % 4
    put(line % 2 ? 3 : 0, line < 2 ? 5 : 7, color.mark)
    if (t % 24 > 21) for (let y = 3; y < 7; y++) put(3, y, color.tooth)
  }

  if (state === "permission") {
    eyes("wide")
    if (t % 4 < 3)
      [
        [1, 0],
        [2, 0],
        [3, 1],
        [2, 2],
        [2, 4],
      ].forEach(([x, y]) => put(x!, y!, color.star))
  }

  if (state === "done") {
    eyes("happy")
    ;[
      [1, 5],
      [2, 5],
      [9, 5],
      [10, 5],
    ].forEach(([x, y]) => head(x!, y!, color.blush))
    if (t % 3 === 0) head(6, 6, color.shine)
    const [x, y] = t % 2 ? [1, 1] : [3, 5]
    put(x!, y!, color.star)
    ;[
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ].forEach(([dx, dy]) => put(x! + dx!, y! + dy!, color.glow))
  }

  if (state === "error") {
    eyes("squeeze")
    put(HX - 1, 2 + (t % 4), color.drop)
    if (t % 4 < 3) {
      for (let y = 0; y < 4; y++) put(2, y, color.alarm)
      put(2, 5, color.alarm)
    }
  }

  if (state === "sleeping") {
    eyes("closed")
    // A bubble grows by the nose while z's drift up.
    const step = t % 12
    if (step >= 1 && step < 8) put(HX - 1, 5, color.snore)
    if (step >= 4 && step < 8)
      [
        [HX - 2, 5],
        [HX - 2, 4],
        [HX - 1, 4],
      ].forEach(([x, y]) => put(x!, y!, color.snore))
    // A 4×4 "z": top bar, a diagonal from top-right to bottom-left, bottom bar.
    const z = (x: number, y: number, fill: RGBA) =>
      [
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
        [2, 1],
        [1, 2],
        [0, 3],
        [1, 3],
        [2, 3],
        [3, 3],
      ].forEach(([a, b]) => put(x + a!, y + b!, fill))
    if (step >= 3) z(0, 4, color.zNear)
    if (step >= 7) z(2, 0, color.zFar)
  }

  return canvas
}

/** Packs pixel pairs into half-block cells: the upper pixel is the foreground of ▀, the lower its background. */
function toCells(canvas: Canvas) {
  return Array.from({ length: BEAVER_ROWS }, (_, row) =>
    Array.from({ length: WIDTH }, (_, x) => {
      const top = canvas[row * 2]![x]
      const bottom = canvas[row * 2 + 1]![x]
      if (top && bottom) return { char: "▀", fg: top, bg: bottom }
      if (top) return { char: "▀", fg: top, bg: undefined }
      if (bottom) return { char: "▄", fg: bottom, bg: undefined }
      return { char: " ", fg: undefined, bg: undefined }
    }),
  )
}
