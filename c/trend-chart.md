# Trend chart (`trend-chart`)

One to three lines over time, and the same days one period earlier. The crosshair holds on to the nearest point, a drag marks a stretch and says how much it changed, and another range is a zoom, not a new picture.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/trend-chart
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/trend-chart
```

## Use

```tsx
import { TrendChart } from "@/components/holdfast-ui/trend-chart"

<TrendChart
  label="Visits"
  dates={days}
  lines={[{ key: "visits", label: "This month", values: visits, before: visitsLastMonth }]}
  beforeLabel="Last month"
  actions={<RangeButtons />}
/>
```

## When to use it

- How something develops, and what happened on a certain day.
- This month against the last one, or two or three sources against each other.

## When to use something else

- Only the latest number matters. Use `stat-tile`.
- More than three lines, or lines of different units. Put small charts next to each other.

## Props

### TrendChart

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | The title, and the name for screen readers. |
| `dates` | `string[]` |  | `2026-12-24`, or any short text. Oldest first, evenly spaced. Days shared by two ranges are what the zoom goes by. |
| `lines` | `{ key; label; values; before? }[]` |  | One to three. `null` in `values` breaks the line; `before` is drawn dashed. Each keeps its colour, also when others are switched off. |
| `beforeLabel` | `string` | `"before"` | What the dashed line is. |
| `format` | `(value: number) => string` | `in the language of the page` | Writes a value. |
| `formatTick` | `(value: number) => string` | `short, 12K` | Writes the few numbers beside the chart. |
| `steps` | `boolean` | `false` | Each value holds until the next. For running totals, stock and prices, where a slope would be made up. |
| `height` | `number` | `220` | Of the drawing area, in px. |
| `flush` | `boolean` | `false` | For a panel that has an edge of its own: no tray, no edge, no shadow. |
| `actions` | `ReactNode` |  | Stands at the top right, for example the choice of a time range. |
| `onStretch` | `(stretch: { from; to } \| null) => void` |  | A stretch was marked, or let go. |
| `loading` | `boolean` | `false` | Dims what is there while something new is fetched. |
| `labels` | `{ points, before, date, none, empty, between }` |  | Replace the built-in text. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ← → | From point to point. Every value is read out. |
| Shift + ← → | Marks a stretch from here. |
| Home / End | The first or the last point. |
| Escape | Lets the stretch go; during a drag, brings back the one before. |

## Reduced motion

A new range is simply there, and the crosshair changes place without gliding.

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
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { still, useChanged } from "@/lib/holdfast-ui/animate"
import { curve, Digits, useChase, writeDay } from "@/lib/holdfast-ui/chart"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { touch } from "@/lib/holdfast-ui/motion"
import { clamp, useDrag } from "@/lib/holdfast-ui/use-drag"

export const trendChartLabels = {
  en: {
    points: (name: string) => `${name}, point by point`,
    before: "before",
    date: "Date",
    none: "no data",
    empty: "No data for this time",
    between: (from: string, to: string) => `${from} to ${to}`,
  },
  zh: {
    points: (name: string) => `${name}，逐点查看`,
    before: "上一段",
    date: "日期",
    none: "没有数据",
    empty: "这段时间没有数据",
    between: (from: string, to: string) => `${from}至${to}`,
  },
}

export interface TrendLine {
  key: string
  label: string
  /** One for each date. `null` breaks the line. */
  values: (number | null)[]
  /** The same days one period earlier. Drawn dashed. */
  before?: (number | null)[]
}

export interface TrendChartProps extends Omit<React.ComponentProps<"figure">, "children" | "onSelect"> {
  label: string
  /** `2026-12-24`, or any short text. Oldest first, evenly spaced. */
  dates: string[]
  /** One to three. Each keeps its colour, also when others are switched off. */
  lines: TrendLine[]
  /** What the dashed line is: `the 30 days before`. */
  beforeLabel?: string
  format?: (value: number) => string
  /** For the few numbers beside the chart. Short ones, `12K`, unless you say otherwise. */
  formatTick?: (value: number) => string
  /** Each value holds until the next. For running totals, stock and prices, where a slope would be made up. */
  steps?: boolean
  /** Of the drawing area, in px. */
  height?: number
  /** For a panel that has an edge of its own: no tray, no edge, no shadow. */
  flush?: boolean
  /** Stands at the top right, for example the choice of a time range. */
  actions?: React.ReactNode
  /** A stretch was marked by dragging or with Shift and the arrow keys; `null` when it is let go. */
  onStretch?: (stretch: { from: string; to: string } | null) => void
  /** Dims what is there while something new is fetched. */
  loading?: boolean
  labels?: Partial<(typeof trendChartLabels)["en"]>
}

const inks = ["text-chart-1", "text-chart-2", "text-chart-3"]
const plaque = "pointer-events-none absolute top-0 left-0 z-10 max-w-[calc(100cqw-1rem)] rounded-lg bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10"
const key = "flex min-h-7 min-w-0 items-center gap-2 px-2.5 text-xs"
/** Where a value or a point stands, also while the axes are moving. */
const heightOf = "calc((var(--hi) - var(--v)) / (var(--hi) - var(--lo)) * 100%)"
const placeOf = "calc((var(--u) - var(--x0)) / (var(--x1) - var(--x0)) * 100%)"
const css = (style: Record<string, string | number>) => style as React.CSSProperties
const mix = (a: number, b: number, k: number) => a + (b - a) * k

/** Round numbers around the values. Whole values get whole steps. */
function axis(values: number[]) {
  let lo = Math.min(...values), hi = Math.max(...values)
  if (!values.length) [lo, hi] = [0, 1]
  // Close to zero, zero belongs to the picture. Far from it, it would only press the line flat.
  if (lo > 0 && lo < hi * 0.5) lo = 0
  if (lo === hi) [lo, hi] = lo > 0 ? [0, hi * 2] : [lo - 1, hi + 1]
  const raw = (hi - lo) / 4, power = 10 ** Math.floor(Math.log10(raw)), wanted = [1, 2, 5, 10].find((n) => n * power >= raw * 0.98)! * power
  const step = values.every(Number.isInteger) ? Math.max(1, Math.round(wanted)) : wanted
  const first = Math.floor(lo / step + 1e-9), last = Math.ceil(hi / step - 1e-9)
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)))
}

/** A point that was marked: its name, so that it stays the same one when the range changes, and its place, for when two have the same name. */
interface Mark { date: string; i: number }

/** What is on the screen. `at` gives the value of a line between the left (0) and the right (1) edge; `undefined` where the shape has nothing. */
interface Shape {
  id: string
  dates: string[]
  /** Which part of the dates is in view: 0 to 1, except on the way. */
  view: [number, number]
  ticks: number[]
  lo: number
  hi: number
  at: (path: string, s: number) => number | null | undefined
  paths: Record<string, string>
}

/** How far the same date is moved between two shapes; `undefined` when they share none, or count in other steps. */
function shiftOf(from: string[], to: string[]) {
  const places = new Map(to.map((date, i) => [date, i]))
  const both = from.flatMap((date, i) => (places.has(date) ? [places.get(date)! - i] : []))
  return both.length && both.every((n) => n === both[0]) ? both[0] : undefined
}

export function TrendChart({ label, dates, lines, beforeLabel, format, formatTick, steps = false, height = 220, flush = false, actions, onStretch, loading = false, labels, className, ...props }: TrendChartProps) {
  const t = useLabels(trendChartLabels, labels), locale = useLocale()
  const [off, setOff] = React.useState<string[]>([])
  // It stays where it was while it fades out, and comes back without a journey.
  const [point, setPoint] = React.useState({ i: 0, on: false, slide: false })
  // The ring is for whoever came by keyboard.
  const [byHand, setByHand] = React.useState(false)
  const [marked, setMarked] = React.useState<[Mark, Mark] | null>(null)
  const [held, setHeld] = React.useState(false)
  const [wide, setWide] = React.useState(640)
  const plot = React.useRef<HTMLDivElement>(null)
  const tip = React.useRef<HTMLDivElement>(null)
  const sum = React.useRef<HTMLDivElement>(null)
  const range = React.useRef<HTMLInputElement>(null)
  const kept = React.useRef<[Mark, Mark] | null>(null)
  const onScreen = React.useRef<Shape>(null)
  const ground = React.useId()

  const last = dates.length - 1
  const found = marked?.map(({ date, i }) => (dates[i] === date ? i : dates.indexOf(date))) as [number, number] | undefined
  const stretch = found && Math.min(...found) >= 0 ? found : null
  // Its days are gone, or the whole chart is: whoever was told of the stretch has to hear that it is over.
  const lost = !!marked && !stretch && dates.length > 0, tell = React.useRef(onStretch), toldOf = React.useRef(false)
  React.useEffect(() => { tell.current = onStretch })
  if (lost && !held) setMarked(null)
  React.useEffect(() => { if (!marked && toldOf.current) { toldOf.current = false; tell.current?.(null) } }, [marked])
  React.useEffect(() => () => { if (toldOf.current) { toldOf.current = false; tell.current?.(null) } }, [])
  const write = React.useMemo(() => {
    const plain = format ?? new Intl.NumberFormat(locale).format
    return (n: number | null | undefined) => (n == null ? "—" : plain(n).replace("-", "−"))
  }, [format, locale])
  const writeTick = formatTick ?? ((n: number) => new Intl.NumberFormat(locale, { notation: Math.abs(n) >= 10000 ? "compact" : "standard" }).format(n).replace("-", "−"))
  const shown = lines.filter((line) => !off.includes(line.key))
  const compared = shown.some((line) => line.before)
  // As wide as the longest value there is, so the plaque keeps its size while its digits turn.
  const room = React.useMemo(() => Math.max(1, ...lines.flatMap((line) => [...line.values, ...(line.before ?? [])]).map((v) => write(v).length)), [lines, write])

  const next = React.useMemo((): Shape => {
    const inView = lines.filter((line) => !off.includes(line.key))
    const ticks = axis(inView.flatMap((line) => [...line.values, ...(line.before ?? [])]).filter((v) => v != null))
    const lo = ticks[0]!, hi = ticks.at(-1)!, end = Math.max(dates.length - 1, 1)
    const curves = new Map(lines.flatMap((line) => [[line.key, curve(line.values, steps)] as const, ...(line.before ? [[`${line.key} before`, curve(line.before, steps)] as const] : [])]))
    const x = (i: number) => (dates.length > 1 ? (i / end) * 1000 : 500), y = (v: number) => ((hi - v) / (hi - lo)) * 1000
    const paths = Object.fromEntries([...curves].map(([key, line]) => [key, line.path(x, y)]))
    for (const [key, line] of curves) paths[`${key} dots`] = line.dots(x, y)
    if (lines.length === 1 && lo >= 0) paths.ground = curves.get(lines[0]!.key)!.path(x, y, 1000)
    return { id: [dates[0], dates.at(-1), lo, hi, ...Object.values(paths)].join(), dates, view: [0, 1], ticks, lo, hi, paths, at: (key, s) => (s < -1e-6 || s > 1 + 1e-6 ? undefined : curves.get(key === "ground" ? lines[0]!.key : key)?.at(s * end)) }
  }, [dates, lines, off, steps])
  // The same data in new arrays is not a change.
  const [{ shape, was }, setShapes] = React.useState<{ shape: Shape; was?: Shape }>({ shape: next })
  if (shape.id !== next.id) setShapes({ shape: next, was: shape })
  const changed = useChanged(shape)

  // From the old shape to the new one. Where both show the same days it is a zoom: the days they share stay the same days.
  React.useLayoutEffect(() => {
    const box = plot.current?.parentElement, from = onScreen.current
    if (!box) return
    const rest = () => {
      onScreen.current = shape
      for (const [name, value] of Object.entries({ "--lo": shape.lo, "--hi": shape.hi, "--x0": 0, "--x1": 1 })) box.style.setProperty(name, String(value))
      for (const path of box.querySelectorAll<SVGPathElement>("path[data-path]")) path.setAttribute("d", shape.paths[path.dataset.path!] ?? "")
      for (const dot of box.querySelectorAll<HTMLElement>("[data-end]")) dot.style.setProperty("--v", dot.dataset.end!)
    }
    if (!from || from === shape || still() || from.dates.length < 2 || shape.dates.length < 2) return rest()
    const shift = shiftOf(from.dates, shape.dates)
    // The edges of the old picture, as places in the new one.
    const [left, right] = from.view.map((w) => (shift === undefined ? w : (w * (from.dates.length - 1) + shift) / (shape.dates.length - 1))) as [number, number]
    const start = performance.now(), steps = 160
    let frame = 0
    const draw = (now: number) => {
      const p = clamp((now - start) / 500, 0, 1), k = 1 - (1 - p) ** 5
      if (p === 1) return rest()
      const lo = mix(from.lo, shape.lo, k), hi = mix(from.hi, shape.hi, k), x0 = mix(left, 0, k), x1 = mix(right, 1, k)
      const value = (key: string, u: number) => {
        // The period before is another one for every range: nothing stays, so it only changes its form.
        const s = (u - x0) / (x1 - x0)
        const a = key.endsWith(" before") ? from.at(key, s) : from.at(key, (u - left) / (right - left)), b = shape.at(key, key.endsWith(" before") ? s : u)
        return a == null || b == null ? (b === undefined ? a : b) : mix(a, b, k)
      }
      for (const [name, n] of Object.entries({ "--lo": lo, "--hi": hi, "--x0": x0, "--x1": x1 })) box.style.setProperty(name, String(n))
      for (const path of box.querySelectorAll<SVGPathElement>("path[data-path]")) {
        const key = path.dataset.path!
        let d = "", first = 0
        for (let i = 0, open = false; i <= steps + 1; i++) {
          const v = i > steps ? null : value(key, mix(x0, x1, i / steps)), x = (i / steps) * 1000
          if (v == null) {
            if (open && key === "ground") d += `V1000H${first}Z`
            open = false
          } else {
            if (!open) first = x
            d += `${open ? "L" : "M"}${x} ${((hi - v) / (hi - lo)) * 1000}`
            open = true
          }
        }
        path.setAttribute("d", d)
      }
      for (const dot of box.querySelectorAll<HTMLElement>("[data-end]")) dot.style.setProperty("--v", String(value(dot.dataset.of!, Number(dot.style.getPropertyValue("--u"))) ?? dot.dataset.end))
      // Whoever changes it again now starts from here.
      onScreen.current = { ...shape, view: [x0, x1], lo, hi, at: (key, s) => (s < -1e-6 || s > 1 + 1e-6 ? undefined : value(key, mix(x0, x1, s))) }
      frame = requestAnimationFrame(draw)
    }
    draw(start)
    return () => cancelAnimationFrame(frame)
  }, [shape])

  React.useLayoutEffect(() => {
    const sizes = new ResizeObserver(([entry]) => setWide(entry!.contentRect.width))
    sizes.observe(plot.current!)
    return () => sizes.disconnect()
  }, [])

  const at = point.on ? Math.min(point.i, last) : last
  // One plaque at a time: a marked stretch speaks for itself.
  const reading = point.on && !stretch
  useChase(point.i, point.slide ? 40 : 0, shape, (x) => {
    const u = x / Math.max(last, 1)
    plot.current?.style.setProperty("--at", `${u * 100}%`)
    for (const dot of plot.current?.querySelectorAll<HTMLElement>("[data-ride]") ?? []) {
      const v = shape.at(dot.dataset.ride!, u)
      dot.style.visibility = v == null ? "hidden" : ""
      if (v != null) dot.style.setProperty("--v", String(v))
    }
  })

  // The plaques stand beside the hand, or over the middle of the stretch, and always inside the frame.
  React.useLayoutEffect(() => {
    const box = plot.current?.getBoundingClientRect(), frame = plot.current?.closest("figure")?.getBoundingClientRect()
    const stand = (plaque: HTMLElement | null, x: (own: number) => number) => {
      if (plaque && box && frame) plaque.style.translate = `${clamp(x(plaque.offsetWidth), frame.left - box.left + 8, Math.max(frame.right - box.left - plaque.offsetWidth - 8, frame.left - box.left + 8))}px 0`
    }
    const x = (i: number) => (i / Math.max(last, 1)) * wide
    stand(tip.current, (own) => { const at = x(Math.min(point.i, last)); return at + 14 + own > wide ? at - 14 - own : at + 14 })
    if (stretch) stand(sum.current, (own) => clamp(x((stretch[0] + stretch[1]) / 2) - own / 2, 0, Math.max(wide - own, 0)))
  })

  const nearest = (x: number) => {
    const box = plot.current!.getBoundingClientRect()
    return clamp(Math.round(((x - box.left) / box.width) * last), 0, last)
  }
  const go = (i: number | null) => setPoint((old) => (i === null ? { ...old, on: false } : old.on && old.i === i ? old : { i, on: true, slide: old.on }))
  const markAt = (i: number): Mark => ({ date: dates[i]!, i })
  const mark = (next: [Mark, Mark] | null) => {
    setMarked(next)
    const [from, to] = [...(next ?? [])].sort((a, b) => a.i - b.i)
    toldOf.current = !!(from && to)
    onStretch?.(from && to ? { from: from.date, to: to.date } : null)
  }
  const drag = useDrag({
    threshold: 5,
    disabled: last < 1,
    onStart: ({ x, dx }, event) => {
      // A finger that slides reads the values. One that rests first marks a stretch.
      if (event.pointerType === "touch" && performance.now() - event.timeStamp < 350) return false
      setHeld(true)
      go(null)
      setMarked([markAt(nearest(x - dx)), markAt(nearest(x))])
    },
    onMove: ({ x }) => setMarked((old) => old && [old[0], markAt(nearest(x))]),
    onEnd: ({ x, dx }, cancelled) => {
      const from = nearest(x - dx), to = nearest(x)
      setHeld(false)
      // The press has let the old one go, and has said so. Coming back, it is said again.
      if (cancelled && kept.current) mark(kept.current)
      else if (cancelled || from === to) setMarked(null)
      else mark([markAt(from), markAt(to)])
    },
  })
  const onKeyDown = (event: React.KeyboardEvent) => {
    setByHand(false)
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0
    if (event.key === "Escape" && (stretch || point.on)) {
      event.stopPropagation()
      if (stretch) mark(null)
      else go(null)
    } else if (step && event.shiftKey) {
      event.preventDefault()
      const from = stretch?.[1] ?? at, to = clamp(from + step, 0, last)
      go(to)
      mark([markAt(stretch?.[0] ?? from), markAt(to)])
    } else if (step && stretch) mark(null)
  }

  const plainDay = (date: string) => writeDay(date, locale).replace("\u2007", "")
  const between = (a: number, b: number) => {
    const [from, to] = [dates[Math.min(a, b)]!, dates[Math.max(a, b)]!]
    return t.between(plainDay(from), plainDay(to))
  }
  const change = (line: TrendLine, [a, b]: [number, number]) => {
    const from = line.values[Math.min(a, b)], to = line.values[Math.max(a, b)]
    if (from == null || to == null) return t.none
    const way = to > from ? "+" : to < from ? "−" : "±"
    return way + (from ? new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: Math.abs(to / from - 1) < 0.1 ? 1 : 0 }).format(Math.abs((to - from) / from)) : write(Math.abs(to - from)))
  }
  const said = !stretch || held ? "" : `${between(...stretch)}: ${shown.map((line) => `${shown.length > 1 ? `${line.label} ` : ""}${change(line, stretch)}`).join(", ")}`

  // Dates that have room, counted back from the newest.
  const every = [1, 2, 3, 5, 7, 10, 14, 15, 20, 30, 60, 90, 120, 180, 365].find((n) => (n / Math.max(last, 1)) * wide >= 76) ?? Math.max(last, 1)
  const days = dates.map((date, i) => ({ date, u: last ? i / last : 0.5 })).filter((_, i) => (last - i) % every === 0)
  const shift = was && shiftOf(was.dates, shape.dates)
  const oldDays = was && shift !== undefined && was.dates.length !== shape.dates.length ? was.dates.map((date, i) => ({ date, u: (i + shift) / Math.max(last, 1) })).filter(({ u, date }, i, all) => (u < 0 || u > 1) && (all.length - 1 - i) % Math.max(1, Math.round(all.length / 6)) === 0 && !days.some((d) => d.date === date)) : []
  const ends = shown.map((line) => ({ line, i: line.values.reduce<number>((end, v, i) => (v == null ? end : i), -1) })).filter((end) => end.i >= 0).map((end) => ({ ...end, y: ((shape.hi - end.line.values[end.i]!) / (shape.hi - shape.lo)) * height })).sort((a, b) => a.y - b.y)
  // Names that would lie on each other move apart; a thin line leads back to where they belong.
  const names = ends.map(({ y }) => y)
  for (let i = 1; i < names.length; i++) names[i] = Math.max(names[i]!, names[i - 1]! + 17)
  for (let i = names.length - 1; i >= 0; i--) names[i] = Math.min(names[i]!, height - (names.length - 1 - i) * 17)

  return (
    <figure data-slot="trend-chart" aria-label={label} aria-busy={loading || undefined} {...props} className={cn("@container m-0 w-full min-w-0 rounded-2xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10", flush && "rounded-none bg-transparent p-0 ring-0 dark:bg-transparent", className)}>
      <figcaption className={cn("flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1", !flush && "ps-3 pe-1")}>
        <span className="min-w-0 text-sm font-medium wrap-anywhere">{label}</span>
        {actions}
      </figcaption>
      {/* Time runs from left to right, also on a page that does not. */}
      <div dir="ltr" style={css({ "--lo": shape.lo, "--hi": shape.hi, "--x0": 0, "--x1": 1 })} className={cn("grid grid-cols-[auto_minmax(0,1fr)_auto] rounded-xl bg-card px-4 pt-5 pb-3 shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10", flush && "rounded-none bg-transparent px-0 pt-3 pb-0 shadow-none ring-0", dates.length === 0 && "grid-cols-1")}>
        {dates.length > 0 && (
          // Holds the width; the numbers themselves move with the lines.
          <div aria-hidden className="invisible flex h-0 flex-col pr-3 text-xs whitespace-pre tabular-nums">{shape.ticks.map((n) => <span key={n}>{writeTick(n)}</span>)}</div>
        )}
        <div
          ref={plot}
          data-slot="trend-plot"
          data-held={held || undefined}
          style={{ height }}
          className={cn("relative col-start-2 min-w-0 touch-pan-y rounded-sm outline-offset-6 select-none", !byHand && "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring/60", dates.length === 0 && "col-start-1", loading && "opacity-50 transition-opacity duration-300 motion-reduce:transition-none")}
          onPointerDown={(event) => {
            if (event.button || last < 0) return
            kept.current = marked
            if (marked) mark(null)
            event.preventDefault()
            setByHand(true)
            range.current?.focus({ preventScroll: true })
            go(nearest(event.clientX))
            drag.onPointerDown(event)
          }}
          onPointerMove={(event) => { if (!held && last >= 0 && !(stretch && event.buttons)) go(nearest(event.clientX)) }}
          onPointerLeave={() => { if (!held) go(null) }}
        >
          {/* A real slider underneath: the arrow keys go from point to point. */}
          {last >= 0 && (
            <input
              ref={range}
              type="range"
              // Safari only stops at a slider that asks for it.
              tabIndex={0}
              className="sr-only"
              aria-label={t.points(label)}
              aria-valuetext={`${plainDay(dates[at]!)}: ${shown.map((line) => `${line.label} ${line.values[at] == null ? t.none : write(line.values[at])}`).join(", ")}`}
              min={0}
              max={last}
              value={at}
              onChange={(event) => go(event.target.valueAsNumber)}
              onFocus={() => { if (!byHand) go(at) }}
              onBlur={() => { setByHand(false); go(null) }}
              onKeyDown={onKeyDown}
            />
          )}
          <div aria-hidden className="absolute inset-0">
            {/* The numbers and their lines. The old ones move out with the scale and fade. */}
            <div className="absolute inset-0 [clip-path:inset(-0.5rem_0_-0.5rem_-8rem)]">{[...new Set([...shape.ticks, ...(was?.ticks ?? [])])].map((n) => {
              const here = shape.ticks.includes(n)
              return (
                <div key={n} style={css({ "--v": n, top: heightOf })} className={cn("absolute right-0 -left-3 h-px transition-opacity duration-200 motion-reduce:transition-none", !here ? "opacity-0" : changed && "starting:opacity-0")}>
                  <span className={cn("absolute inset-y-0 right-0 left-3", n === Math.max(shape.lo, Math.min(0, shape.hi)) ? "bg-foreground/15" : "bg-foreground/6")} />
                  {last >= 0 && <span className="absolute right-full -translate-y-1/2 text-xs whitespace-pre text-muted-foreground tabular-nums">{writeTick(n)}</span>}
                </div>
              )
            })}</div>
            <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible [clip-path:inset(-6px)]" fill="none" strokeLinejoin="round" strokeLinecap="round">
              {lines.map((line, i) => (
                <g key={line.key} className={cn("transition-opacity duration-300 motion-reduce:transition-none", inks[i], off.includes(line.key) && "opacity-0")}>
                  {shape.paths.ground && (
                    <>
                      <linearGradient id={ground} x2="0" y2="1">
                        <stop stopColor="currentColor" stopOpacity={0.12} />
                        <stop offset="1" stopColor="currentColor" stopOpacity={0} />
                      </linearGradient>
                      <path data-path="ground" d={shape.paths.ground} fill={`url(#${ground})`} />
                    </>
                  )}
                  {line.before && <path data-path={`${line.key} before`} d={shape.paths[`${line.key} before`]} stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="1 5" vectorEffect="non-scaling-stroke" />}
                  <path data-path={line.key} d={shape.paths[line.key]} stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                  {shape.paths[`${line.key} dots`] && <path key={shape.id} d={shape.paths[`${line.key} dots`]} stroke="currentColor" strokeWidth={6} vectorEffect="non-scaling-stroke" />}
                </g>
              ))}
            </svg>
            {ends.map(({ line, i }) => (
              <span key={line.key} data-end={line.values[i]!} data-of={line.key} style={css({ "--v": line.values[i]!, "--u": last ? i / last : 0.5, top: heightOf, left: placeOf })} className={cn("absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-card", inks[lines.indexOf(line)])} />
            ))}

            {/* The hand: a line that holds on to the nearest point, and a dot on every curve. Other days bring a new one, so the old one never fades out in the wrong place. */}
            <span key={dates[0]} className={cn("absolute -top-2 bottom-0 left-(--at) w-px -translate-x-1/2 bg-foreground/25 transition-opacity duration-150 motion-reduce:transition-none", !reading && "opacity-0")} />
            {shown.map((line) => (
              <span key={`${line.key} ${dates[0]}`} data-ride={line.key} style={{ top: heightOf }} className={cn("absolute left-(--at) size-2.5 -translate-1/2 rounded-full bg-current ring-2 ring-card transition-opacity duration-150 motion-reduce:transition-none", !reading && "opacity-0", inks[lines.indexOf(line)])} />
            ))}

            {/* The stretch: what lies outside it steps back. */}
            {stretch && [Math.min(...stretch), Math.max(...stretch)].map((i, side) => (
              <span key={side} style={css({ "--u": i / last, ...(side ? { left: placeOf, right: -7 } : { left: -7, width: `calc(${placeOf} + 7px)` }) })} className={cn("absolute -top-2 bottom-0 border-foreground/30 bg-card/75", side ? "border-l" : "border-r", held && "transition-[left,width] duration-75 motion-reduce:transition-none")} />
            ))}
          </div>

          <div key={dates[0]} ref={tip} aria-hidden data-slot="trend-tip" className={cn(plaque, "transition-opacity duration-150 motion-reduce:transition-none", point.slide && "transition-[translate,opacity] ease-out", !reading && "opacity-0")}>
            <div className="grid grid-cols-[minmax(0,auto)_auto] items-center gap-x-3 gap-y-1 @md:grid-cols-[minmax(0,auto)_auto_auto]">
              <span className="min-w-16 font-medium">{last >= 0 && <Digits text={plainDay(dates[at]!)} />}</span>
              <span />
              <span className="hidden max-w-24 justify-self-end truncate text-muted-foreground @md:block">{compared && (beforeLabel ?? t.before)}</span>
              {shown.map((line) => (
                <React.Fragment key={line.key}>
                  <span className="flex min-w-0 items-center gap-2 text-muted-foreground"><span className={cn("h-0.5 w-3 shrink-0 rounded-full bg-current", inks[lines.indexOf(line)])} /><span className="max-w-28 truncate">{line.label}</span></span>
                  <span style={{ minWidth: `${room}ch` }} className="flex justify-end font-medium"><Digits text={write(line.values[at])} /></span>
                  <span style={{ minWidth: compared ? `${room}ch` : 0 }} className={cn("justify-end text-muted-foreground", "hidden @md:flex")}>{line.before && <Digits text={write(line.before[at])} />}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
          {stretch && (
            <div ref={sum} aria-hidden data-slot="trend-stretch" className={plaque}>
              <div className={cn("whitespace-pre", shown.length > 1 ? "mb-1 font-medium" : "sr-only")}>{between(...stretch)}</div>
              {shown.length > 1 ? (
                <div className="grid grid-cols-[minmax(0,auto)_auto] items-center gap-x-4 gap-y-1">
                  {shown.map((line) => (
                    <React.Fragment key={line.key}>
                      <span className="flex items-center gap-2 text-muted-foreground"><span className={cn("h-0.5 w-3 shrink-0 rounded-full bg-current", inks[lines.indexOf(line)])} /><span className="max-w-28 truncate">{line.label}</span></span>
                      <span className="flex justify-end font-medium"><Digits text={change(line, stretch)} /></span>
                    </React.Fragment>
                  ))}
                </div>
              ) : shown.map((line) => (
                <div key={line.key} className="flex items-baseline gap-2 whitespace-pre">
                  <Digits text={change(line, stretch)} className="text-sm font-semibold" />
                  <span className="text-muted-foreground">{between(...stretch)}</span>
                </div>
              ))}
            </div>
          )}
          {dates.length === 0 && <p dir="auto" className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">{t.empty}</p>}
        </div>

        {/* The newest point of each line says its name. */}
        {dates.length > 0 && (
          <div aria-hidden className={cn("relative w-6", lines.length > 1 && "@lg:w-auto")} style={{ height }}>
            {lines.length > 1 && <div className="invisible hidden max-w-32 flex-col pl-5 text-xs font-medium @lg:flex">{lines.map((line) => <span key={line.key} className="truncate">{line.label}</span>)}</div>}
            {lines.length > 1 && ends.map(({ line, y }, i) => (
              <React.Fragment key={line.key}>
                {Math.abs(names[i]! - y) > 2 && <svg key={`${y} ${names[i]}`} className={cn("absolute top-0 left-1.5 hidden h-full w-3 overflow-visible @lg:block", changed && "transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none")}><path d={`M0 ${y}L10 ${names[i]}`} fill="none" stroke="currentColor" className="text-foreground/25" /></svg>}
                <span style={{ top: names[i] }} className={cn("absolute right-0 left-5 hidden -translate-y-1/2 truncate text-xs font-medium @lg:block", changed && "transition-[top] duration-500 ease-hf-glide motion-reduce:transition-none")}>{line.label}</span>
              </React.Fragment>
            ))}
          </div>
        )}
        {dates.length > 0 && (
          <div aria-hidden className="relative col-start-2 mt-2 h-4 text-xs text-muted-foreground tabular-nums [clip-path:inset(0_-2rem)]">
            {[...days, ...oldDays].map(({ date, u }, i, all) => (
              <span key={`${date} ${all.slice(0, i).filter((day) => day.date === date).length}`} style={css({ "--u": u, left: placeOf })} className={cn("absolute top-0 -translate-x-1/2 whitespace-nowrap transition-opacity duration-300 motion-reduce:transition-none", i >= days.length ? "opacity-0" : changed && "starting:opacity-0")}>{plainDay(date)}</span>
            ))}
          </div>
        )}
      </div>
      {(lines.length > 1 || compared) && dates.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1 px-1 pt-1">
          {lines.map((line, i) => {
            const on = !off.includes(line.key), stroke = on ? cn("w-3.5", inks[i]) : "w-1"
            const inside = <><span aria-hidden className={cn("h-0.5 shrink-0 rounded-full bg-current transition-[width] duration-200 ease-hf-glide motion-reduce:transition-none", stroke)} /><span className="truncate">{line.label}</span></>
            // One line alone is only named. Pressing the last one that is left brings all of them back.
            if (lines.length === 1) return <span key={line.key} className={key}>{inside}</span>
            return <Button key={line.key} variant="ghost" size="sm" aria-pressed={on} className={cn(touch, "max-w-full shrink justify-start gap-2 text-xs font-normal", !on && "text-muted-foreground")} onClick={() => setOff(on ? (shown.length > 1 ? [...off, line.key] : []) : off.filter((other) => other !== line.key))}>{inside}</Button>
          })}
          {compared && <span className={cn(key, "text-muted-foreground")}><span aria-hidden className="w-4 shrink-0 border-t-2 border-dotted border-current" /><span className="truncate">{beforeLabel ?? t.before}</span></span>}
        </div>
      )}
      <LiveRegion message={said} />
      {/* The same numbers as a table, for whoever listens. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead><tr><th scope="col">{t.date}</th>{shown.map((line) => <React.Fragment key={line.key}><th scope="col">{line.label}</th>{line.before && <th scope="col">{`${line.label}, ${beforeLabel ?? t.before}`}</th>}</React.Fragment>)}</tr></thead>
          <tbody>{dates.map((date, i) => <tr key={i}><th scope="row">{plainDay(date)}</th>{shown.map((line) => <React.Fragment key={line.key}><td>{line.values[i] == null ? t.none : write(line.values[i])}</td>{line.before && <td>{line.before[i] == null ? t.none : write(line.before[i])}</td>}</React.Fragment>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}
```
