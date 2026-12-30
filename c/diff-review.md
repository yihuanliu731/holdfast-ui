# Diff review (`diff-review`)

Shows what changed between two texts and lets a person accept or reject it change by change. The bar beside a change becomes a tick or a cross, and the next one slides into view.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/diff-review
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/diff-review
```

## Use

```tsx
import { DiffReview } from "@/components/holdfast-ui/diff-review"

<DiffReview
  title="send-reminders.ts"
  before={file.text}
  after={edit.text}
  onFinish={({ text }) => save(file.path, text)}
/>
```

## When to use it

- Edits by an agent that a person should look through before they count.
- Two versions of a text, a setting or a contract that have to become one.

## When to use something else

- One yes or no for the whole thing. Use `approval-card`.
- Looking at two pictures. Use `compare-slider`.

## Props

### DiffReview

| Name | Type | Default | What it does |
|---|---|---|---|
| `before` | `string` |  | The text as it is. |
| `after` | `string` |  | The text as it is meant to become. |
| `pieces` | `DiffPiece[]` |  | Changes that were worked out elsewhere, instead of `before` and `after`: `{ same }` or `{ removed, added }`, each a list of lines. |
| `title` | `ReactNode` | `Changes` | What is being reviewed, a file name for example. |
| `onDecide` | `(change: DiffChange, decision?: "accepted" \| "rejected") => void` |  | After every decision. `undefined` after an undo. |
| `onFinish` | `(result: DiffResult) => void` |  | Every change is decided and the review was finished. `result.text` is the merged text. |
| `view` | `"unified" \| "split"` |  | One column or side by side, when you keep it yourself. |
| `defaultView` | `"unified" \| "split"` | `unified` | Side by side needs 640 px. On less it is one column. |
| `onViewChange` | `(view) => void` |  | Somebody switched the view. |
| `context` | `number` | `3` | How many unchanged lines stay visible around a change. |
| `wrap` | `boolean` | `true` | `false` lets long lines run on and scroll sideways. Side by side always wraps. |
| `renderLine` | `(part: string, line: DiffLine) => ReactNode` |  | Draws the text of a line, for syntax colours. Called for every part of it that is marked differently; `line.text` has the whole line and `line.from` where the part begins. |
| `shortcuts` | `boolean` | `true` | The keys J, K, A, R and U. They only work while the focus is in here, and never in a field. |
| `maxHeight` | `number \| string` | `420` | Height at which it starts to scroll. |
| `labels` | `Partial<typeof diffReviewLabels.en>` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| J / ↓ | To the next change. |
| K / ↑ | To the previous change. |
| A | Accepts the change and goes on to the next open one. |
| R | Rejects it and goes on. |
| U | Takes the last decision back and returns to it. |

## Reduced motion

Lines open and close at once, marks are simply there, and the next change is in place without sliding.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `kbd`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, Columns2Icon, FoldVerticalIcon, Rows2Icon, Undo2Icon, UnfoldVerticalIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Glide, Roll, still, Tick } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"
import { clamp, useDrag } from "@/lib/holdfast-ui/use-drag"

const lines = (n: number) => `${n} ${n === 1 ? "line" : "lines"}`

export const diffReviewLabels = {
  en: {
    title: "Changes", accept: "Accept", reject: "Reject", undo: "Undo", rest: "Accept the rest", finish: "Finish review", finished: "Finished", previous: "Previous change", next: "Next change",
    unified: "One column", split: "Side by side", view: "View", map: "Go to a change", same: "Both versions are the same.",
    folded: (n: number) => `${lines(n)} without changes`, progress: (done: number, all: number) => `${done} of ${all}`,
    summary: (yes: number, no: number) => `${yes} accepted, ${no} rejected`, change: (i: number, all: number) => `Change ${i} of ${all}`, size: (removed: number, added: number) => `${lines(removed)} removed, ${added} added`,
    open: "undecided", accepted: "accepted", rejected: "rejected", gone: (n: number) => `${lines(n)} removed`, left: (n: number) => `${lines(n)} left out`,
  },
  zh: {
    title: "改动", accept: "接受", reject: "拒绝", undo: "撤销", rest: "其余全部接受", finish: "完成审阅", finished: "已完成", previous: "上一处改动", next: "下一处改动",
    unified: "合在一栏", split: "左右并排", view: "看法", map: "跳到某处改动", same: "两份内容一样。",
    folded: (n: number) => `${n} 行没有变化`, progress: (done: number, all: number) => `${done} / ${all}`,
    summary: (yes: number, no: number) => `接受 ${yes} 处，拒绝 ${no} 处`, change: (i: number, all: number) => `第 ${i} 处，共 ${all} 处`, size: (removed: number, added: number) => `删 ${removed} 行，加 ${added} 行`,
    open: "未定", accepted: "已接受", rejected: "已拒绝", gone: (n: number) => `删掉了 ${n} 行`, left: (n: number) => `没有加入 ${n} 行`,
  },
}

export type DiffDecision = "accepted" | "rejected"
/** A run of lines that stayed, or one change. */
export type DiffPiece = { same: string[] } | { removed: string[]; added: string[] }
export interface DiffChange { index: number; removed: string[]; added: string[] }
export interface DiffResult {
  /** The text with every accepted change in it, and without the rejected ones. */
  text: string
  decisions: DiffDecision[]
  accepted: number
  rejected: number
}
export interface DiffLine { text: string; kind: "same" | "removed" | "added"; number: number; /** Where in `text` this part begins. */ from: number }
type View = "unified" | "split"

export interface DiffReviewProps extends Omit<React.ComponentProps<"section">, "title"> {
  before?: string
  after?: string
  /** Changes that were worked out elsewhere, instead of `before` and `after`. */
  pieces?: DiffPiece[]
  /** What is being reviewed, a file name for example. */
  title?: React.ReactNode
  /** After every decision. `undefined` after an undo. */
  onDecide?: (change: DiffChange, decision: DiffDecision | undefined) => void
  /** Every change is decided and the review was finished. */
  onFinish?: (result: DiffResult) => void
  view?: View
  /** Side by side needs 640 px. On less it is one column. */
  defaultView?: View
  onViewChange?: (view: View) => void
  /** How many unchanged lines stay visible around a change. */
  context?: number
  /** `false` lets long lines run on and scroll sideways. Side by side always wraps. */
  wrap?: boolean
  /** Draws the text of a line, for syntax colours. Called for every part of it that is marked differently. */
  renderLine?: (part: string, line: DiffLine) => React.ReactNode
  /** The keys J, K, A, R and U. They only work while the focus is in here, and never in a field. */
  shortcuts?: boolean
  maxHeight?: number | string
  labels?: Partial<(typeof diffReviewLabels)["en"]>
}

/**
 * The pairs that stay the same, by Myers' greedy search. Where two texts have too little in common
 * it goes on from the furthest point reached: not the shortest answer then, but always a quick one.
 */
function common(a: string[], b: string[], most = 500): [number, number][] {
  const pairs: [number, number][] = []
  let x0 = 0, aEnd = a.length, bEnd = b.length
  // What both begin and end with needs no search.
  while (x0 < aEnd && x0 < bEnd && a[x0] === b[x0]) { pairs.push([x0, x0]); x0++ }
  let y0 = x0
  while (aEnd > x0 && bEnd > y0 && a[aEnd - 1] === b[bEnd - 1]) { aEnd--; bEnd-- }
  while (x0 < aEnd && y0 < bEnd) {
    const n = aEnd - x0, m = bEnd - y0, off = most + 1, reach = new Int32Array(2 * most + 3), trail: Int32Array[] = []
    let end: { x: number; k: number; d: number } | undefined, best = { x: 0, k: 0, d: 0 }
    for (let d = 0; d <= most && !end; d++) {
      trail.push(reach.slice(off - d - 1, off + d + 2))
      for (let k = -d; k <= d; k += 2) {
        let x = k === -d || (k !== d && reach[off + k - 1]! < reach[off + k + 1]!) ? reach[off + k + 1]! : reach[off + k - 1]! + 1
        while (x < n && x - k < m && a[x0 + x] === b[y0 + x - k]) x++
        reach[off + k] = x
        if (x > n || x - k > m) continue
        if (2 * x - k >= 2 * best.x - best.k) best = { x, k, d }
        if (x === n && x - k === m) { end = best; break }
      }
    }
    let { x, k } = end ?? best
    const stop = [x, x - k] as const, found: [number, number][] = []
    for (let d = (end ?? best).d; d >= 0; d--) {
      const row = trail[d]!, at = (key: number) => row[key + d + 1]!
      const from = d === 0 ? 0 : k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1
      const start = d === 0 ? 0 : from > k ? at(from) : at(from) + 1
      while (x > start) { x--; found.push([x0 + x, y0 + x - k]) }
      x = d === 0 ? 0 : at(from)
      k = from
    }
    pairs.push(...found.reverse())
    if (end || stop[0] + stop[1] === 0) break
    x0 += stop[0]
    y0 += stop[1]
  }
  while (aEnd < a.length) pairs.push([aEnd++, bEnd++])
  return pairs
}

/** Compares two texts line by line. */
export function diffLines(before: string, after: string): DiffPiece[] {
  const a = before.split("\n"), b = after.split("\n"), pieces: DiffPiece[] = []
  let x = 0, y = 0, same: string[] = []
  const rest = () => { if (same.length) pieces.push({ same }); same = [] }
  for (const [i, j] of [...common(a, b), [a.length, b.length] as const]) {
    if (i > x || j > y) {
      rest()
      pieces.push({ removed: a.slice(x, i), added: b.slice(y, j) })
    }
    if (i < a.length) same.push(a[i]!)
    x = i + 1
    y = j + 1
  }
  rest()
  // An added block can often stand one or two lines higher just as well. After an empty line is where one would have put it.
  pieces.forEach((piece, i) => {
    const above = pieces[i - 1], below = pieces[i + 1]
    if ("same" in piece || !above || !below || !("same" in above) || !("same" in below) || (piece.removed.length && piece.added.length)) return
    const block = piece.added.length ? piece.added : piece.removed
    let up = 0
    while (above.same.at(-1 - up)?.trim() && up < block.length && above.same.at(-1 - up) === block.at(-1 - up)) up++
    if (!up || above.same.at(-1 - up)?.trim() !== "") return
    block.unshift(...above.same.splice(-up))
    below.same.unshift(...block.splice(-up))
  })
  return pieces
}

type Part = { text: string; hit: boolean }
const tokens = (line: string) => line.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{L}\p{N}_]+|\s+|./gu) ?? []

/** Marks the words that changed between a line and the one that took its place. */
function compare(before: string, after: string): [Part[], Part[]] | undefined {
  const a = tokens(before), b = tokens(after), kept = common(a, b, 60)
  const alike = kept.reduce((sum, [i]) => sum + a[i]!.trim().length, 0)
  // Two lines with little in common are two different lines. Marking every word would say nothing.
  if (alike * 2 < 0.4 * (before.trim().length + after.trim().length)) return
  const mark = (all: string[], stay: Set<number>) => all.reduce<Part[]>((parts, text, i) => {
    // A space or a colon between two marked words belongs to them.
    const hit = !stay.has(i) || (/^[^\p{L}\p{N}]$/u.test(text) && !stay.has(i - 1) && !stay.has(i + 1) && i > 0 && i < all.length - 1), last = parts.at(-1)
    if (last?.hit === hit) last.text += text
    else parts.push({ text, hit })
    return parts
  }, [])
  return [mark(a, new Set(kept.map(([i]) => i))), mark(b, new Set(kept.map(([, j]) => j)))]
}

function marks({ removed, added }: DiffChange) {
  const parts = { removed: [] as Part[][], added: [] as Part[][] }
  let from = 0
  removed.forEach((line, i) => {
    const near = removed.length === added.length ? [i] : added.map((_, j) => j).slice(from, from + 12)
    for (const j of near) {
      const found = compare(line, added[j]!)
      if (!found) continue
      ;[parts.removed[i], parts.added[j]] = found
      from = j + 1
      break
    }
  })
  return parts
}

/** How far in a long line goes on: two letters further than it began. With tabs in it, whole tabs, or they would land in other places. */
function further(line: string) {
  let wide = 0
  for (const sign of /^\s*/.exec(line)![0]) wide += sign === "\t" ? 4 - (wide % 4) : 1
  return line.includes("\t") ? (Math.floor(wide / 4) + 1) * 4 : wide + 2
}

export function DiffReview({ before = "", after = "", pieces, ...props }: DiffReviewProps) {
  // Another text is another review: no decision carries over.
  const source = pieces ? JSON.stringify(pieces) : `${before.length}:${before}${after}`
  const all = React.useMemo(() => pieces ?? diffLines(before, after), [source]) // eslint-disable-line react-hooks/exhaustive-deps -- `source` stands for all three
  return <Review key={source} pieces={all} {...props} />
}

function Review({ pieces, title, onDecide, onFinish, view: chosen, defaultView = "unified", onViewChange, context = 3, wrap = true, renderLine, shortcuts = true, maxHeight = 420, labels, className, ref, ...props }: Omit<DiffReviewProps, "before" | "after" | "pieces"> & { pieces: DiffPiece[] }) {
  const t = useLabels(diffReviewLabels, labels)
  const changes = React.useMemo(() => pieces.flatMap((piece) => ("same" in piece ? [] : [piece])).map((piece, index): DiffChange => ({ ...piece, index })), [pieces])
  const [decisions, setDecisions] = React.useState<(DiffDecision | undefined)[]>(() => changes.map(() => undefined))
  const [past, setPast] = React.useState<{ decisions: (DiffDecision | undefined)[]; current: number }[]>([])
  const [current, setCurrent] = React.useState(0)
  const [ownView, setOwnView] = React.useState(defaultView)
  const [wide, setWide] = React.useState(false)
  const [finished, setFinished] = React.useState(false)
  const [spoken, setSpoken] = React.useState("")
  const root = React.useRef<HTMLElement>(null), box = React.useRef<HTMLDivElement>(null), content = React.useRef<HTMLDivElement>(null), frame = React.useRef<HTMLSpanElement>(null), map = React.useRef<HTMLDivElement>(null)
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => root.current!, [])
  const wanted = chosen ?? ownView, view = wide ? wanted : "unified", total = changes.length
  const yes = decisions.filter((d) => d === "accepted").length, no = decisions.filter((d) => d === "rejected").length, over = yes + no === total
  const overSince = React.useRef(0)

  /* ---- Going from change to change ---- */
  const trip = React.useRef({ id: 0, steer: false, last: 0, pointed: false })
  /** The frame, and with `steer` the scrolling, run after the change while everything around it is still closing up. */
  const travel = React.useEffectEvent((steer: boolean, move = true) => {
    const way = trip.current, list = box.current!, mark = frame.current, from = way.last
    if (!mark) return
    // A moment to see what became of the last one. A hand in a hurry does not have to wait.
    const hold = steer && !way.id && from !== current && decisions[from] ? 260 : 0
    cancelAnimationFrame(way.id)
    way.steer = steer
    way.last = current
    let top = mark.offsetTop, height = mark.offsetHeight, scroll = list.scrollTop, before = performance.now()
    const start = before, jump = !move || still() || !mark.style.height
    const step = (now: number) => {
      const held = !jump && now - start < hold, target = content.current?.querySelector<HTMLElement>(`[data-change="${held ? from : current}"]`)
      if (!target) return
      const near = jump ? 1 : 1 - Math.exp(-(now - before) / (held ? 40 : 90)), to = { top: target.offsetTop, height: target.offsetHeight }
      before = now
      top += (to.top - top) * near
      height += (to.height - height) * near
      mark.style.top = `${top}px`
      mark.style.height = `${height}px`
      if (way.steer && !held) {
        // In the middle; one that is higher than the window begins near its top.
        const room = list.clientHeight, aim = clamp(to.top - Math.max((room - to.height) / 2, Math.min(room / 6, 48)), 0, content.current!.offsetHeight - room)
        scroll += (aim - scroll) * near
        list.scrollTop = scroll
      }
      way.id = jump || (now - start > hold + 600 && Math.abs(to.top - top) + Math.abs(to.height - height) < 0.5) ? 0 : requestAnimationFrame(step)
    }
    step(before)
  })
  const arrived = React.useRef(false)
  React.useLayoutEffect(() => {
    // Somebody who points at a change is already there, and may want to mark some text.
    travel(arrived.current && !trip.current.pointed, arrived.current)
    arrived.current = true
    trip.current.pointed = false
  }, [current, decisions])
  React.useLayoutEffect(() => {
    const way = trip.current, sizes = new ResizeObserver(([entry]) => {
      if (entry!.target === root.current) setWide(root.current!.clientWidth >= 640)
      if (!way.id) travel(false, false)
    })
    setWide(root.current!.clientWidth >= 640)
    sizes.observe(root.current!)
    if (content.current) sizes.observe(content.current)
    return () => { sizes.disconnect(); cancelAnimationFrame(way.id) }
  }, [])
  const go = (to: number) => setCurrent(clamp(to, 0, total - 1))

  /* ---- Deciding ---- */
  const settle = (next: (DiffDecision | undefined)[], at: number, back = false) => {
    setPast(back ? past.slice(0, -1) : [...past, { decisions, current }])
    setDecisions(next)
    setCurrent(at)
    setFinished(false)
    if (next.every(Boolean)) overSince.current = performance.now()
    next.forEach((decision, i) => { if (decision !== decisions[i]) onDecide?.(changes[i]!, decision) })
    setSpoken(`${t.change((back ? at : current) + 1, total)}: ${t[next[back ? at : current] ?? "open"]}. ${next.every(Boolean) ? t.summary(next.filter((d) => d === "accepted").length, next.filter((d) => d === "rejected").length) : at === current ? "" : `${t.change(at + 1, total)}, ${t.size(changes[at]!.removed.length, changes[at]!.added.length)}`}`)
  }
  const decide = (decision: DiffDecision) => {
    if (!total || decisions[current] === decision) return
    const next = decisions.map((old, i) => (i === current ? decision : old)), ahead = [...next.keys()].filter((i) => !next[i])
    settle(next, ahead.find((i) => i > current) ?? ahead[0] ?? current)
  }
  const undo = () => { const last = past.at(-1); if (last) settle(last.decisions, last.current, true) }
  const finish = () => {
    // The press that decided the last change may still be going on.
    if (!over || finished || performance.now() - overSince.current < 400) return
    setFinished(true)
    let i = 0
    const text = pieces.flatMap((piece) => ("same" in piece ? piece.same : decisions[i++] === "accepted" ? piece.added : piece.removed)).join("\n")
    onFinish?.({ text, decisions: decisions as DiffDecision[], accepted: yes, rejected: no })
  }
  // Accept makes way for Finish, and Undo goes with the last decision. Whoever was on it is not left with nothing.
  const lastFocus = React.useRef<Element>(null)
  React.useLayoutEffect(() => {
    const gone = lastFocus.current
    if (gone && !gone.isConnected && document.activeElement === document.body) (root.current!.querySelector<HTMLElement>("[data-finish]") ?? box.current)?.focus({ preventScroll: true })
  })
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    props.onKeyDown?.(event)
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.nativeEvent.isComposing || (event.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return
    const key = event.key.toLowerCase(), letter = key.length === 1
    const act = { arrowdown: () => go(current + 1), arrowup: () => go(current - 1), j: () => go(current + 1), k: () => go(current - 1), a: () => decide("accepted"), r: () => decide("rejected"), u: undo }[key]
    if (!act || (letter && !shortcuts)) return
    event.preventDefault()
    if (!event.repeat || !letter || key === "j" || key === "k") act()
  }
  const scrub = (x: number) => { const { left, width } = map.current!.getBoundingClientRect(); go(Math.floor(((x - left) / width) * total)) }
  const began = React.useRef(0)
  const drag = useDrag({ onStart: ({ x }) => { began.current = current; scrub(x) }, onMove: ({ x }) => scrub(x), onEnd: (_, cancelled) => { if (cancelled) go(began.current) } })

  /* ---- Drawing ---- */
  const digits = String(pieces.reduce((sum, piece) => sum + ("same" in piece ? piece.same.length : Math.max(piece.removed.length, piece.added.length)), 0)).length
  const row = (text: string, kind: DiffLine["kind"], old: number | undefined, fresh: number | undefined, look: { plain?: boolean; faded?: boolean; parts?: Part[] } = {}) => {
    let from = 0
    const number = (fresh ?? old)!, sign = kind === "removed" ? "−" : kind === "added" ? "+" : ""
    return (
      <div className={cn("flex min-w-0 transition-[background-color] duration-500 ease-out motion-reduce:transition-none", (view === "unified" || kind === "removed" || old !== undefined) && "pl-6", !look.plain && !look.faded && (kind === "removed" ? "bg-destructive/8" : kind === "added" && "bg-success-vivid/12"))}>
        {(view === "split" ? [number] : [old, fresh]).map((n, i) => <span key={i} aria-hidden className="w-[calc(var(--digits)*1ch+0.75rem)] shrink-0 pr-2 text-right text-muted-foreground tabular-nums select-none">{n}</span>)}
        <span className={cn("w-4 shrink-0 text-center font-medium transition-opacity duration-300 select-none motion-reduce:transition-none", kind === "removed" ? "text-destructive" : "text-success", (look.plain || look.faded) && "opacity-0")}>{sign}</span>
        {/* What does not fit on the line goes on below it, a little further in. */}
        <code style={wrap || view === "split" ? { paddingInlineStart: `${further(text)}ch`, textIndent: `${-further(text)}ch` } : undefined} className={cn("min-w-0 flex-1 pr-3 [tab-size:4] font-mono transition-opacity duration-300 motion-reduce:transition-none", wrap || view === "split" ? "whitespace-pre-wrap wrap-anywhere" : "whitespace-pre", look.faded && "opacity-40")}>
          {(look.parts ?? [{ text, hit: false }]).map((part, i) => {
            const drawn = renderLine ? renderLine(part.text, { text, kind, number, from }) : part.text
            from += part.text.length
            return part.hit ? <span key={i} className={cn("rounded-sm box-decoration-clone py-0.5 transition-[background-color] duration-500 ease-out motion-reduce:transition-none", !look.plain && !look.faded && (kind === "removed" ? "bg-destructive/20" : "bg-success-vivid/30"))}>{drawn}</span> : <React.Fragment key={i}>{drawn}</React.Fragment>
          })}
          {!text && "\u200b"}
        </code>
      </div>
    )
  }
  const still_ = (all: string[], old: number, fresh: number) => all.map((text, i) => (
    <div key={i} className={cn(view === "split" && "grid grid-cols-2")}>{view === "split" ? <>{row(text, "same", old + i, undefined)}{row(text, "same", undefined, fresh + i)}</> : row(text, "same", old + i, fresh + i)}</div>
  ))
  const body: React.ReactNode[] = []
  let old = 1, fresh = 1, at = 0
  pieces.forEach((piece, i) => {
    if ("same" in piece) {
      const { same } = piece, head = i ? context : 0, tail = i < pieces.length - 1 ? context : 0, folded = same.length - head - tail
      if (folded < 4) body.push(<React.Fragment key={i}>{still_(same, old, fresh)}</React.Fragment>)
      else body.push(
        <React.Fragment key={i}>
          {still_(same.slice(0, head), old, fresh)}
          <Fold label={t.folded(folded)} draw={((o, f) => () => still_(same.slice(head, head + folded), o, f))(old + head, fresh + head)} />
          {still_(same.slice(head + folded), old + head + folded, fresh + head + folded)}
        </React.Fragment>
      )
      old += same.length
      fresh += same.length
    } else {
      const change = changes[at++]!
      body.push(<Change key={i} {...{ change, view, row, old, fresh, t, total }} decision={decisions[change.index]} current={change.index === current} onPoint={() => { if (change.index !== current) { trip.current.pointed = true; go(change.index) } }} />)
      old += piece.removed.length
      fresh += piece.added.length
    }
  })
  const key = (letter: string, className?: string) => shortcuts && <Kbd aria-hidden className={cn("pointer-coarse:hidden", className)}>{letter}</Kbd>
  const count = (kind: "removed" | "added") => changes.reduce((sum, change) => sum + change[kind].length, 0)

  return (
    <section data-slot="diff-review" {...props} ref={root} onFocus={(event) => { lastFocus.current = event.target; props.onFocus?.(event) }} onKeyDown={onKeyDown} className={cn(surface.tray, "relative w-full min-w-0 rounded-xl text-sm ring-1", className)}>
      <header className="flex min-h-9 min-w-0 items-center gap-3 px-3 pt-1.5 pb-1">
        <h2 className="min-w-0 truncate font-medium">{title ?? t.title}</h2>
        <span className="flex shrink-0 gap-1.5 text-xs font-medium tabular-nums"><span className="text-success">+{count("added")}</span><span className="text-destructive">−{count("removed")}</span></span>
        <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums"><Roll text={t.progress(yes + no, total)} /></span>
        {total > 0 && (
          <span className="-mx-1.5 flex shrink-0">
            <Button type="button" variant="ghost" size="icon-xs" aria-label={t.previous} aria-disabled={!current || undefined} onClick={() => go(current - 1)} className="text-muted-foreground aria-disabled:opacity-40"><ArrowUpIcon aria-hidden /></Button>
            <Button type="button" variant="ghost" size="icon-xs" aria-label={t.next} aria-disabled={current === total - 1 || undefined} onClick={() => go(current + 1)} className="text-muted-foreground aria-disabled:opacity-40"><ArrowDownIcon aria-hidden /></Button>
          </span>
        )}
        {wide && (
          <span role="group" aria-label={t.view} className="relative isolate -mr-1.5 flex rounded-md bg-foreground/5 p-0.5">
            <Glide to="[aria-pressed=true]" className="rounded-sm bg-card shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/14" />
            {(["unified", "split"] as const).map((one) => (
              <Button key={one} type="button" variant="ghost" size="icon-xs" aria-label={t[one]} aria-pressed={view === one} onClick={() => { setOwnView(one); onViewChange?.(one) }} className={cn("hover:bg-transparent dark:hover:bg-transparent", view !== one && "text-muted-foreground")}>{one === "split" ? <Columns2Icon aria-hidden /> : <Rows2Icon aria-hidden />}</Button>
            ))}
          </span>
        )}
      </header>
      {total > 0 && (
        // Counted from the left, like the file from its top, on every page. So are the hand and the arrow keys.
        <div ref={map} dir="ltr" {...drag} className="relative mx-3 mb-1.5 flex h-5 cursor-pointer touch-pan-y items-center rounded-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50 pointer-coarse:h-11">
          {/* One mark for each change. Pulling along it leafs through them. */}
          {decisions.map((decision, i) => (
            <span key={i} aria-hidden className="group/cell flex h-full min-w-0 flex-1 items-center px-px">
              <span className={cn("relative w-full overflow-hidden rounded-full bg-foreground/12 transition-[height,background-color] duration-300 ease-hf-spring group-hover/cell:bg-foreground/25 motion-reduce:transition-none", i === current ? "h-2.5 bg-foreground/45" : "h-1.5")}>
                <span className={cn("absolute inset-0 origin-left transition-[scale,background-color] duration-400 ease-hf-glide motion-reduce:transition-none", decision === "rejected" ? "bg-destructive" : "bg-success-vivid", !decision && "scale-x-0")} style={{ transitionDelay: over ? `${Math.min(i * 20, 300)}ms` : undefined }} />
              </span>
            </span>
          ))}
          <input type="range" className="sr-only" aria-label={t.map} min={1} max={total} value={current + 1} aria-valuetext={`${t.change(current + 1, total)}, ${t[decisions[current] ?? "open"]}`} onChange={(event) => go(event.target.valueAsNumber - 1)} />
        </div>
      )}

      <div className={cn(surface.sheet, "gap-0 overflow-hidden p-0")}>
        <div ref={box} role="region" aria-label={typeof title === "string" ? title : t.title} tabIndex={0} style={{ maxHeight }} onWheel={() => (trip.current.steer = false)} onTouchMove={() => (trip.current.steer = false)} className="overflow-auto rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
          {total ? (
            <div ref={content} style={{ "--digits": digits } as React.CSSProperties} className={cn("relative isolate p-1 font-mono text-xs leading-6", !wrap && view === "unified" && "w-max min-w-full")}>
              <span ref={frame} aria-hidden className="pointer-events-none absolute inset-x-1 z-10 rounded-md shadow-md ring-1 ring-foreground/30" />
              {body}
            </div>
          ) : <p className="p-3 text-muted-foreground">{t.same}</p>}
        </div>
      </div>

      {total > 0 && (
        <footer className={cn(surface.controls, "@container gap-1.5 px-2")}>
          {over
            ? <Button key="finish" type="button" data-finish aria-disabled={finished || undefined} onClick={finish} className={cn(touch, "animate-hf-rise motion-reduce:animate-none")}>{finished ? <><Tick draw className="size-4" />{t.finished}</> : t.finish}</Button>
            : (
              <>
                <Button type="button" onClick={() => decide("accepted")} className={cn(touch, "pr-1.5")}>{t.accept}{key("A", "bg-primary-foreground/18 text-inherit")}</Button>
                <Button type="button" variant="outline" onClick={() => decide("rejected")} className={cn(touch, "pr-1.5")}>{t.reject}{key("R")}</Button>
              </>
            )}
          {over && <span className="animate-hf-rise px-1.5 text-muted-foreground tabular-nums motion-reduce:animate-none"><Roll text={t.summary(yes, no)} /></span>}
          {past.length > 0 && <Button type="button" variant="ghost" onClick={undo} className={cn(touch, "animate-hf-rise pr-1.5 text-muted-foreground motion-reduce:animate-none")}><Undo2Icon aria-hidden /><span className="sr-only @sm:not-sr-only">{t.undo}</span>{key("U")}</Button>}
          {!over && past.length > 0 && total - yes - no > 1 && <Button type="button" variant="ghost" onClick={() => settle(decisions.map((d) => d ?? "accepted"), current)} className={cn(touch, "ml-auto text-muted-foreground")}>{t.rest}</Button>}
        </footer>
      )}
      <LiveRegion message={spoken} />
    </section>
  )
}

/** Opens and closes in one movement. Closed, it is not there for keyboard and screen reader. */
function Fly({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div inert={!open} className={cn("grid transition-[grid-template-rows,opacity,visibility] duration-400 ease-hf-glide motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr] opacity-0")}>
      <div className="min-h-0 min-w-0 overflow-hidden"><div data-natural>{children}</div></div>
    </div>
  )
}

function Fold({ label, draw }: { label: string; draw: () => React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  // Long files have thousands of lines that nobody opens. They are drawn once somebody does.
  const [drawn, setDrawn] = React.useState(false)
  return (
    <>
      <Button type="button" variant="ghost" size="xs" aria-expanded={open} onClick={() => { setOpen(!open); setDrawn(true) }} className="my-1 flex h-7 w-full justify-start gap-0 rounded-md bg-muted/70 px-0 font-sans font-normal text-muted-foreground aria-expanded:bg-muted/70 dark:bg-muted/50">
        <span aria-hidden className="grid w-7 place-items-center">{open ? <FoldVerticalIcon key="fold" className="animate-hf-rise motion-reduce:animate-none" /> : <UnfoldVerticalIcon key="unfold" />}</span>
        <span className="pl-1">{label}</span>
      </Button>
      <Fly open={open}>{drawn && draw()}</Fly>
    </>
  )
}

/** Two strokes in a box of 24 px: a tick, and a cross. */
const shapes: Record<DiffDecision, number[]> = { accepted: [6, 12.6, 10.4, 17, 10.4, 17, 18.5, 7.5], rejected: [7, 7, 17, 17, 17, 7, 7, 17] }

interface ChangeProps {
  change: DiffChange; decision?: DiffDecision; current: boolean; view: View; old: number; fresh: number; total: number; t: (typeof diffReviewLabels)["en"]; onPoint: () => void
  row: (text: string, kind: DiffLine["kind"], old: number | undefined, fresh: number | undefined, look?: { plain?: boolean; faded?: boolean; parts?: Part[] }) => React.ReactNode
}

function Change({ change, decision, current, view, old, fresh, total, t, onPoint, row }: ChangeProps) {
  const { removed, added, index } = change
  const parts = React.useMemo(() => marks(change), [change])
  const self = React.useRef<HTMLDivElement>(null), bar = React.useRef<HTMLSpanElement>(null), svg = React.useRef<SVGSVGElement>(null)
  const drawn = React.useRef<{ points?: number[]; was?: DiffDecision; id: number }>({ id: 0 })
  React.useLayoutEffect(() => { const now = drawn.current; return () => cancelAnimationFrame(now.id) }, [])

  // The bar beside the change draws itself together into a tick or a cross, and out again.
  React.useLayoutEffect(() => {
    const now = drawn.current, [one, two] = svg.current!.children
    if (now.was === decision) return
    now.was = decision
    const height = [...self.current!.querySelectorAll<HTMLElement>("[data-natural]")].reduce((sum, part) => sum + part.offsetHeight, 0) - 6
    const middle = 3 + (height - 3) * (removed.length / (removed.length + added.length))
    const upright = [12, 4.5, 12, Math.max(middle - 1.5, 4.5), 12, Math.min(middle + 1.5, height), 12, height]
    const from = now.points ?? upright, to = decision ? shapes[decision] : upright, start = performance.now(), time = still() ? 0 : 480
    bar.current!.style.opacity = "0"
    svg.current!.style.opacity = "1"
    cancelAnimationFrame(now.id)
    const step = (at: number) => {
      const k = time ? Math.min((at - start) / time, 1) : 1, e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
      now.points = from.map((n, i) => n + (to[i]! - n) * e)
      const [a, b, c, d, x, y, z, w] = now.points
      one!.setAttribute("d", `M${a} ${b}L${c} ${d}`)
      two!.setAttribute("d", `M${x} ${y}L${z} ${w}`)
      if (k < 1) now.id = requestAnimationFrame(step)
      else if (!decision) {
        now.points = undefined
        bar.current!.style.opacity = "1"
        svg.current!.style.opacity = "0"
      }
    }
    step(start)
  }, [decision, removed.length, added.length])

  const taken = decision === "accepted", kept = decision === "rejected", less = Math.min(removed.length, added.length)
  const left = (i: number) => row(removed[i]!, "removed", old + i, undefined, { plain: kept, faded: view === "split" && taken, parts: parts.removed[i] })
  const right = (i: number) => row(added[i]!, "added", undefined, fresh + i, { plain: taken, faded: view === "split" && kept, parts: parts.added[i] })
  const pair = (i: number) => (
    <div key={i} className="grid grid-cols-2">
      {i < removed.length ? left(i) : <span className="bg-muted/60" />}
      {i < added.length ? right(i) : <span className="bg-muted/60" />}
    </div>
  )
  const longer = removed.length > added.length ? taken : kept
  return (
    <div ref={self} role="group" data-change={index} data-decision={decision} aria-current={current || undefined} aria-label={`${t.change(index + 1, total)}: ${t.size(removed.length, added.length)}, ${t[decision ?? "open"]}`} onPointerDown={onPoint} className="relative overflow-clip rounded-md">
      <span ref={bar} aria-hidden className="absolute inset-y-0.75 left-2.5 flex w-1 flex-col gap-0.5">
        {removed.length > 0 && <span className="rounded-full bg-destructive/70" style={{ flex: removed.length }} />}
        {added.length > 0 && <span className="rounded-full bg-success-vivid" style={{ flex: added.length }} />}
      </span>
      <svg ref={svg} aria-hidden viewBox="0 0 24 24" className="absolute top-0 left-0 size-6 overflow-visible fill-none opacity-0 [stroke-linecap:round]">
        {[removed.length > 0, !added.length].map((red, i) => <path key={i} strokeWidth={2.5} className={cn("transition-[stroke] duration-200 motion-reduce:transition-none", (decision ? kept : red) ? "stroke-destructive" : "stroke-success-vivid")} />)}
      </svg>
      {view === "split" ? (
        <>
          {less > 0 && <div data-natural>{Array.from({ length: less }, (_, i) => pair(i))}</div>}
          <Fly open={!longer}>{Array.from({ length: Math.max(removed.length, added.length) - less }, (_, i) => pair(less + i))}</Fly>
        </>
      ) : (
        <>
          <Fly open={!taken}>{removed.map((_, i) => <React.Fragment key={i}>{left(i)}</React.Fragment>)}</Fly>
          <Fly open={!kept}>{added.map((_, i) => <React.Fragment key={i}>{right(i)}</React.Fragment>)}</Fly>
        </>
      )}
      {/* Where nothing is left there is still a line that says so. */}
      {less === 0 && <Fly open={longer}><p className="pl-8 font-sans text-muted-foreground">{removed.length ? t.gone(removed.length) : t.left(added.length)}</p></Fly>}
    </div>
  )
}
```
