# Stat tile (`stat-tile`)

One number, what it is compared with, and the days behind it. Slide along the line and the number, the date and the comparison turn to that day; in a row, every tile goes there together.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/stat-tile
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/stat-tile
```

## Use

```tsx
import { StatRow, StatTile } from "@/components/holdfast-ui/stat-tile"

<StatRow>
  <StatTile label="Orders" points={orders} before={342} beforeLabel="last month" goodWhen="up" />
  <StatTile label="Returned" points={returns} before={2.6} beforeLabel="last month" goodWhen="down" format={(n) => `${n}%`} />
</StatRow>
```

## When to use it

- The two to six numbers people look at first, at the top of a page.
- When “which day was that?” is the next question.

## When to use something else

- Comparing lines with each other, or reading exact heights. Use `trend-chart`.
- How much of a limit is used up. Use `usage-meter`.

## Props

### StatTile

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What is measured. |
| `points` | `{ date: string; value: number \| null }[]` |  | Oldest first, evenly spaced. The last one with a value is the big number. `null` breaks the line. For a total, pass the running total, with `steps`. |
| `steps` | `boolean` | `false` | Each value holds until the next. For running totals, stock and prices, where a slope would be made up. |
| `before` | `number` |  | The number it is compared with. Also drawn as a dashed line. |
| `beforeLabel` | `string` |  | What `before` is, in words, for example `last month`. |
| `goodWhen` | `"up" \| "down"` |  | Which way is good news. Left out, nothing is judged and the change stays grey. |
| `format` | `(value: number) => string` | `in the language of the page` | Writes a number, for example with its currency. |
| `formatChange` | `(now: number, before: number) => string` | `percent` | How far apart two numbers are, without a sign. For rates, percentage points read better. |
| `loading` | `boolean` | `false` | Holds the place while there is nothing yet, and dims what is there while it is fetched again. |
| `labels` | `{ better, worse, against, same, up, down, empty, gap, days, loading }` |  | Replace the built-in text. |

### StatRow

| Name | Type | Default | What it does |
|---|---|---|---|
| `linked` | `boolean` | `true` | Point at a day in one tile, and all of them go to that day. |
| `children` | `ReactNode` |  | Two to six tiles. They share their lines, however long a name is. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ← → | The day before, the day after. |
| Home / End | The first or the last day. |
| Escape | Back to the latest number. |

## Reduced motion

Digits and the dot change place at once, without turning or gliding.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `skeleton`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ArrowUpIcon, MinusIcon } from "lucide-react"
import { cn } from "cn"

import { Skeleton } from "@/components/ui/skeleton"
import { curve, Digits, useChase, writeDay } from "@/lib/holdfast-ui/chart"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { clamp } from "@/lib/holdfast-ui/use-drag"

export const statTileLabels = {
  en: {
    better: (than: string) => `better than ${than}`,
    worse: (than: string) => `worse than ${than}`,
    against: (than: string) => `against ${than}`,
    same: (as: string) => `same as ${as}`,
    up: "up",
    down: "down",
    empty: "Nothing measured yet",
    gap: "Not measured that day",
    days: (name: string) => `${name}, day by day`,
    loading: (name: string) => `Loading ${name}`,
  },
  zh: {
    better: (than: string) => `好于${than}`,
    worse: (than: string) => `差于${than}`,
    against: (than: string) => `对比${than}`,
    same: (as: string) => `与${as}持平`,
    up: "上升",
    down: "下降",
    empty: "还没有数据",
    gap: "这天没有数据",
    days: (name: string) => `${name}，逐日查看`,
    loading: (name: string) => `正在加载${name}`,
  },
}

export interface StatPoint {
  /** `2026-12-24`, or any short text. */
  date: string
  /** `null` where nothing was measured. The line breaks there. */
  value: number | null
}

export interface StatTileProps extends Omit<React.ComponentProps<"div">, "children"> {
  label: string
  /** One per day, week or hour, oldest first. The last one that has a value is the big number. */
  points: StatPoint[]
  /** Each value holds until the next. For running totals, stock and prices, where a slope would be made up. */
  steps?: boolean
  /** The number it is compared with. Also drawn as a dashed line. */
  before?: number
  /** What `before` is, in words: `last month`. */
  beforeLabel?: string
  /** Which way is good news. Leave it out when neither is: then nothing is judged. */
  goodWhen?: "up" | "down"
  format?: (value: number) => string
  /** How far apart two numbers are, without a sign. Percent, unless you say otherwise. */
  formatChange?: (now: number, before: number) => string
  /** Holds the place while there is nothing yet, and dims what is there while it is fetched again. */
  loading?: boolean
  labels?: Partial<(typeof statTileLabels)["en"]>
}

/** A name for every point. The same words can stand there twice, `9:00` on two days for example, so they are counted. */
function namesOf(points: StatPoint[]) {
  const seen = new Map<string, number>()
  return points.map(({ date }) => {
    const n = seen.get(date) ?? 0
    seen.set(date, n + 1)
    return `${n} ${date}`
  })
}

/** `day` is one of those names. */
const Row = React.createContext<{ day: string | null; setDay: (day: string | null) => void } | null>(null)

export function StatTile({ label, points, steps = false, before, beforeLabel = "", goodWhen, format, formatChange, loading = false, labels, className, ...props }: StatTileProps) {
  const t = useLabels(statTileLabels, labels), locale = useLocale()
  const row = React.useContext(Row)
  const [own, setOwn] = React.useState<string | null>(null)
  const day = row ? row.day : own, setDay = row ? row.setDay : setOwn
  const chart = React.useRef<HTMLDivElement>(null)

  const write = React.useMemo(() => {
    const plain = format ?? new Intl.NumberFormat(locale).format
    // A real minus sign is as wide as a digit.
    return (n: number) => plain(n).replace("-", "−")
  }, [format, locale])
  const shape = React.useMemo(() => {
    const values = points.map((p) => p.value), known = values.filter((v) => v !== null)
    const low = Math.min(...known, before ?? Infinity), high = Math.max(...known, before ?? -Infinity)
    const y = (v: number) => (high > low ? 92 - ((v - low) / (high - low)) * 84 : 50)
    const line = curve(values, steps), x = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * 100 : 100)
    const longest = Math.max(0, ...known.map((v) => write(v).length))
    return { line, x, y, end: values.reduce<number>((last, v, i) => (v === null ? last : i), -1), stroke: line.path(x, y), dots: line.dots(x, y), ground: line.path(x, y, 100), size: longest > 15 ? "text-base" : longest > 11 ? "text-xl" : "text-3xl" }
  }, [points, before, write, steps])

  const names = React.useMemo(() => namesOf(points), [points])
  // In a row the others may have this date only once: then it is that one.
  const same = day === null ? -1 : names.indexOf(day), found = day === null || same >= 0 ? same : names.indexOf(day.replace(/^\d+/, "0"))
  const { end } = shape
  const at = found < 0 ? end : found, held = at !== end, value = points[at]?.value ?? null
  useChase(at, held ? 45 : 110, shape, (x) => {
    const height = shape.line.at(x), style = chart.current?.style
    style?.setProperty("--x", `${shape.x(x)}%`)
    // In a gap there is nothing to stand on.
    style?.setProperty("--dot", height === null ? "0" : "1")
    if (height !== null) style?.setProperty("--y", `${shape.y(height)}%`)
  })
  const read = (event: React.PointerEvent) => {
    const box = chart.current!.getBoundingClientRect()
    setDay(names[clamp(Math.round(((event.clientX - box.left) / box.width) * (points.length - 1)), 0, points.length - 1)]!)
  }

  const change = value === null || before === undefined ? 0 : Math.sign(value - before)
  const judged = change && goodWhen ? (change > 0 === (goodWhen === "up") ? "better" : "worse") : undefined
  // There is no percentage of nothing.
  const percent = (a: number, b: number) => (b ? new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(Math.abs((a - b) / b)) : write(Math.abs(a - b)))
  const apart = value === null || before === undefined ? "" : (formatChange ?? percent)(value, before)
  // The number is what counts. A unit in words stands beside it, smaller.
  const [, figure = "", unit = ""] = value === null ? [] : /^(.*?\d)(\s*\p{L}.*)?$/u.exec(write(value)) ?? ["", write(value)]
  const waiting = loading && end < 0

  return (
    <div
      role="group"
      aria-label={waiting ? t.loading(label) : label}
      aria-busy={loading || undefined}
      data-slot="stat-tile"
      {...props}
      // Label, number, comparison, line: in a row the four lie on the same lines in every tile.
      className={cn("group/tile grid min-w-0 grid-rows-[auto_auto_auto_1fr] gap-y-0 bg-card p-4 pb-5 text-card-foreground", row ? "row-span-4 grid-rows-subgrid" : "rounded-xl shadow-sm ring-1 ring-foreground/8 dark:ring-foreground/10", className)}
    >
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 text-pretty text-muted-foreground wrap-anywhere">{label}</span>
        {/* Numbers, and the line below, run from left to right, also on a page that does not. */}
        {end >= 0 && <span dir="ltr" className="flex shrink-0"><Digits text={writeDay(points[at]!.date, locale)} className={cn("text-xs transition-colors duration-200 motion-reduce:transition-none", held ? "text-foreground" : "text-muted-foreground")} /></span>}
      </div>
      <div className={cn("mt-1 flex h-9 items-center font-semibold tracking-tight", shape.size)}>
        {waiting ? <Skeleton className="h-6 w-28 motion-reduce:animate-none" /> : value === null ? <span aria-hidden className="text-muted-foreground">—</span> : <span dir="ltr" className="flex items-baseline"><Digits text={figure} className={cn("transition-opacity duration-300 motion-reduce:transition-none", loading && "opacity-60")} />{unit && <span className="text-sm font-medium tracking-normal whitespace-pre text-muted-foreground">{unit}</span>}</span>}
      </div>
      <div className="mt-0.5 flex min-h-5 flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
        {waiting ? <Skeleton className="h-3 w-20 motion-reduce:animate-none" /> : value === null ? (end < 0 ? t.empty : t.gap) : before !== undefined && (
          <>
            <span className={cn("flex items-center gap-0.5 font-medium transition-colors duration-200 motion-reduce:transition-none", judged === "better" ? "text-success" : judged === "worse" ? "text-destructive" : "text-foreground")}>
              {change ? <ArrowUpIcon aria-hidden className={cn("-ml-0.5 size-3.5 stroke-[2.5] transition-[rotate] duration-300 ease-hf-spring motion-reduce:transition-none", change < 0 && "rotate-180")} /> : <MinusIcon aria-hidden className="-ml-0.5 size-3.5 stroke-[2.5]" />}
              {change !== 0 && <span className="sr-only">{change > 0 ? t.up : t.down}</span>}
              <span dir="ltr" className="flex"><Digits text={apart} /></span>
            </span>
            {/* Good or bad is said in words. The colour only repeats it. */}
            {beforeLabel && <span>{(change === 0 ? t.same : judged ? t[judged] : t.against)(beforeLabel)}</span>}
          </>
        )}
      </div>
      <div
        className={cn("relative -mx-4 -mb-5 self-end px-4 pt-4 pb-5", end >= 0 && "touch-pan-y")}
        {...(end >= 0 && { onPointerDown: read, onPointerMove: read, onPointerLeave: () => setDay(null), onPointerCancel: () => setDay(null) })}
      >
        <div ref={chart} dir="ltr" className={cn("relative h-12 text-chart-1 transition-opacity duration-300 motion-reduce:transition-none has-focus-visible:rounded-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:ring-offset-4 has-focus-visible:ring-offset-card", loading && "opacity-50")}>
          {end < 0 ? <span aria-hidden className="absolute inset-x-0 bottom-1 border-t border-dashed border-foreground/20" /> : (
            <>
              {/* A real slider underneath: with the arrow keys, day by day. */}
              <input
                type="range"
                // Safari only stops at a slider that asks for it.
                tabIndex={0}
                className="sr-only"
                aria-label={t.days(label)}
                aria-valuetext={`${writeDay(points[at]!.date, locale)}: ${value === null ? t.gap : write(value)}`}
                min={0}
                max={points.length - 1}
                value={at}
                onChange={(event) => setDay(names[event.target.valueAsNumber]!)}
                onKeyDown={(event) => { if (event.key === "Escape" && held) { event.stopPropagation(); setDay(null) } }}
                onBlur={() => setDay(null)}
              />
              {before !== undefined && <span aria-hidden className="absolute inset-x-0 border-t border-dashed border-foreground/20" style={{ top: `${shape.y(before)}%` }} />}
              <Line shape={shape} className={cn("transition-opacity duration-200 motion-reduce:transition-none", held ? "opacity-25" : "opacity-0")} />
              <Line shape={shape} ground className="[clip-path:inset(-8px_calc(100%-var(--x,100%))_-8px_-8px)]" />
              <span aria-hidden className={cn("absolute -top-3 bottom-0 left-(--x) w-px -translate-x-1/2 bg-linear-to-b from-transparent to-foreground/25 transition-opacity duration-200 motion-reduce:transition-none", !held && "opacity-0")} />
              <span aria-hidden className="absolute top-(--y) left-(--x) size-2 -translate-1/2 rounded-full bg-current opacity-(--dot) ring-2 ring-card" />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Line({ shape, ground, className }: { shape: { stroke: string; dots: string; ground: string }; ground?: boolean; className?: string }) {
  const id = React.useId()
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("absolute inset-0 size-full overflow-visible", className)}>
      {ground && (
        <>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity={0.14} />
            <stop offset="1" stopColor="currentColor" stopOpacity={0} />
          </linearGradient>
          <path d={shape.ground} fill={`url(#${id})`} />
        </>
      )}
      <path d={shape.stroke} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {shape.dots && <path d={shape.dots} fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </svg>
  )
}

/** Two to six tiles as one sheet with hairlines between them. */
const columns = ["", "", "@md:grid-cols-2", "@xl:grid-cols-3", "@md:grid-cols-2 @3xl:grid-cols-4", "@md:grid-cols-2 @md:*:first:col-span-2 @5xl:grid-cols-5 @5xl:*:first:col-span-1", "@md:grid-cols-2 @2xl:grid-cols-3"]

export interface StatRowProps extends React.ComponentProps<"div"> {
  /** Point at a day in one tile, and all of them go to that day. */
  linked?: boolean
}

export function StatRow({ linked = true, className, children, ...props }: StatRowProps) {
  const [day, setDay] = React.useState<string | null>(null)
  const [at, setAt] = React.useState<React.Key | null>(null)
  const tiles = React.Children.toArray(children)
  return (
    <div data-slot="stat-row" {...props} className={cn("@container w-full min-w-0 rounded-2xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10", className)}>
      <div className={cn("grid gap-px overflow-hidden rounded-xl bg-foreground/8 shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/12", columns[Math.min(tiles.length, 6)])}>
        {tiles.map((tile, i) => (
          <Row key={i} value={{ day: linked || at === i ? day : null, setDay: (next) => { setAt(i); setDay(next) } }}>{tile}</Row>
        ))}
      </div>
    </div>
  )
}
```
