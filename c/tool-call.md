# Tool calls (`tool-call`)

The tools an agent has used, one row each, with their durations drawn on one shared time scale. Failures open with a retry; a finished run folds into one line.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/tool-call
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/tool-call
```

## Use

```tsx
import { ToolCalls, type ToolCall } from "@/components/holdfast-ui/tool-call"

const calls: ToolCall[] = [
  { id: "1", tool: "web_search", summary: "Searched the web for courier rates", startedAt: 0, endedAt: 1600, state: "done", input: { query: "parcel rates" } },
  { id: "2", tool: "sheet.read", summary: "Could not open the price sheet", startedAt: 300, endedAt: 1200, state: "failed", error: "The file is locked." },
]

function Ledger({ retry }: { retry: (id: string) => Promise<void> }) {
  return <ToolCalls calls={calls} onRetry={retry} />
}
```

## When to use it

- An agent calls several tools while it answers, some at the same time, and people want to see what took how long.
- A call can fail and be tried again without starting the whole run over.

## When to use something else

- A plan of steps known in advance. Use `run-timeline`.
- The output of one shell command. Use `Terminal` from `code-block`.

## Props

### ToolCalls

| Name | Type | Default | What it does |
|---|---|---|---|
| `calls` | `ToolCall[]` |  | `{ id, tool, icon?, summary, startedAt, endedAt?, state, error?, input?, output? }`. Times are in milliseconds on the clock of `Date.now()`. `summary` is one sentence for a person: present tense while running, past tense when done. |
| `onRetry` | `(id: string) => unknown` |  | Without it there is no retry button. Update the same call; its row stays and keeps the failed bar. |
| `open` | `boolean` |  | Open or folded, when you keep it yourself. |
| `defaultOpen` | `boolean` |  | Left out, it is open while something runs or has failed and folds when all is done, until the person opens or closes something. |
| `onOpenChange` | `(open: boolean) => void` |  | When it opens or folds. |
| `maxHeight` | `number` | `480` | Height of the list before it scrolls, in pixels. |
| `labels` | `object` |  | Replace the built-in text. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | Through the header, the rows and what is open in them. |
| Enter / Space | Opens or folds, at once. |
| ↑ ↓ | Scrolls a long result that has the focus. |

## Reduced motion

Rows open and fold at once and no bar travels. A running bar still grows, in steps.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { CheckIcon, ChevronRightIcon, CopyIcon, RotateCcwIcon, WrenchIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Arc, still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, motion, touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

const seconds = (ms: number) => (ms < 995 ? (ms / 1000).toFixed(ms < 95 ? 2 : 1) : (Math.round(ms / 100) / 10).toFixed(1))
const minutes = (ms: number) => [Math.floor(Math.round(ms / 1000) / 60), String(Math.round(ms / 1000) % 60).padStart(2, "0")] as const

export const toolCallLabels = {
  en: {
    list: "Tool calls",
    time: (ms: number) => (ms < 59950 ? `${seconds(ms)} s` : `${minutes(ms)[0]}m ${minutes(ms)[1]}s`),
    running: (n: number) => (n === 1 ? "Using 1 tool" : `Using ${n} tools`),
    used: (n: number, time: string) => `Used ${n === 1 ? "1 tool" : `${n} tools`} in ${time}`,
    failedOf: (n: number, failed: number, time: string) => `Used ${n === 1 ? "1 tool" : `${n} tools`}, ${failed} failed, in ${time}`,
    none: "No tools used yet.",
    failed: "Failed", done: "Done", working: "Running",
    noReason: "The tool did not say why.",
    retry: "Try again", retrying: "Trying again", retryFailed: "The retry did not start.",
    input: "Arguments", output: "Result", raw: "JSON", nothing: "No arguments or result.",
    waiting: "No result yet.",
    copy: (what: string) => `Copy ${what.toLowerCase()} as text`, copied: "Copied", copyFailed: "Could not copy.",
  },
  zh: {
    list: "工具调用",
    time: (ms: number) => (ms < 59950 ? `${seconds(ms)} 秒` : `${minutes(ms)[0]} 分 ${minutes(ms)[1]} 秒`),
    running: (n: number) => `正在用 ${n} 个工具`,
    used: (n: number, time: string) => `用了 ${n} 个工具，${time}`,
    failedOf: (n: number, failed: number, time: string) => `用了 ${n} 个工具，${failed} 个失败，${time}`,
    none: "还没有用工具。",
    failed: "失败", done: "完成", working: "进行中",
    noReason: "工具没有说明原因。",
    retry: "重试", retrying: "正在重试", retryFailed: "重试没有发出去。",
    input: "参数", output: "结果", raw: "JSON", nothing: "没有参数和结果。",
    waiting: "还没有结果。",
    copy: (what: string) => `复制${what}`, copied: "已复制", copyFailed: "复制失败。",
  },
}
type Labels = (typeof toolCallLabels)["en"]

export interface ToolCall {
  id: string
  /** The name the agent calls it by. */
  tool: string
  icon?: React.ReactNode
  /** One sentence for a person. Present tense while it runs, past tense once it is done. */
  summary: string
  /** Milliseconds, on the clock of `Date.now()`. */
  startedAt: number
  endedAt?: number
  state: "running" | "done" | "failed"
  error?: string
  input?: unknown
  output?: unknown
}

export interface ToolCallsProps extends React.ComponentProps<"div"> {
  calls: ToolCall[]
  /** Without it there is no retry button. Update the call in `calls`; its row stays. */
  onRetry?: (id: string) => unknown
  /** Open or folded into one line. Left alone, it is open while something runs or has failed. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Height of the list before it scrolls, in pixels. */
  maxHeight?: number
  labels?: Partial<Labels>
}

/** How long the finished rows stay before they fold into one line. */
const LINGER = 900

type Span = { from: number; to: number }
type Segment = Span & { state: ToolCall["state"] }

const allDone = (calls: ToolCall[]) => calls.length > 0 && calls.every((call) => call.state === "done")

/**
 * One scale for every row. Time in which no tool ran (a person thinking before a retry)
 * is shortened, or the bars that matter would shrink to dots.
 */
function axis(spans: Span[]) {
  const busy: Span[] = []
  for (const { from, to } of [...spans].sort((a, b) => a.from - b.from)) {
    const last = busy.at(-1)
    if (last && from <= last.to) last.to = Math.max(last.to, to)
    else busy.push({ from, to })
  }
  const spent = busy.reduce((sum, s) => sum + s.to - s.from, 0)
  const most = Math.max(spent * 0.12, 1)
  let length = 0, end = busy[0]?.from ?? 0
  const pieces = busy.map((s) => {
    const at = (length += Math.min(s.from - end, most))
    length += s.to - s.from
    end = s.to
    return { ...s, at }
  })
  const whole = Math.max(length, 1)
  const place = (t: number) => {
    const piece = [...pieces].reverse().find((p) => p.from <= t)
    return piece ? (piece.at + Math.min(t, piece.to) - piece.from) / whole : 0
  }
  return { spent, place }
}

/** Opens and closes in one movement. `quiet` is asked at that moment: what a key has done is simply there. */
function useFold(box: React.RefObject<HTMLElement | null>, open: boolean, quiet: React.RefObject<boolean>) {
  const was = React.useRef(open)
  React.useLayoutEffect(() => {
    const element = box.current
    if (was.current === open) return
    was.current = open
    if (!element || quiet.current || still()) return
    for (const animation of element.getAnimations()) animation.cancel()
    const height = Math.min((element.firstElementChild as HTMLElement).offsetHeight, parseFloat(getComputedStyle(element).maxHeight) || Infinity)
    const shut = { height: "0px", opacity: 0, overflow: "clip", visibility: "visible" }
    const full = { height: `${height}px`, opacity: 1, overflow: "clip", visibility: "visible" }
    // Closing takes as long as the bars take to get home, so none of them is left hanging below the card.
    element.animate(open ? [shut, full] : [full, { opacity: 0, offset: 0.35 }, shut], { duration: open ? 440 : 420, easing: open ? ease.spring : ease.glide })
  }, [box, open, quiet])
}

const bars: Record<ToolCall["state"], string> = { running: "bg-info-vivid", done: "bg-foreground/40", failed: "bg-destructive" }

/** The bars of one row, or of all rows on one line. */
function Bars({ id, segments, place, band }: { id: string; segments: Segment[]; place: (t: number) => number; band?: boolean }) {
  return segments.map((s, i) => {
    const left = place(s.from), wide = place(s.to) - left
    return (
      <span
        key={i}
        data-bar={`${id}:${i}`}
        data-state={s.state}
        // Never thinner than a dot, and a dot at the very end still lies inside.
        style={{ left: `min(${left * 100}%, 100% - 4px)`, width: `max(${wide * 100}%, 4px)` }}
        className={cn("absolute inset-y-0 rounded-full transition-[left,width] duration-100 ease-linear motion-reduce:transition-none", bars[s.state], band && s.state === "done" && "bg-foreground/30", i < segments.length - 1 && "opacity-45")}
      />
    )
  })
}

const flat = (v: unknown) => v === null || typeof v !== "object"
function json(value: unknown, indent?: number) {
  try {
    return JSON.stringify(value, null, indent) ?? String(value)
  } catch {
    return String(value)
  }
}
/** A value in one line a person can read, or its JSON when it goes deeper than that. */
function words(value: unknown): { text: string; code?: boolean } {
  if (flat(value)) return { text: String(value) }
  if (Array.isArray(value) && value.every(flat)) return { text: value.map(String).join(", ") }
  const entries = Object.entries(value as object)
  if (!Array.isArray(value) && entries.length <= 6 && entries.every(([, v]) => flat(v))) return { text: entries.map(([k, v]) => `${k}: ${String(v)}`).join(", ") }
  return { text: json(value), code: true }
}

function Copy({ text, label, t }: { text: () => string; label: string; t: Labels }) {
  const [state, setState] = React.useState<"" | "copied" | "no">("")
  React.useLayoutEffect(() => {
    if (!state) return
    const timer = setTimeout(() => setState(""), 1400)
    return () => clearTimeout(timer)
  }, [state])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text())
      setState("copied")
    } catch {
      setState("no")
    }
  }
  return (
    <>
      <Button type="button" variant="ghost" size="icon-xs" aria-label={label} onClick={() => void copy()} className={cn(touch, "text-muted-foreground")}>
        {state === "copied" ? <CheckIcon aria-hidden className="animate-hf-pop text-success motion-reduce:animate-none" /> : state === "no" ? <XIcon aria-hidden className="text-destructive" /> : <CopyIcon aria-hidden />}
      </Button>
      <LiveRegion message={state === "copied" ? t.copied : state === "no" ? t.copyFailed : ""} />
    </>
  )
}

/** Arguments or result: first as something to read, and behind that as it came. */
function Value({ title, value, t }: { title: string; value: unknown; t: Labels }) {
  const [raw, setRaw] = React.useState(false)
  const listed = !!value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length > 0 && Object.keys(value).length <= 30
  const whole = () => (typeof value === "string" ? value : json(value, 2))
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">{title}</span>
        <span className="flex items-center gap-1">
          {listed && (
            <Button type="button" variant="ghost" size="xs" aria-pressed={raw} aria-label={`${title} ${t.raw}`} onClick={() => setRaw(!raw)} className={cn(touch, "font-mono text-muted-foreground aria-pressed:bg-foreground/8 aria-pressed:text-foreground")}>
              {t.raw}
            </Button>
          )}
          <Copy text={whole} label={t.copy(title)} t={t} />
        </span>
      </div>
      <div
        role="group"
        aria-label={title}
        // Long results scroll in their own box, so the keys reach them and nothing is pushed away.
        tabIndex={0}
        className="max-h-44 min-w-0 overflow-auto rounded-md bg-foreground/4 px-2.5 py-1.5 text-xs leading-5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset dark:bg-foreground/6"
      >
        {listed && !raw ? (
          <dl className="grid grid-cols-[minmax(0,max-content)_minmax(0,1fr)] gap-x-4">
            {Object.entries(value).map(([key, v]) => {
              const { text, code } = words(v)
              return (
                <React.Fragment key={key}>
                  <dt className="max-w-32 text-muted-foreground wrap-anywhere">{key}</dt>
                  <dd dir="auto" className={cn("min-w-0 whitespace-pre-wrap wrap-anywhere", code && "font-mono")}>{text}</dd>
                </React.Fragment>
              )
            })}
          </dl>
        ) : (
          <pre dir="ltr" className="font-mono whitespace-pre-wrap wrap-anywhere">{whole()}</pre>
        )}
      </div>
    </div>
  )
}

interface RowProps {
  call: ToolCall
  segments: Segment[]
  place: (t: number) => number
  time: string
  open: boolean
  onToggle: (byKey: boolean) => void
  onRetry?: () => void
  sending: boolean
  unsent: boolean
  quiet: React.RefObject<boolean>
  t: Labels
}

function Row({ call, segments, place, time, open, onToggle, onRetry, sending, unsent, quiet, t }: RowProps) {
  const id = React.useId()
  const box = React.useRef<HTMLDivElement>(null)
  const head = React.useRef<HTMLButtonElement>(null)
  const again = React.useRef<HTMLButtonElement>(null)
  const held = React.useRef(false)
  // What is inside is built when it is first asked for: forty rows may carry two thousand lines each.
  const [seen, setSeen] = React.useState(open)
  if (open && !seen) setSeen(true)
  // A sentence that changes comes in anew, one that was there from the start stands still.
  const [first] = React.useState(call.summary)
  useFold(box, open, quiet)
  const { state } = call
  const retryable = !!onRetry && state === "failed"

  React.useLayoutEffect(() => {
    if (held.current && !again.current) {
      held.current = false
      head.current?.focus({ preventScroll: true })
    }
  })

  return (
    <li
      data-slot="tool-call"
      data-state={state}
      data-open={open ? "" : undefined}
      // Closed rows make up one sheet. The open one is lifted out of it, with the tray showing around it.
      className="relative min-w-0 bg-card transition-[margin,border-radius] duration-200 ease-hf-glide first:rounded-t-lg last:rounded-b-lg data-open:my-1 data-open:rounded-lg data-open:shadow-sm data-open:ring-1 data-open:ring-foreground/8 data-open:first:mt-0 data-open:last:mb-0 motion-reduce:transition-none [&:has(+[data-open])]:rounded-b-lg [[data-open]+&]:rounded-t-lg [li:not([data-open])+&:not([data-open])]:before:absolute [li:not([data-open])+&:not([data-open])]:before:inset-x-3 [li:not([data-open])+&:not([data-open])]:before:top-0 [li:not([data-open])+&:not([data-open])]:before:h-px [li:not([data-open])+&:not([data-open])]:before:bg-foreground/6"
    >
      {/* holdfast-ui-ignore H3: a whole row that opens; no shadcn/ui part has this shape */}
      <button
        ref={head}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => onToggle(event.detail === 0)}
        className="flex w-full min-w-0 items-start gap-3 rounded-[inherit] px-3 py-2.5 text-start outline-none hover:bg-foreground/3 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        <span aria-hidden className={cn("grid size-4 shrink-0 translate-y-0.5 place-items-center [&>svg]:size-4", state === "failed" ? "text-destructive" : state === "running" ? "text-info" : "text-muted-foreground")}>
          {state === "running" ? <Arc className="size-4" /> : state === "failed" ? <XIcon className="stroke-3" /> : (call.icon ?? <WrenchIcon />)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex items-baseline gap-3">
            <span className="flex min-w-0 flex-1 flex-col @md:flex-row @md:items-baseline @md:gap-3">
              <span className="sr-only">{state === "failed" ? t.failed : state === "running" ? t.working : t.done}: </span>
              <span key={call.summary} dir="auto" className={cn("min-w-0 flex-1 text-sm text-pretty wrap-anywhere", call.summary !== first && "animate-hf-rise motion-reduce:animate-none", state === "running" && motion.shimmer)}>
                {call.summary}
              </span>
              <span dir="ltr" className="min-w-0 self-start font-mono text-xs text-muted-foreground wrap-anywhere @md:max-w-2/5 @md:self-auto">{call.tool}</span>
            </span>
            <span className={cn("w-18 shrink-0 text-end text-xs whitespace-nowrap tabular-nums", state === "running" ? "text-info" : "text-muted-foreground")}>{time}</span>
          </span>
          <span aria-hidden dir="ltr" data-lane className="relative block h-1 rounded-full bg-foreground/6">
            <Bars id={call.id} segments={segments} place={place} />
          </span>
        </span>
      </button>
      <div ref={box} id={id} inert={!open} className={cn(!open && "invisible h-0 overflow-clip opacity-0")}>
        {seen && (
          <div className="flex min-w-0 flex-col gap-3 ps-10 pe-3 pb-3">
            {(state === "failed" || (sending && onRetry)) && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {state === "failed" && <p className="min-w-0 flex-1 basis-48 text-sm text-destructive wrap-anywhere">{call.error || t.noReason}</p>}
                {(retryable || sending) && (
                  <Button
                    ref={again}
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-disabled={sending || undefined}
                    onFocus={() => (held.current = true)}
                    onBlur={(event) => event.relatedTarget && (held.current = false)}
                    onClick={() => !sending && onRetry?.()}
                    className={cn(touch, "ms-auto aria-disabled:cursor-progress")}
                  >
                    {sending ? <Arc aria-hidden /> : <RotateCcwIcon aria-hidden />}
                    {sending ? t.retrying : t.retry}
                  </Button>
                )}
                {unsent && <p role="alert" className="w-full animate-hf-nudge text-xs text-destructive motion-reduce:animate-none">{t.retryFailed}</p>}
              </div>
            )}
            {call.input !== undefined && <Value title={t.input} value={call.input} t={t} />}
            {call.output !== undefined && <Value title={t.output} value={call.output} t={t} />}
            {call.input === undefined && call.output === undefined && state !== "failed" && <p className="text-xs text-muted-foreground">{state === "running" ? t.waiting : t.nothing}</p>}
          </div>
        )}
      </div>
    </li>
  )
}

export function ToolCalls({ calls, onRetry, open, defaultOpen, onOpenChange, maxHeight = 480, labels, className, ref, ...props }: ToolCallsProps) {
  const t = useLabels(toolCallLabels, labels)
  const id = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const header = React.useRef<HTMLButtonElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const quiet = React.useRef(false)
  const sendingNow = React.useRef(new Set<string>())
  const atEnd = React.useRef(true)

  const done = allDone(calls)
  const running = calls.filter((c) => c.state === "running").length
  const failed = calls.filter((c) => c.state === "failed").length

  // What a call did before it was tried again stays on its row, or the retry would rewrite history.
  const [history, setHistory] = React.useState<{ calls: ToolCall[]; past: Record<string, Segment[]> }>({ calls, past: {} })
  if (history.calls !== calls) {
    const past = { ...history.past }
    for (const before of history.calls) {
      const now = calls.find((c) => c.id === before.id)
      if (before.state === "failed" && now && now.startedAt > before.startedAt) past[before.id] = [...(past[before.id] ?? []), { from: before.startedAt, to: before.endedAt ?? before.startedAt, state: "failed" }]
    }
    setHistory({ calls, past })
  }

  // The person's own choice wins for good. Until then the program opens and folds.
  const [chosen, setChosen] = React.useState(defaultOpen)
  const [rows, setRows] = React.useState<Record<string, boolean>>({})
  const [auto, setAuto] = React.useState(!done)
  if (!done && calls.length > 0 && !auto) setAuto(true)
  const shown = open ?? chosen ?? auto
  const handled = chosen !== undefined || Object.keys(rows).length > 0

  const [sending, setSending] = React.useState<ReadonlySet<string>>(new Set())
  const [unsent, setUnsent] = React.useState<ReadonlySet<string>>(new Set())

  // The clock only runs while a tool does. Nothing reads it while drawing for the first time.
  const [clock, setClock] = React.useState(0)
  React.useLayoutEffect(() => {
    if (!running) return
    const tick = () => setClock(Date.now())
    const first = requestAnimationFrame(tick), every = setInterval(tick, 100)
    return () => {
      cancelAnimationFrame(first)
      clearInterval(every)
    }
  }, [running])
  const latest = Math.max(0, ...calls.map((c) => c.endedAt ?? c.startedAt))
  const now = Math.max(clock, latest)

  const segments = new Map(calls.map((c) => [c.id, [...(history.past[c.id] ?? []), { from: c.startedAt, to: c.state === "running" ? now : Math.max(c.endedAt ?? c.startedAt, c.startedAt), state: c.state }] as Segment[]]))
  const { spent, place } = axis([...segments.values()].flat())

  // Between open and folded the bars travel: from their rows up onto the one line, and back again.
  // Both places are laid out at all times, one of them unseen, so both can be measured.
  const was = React.useRef(shown)
  React.useLayoutEffect(() => {
    const element = root.current
    if (was.current === shown) return
    was.current = shown
    if (!element || quiet.current || still()) return
    const home = element.getBoundingClientRect(), scale = home.width / element.offsetWidth || 1
    const seen = scroller.current!.getBoundingClientRect()
    // Rows that are scrolled out of sight have nowhere to come from.
    const from = new Map<string, DOMRect>()
    for (const bar of element.querySelectorAll<HTMLElement>(shown ? "[data-band] [data-bar]" : "[data-lane] [data-bar]")) {
      const box = bar.getBoundingClientRect()
      if (shown || (box.top >= seen.top && box.bottom <= seen.bottom)) from.set(bar.dataset.bar!, box)
    }
    const flying: HTMLElement[] = [], hidden: HTMLElement[] = []
    for (const bar of element.querySelectorAll<HTMLElement>(shown ? "[data-lane] [data-bar]" : "[data-band] [data-bar]")) {
      const start = from.get(bar.dataset.bar!), end = bar.getBoundingClientRect()
      if (!start || (shown && (end.top < seen.top || end.bottom > seen.bottom))) continue
      const copy = bar.cloneNode() as HTMLElement
      copy.removeAttribute("data-bar")
      copy.setAttribute("data-flight", "")
      Object.assign(copy.style, { left: `${(end.left - home.left) / scale}px`, top: `${(end.top - home.top) / scale}px`, width: `${end.width / scale}px`, height: `${end.height / scale}px`, bottom: "auto", transition: "none", pointerEvents: "none" })
      element.append(copy)
      bar.style.visibility = "hidden"
      flying.push(copy)
      hidden.push(bar)
      // On the way out to their rows they leave one after the other; home they come together, inside the closing card.
      copy.animate([{ translate: `${(start.left - end.left) / scale}px ${(start.top - end.top) / scale}px`, height: `${start.height / scale}px` }, { translate: "0 0", height: `${end.height / scale}px` }], { duration: 420, delay: shown ? Math.min(flying.length - 1, 6) * 16 : 0, easing: ease.glide, fill: "both" })
    }
    const land = () => {
      for (const copy of flying) copy.remove()
      for (const bar of hidden) bar.style.visibility = ""
    }
    void Promise.all(flying.map((copy) => copy.getAnimations()[0]?.finished)).then(land, land)
    return land
  }, [shown])

  useFold(list, shown, quiet)
  React.useLayoutEffect(() => void (quiet.current = false), [shown])

  // Everything has worked: after a moment the rows fold into one line. Not under the hands of somebody.
  const wasDone = React.useRef(done)
  const fold = React.useRef<() => void>(() => {})
  React.useLayoutEffect(() => {
    fold.current = () => {
      if (handled || open !== undefined || list.current?.contains(document.activeElement)) return
      quiet.current = false
      setAuto(false)
      onOpenChange?.(false)
    }
  })
  React.useLayoutEffect(() => {
    if (!done) return void (wasDone.current = false)
    if (wasDone.current) return
    const timer = setTimeout(() => {
      wasDone.current = true
      fold.current()
    }, LINGER)
    return () => clearTimeout(timer)
  }, [done])

  // A new call or a failure is brought into view, unless the person has scrolled away.
  const count = React.useRef(calls.length)
  React.useLayoutEffect(() => {
    const box = scroller.current
    if (box && calls.length > count.current && atEnd.current) box.scrollTop = box.scrollHeight
    count.current = calls.length
  }, [calls.length])

  const toggle = (byKey: boolean) => {
    quiet.current = byKey
    setChosen(!shown)
    onOpenChange?.(!shown)
  }

  const retry = async (call: string) => {
    if (sendingNow.current.has(call)) return
    sendingNow.current.add(call)
    // Asking for another try is looking at it: nothing folds away afterwards.
    setRows((all) => ({ ...all, [call]: true }))
    setSending(new Set(sendingNow.current))
    setUnsent((all) => new Set([...all].filter((x) => x !== call)))
    try {
      await onRetry!(call)
    } catch {
      setUnsent((all) => new Set(all).add(call))
    } finally {
      sendingNow.current.delete(call)
      setSending(new Set(sendingNow.current))
    }
  }

  const title = !calls.length ? t.none : running ? t.running(calls.length) : failed ? t.failedOf(calls.length, failed, t.time(spent)) : t.used(calls.length, t.time(spent))
  const broken = calls.filter((c) => c.state === "failed").map((c) => `${t.failed}: ${c.summary}`).join(". ")
  // Said once, when something changes: not what was already there.
  const [first] = React.useState({ title, broken })

  return (
    <div ref={root} data-slot="tool-calls" data-open={shown ? "" : undefined} {...props} className={cn(surface.tray, "@container relative flex w-full min-w-0 flex-col rounded-xl text-foreground ring-1", className)}>
      {/* holdfast-ui-ignore H3: the line all rows fold into, with their bars lying on it */}
      <button
        ref={header}
        type="button"
        aria-expanded={shown}
        aria-controls={id}
        disabled={!calls.length}
        onClick={(event) => toggle(event.detail === 0)}
        className={cn(touch, "relative flex w-full min-w-0 items-center gap-3 rounded-lg px-3 py-2.5 text-start outline-none enabled:hover:bg-foreground/4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset", !shown && calls.length > 0 && "pb-5")}
      >
        <ChevronRightIcon aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none rtl:-scale-x-100", shown && "rotate-90 rtl:-rotate-90", !calls.length && "invisible")} />
        <span className="min-w-0 flex-1 text-sm font-medium tabular-nums wrap-anywhere">{title}</span>
        {running > 0 && <span className="w-18 shrink-0 text-end text-xs whitespace-nowrap text-muted-foreground tabular-nums">{t.time(spent)}</span>}
        <span aria-hidden dir="ltr" data-band className={cn("absolute start-10 end-3 bottom-2.5 h-1.5 overflow-hidden rounded-full bg-foreground/8", (shown || !calls.length) && "invisible")}>
          {calls.map((c) => <Bars key={c.id} id={c.id} segments={segments.get(c.id)!} place={place} band />)}
        </span>
      </button>
      <div ref={list} id={id} inert={!shown} className={cn(!shown && "invisible h-0 overflow-clip opacity-0")}>
        <div
          ref={scroller}
          onScroll={(event) => {
            const e = event.currentTarget
            atEnd.current = e.scrollHeight - e.scrollTop - e.clientHeight < 24
          }}
          style={{ maxHeight }}
          className="overflow-y-auto rounded-lg"
        >
          {calls.length > 0 && (
            <ol aria-label={t.list} className="flex flex-col">
              {calls.map((call) => (
                <Row
                  key={call.id}
                  call={call}
                  segments={segments.get(call.id)!}
                  place={place}
                  time={call.state === "running" && clock < call.startedAt ? "" : t.time(segments.get(call.id)!.at(-1)!.to - call.startedAt)}
                  open={rows[call.id] ?? (call.state === "failed" || !!history.past[call.id])}
                  onToggle={(byKey) => {
                    quiet.current = byKey
                    setRows((all) => ({ ...all, [call.id]: !(all[call.id] ?? (call.state === "failed" || !!history.past[call.id])) }))
                  }}
                  onRetry={onRetry && (() => void retry(call.id))}
                  sending={sending.has(call.id)}
                  unsent={unsent.has(call.id)}
                  quiet={quiet}
                  t={t}
                />
              ))}
            </ol>
          )}
        </div>
      </div>
      <LiveRegion message={title !== first.title && !running ? title : ""} />
      <LiveRegion message={broken !== first.broken ? broken : ""} urgent />
    </div>
  )
}
```
