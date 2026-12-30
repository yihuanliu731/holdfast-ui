# Dashboard page (`page-dashboard`)

How is it going, and what needs me: a row of numbers read together, one large chart to mark a stretch in, a short list of what cannot wait, and the rows behind it all. One date range moves everything.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/page-dashboard
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/page-dashboard
```

## Use

```tsx
import { useAsyncData } from "@/components/holdfast-ui/data-view"
import { PageDashboard, type DashboardFigures, type DashboardShare, type DashboardTask } from "@/components/holdfast-ui/page-dashboard"

interface Order { id: string; customer: string; amount: number }

const [range, setRange] = useState({ from: "2026-12-22", to: "2026-12-28" })
// Each part is a request of its own: one that fails leaves the others alone.
const figures = useAsyncData<DashboardFigures>((signal) => api.figures(range, signal), [range])
const tasks = useAsyncData<DashboardTask[]>((signal) => api.tasks(signal), [])
const shares = useAsyncData<DashboardShare[]>((signal) => api.shares(range, signal), [range])
const orders = useAsyncData<Order[]>((signal) => api.orders(range, signal), [range])

<PageDashboard<Order>
  title="Overview"
  range={range}
  onRangeChange={setRange}
  beforeLabel="the 7 days before"
  metrics={[{ key: "revenue", label: "Revenue", goodWhen: "up" }, { key: "orders", label: "Orders", goodWhen: "up" }]}
  figures={figures}
  tasks={tasks}
  shares={shares}
  sharesTitle="Where it comes from"
  table={{
    title: "Orders",
    rows: orders,
    rowKey: (order) => order.id,
    columns: [{ accessor: "customer", header: "Customer" }, { accessor: "amount", header: "Amount" }],
  }}
/>
```

## When to use it

- The page somebody opens every morning to see how things stand and what to do first.

## When to use something else

- There is nothing to decide from it: a list does more. Use `page-list`.
- Work that is running and stops to ask: use `page-console`.

## Props

### PageDashboard

| Name | Type | Default | What it does |
|---|---|---|---|
| `title` | `ReactNode` |  | Page title. |
| `description` | `ReactNode` |  | The answer in one sentence, with what it is compared with. |
| `actions` | `ReactNode` |  | At the end of the title row. |
| `range` | `{ from, to }` |  | The days shown, `2026-12-22`. |
| `onRangeChange` | `(range) => void` |  | Other days were picked. Load all parts again. |
| `rangeOptions` | `{ today?, min?, max?, presets? }` |  | Passed to `date-range`. |
| `beforeLabel` | `string` |  | What the days before are called. Without it nothing is compared. |
| `compare` | `boolean` | `true` | Whether the time before is shown. |
| `onCompareChange` | `(compare) => void` |  | Shows the switch for it. |
| `metrics` | `{ key, label, goodWhen?, format?, total? }[]` |  | Two to four numbers. `total` says what several days make together when it is not their sum. |
| `figures` | `DashboardPart<{ dates, values, before? }>` |  | The request for the numbers: a value for each metric and day. |
| `onStretch` | `(stretch \| null) => void` |  | Days were marked in the chart. Narrow the rows down to them. |
| `tasks` | `DashboardPart<DashboardTask[]>` |  | What needs somebody, the most urgent first: `{ id, title, detail?, tone?, action?, link? }`. |
| `shares` | `DashboardPart<DashboardShare[]>` |  | What the total is made of, split one way or several. |
| `sharesTitle` | `string` |  | Heading of the split. |
| `sharesFormat` | `(value) => string` |  | Writes its numbers. |
| `picked` | `string \| null` |  | The item the rows are narrowed down to, `share key:item key`. |
| `onPick` | `(picked) => void` |  | Makes the items pressable. |
| `table` | `{ title, note?, toolbar?, rows, columns, rowKey, … }` |  | The rows behind the numbers. Everything else goes to `data-grid`. |
| `empty` | `ReactNode` |  | In the chart’s place for a new account. |
| `labels` | `{ tasks, clear, hint, … }` |  | Replace any of the built-in texts. |
| `className` | `string` |  | Added to the outer element. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ← → | In a number or the chart, reads day by day. All numbers follow. |
| Shift + ← → | In the chart, marks days and adds them up. Escape lets go. |
| Enter | On a task, does it. The keyboard moves on to the next one. |

## Reduced motion

Lines, digits and finished tasks change at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `label`
- shadcn/ui `skeleton`
- shadcn/ui `switch`
- holdfast-ui `async-button`
- holdfast-ui `data-grid`
- holdfast-ui `data-view`
- holdfast-ui `date-range`
- holdfast-ui `page-shell`
- holdfast-ui `segmented`
- holdfast-ui `stat-tile`
- holdfast-ui `status-tag`
- holdfast-ui `trend-chart`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { InfoIcon, OctagonAlertIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { AsyncButton } from "@/components/holdfast-ui/async-button"
import { DataGrid, type DataGridProps } from "@/components/holdfast-ui/data-grid"
import { DataView, type DataViewProps } from "@/components/holdfast-ui/data-view"
import { DateRange, type DateRangeProps, type DateRangeValue } from "@/components/holdfast-ui/date-range"
import { PageHeader } from "@/components/holdfast-ui/page-shell"
import { Segmented } from "@/components/holdfast-ui/segmented"
import { StatRow, StatTile } from "@/components/holdfast-ui/stat-tile"
import { StatusTag } from "@/components/holdfast-ui/status-tag"
import { TrendChart } from "@/components/holdfast-ui/trend-chart"
import { still, Tick, useFlow } from "@/lib/holdfast-ui/animate"
import { Digits, writeDay } from "@/lib/holdfast-ui/chart"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { touch } from "@/lib/holdfast-ui/motion"

export const pageDashboardLabels = {
  en: {
    range: "Time shown", compare: "Compare", compareWith: (before: string) => `Compare with ${before}`, average: (before: string): string => (before ? "the average before" : ""),
    metrics: "Number in the chart", days: (n: number) => (n === 1 ? "1 day" : `${n} days`), stretch: (from: string, to: string) => (from === to ? from : `${from} to ${to}`), hint: "Drag across the chart to add up a few days",
    tasks: "Needs you", more: (n: number) => `${n} more after these`, doing: "Doing it", done: "Done", clear: "Nothing needs you", clearNote: "Whatever comes up next will stand here.", noShares: "Split up here once there is something to split.", handled: (title: string) => `Done: ${title}`,
    total: "Total", notRead: "Could not be read", chartFailed: "The numbers did not load.", tasksFailed: "What needs you did not load.", sharesFailed: "The split did not load.", rowsFailed: "The rows did not load.",
  },
  zh: {
    range: "看哪几天", compare: "对比", compareWith: (before: string) => `和${before}比`, average: (before: string) => `${before}日均`,
    metrics: "图上看哪个数", days: (n: number) => `${n} 天`, stretch: (from: string, to: string) => (from === to ? from : `${from}至${to}`), hint: "在图上拖一段，看那几天的合计",
    tasks: "要你处理", more: (n: number) => `后面还有 ${n} 件`, doing: "处理中", done: "办好了", clear: "都处理完了", clearNote: "有新的事，会出现在这里。", noShares: "有了数字，这里会分开列出来。", handled: (title: string) => `已处理：${title}`,
    total: "合计", notRead: "没有读到", chartFailed: "数字没有加载出来。", tasksFailed: "待办没有加载出来。", sharesFailed: "分布没有加载出来。", rowsFailed: "表格没有加载出来。",
  },
}

/** The state of one request, as `useAsyncData` returns it. Each area has its own, so one that fails leaves the others alone. */
export type DashboardPart<T> = Pick<DataViewProps<T>, "status" | "data" | "error" | "attempt" | "failedAt" | "refreshing" | "onRetry">
type Series = Record<string, (number | null)[]>

export interface DashboardMetric {
  key: string
  label: string
  /** Which way is good news. Leave it out when neither is. */
  goodWhen?: "up" | "down"
  format?: (value: number) => string
  /** What several days make together: their sum, unless you say otherwise. An average, for one, does not add up. Gets every series, cut to those days. */
  total?: (days: Series) => number
}

export interface DashboardFigures {
  /** `2026-12-28`, oldest first, one for each day of the range. */
  dates: string[]
  /** For every metric, by its key, one number for each date. */
  values: Series
  /** The same for as many days before. */
  before?: Series
}

export interface DashboardTask {
  id: string
  title: string
  detail?: string
  tone?: "danger" | "warning" | "info"
  /** Does it right here. Throw to keep the task, with the reason. */
  action?: { label: string; run: () => unknown }
  /** Or the place where it can be done. */
  link?: { label: string; href: string }
}

export interface DashboardShare {
  key: string
  /** By what it is split: “Plan”, “Customer”. */
  label: string
  items: { key: string; label: string; value: number }[]
}

export interface PageDashboardProps<Row> {
  title: React.ReactNode
  /** The answer in one sentence: how it is going, and compared with what. */
  description?: React.ReactNode
  /** At the end of the title row, after the time. */
  actions?: React.ReactNode
  range: DateRangeValue
  /** Everything on the page belongs to this time. Load all parts again. */
  onRangeChange: (range: DateRangeValue) => void
  /** `today`, `min`, `max` and `presets` of the date range. */
  rangeOptions?: Pick<DateRangeProps, "today" | "min" | "max" | "presets">
  /** What the days before are called: `the 7 days before`. Without it there is no switch to compare. */
  beforeLabel?: string
  compare?: boolean
  onCompareChange?: (compare: boolean) => void
  /** Two to four. The row shows their latest day, the chart one of them over the whole time. */
  metrics: DashboardMetric[]
  figures: DashboardPart<DashboardFigures>
  /** Days were marked in the chart, or let go. Narrow the table down to them. */
  onStretch?: (stretch: DateRangeValue | null) => void
  /** The most urgent first. Five are shown; one that is done folds up, and the next moves up. */
  tasks: DashboardPart<DashboardTask[]>
  /** What the total is made of. More than one way to split it gives a choice. */
  shares: DashboardPart<DashboardShare[]>
  sharesTitle: string
  sharesFormat?: (value: number) => string
  /** The item the table is narrowed down to, as `share key:item key`. */
  picked?: string | null
  onPick?: (picked: string | null) => void
  /** The rows behind the numbers. `toolbar` stands above them: search first. */
  table: { title: string; note?: React.ReactNode; toolbar?: React.ReactNode; rows: DashboardPart<Row[]> } & Omit<DataGridProps<Row>, "rows" | "label" | "title">
  /** A new account: stands in the chart's place while there is nothing to draw. */
  empty?: React.ReactNode
  labels?: Partial<(typeof pageDashboardLabels)["en"]>
  className?: string
}

const sheet = "min-w-0 flex-1 rounded-xl bg-card text-sm shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10 [&_[data-slot=data-view-error]]:border-0"
const add = (values: (number | null)[] = []) => values.reduce<number>((sum, value) => sum + (value ?? 0), 0)

/** Every area is the same tray: its name on top, what it holds on one sheet. */
function Area({ title, note, actions, className, children }: { title: string; note?: React.ReactNode; actions?: React.ReactNode; className?: string; children: React.ReactNode }) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className={cn("flex min-w-0 flex-col rounded-2xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10", className)}>
      <div className="flex min-h-10 items-center justify-between gap-3 ps-3 pe-1 text-sm">
        <h2 id={id} className="min-w-0 font-medium wrap-anywhere">{title}</h2>
        {note && <span className="shrink-0 pe-2 text-xs text-muted-foreground tabular-nums">{note}</span>}
        {actions}
      </div>
      {children}
    </section>
  )
}

const Lines = ({ rows, className }: { rows: number; className: string }) => <div className="flex flex-col gap-4 p-4">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className={cn("w-full", className, i % 3 === 1 && "w-5/6", i % 3 === 2 && "w-2/3")} />)}</div>

export function PageDashboard<Row>({ title, description, actions, range, onRangeChange, rangeOptions, beforeLabel, compare = true, onCompareChange, metrics, figures, onStretch, tasks, shares, sharesTitle, sharesFormat, picked, onPick, table, empty, labels, className }: PageDashboardProps<Row>) {
  const t = useLabels(pageDashboardLabels, labels)
  const id = React.useId()
  // While somebody drags over the calendar only the dates change. The page follows when the hand lets go.
  const [dates, setDates] = React.useState(range), [known, setKnown] = React.useState(range)
  if (known.from !== range.from || known.to !== range.to) { setKnown(range); setDates(range) }
  const data = figures.data, before = compare ? data?.before : undefined
  const { title: tableTitle, note, toolbar, rows, className: gridClass, ...grid } = table
  const against = beforeLabel ?? ""

  return (
    <div data-slot="page-dashboard" className={cn("@container w-full min-w-0", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6 @2xl:grid-cols-2 @4xl:grid-cols-[minmax(0,1fr)_20rem] @5xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="col-span-full">
          <PageHeader
            title={title}
            description={description}
            actions={
              <>
                {beforeLabel && onCompareChange && (
                  <Label htmlFor={`${id}-compare`} title={t.compareWith(against)} className="me-1 min-h-8 gap-2 max-sm:order-last font-normal text-muted-foreground pointer-coarse:min-h-11">
                    <Switch id={`${id}-compare`} size="sm" checked={compare} onCheckedChange={onCompareChange} />
                    <span className="@2xl:hidden">{t.compare}</span>
                    <span className="hidden @2xl:inline">{t.compareWith(against)}</span>
                  </Label>
                )}
                <DateRange label={t.range} {...rangeOptions} value={dates} onValueChange={setDates} onValueCommitted={onRangeChange} />
                {actions}
              </>
            }
          />
        </div>

        {/* Point at a day in one, and all of them read that day. */}
        <StatRow className="col-span-full @xs:[&>div]:grid-cols-2 @2xl:[&>div]:grid-cols-(--tiles)" style={{ "--tiles": `repeat(${metrics.length}, minmax(0, 1fr))` } as React.CSSProperties}>
          {metrics.map((metric) => (
            <StatTile
              key={metric.key}
              label={metric.label}
              points={(data?.values[metric.key] ?? []).map((value, i) => ({ date: data!.dates[i]!, value }))}
              // The latest day against a usual one of the time before.
              before={before && data!.dates.length ? add(before[metric.key]) / data!.dates.length : undefined}
              beforeLabel={beforeLabel && (data?.dates.length === 1 ? beforeLabel : t.average(beforeLabel))}
              goodWhen={metric.goodWhen}
              format={metric.format}
              loading={figures.status === "loading" || figures.refreshing}
              labels={figures.status === "error" ? { empty: t.notRead } : undefined}
            />
          ))}
        </StatRow>

        <Tasks part={tasks} t={t} className="order-3 @2xl:order-4" />
        <Chart {...{ metrics, figures, before, beforeLabel, onStretch, empty, t }} className="order-4 @2xl:order-3 @2xl:col-span-full @4xl:col-span-1" />
        <Shares {...{ part: shares, title: sharesTitle, format: sharesFormat, picked, onPick, t }} className="order-5 @4xl:order-6" />

        <Area title={tableTitle} note={note} className="order-6 @2xl:col-span-full @4xl:order-5 @4xl:col-span-1">
          {toolbar && <div className="px-1 pb-1.5">{toolbar}</div>}
          <DataView<Row[]> {...rows} isEmpty={false} labels={{ failed: t.rowsFailed }} skeleton={<Lines rows={8} className="h-4" />} className="flex-1 [&>[data-slot=data-view-error]]:min-h-80 [&>[data-slot=data-view-error]]:flex-1 [&>[data-slot=data-view-error]]:justify-center [&>[data-slot=data-view-error]]:border-0 [&>[data-slot=data-view-error]]:bg-card [&>[data-slot=data-view-loading]]:rounded-xl [&>[data-slot=data-view-loading]]:bg-card">
            {(list) => <DataGrid<Row> maxHeight={400} {...grid} label={tableTitle} rows={list} className={cn("p-0 after:hidden dark:[--sheet:var(--card)] dark:[--tray:var(--background)]", gridClass)} />}
          </DataView>
        </Area>
      </div>
    </div>
  )
}

type T = (typeof pageDashboardLabels)["en"]

/** One number over the whole time. Mark a stretch, and the big number is the total of those days. */
function Chart({ metrics, figures, before, beforeLabel, onStretch, empty, t, className }: Pick<PageDashboardProps<never>, "metrics" | "figures" | "beforeLabel" | "onStretch" | "empty"> & { before?: Series; t: T; className: string }) {
  const locale = useLocale(), id = React.useId()
  const [key, setKey] = React.useState(metrics[0]?.key), [marked, setMarked] = React.useState<DateRangeValue | null>(null)
  const metric = metrics.find((one) => one.key === key) ?? metrics[0]!, data = figures.data, dates = data?.dates ?? []
  // A stretch that is not in this time any more is no stretch.
  const from = marked ? dates.indexOf(marked.from) : -1, to = marked ? dates.indexOf(marked.to) : -1, held = from >= 0 && to >= 0
  const total = (series: Series | undefined) => {
    if (!series) return
    const cut = Object.fromEntries(Object.entries(series).map(([name, values]) => [name, held ? values.slice(from, to + 1) : values]))
    return metric.total ? metric.total(cut) : add(cut[metric.key])
  }
  const now = total(data?.values), was = total(before), write = metric.format ?? new Intl.NumberFormat(locale).format
  const way = now === undefined || !was ? 0 : Math.sign(now - was), good = way && metric.goodWhen ? (way > 0) === (metric.goodWhen === "up") : undefined
  const day = (date: string) => writeDay(date, locale).replace("\u2007", "")

  return (
    <section aria-labelledby={id} className={cn("@container relative flex min-w-0 flex-col rounded-2xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-2 ps-3 pe-1">
        <div className="min-w-0">
          <h2 id={id} className="text-sm font-medium wrap-anywhere">{metric.label}<span className="ps-2 font-normal text-muted-foreground">{held ? t.stretch(day(dates[from]!), day(dates[to]!)) : dates.length > 0 && t.days(dates.length)}</span></h2>
          <p className="mt-0.5 flex min-h-8 flex-wrap items-center gap-x-2.5 text-2xl font-semibold tracking-tight">
            {now === undefined ? <span aria-hidden className="text-muted-foreground">—</span> : <Digits text={write(now)} />}
            {was !== undefined && was > 0 && (
              <StatusTag tone={good === undefined ? "neutral" : good ? "success" : "danger"} trend={way ? (way > 0 ? "up" : "down") : undefined} className="font-medium tracking-normal [&>svg:first-child]:hidden [&>svg[data-trend]]:block">
                {new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(Math.abs(now! - was) / was)}
              </StatusTag>
            )}
          </p>
        </div>
        <Segmented size="sm" label={t.metrics} options={metrics.map(({ key, label }) => ({ value: key, label }))} value={metric.key} onValueChange={setKey} className="bg-foreground/5" />
      </div>
      <div className="relative flex flex-1 flex-col">
        <DataView<DashboardFigures> {...figures} isEmpty={(all) => !all.dates.length} empty={<div className={cn(sheet, "grid min-h-72 place-items-center p-6")}>{empty}</div>} labels={{ failed: t.chartFailed }} skeleton={<div className={cn(sheet, "flex h-72 flex-col justify-between px-4 py-6")}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-px w-full" />)}</div>} className="flex-1 [&>[data-slot=data-view-content]]:flex [&>[data-slot=data-view-content]]:flex-1 [&>[data-slot=data-view-error]]:min-h-72 [&>[data-slot=data-view-error]]:flex-1 [&>[data-slot=data-view-error]]:justify-center [&>[data-slot=data-view-error]]:border-0 [&>[data-slot=data-view-error]]:bg-card">
          {(all) => (
            <Fill>
              {(height) => (
                <TrendChart
                  label={metric.label}
                  dates={all.dates}
                  lines={[{ key: metric.key, label: metric.label, values: all.values[metric.key] ?? [], ...(before && { before: before[metric.key] }) }]}
                  beforeLabel={beforeLabel}
                  format={metric.format}
                  height={height}
                  loading={figures.refreshing}
                  onStretch={(next) => { setMarked(next); onStretch?.(next) }}
                  // The name and the number stand above it already.
                  className="rounded-none bg-transparent p-0 ring-0 dark:bg-transparent [&>figcaption]:sr-only"
                />
              )}
            </Fill>
          )}
        </DataView>
        {/* In the line of the legend, which is there while something is compared. */}
        {dates.length > 1 && before && <p aria-hidden className="pointer-events-none absolute end-3 bottom-0 hidden h-7 items-center text-xs text-muted-foreground @xl:flex">{t.hint}</p>}
      </div>
    </section>
  )
}

const LOW = 240
/** As high as the row it stands in, however long the list beside it is. The chart itself never makes the row higher than it has to be. */
function Fill({ children }: { children: (height: number) => React.ReactNode }) {
  const box = React.useRef<HTMLDivElement>(null)
  const [{ height, rest }, setSize] = React.useState({ height: LOW, rest: 88 })
  React.useLayoutEffect(() => {
    const element = box.current!, chart = element.querySelector("figure")!, plot = element.querySelector<HTMLElement>("[data-slot=trend-plot]")!
    const sizes = new ResizeObserver(() => {
      // What stands around the drawing: dates and legend.
      const rest = chart.offsetHeight - plot.offsetHeight, height = Math.max(element.clientHeight - rest, LOW)
      setSize((old) => (old.height === height && old.rest === rest ? old : { height, rest }))
    })
    for (const one of [element, chart]) sizes.observe(one)
    return () => sizes.disconnect()
  }, [])
  return <div ref={box} style={{ minHeight: LOW + rest }} className="relative min-w-0 flex-1"><div className="absolute inset-x-0 top-0">{children(height)}</div></div>
}

const tones = { danger: { Icon: OctagonAlertIcon, ink: "text-destructive" }, warning: { Icon: TriangleAlertIcon, ink: "text-warning" }, info: { Icon: InfoIcon, ink: "text-info" } }

/** Closes the gap that a finished task leaves. It comes with the first tasks, so that those are simply there. */
function Flowing({ box, children }: { box: React.RefObject<HTMLUListElement | null>; children: React.ReactNode }) {
  useFlow(box)
  return <ul ref={box} className="relative divide-y divide-foreground/7">{children}</ul>
}

/** What cannot wait, one below the other. The first button is the loud one: that is where to begin. */
function Tasks({ part, t, className }: { part: DashboardPart<DashboardTask[]>; t: T; className: string }) {
  const [gone, setGone] = React.useState<string[]>([]), [news, setNews] = React.useState(""), [reasons, setReasons] = React.useState<Record<string, string>>({})
  const box = React.useRef<HTMLUListElement>(null), panel = React.useRef<HTMLDivElement>(null)
  const timers = React.useRef(new Set<ReturnType<typeof setTimeout>>())
  React.useEffect(() => { const all = timers.current; return () => all.forEach(clearTimeout) }, [])
  // Once the data has done without it, the same id is something new.
  const present = part.data && gone.filter((id) => part.data!.some((task) => task.id === id))
  if (present && present.length < gone.length) setGone(present)
  const open = part.data?.filter((task) => !gone.includes(task.id)), shown = open?.slice(0, 5) ?? [], rest = (open?.length ?? 0) - shown.length

  const leave = (task: DashboardTask) => {
    setNews(t.handled(task.title))
    // Long enough to see the tick.
    const timer = setTimeout(() => {
      timers.current.delete(timer)
      setGone((all) => [...all, task.id])
    }, still() ? 0 : 700)
    timers.current.add(timer)
  }
  // The task with the keyboard is gone, because it is done or because the data does without it by now, whichever comes first. The next one in line gets the keyboard.
  const held = React.useRef<{ id: string; at: number } | null>(null)
  React.useLayoutEffect(() => {
    const was = held.current
    if (!was || shown.some((task) => task.id === was.id)) return
    held.current = null
    // `data-view` may have caught it for the moment.
    const now = document.activeElement
    if (now !== document.body && !(panel.current?.contains(now) && !now?.closest("li"))) return
    requestAnimationFrame(() => {
      const left = box.current?.querySelectorAll<HTMLElement>("li:not([inert]) :is(button, a)")
      ;(left?.[was.at] ?? left?.[0] ?? panel.current)?.focus()
    })
  })

  return (
    <Area title={t.tasks} note={open && open.length > 0 ? open.length : undefined} className={className}>
      <div
        ref={panel}
        tabIndex={-1}
        onFocus={({ target }) => {
          const row = target.closest<HTMLElement>("li"), at = row ? [...(box.current?.children ?? [])].indexOf(row) : -1
          if (row && at >= 0) held.current = { id: row.dataset.flow!, at }
        }}
        onBlur={() => { held.current = null }}
        className={cn(sheet, "flex flex-col outline-none focus-visible:ring-3 focus-visible:ring-ring/50")}>
        <DataView<DashboardTask[]> {...part} isEmpty={false} labels={{ failed: t.tasksFailed }} skeleton={<Lines rows={5} className="h-10" />} className="flex-1 [&>[data-slot=data-view-content]]:flex-1 [&>[data-slot=data-view-error]]:my-auto">
          {() => shown.length ? (
            <Flowing box={box}>
              {shown.map((task, i) => {
                const { Icon, ink } = tones[task.tone ?? "info"], look = i ? "outline" : "default"
                return (
                  <li key={task.id} data-flow={task.id} className="flex w-full items-center gap-3 px-3 py-3">
                    <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0 self-start", ink)} />
                    <div className="min-w-0 flex-1 leading-snug">
                      <p className="font-medium text-pretty wrap-anywhere">{task.title}</p>
                      {/* What went wrong takes the place of the detail, so the row keeps its height. */}
                      {(reasons[task.id] ?? task.detail) && <p className={cn("mt-0.5 text-xs wrap-anywhere", reasons[task.id] ? "text-destructive" : "text-muted-foreground")}>{reasons[task.id] ?? task.detail}</p>}
                    </div>
                    {task.action ? <AsyncButton size="sm" variant={look} className="min-w-20 shrink-0" labels={{ pending: t.doing, success: t.done, ...(reasons[task.id] && { failed: reasons[task.id] }) }} onError={(error) => setReasons((all) => ({ ...all, ...(error instanceof Error && error.message && { [task.id]: error.message }) }))} action={async () => { await task.action!.run(); leave(task) }}>{task.action.label}</AsyncButton>
                      : task.link && <Button size="sm" variant={look} nativeButton={false} className={cn(touch, "min-w-20 shrink-0")} render={<a href={task.link.href} />}>{task.link.label}</Button>}
                  </li>
                )
              })}
              {rest > 0 && <li className="px-3 py-2.5 text-xs text-muted-foreground">{t.more(rest)}</li>}
            </Flowing>
          ) : (
            <div className="grid h-full min-h-48 place-content-center justify-items-center gap-1 p-6 text-center">
              <span aria-hidden className="mb-2 grid size-10 place-items-center rounded-full bg-success-vivid/12 text-success"><Tick className="size-5" /></span>
              <p className="font-medium">{t.clear}</p>
              <p className="text-xs text-pretty text-muted-foreground">{t.clearNote}</p>
            </div>
          )}
        </DataView>
      </div>
      <LiveRegion message={news} />
    </Area>
  )
}

/** The same total, taken apart. A bar as long as its share lies behind each name. */
function Shares({ part, title, format, picked, onPick, t, className }: { part: DashboardPart<DashboardShare[]>; title: string; format?: (value: number) => string; picked?: string | null; onPick?: (picked: string | null) => void; t: T; className: string }) {
  const locale = useLocale(), [key, setKey] = React.useState<string>()
  const share = part.data?.find((one) => one.key === key) ?? part.data?.[0], items = share?.items ?? []
  const sum = items.reduce((all, item) => all + item.value, 0), most = Math.max(...items.map((item) => item.value), 0)
  const write = format ?? new Intl.NumberFormat(locale).format, percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format
  return (
    <Area title={title} className={className} actions={sum > 0 && part.data!.length > 1 && <Segmented size="sm" label={title} options={part.data!.map(({ key, label }) => ({ value: key, label }))} value={share!.key} onValueChange={(next) => { setKey(next); if (picked) onPick?.(null) }} className="bg-foreground/5" />}>
      <div className={cn(sheet, "flex flex-col")}>
        <DataView<DashboardShare[]> {...part} isEmpty={false} labels={{ failed: t.sharesFailed }} skeleton={<Lines rows={7} className="h-5" />} className="flex-1 [&>[data-slot=data-view-content]]:flex [&>[data-slot=data-view-content]]:flex-1 [&>[data-slot=data-view-content]]:flex-col [&>[data-slot=data-view-error]]:my-auto">
          {() => sum === 0 ? <p className="m-auto grid min-h-40 max-w-60 place-items-center px-4 text-center text-pretty text-muted-foreground">{t.noShares}</p> : (
            <>
              <ul className="flex flex-1 flex-col gap-0.5 p-1.5">
                {items.map((item) => {
                  const name = `${share!.key}:${item.key}`, on = picked === name
                  const inside = (
                    <>
                      <span aria-hidden style={{ width: `calc((100% - 7rem) * ${most ? Math.max(item.value / most, 0.01) : 0})` }} className={cn("absolute inset-y-0.5 start-0 -z-10 rounded-md transition-[width,background-color] duration-300 ease-hf-glide motion-reduce:transition-none", on ? "bg-chart-1/30" : "bg-chart-1/13")} />
                      <span className="min-w-0 flex-1 truncate text-start">{item.label}</span>
                      <span className="font-medium tabular-nums">{write(item.value)}</span>
                      <span className="w-8 text-end text-xs text-muted-foreground tabular-nums">{percent(sum ? item.value / sum : 0)}</span>
                    </>
                  )
                  const look = "relative isolate flex h-9 w-full items-center gap-2 px-2.5 font-normal"
                  return <li key={item.key}>{onPick ? <Button variant="ghost" aria-pressed={on} className={cn(touch, look, "border-0 active:not-aria-[haspopup]:translate-y-0")} onClick={() => onPick(on ? null : name)}>{inside}</Button> : <div className={look}>{inside}</div>}</li>
                })}
              </ul>
              <p className="flex items-center border-t border-foreground/7 py-2.5 px-4 text-sm text-muted-foreground"><span className="flex-1">{t.total}</span><Digits text={write(sum)} className="font-medium text-foreground" /><span className="w-10" /></p>
            </>
          )}
        </DataView>
      </div>
    </Area>
  )
}
```
