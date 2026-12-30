# Code block and terminal (`code-block`)

Code with a copy button and marked lines, and a terminal that follows the output, then folds the middle of a long run and marks the error lines.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/code-block
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/code-block
```

## Use

```tsx
import { CodeBlock, Terminal } from "@/components/holdfast-ui/code-block"

function Result({ source, output, exitCode, stop }: { source: string; output: string; exitCode?: number; stop: () => Promise<void> }) {
  return (
    <>
      <CodeBlock filename="quote.ts" language="ts" code={source} highlight={[3, "5-8"]} />
      <Terminal command="pnpm test" output={output} exitCode={exitCode} onStop={stop} />
    </>
  )
}
```

## When to use it

- Code somebody will read or copy.
- A command an agent runs, whose output arrives bit by bit and can be very long.

## When to use something else

- Two versions of a file. Use `diff-review`.
- Code inside an answer written in Markdown. `answer-stream` draws it already.
- A command that waits for a yes. Use `approval-card`.

## Props

### CodeBlock

| Name | Type | Default | What it does |
|---|---|---|---|
| `code` | `string` |  | The code. This is what gets copied: no line numbers. |
| `language` | `string` |  | For the built-in colouring of JavaScript-like and script-like languages. Unknown ones stay plain. |
| `filename` | `string` |  | Shown above, and the name of the region. |
| `highlight` | `(number \| string)[]` |  | Lines to mark, from 1: `[3, "5-8"]`. |
| `wrap` | `boolean` | `false` | Long lines wrap instead of scrolling sideways. |
| `lines` | `ReactNode[]` |  | Your own highlighter: one node for each line. |
| `maxHeight` | `number` |  | Height before it scrolls, in pixels. |
| `labels` | `object` |  | Replace the built-in text. |

### Terminal

| Name | Type | Default | What it does |
|---|---|---|---|
| `command` | `string` |  | Stays at the top. |
| `output` | `string` |  | Everything so far, with ANSI colours and carriage returns. It may only grow. Escape sequences other than colour are dropped. |
| `exitCode` | `number` |  | Set when the command is over. Not 0 is a failure. |
| `startedAt` | `number` |  | Milliseconds on the clock of `Date.now()`; the time counts from here. |
| `endedAt` | `number` |  | Also says the command is over. Without an exit code it reads “Stopped”. |
| `onStop` | `() => unknown` |  | Without it there is no stop button. |
| `maxHeight` | `number` | `320` | Height of the output before it scrolls, in pixels. |
| `labels` | `object` |  | Replace the built-in text. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | To the code or output, then the buttons. |
| ↑ ↓ ← → Page Up / Page Down Home / End | Scrolls. End goes back to following the output. |
| Enter / Space | Opens the folded middle, or jumps to the next error line. |

## Reduced motion

The middle folds at once.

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
import { ArrowDownToLineIcon, CheckIcon, ChevronsUpDownIcon, CopyIcon, SquareIcon, UnfoldVerticalIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Arc, still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

const seconds = (ms: number) => (ms < 59950 ? (ms / 1000).toFixed(1) : null)

export const codeBlockLabels = {
  en: {
    code: "Code", copyCode: "Copy code", copyCommand: "Copy command", copyOutput: "Copy output", copied: "Copied", copyFailed: "Could not copy.",
    terminal: "Terminal", output: "Output",
    time: (ms: number) => (seconds(ms) ? `${seconds(ms)} s` : `${Math.floor(Math.round(ms / 1000) / 60)}m ${String(Math.round(ms / 1000) % 60).padStart(2, "0")}s`),
    running: "Running", ok: "Exit code 0", failed: (code: number) => `Failed with exit code ${code}`, stopped: "Stopped",
    stop: "Stop", stopping: "Stopping", stopFailed: "It could not be stopped.",
    hidden: (n: number) => `${n.toLocaleString("en-US")} lines in between`,
    fold: "Fold the middle", unfold: "Show all",
    newer: (n: number) => (n === 1 ? "1 new line" : `${n.toLocaleString("en-US")} new lines`), bottom: "To the end",
    errors: (n: number) => (n === 1 ? "1 error line" : `${n.toLocaleString("en-US")} error lines`),
    silent: "No output.",
  },
  zh: {
    code: "代码", copyCode: "复制代码", copyCommand: "复制命令", copyOutput: "复制输出", copied: "已复制", copyFailed: "复制失败。",
    terminal: "终端", output: "输出",
    time: (ms: number) => (seconds(ms) ? `${seconds(ms)} 秒` : `${Math.floor(Math.round(ms / 1000) / 60)} 分 ${String(Math.round(ms / 1000) % 60).padStart(2, "0")} 秒`),
    running: "进行中", ok: "退出码 0", failed: (code: number) => `失败了，退出码 ${code}`, stopped: "已停止",
    stop: "停止", stopping: "正在停止", stopFailed: "没能停下来。",
    hidden: (n: number) => `中间 ${n.toLocaleString("en-US")} 行`,
    fold: "收起中间", unfold: "展开全部",
    newer: (n: number) => `新输出 ${n.toLocaleString("en-US")} 行`, bottom: "回到底部",
    errors: (n: number) => `${n.toLocaleString("en-US")} 行出错`,
    silent: "没有输出。",
  },
}
type Labels = (typeof codeBlockLabels)["en"]

/** A button that turns into a tick for a moment, without changing its size. */
function Copy({ text, label, t, children, className }: { text: string | (() => string); label: string; t: Labels; children?: React.ReactNode; className?: string }) {
  const [state, setState] = React.useState<"" | "copied" | "no">("")
  React.useLayoutEffect(() => {
    if (!state) return
    const timer = setTimeout(() => setState(""), 1400)
    return () => clearTimeout(timer)
  }, [state])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof text === "string" ? text : text())
      setState("copied")
    } catch {
      setState("no")
    }
  }
  return (
    <>
      <Button type="button" variant="ghost" size={children ? "sm" : "icon-sm"} aria-label={children ? undefined : label} title={children ? undefined : label} data-copied={state === "copied" || undefined} onClick={() => void copy()} className={cn(touch, "text-muted-foreground", className)}>
        {state === "copied" ? <CheckIcon key="ok" aria-hidden className="animate-hf-pop text-success motion-reduce:animate-none" /> : state === "no" ? <XIcon aria-hidden className="text-destructive" /> : <CopyIcon aria-hidden />}
        {children}
      </Button>
      <LiveRegion message={state === "copied" ? t.copied : state === "no" ? t.copyFailed : ""} />
    </>
  )
}

/* ---------- Code ---------- */

export interface CodeBlockProps extends Omit<React.ComponentProps<"figure">, "children"> {
  code: string
  language?: string
  filename?: string
  /** Lines to mark, counted from 1: `[3, "5-8"]`. */
  highlight?: (number | string)[]
  /** Long lines go on in the next row instead of scrolling sideways. */
  wrap?: boolean
  /** Your own highlighter: one node for each line of `code`. */
  lines?: React.ReactNode[]
  /** Height before it scrolls, in pixels. */
  maxHeight?: number
  labels?: Partial<Labels>
}

// Enough to find your way, not a parser. A language that is not named here stays plain.
const slashes = /^(m?[jt]sx?|c|cpp|cs|java|go|rust|rs|swift|kotlin|php|scss|css|jsonc?|typescript|javascript)$/i
const hashes = /^(py|python|sh|bash|zsh|shell|ya?ml|toml|rb|ruby|dockerfile)$/i
const keywords = /^(as|async|await|break|case|catch|class|const|continue|def|default|del|do|done|elif|else|enum|except|export|extends|false|fi|finally|fn|for|from|func|function|if|import|in|interface|let|match|mut|new|nil|none|None|not|null|of|or|and|pub|raise|return|self|static|struct|switch|then|this|throw|true|True|False|try|type|undefined|use|var|void|while|with|yield)$/

function paint(lines: string[], language = ""): React.ReactNode[] {
  const slash = slashes.test(language), hash = hashes.test(language)
  if (!slash && !hash) return lines
  const pattern = new RegExp(`${slash ? "\\/\\/.*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)|" : "(?<![\\w$])#.*|"}"(?:\\\\.|[^"\\\\])*"?|'(?:\\\\.|[^'\\\\])*'?|\`(?:\\\\.|[^\`\\\\])*\`?|\\b\\d[\\d_.]*\\b|[A-Za-z_$][\\w$]*`, "g")
  let inside = false
  return lines.map((line) => {
    const parts: React.ReactNode[] = []
    let at = 0
    const mark = (from: number, to: number, look: string) => {
      if (from > at) parts.push(line.slice(at, from))
      parts.push(<span key={from} className={look}>{line.slice(from, to)}</span>)
      at = to
    }
    if (inside) {
      const end = line.indexOf("*/")
      inside = end < 0
      mark(0, inside ? line.length : end + 2, "text-muted-foreground")
    }
    pattern.lastIndex = at
    for (let m; (m = pattern.exec(line)); ) {
      const word = m[0], first = word[0]!
      const comment = first === "#" || word.startsWith("//") || word.startsWith("/*")
      if (word.startsWith("/*") && !word.endsWith("*/")) inside = true
      const look = comment ? "text-muted-foreground" : `"'\``.includes(first) ? "text-success" : /\d/.test(first) ? "text-warning" : keywords.test(word) ? "text-info" : ""
      if (look) mark(m.index, m.index + word.length, look)
    }
    parts.push(line.slice(at))
    return parts
  })
}

function marked(highlight: (number | string)[]) {
  const found = new Set<number>()
  for (const item of highlight) {
    const [from, to = from] = String(item).split("-").map(Number)
    for (let n = from!; n <= to!; n++) found.add(n)
  }
  return found
}

export function CodeBlock({ code, language, filename, highlight = [], wrap = false, lines, maxHeight, labels, className, ref, ...props }: CodeBlockProps) {
  const t = useLabels(codeBlockLabels, labels)
  const root = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const scroller = React.useRef<HTMLDivElement>(null)
  const source = React.useMemo(() => code.replace(/\n$/, "").split("\n"), [code])
  const painted = React.useMemo(() => lines ?? paint(source, language), [lines, source, language])
  const chosen = marked(highlight)
  const name = filename ?? language ?? t.code

  // Which edges have more behind them. Written on the element, so scrolling draws nothing again.
  React.useLayoutEffect(() => {
    const box = scroller.current!
    const look = () => {
      box.parentElement!.toggleAttribute("data-left", box.scrollLeft > 1)
      box.parentElement!.toggleAttribute("data-right", box.scrollLeft < box.scrollWidth - box.clientWidth - 1)
    }
    look()
    box.addEventListener("scroll", look, { passive: true })
    const sizes = new ResizeObserver(look)
    sizes.observe(box)
    return () => {
      box.removeEventListener("scroll", look)
      sizes.disconnect()
    }
  }, [painted, wrap])

  return (
    <figure ref={root} data-slot="code-block" {...props} className={cn("flex w-full min-w-0 flex-col rounded-xl bg-secondary p-1 text-foreground ring-1 ring-foreground/8 dark:bg-background", className)}>
      <figcaption className="flex min-h-8 items-center justify-between gap-3 ps-3">
        <span dir="ltr" className="min-w-0 py-1 font-mono text-xs text-muted-foreground wrap-anywhere">{name}</span>
        <Copy text={code} label={t.copyCode} t={t} />
      </figcaption>
      <div dir="ltr" className="group/code relative min-w-0 overflow-hidden rounded-lg bg-card shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10">
        <div
          ref={scroller}
          role="group"
          aria-label={name}
          tabIndex={0}
          style={{ maxHeight }}
          className="overflow-auto rounded-lg py-2 outline-none [contain:inline-size] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          <pre style={{ "--gutter": `${String(source.length).length}ch` } as React.CSSProperties} className={cn("font-mono text-xs leading-5", !wrap && "w-max min-w-full")}>
            {painted.map((line, i) => {
              const on = chosen.has(i + 1)
              return (
                <div key={i} data-line={i + 1} data-highlighted={on || undefined} className={cn("flex", on && "bg-info-vivid/10")}>
                  <span
                    aria-hidden
                    data-n={i + 1}
                    className={cn(
                      // The numbers stay while the code slides under them, so they need a ground of their own.
                      "sticky left-0 z-1 box-content w-(--gutter) shrink-0 bg-card ps-3 pe-3 text-end text-muted-foreground tabular-nums select-none before:content-[attr(data-n)/''] group-data-left/code:after:absolute group-data-left/code:after:inset-y-0 group-data-left/code:after:left-full group-data-left/code:after:w-4 group-data-left/code:after:bg-linear-to-r group-data-left/code:after:from-card",
                      on && "bg-linear-to-r from-info-vivid/10 to-info-vivid/10 text-foreground shadow-[inset_2px_0_0_var(--info-vivid)]"
                    )}
                  />
                  <code className={cn("min-w-0 flex-1 pe-4", wrap ? "whitespace-pre-wrap wrap-anywhere" : "whitespace-pre")}>{line}{"\n"}</code>
                </div>
              )
            })}
          </pre>
        </div>
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-linear-to-l from-card opacity-0 transition-opacity duration-150 group-data-right/code:opacity-100 motion-reduce:transition-none" />
      </div>
    </figure>
  )
}

/* ---------- Terminal ---------- */

export interface TerminalProps extends Omit<React.ComponentProps<"div">, "children"> {
  command: string
  /** Everything printed so far, with its ANSI colours and carriage returns. It may only grow. */
  output: string
  /** Setting it, or `endedAt`, says the command is over. */
  exitCode?: number
  /** Milliseconds, on the clock of `Date.now()`. */
  startedAt?: number
  endedAt?: number
  /** Without it there is no stop button. */
  onStop?: () => unknown
  /** Height of the output before it scrolls, in pixels. */
  maxHeight?: number
  labels?: Partial<Labels>
}

const ROW = 20

/** What stays of a long output: a beginning and an end that fit the box together with the line between them. */
function ends(maxHeight: number) {
  const room = Math.max(3, Math.floor(maxHeight / ROW))
  const head = Math.min(4, Math.floor(room / 3))
  return { head, tail: Math.min(10, room - 1 - head) }
}

/** Colour and weight, as an SGR sequence leaves them. */
type Pen = { fg?: number; bold?: boolean; dim?: boolean }
// Every escape sequence, so that none is ever shown. Only the ones ending in `m` say something here.
// eslint-disable-next-line no-control-regex
const escapes = /\x1b(?:\[([0-?]*)[ -/]*([@-~])|\][^\x07\x1b]*(?:\x07|\x1b\\)?|[ -/]*[0-~]?)/g
// eslint-disable-next-line no-control-regex
const controls = /[\x00-\x08\x0b-\x1a\x1c-\x1f\x7f]/g
const colours = ["text-muted-foreground", "text-destructive", "text-success", "text-warning", "text-info", "text-chart-4", "text-info", "text-foreground"]

function apply(pen: Pen, params: string): Pen {
  const codes = params.split(";").map(Number)
  let next = { ...pen }
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i]!
    if (c === 0) next = {}
    else if (c === 1) next.bold = true
    else if (c === 2) next.dim = true
    else if (c === 22) next.bold = next.dim = false
    else if (c === 39) next.fg = undefined
    else if (c >= 30 && c <= 37) next.fg = c - 30
    else if (c >= 90 && c <= 97) next.fg = c === 90 ? 0 : c - 90
    // 256 and true colour have no place in the theme: their numbers are passed over.
    else if (c === 38 || c === 48) {
      if (c === 38 && codes[i + 1] === 5 && codes[i + 2]! < 16) next.fg = codes[i + 2]! % 8
      i += codes[i + 1] === 5 ? 2 : 4
    }
  }
  return next
}

/** One line as it ends up on screen: what comes after a carriage return replaces what was there. */
function draw(raw: string, start: Pen) {
  const returns = raw.replace(/\r+$/, "").split("\r")
  let pen = start, shown: { text: string; pen: Pen }[] = []
  for (const piece of returns) {
    const runs: typeof shown = []
    let at = 0
    const put = (to: number) => {
      const text = piece.slice(at, to).replace(controls, "")
      if (text) runs.push({ text, pen })
    }
    for (const m of piece.matchAll(escapes)) {
      put(m.index)
      at = m.index + m[0].length
      if (m[2] === "m") pen = apply(pen, m[1]!)
    }
    put(piece.length)
    if (runs.length) shown = runs
  }
  return { runs: shown, pen }
}

// What a tool says when something is wrong. "0 errors" and "0 failed" say the opposite.
const wrong = /\b(error|fatal|panic|exception|failed|failure)\b|ERR!|✗|✘|错误|失败/i, fine = /\b(0|no) (errors?|failed|failures?)\b|0 个?(错误|失败)/i
// eslint-disable-next-line no-control-regex
const red = /\x1b\[(?:\d+;)*(?:31|91)[;m]/

type Log = { output: string; raw: string[]; pens: Pen[]; errors: number[] }

/** Splits the output into lines. Lines that were complete before are not read again. */
function read(output: string, before?: Log): Log {
  const kept = before && output.startsWith(before.output) ? Math.max(before.raw.length - 1, 0) : 0
  const skip = kept ? before!.raw.slice(0, kept).reduce((n, line) => n + line.length + 1, 0) : 0
  const added = output.slice(skip).split("\n")
  if (added.at(-1) === "") added.pop()
  const raw = kept ? before!.raw.slice(0, kept) : []
  const pens = kept ? before!.pens.slice(0, kept + 1) : [{}]
  const errors = kept ? before!.errors.filter((n) => n < kept) : []
  for (const line of added) {
    const n = raw.push(line) - 1, pen = pens[n]!
    pens[n + 1] = line.includes("\x1b") ? draw(line, pen).pen : pen
    if (red.test(line) || (wrong.test(line) && !fine.test(line))) errors.push(n)
  }
  return { output, raw, pens, errors }
}

const plain = (log: Log) => log.raw.map((line) => draw(line, {}).runs.map((r) => r.text).join("")).join("\n")

const Line = React.memo(function Line({ raw, pen, n, error, current }: { raw: string; pen: Pen; n: number; error: boolean; current: boolean }) {
  return (
    <div data-n={n} data-error={error || undefined} className={cn("h-5 min-w-full px-3 whitespace-pre", error && "bg-destructive/12 shadow-[inset_2px_0_0_var(--destructive)]", current && "bg-destructive/25")}>
      {draw(raw, pen).runs.map((r, i) => (
        <span key={i} className={cn(r.pen.fg !== undefined && colours[r.pen.fg], r.pen.bold && "font-semibold", r.pen.dim && "opacity-70")}>{r.text}</span>
      ))}
    </div>
  )
})

export function Terminal({ command, output, exitCode, startedAt, endedAt, onStop, maxHeight = 320, labels, className, ref, ...props }: TerminalProps) {
  const t = useLabels(codeBlockLabels, labels)
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const scroller = React.useRef<HTMLDivElement>(null)
  const stop = React.useRef<HTMLButtonElement>(null)
  const held = React.useRef(false)
  const stoppingNow = React.useRef(false)

  const [log, setLog] = React.useState(() => read(output))
  const count = log.raw.length
  const over = exitCode !== undefined || endedAt !== undefined
  const { head, tail } = ends(maxHeight)
  const long = count > head + tail + 6

  // Where the reader is. `seen` is how many lines there were when they left the end.
  const [view, setView] = React.useState<{ follow: boolean; top: number; seen: number }>({ follow: true, top: 0, seen: 0 })
  const [folded, setFolded] = React.useState(over)
  const [wasOver, setWasOver] = React.useState(over)
  // It tidies up when it ends, but never under the eyes of someone who is reading further up.
  if (wasOver !== over) {
    setWasOver(over)
    setFolded(over && view.follow)
  }
  const fold = folded && long
  const shownRows = fold ? head + tail + 1 : count
  const height = Math.min(shownRows * ROW, maxHeight)
  const [found, setFound] = React.useState<number>()
  if (log.output !== output) {
    setLog(read(output, log))
    // Not more of the same: another run, read from its end again.
    if (!output.startsWith(log.output)) {
      setView({ follow: true, top: 0, seen: 0 })
      setFound(undefined)
    }
  }

  const toEnd = () => {
    const box = scroller.current!
    box.scrollTop = box.scrollHeight
    setView({ follow: true, top: box.scrollTop, seen: 0 })
  }
  const last = React.useRef(0)
  React.useLayoutEffect(() => {
    const box = scroller.current!
    if (view.follow) box.scrollTop = box.scrollHeight
    last.current = box.scrollTop
  }, [output, view.follow, fold])

  // The fold: what was in view draws together into one line, and the beginning comes down to meet it.
  const was = React.useRef(fold)
  React.useLayoutEffect(() => {
    if (was.current === fold) return
    was.current = fold
    const box = scroller.current!
    if (!fold || !wasOver || still()) return
    const beginning = box.querySelectorAll<HTMLElement>("[data-head]"), middle = box.querySelector<HTMLElement>("[data-fold]")
    // The line between starts as everything that stood above the end, and draws together.
    const tall = Math.max(box.clientHeight - tail * ROW, ROW)
    beginning.forEach((line) => line.animate([{ translate: `0 -${(head + 1) * ROW}px`, opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 460, easing: ease.glide }))
    // The margin keeps the end of the output exactly where it is while the line above it shrinks.
    middle?.animate([{ height: `${tall}px`, marginTop: `${ROW - tall}px` }, { height: `${ROW}px`, marginTop: "0px" }], { duration: 460, easing: ease.glide })
  }, [fold, wasOver, head, tail])

  const [clock, setClock] = React.useState(0)
  React.useLayoutEffect(() => {
    if (over || startedAt === undefined) return
    const tick = () => setClock(Date.now())
    const first = requestAnimationFrame(tick), every = setInterval(tick, 100)
    return () => {
      cancelAnimationFrame(first)
      clearInterval(every)
    }
  }, [over, startedAt])
  const took = startedAt === undefined ? undefined : (endedAt ?? (over ? undefined : clock || undefined))

  const [stopping, setStopping] = React.useState<"" | "busy" | "failed">("")
  const halt = async () => {
    if (stoppingNow.current) return
    stoppingNow.current = true
    setStopping("busy")
    try {
      await onStop!()
      setStopping("")
    } catch {
      setStopping("failed")
    } finally {
      stoppingNow.current = false
    }
  }
  // The stop button goes away when the command ends. Whoever was on it is taken to the output.
  React.useLayoutEffect(() => {
    if (held.current && !stop.current) {
      held.current = false
      scroller.current?.focus({ preventScroll: true })
    }
  })

  const jump = (line: number) => {
    const box = scroller.current!
    const top = Math.max(0, line * ROW - Math.floor(maxHeight / ROW / 3) * ROW)
    setFolded(false)
    setFound(line)
    setView({ follow: false, top, seen: count })
    requestAnimationFrame(() => (box.scrollTop = last.current = top))
  }
  const nextError = () => jump(log.errors.find((n) => found === undefined || n > found) ?? log.errors[0]!)

  // Only what can be seen is built, so fifty thousand lines cost what thirty do.
  const rows = Math.ceil(maxHeight / ROW) + 8
  const first = fold ? 0 : view.follow ? Math.max(0, count - rows) : Math.max(0, Math.min(Math.floor(view.top / ROW) - 4, count - 1))
  const wrongLines = new Set(log.errors)
  const line = (n: number, where?: "head") => (
    <div key={n} data-head={where ? "" : undefined} className="min-w-full">
      <Line n={n} raw={log.raw[n]!} pen={log.pens[n]!} error={wrongLines.has(n)} current={found === n} />
    </div>
  )
  const widest = React.useMemo(() => log.raw.reduce((w, l) => Math.max(w, l.length), 0), [log.raw])
  // Errors on the strip, at most one for each of its points.
  const marks = [...new Set(log.errors.map((n) => Math.round((n / Math.max(count - 1, 1)) * 100)))]
  const map = log.errors.length > 0 && (fold || count * ROW > maxHeight)
  const newer = count - view.seen

  const failed = over && exitCode !== undefined && exitCode !== 0
  const status = !over ? t.running : exitCode === undefined ? t.stopped : failed ? t.failed(exitCode) : t.ok
  const [begin] = React.useState(status)

  return (
    <div ref={root} data-slot="terminal" data-state={!over ? "running" : failed ? "failed" : exitCode === undefined ? "stopped" : "done"} {...props} className={cn(surface.tray, "flex w-full min-w-0 flex-col rounded-xl text-foreground ring-1", className)}>
      {/* Dark in both themes, like the terminal it comes from. */}
      <div dir="ltr" className="dark relative min-w-0 rounded-lg bg-card text-foreground shadow-sm ring-1 ring-foreground/10">
        <div className="flex items-start gap-2 border-b border-foreground/10 py-1 ps-3 pe-1">
          <span aria-hidden className="py-1.5 font-mono text-xs leading-5 text-success select-none">$</span>
          <code tabIndex={0} aria-label={t.terminal} role="group" className="max-h-24 min-w-0 flex-1 overflow-y-auto rounded-sm py-1.5 font-mono text-xs leading-5 whitespace-pre-wrap outline-none wrap-anywhere focus-visible:ring-3 focus-visible:ring-ring">{command}</code>
          <Copy text={command} label={t.copyCommand} t={t} />
        </div>
        <div className="relative flex min-w-0 py-2">
          <div
            ref={scroller}
            role="group"
            aria-label={t.output}
            tabIndex={0}
            style={{ height: count ? height : ROW }}
            onScroll={(event) => {
              const box = event.currentTarget, top = box.scrollTop
              const end = box.scrollHeight - top - box.clientHeight < 4
              const up = top < last.current - 1
              last.current = top
              setView((v) => (end ? { follow: true, top, seen: 0 } : v.follow && !up ? v : { follow: false, top, seen: v.follow ? count : v.seen }))
            }}
            className="w-0 min-w-0 flex-1 overflow-auto font-mono text-xs leading-5 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
          >
            {!count && <p className="px-3 text-muted-foreground">{over ? t.silent : <span aria-hidden className="inline-block h-3.5 w-1.5 animate-hf-caret rounded-sm bg-foreground/70 align-middle motion-reduce:animate-none" />}</p>}
            <div style={{ minWidth: `calc(${Math.min(widest, 2000)}ch + 1.5rem)`, ...(!fold && { height: count * ROW, paddingTop: first * ROW }) }} className="w-full">
              {fold ? (
                <>
                  {Array.from({ length: head }, (_, i) => line(i, "head"))}
                  <div data-fold className="h-5 overflow-hidden">
                    {/* holdfast-ui-ignore H3: a line of the output that opens in place */}
                    <button
                      type="button"
                      onClick={() => {
                        setFolded(false)
                        setView({ follow: false, top: scroller.current!.scrollTop, seen: count })
                        scroller.current!.focus({ preventScroll: true })
                      }}
                      className="sticky left-0 flex h-full w-full items-center justify-center gap-2 bg-foreground/8 font-sans text-xs text-muted-foreground outline-none hover:bg-foreground/14 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset pointer-coarse:after:absolute pointer-coarse:after:-inset-y-3 pointer-coarse:after:inset-x-0"
                    >
                      <UnfoldVerticalIcon aria-hidden className="size-3.5" />
                      {t.hidden(count - head - tail)}
                    </button>
                  </div>
                  {Array.from({ length: tail }, (_, i) => line(count - tail + i))}
                </>
              ) : (
                Array.from({ length: Math.min(rows, count - first) }, (_, i) => line(first + i))
              )}
            </div>
          </div>
          {map && (
            // For the pointer. The button below does the same for the keys.
            // holdfast-ui-ignore H10: a second way to what the errors button does
            <div
              aria-hidden
              data-slot="terminal-map"
              onClick={(event) => {
                const box = event.currentTarget.getBoundingClientRect()
                const at = ((event.clientY - box.top) / box.height) * (count - 1)
                jump(log.errors.reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a)))
              }}
              className="relative me-1 w-2.5 shrink-0 cursor-pointer rounded-full bg-foreground/8"
            >
              {marks.map((at) => <span key={at} data-mark style={{ top: `calc(${at}% - ${(at / 100) * 3}px)` }} className="absolute inset-x-0.5 h-0.75 rounded-full bg-destructive" />)}
            </div>
          )}
          {!view.follow && (
            <Button type="button" variant="outline" size="sm" onClick={() => { toEnd(); scroller.current!.focus({ preventScroll: true }) }} className={cn(touch, "absolute bottom-3 left-1/2 -translate-x-1/2 animate-hf-rise bg-card shadow-md motion-reduce:animate-none dark:bg-card dark:hover:bg-muted")}>
              <ArrowDownToLineIcon aria-hidden />
              {newer > 0 ? t.newer(newer) : t.bottom}
            </Button>
          )}
        </div>
      </div>
      <div className="flex min-h-11 flex-wrap items-center gap-x-1 gap-y-1 py-1.5 ps-3 pe-1">
        <p className={cn("me-auto flex min-w-0 items-center gap-2 py-1 text-xs", failed ? "font-medium text-destructive" : "text-muted-foreground")}>
          {!over ? <Arc className="size-3.5 text-info" /> : failed ? <XIcon aria-hidden className="size-3.5 shrink-0 stroke-3" /> : exitCode === undefined ? <SquareIcon aria-hidden className="size-3 shrink-0" /> : <CheckIcon aria-hidden className="size-3.5 shrink-0 stroke-3 text-success" />}
          <span>{status}</span>
          {took !== undefined && <span className="font-normal text-muted-foreground tabular-nums">{t.time(Math.max(0, took - startedAt!))}</span>}
        </p>
        {/* Together, so that a narrow box moves all of them down and leaves none behind. */}
        <div className="ms-auto flex flex-wrap items-center justify-end gap-x-1">
          {log.errors.length > 0 && (
            <Button type="button" variant="ghost" size="sm" onClick={nextError} className={cn(touch, "text-destructive hover:text-destructive")}>
              {t.errors(log.errors.length)}
            </Button>
          )}
          {long && over && (
            <Button type="button" variant="ghost" size="sm" onClick={() => { setFolded(!fold); if (!fold) setView({ follow: true, top: 0, seen: 0 }) }} className={cn(touch, "text-muted-foreground")}>
              <ChevronsUpDownIcon aria-hidden />
              {fold ? t.unfold : t.fold}
            </Button>
          )}
          {count > 0 && <Copy text={() => plain(log)} label={t.copyOutput} t={t} />}
          {onStop && !over && (
            <Button ref={stop} type="button" variant="outline" size="sm" aria-disabled={stopping === "busy" || undefined} onFocus={() => (held.current = true)} onBlur={(event) => event.relatedTarget && (held.current = false)} onClick={() => void halt()} className={cn(touch, "aria-disabled:cursor-progress")}>
              {stopping === "busy" ? <Arc aria-hidden /> : <SquareIcon aria-hidden className="fill-current" />}
              {stopping === "busy" ? t.stopping : t.stop}
            </Button>
          )}
        </div>
      </div>
      {stopping === "failed" && !over && <p role="alert" className="animate-hf-nudge px-3 pb-2 text-xs text-destructive motion-reduce:animate-none">{t.stopFailed}</p>}
      <LiveRegion message={status !== begin ? status : ""} urgent={failed} />
    </div>
  )
}
```
