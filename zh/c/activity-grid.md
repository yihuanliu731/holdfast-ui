# 活跃热力图 (`activity-grid`)

一年铺成小格子，一天一格，深浅分五级。鼠标指到哪天，哪天轻轻抬起并说出当天的数；点两下或拖过去就选中一段，并算出合计。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/activity-grid
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/activity-grid
```

## 用法

```tsx
import { ActivityGrid } from "@/components/holdfast-ui/activity-grid"

<ActivityGrid label="Deploys" data={[{ date: "2026-12-24", count: 3 }]} today="2026-12-24" value={span} onValueChange={setSpan} onValueCommitted={load} />
```

## 什么时候用

- 看习惯：什么时候在工作、锻炼、写作、上线，什么时候没有。
- 想挑出忙的或闲的几周再细看。

## 什么时候别用

- 要看准数字怎么变化，用 `trend-chart`。
- 在表单里选日期，用 `date-range`。

## 参数

### ActivityGrid

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 数的是什么。画在里面，也是读屏的名字。 |
| `data` | `{ date: string; count: number }[]` |  | 没有的日子按 0 算，顺序无所谓。 |
| `today` | `string` |  | 画到哪一天，写成 `2026-12-24`。组件自己不看时钟，所以服务器和浏览器画得一样。 |
| `weeks` | `number` | `53` | 往回画几周。 |
| `weekStart` | `0 \| 1` | `by language` | 一周从哪天开始：0 是周日，1 是周一。 |
| `levels` | `[number, number, number, number]` | `by rank` | 达到多少次算哪一级深浅。要拿两张图互相比时，请自己设。 |
| `value` | `[from, to] \| null` |  | 自己管理选中的日期时传。 |
| `defaultValue` | `[from, to] \| null` | `null` | 不自己管理时一开始选中的日期。 |
| `onValueChange` | `(value: [from, to] \| null) => void` |  | 每次点击后调用，拖动途中也会。 |
| `onValueCommitted` | `(value: [from, to] \| null) => void` |  | 点击后、拖完松手时、按键结束时调用一次，在这里加载或保存。 |
| `disabled` | `boolean` | `false` | 每天的数还能看，但不能选。 |
| `labels` | `{ count, none, total, days, less, more, hint }` |  | 换掉自带的文字，比如把「3 次」换成「上线 3 次」。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| ← → | 前一周、后一周的同一天。 |
| ↑ ↓ | 前一天、后一天。 |
| Page Up / Page Down | 跳四周。 |
| Home / End | 最早一天，或今天。 |
| Enter / Space | 选中这一天；再选另一天，就选中中间整段。 |
| Shift + arrows | 把选中的范围拉长或缩短。 |
| Escape | 取消选择；拖动途中按下则恢复原来的。 |

## 减少动画时

格子和提示牌直接到位，不滑动。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

-

## 更新记录

- 0.3.0, 2026-12-28: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { cn } from "cn"

import { Roll } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { clamp, useDrag } from "@/lib/holdfast-ui/use-drag"

export const activityGridLabels = {
  en: {
    count: (n: number) => (n === 1 ? "1 time" : `${n.toLocaleString("en")} times`),
    none: "nothing",
    total: (count: string) => `${count} in this time`,
    days: (n: number) => (n === 1 ? "1 day" : `${n} days`),
    less: "Less",
    more: "More",
    hint: "Click a day, or drag over several",
  },
  zh: {
    count: (n: number) => `${n.toLocaleString("en")} 次`,
    none: "没有",
    total: (count: string) => `这段时间共 ${count}`,
    days: (n: number) => `${n} 天`,
    less: "少",
    more: "多",
    hint: "点一天，或者拖过几天",
  },
}

export interface ActivityDay {
  /** `2026-12-24` */
  date: string
  count: number
}
export type ActivitySpan = [from: string, to: string]

export interface ActivityGridProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Stands above the days, and is the name for screen readers. */
  label?: string
  /** Days that are missing count as 0. The order does not matter. */
  data: ActivityDay[]
  /** The last day that is drawn, `2026-12-24`. The grid never asks the clock, so server and browser agree. */
  today: string
  weeks?: number
  /** 0 is Sunday, 1 is Monday. */
  weekStart?: 0 | 1
  /** From how many on a day gets the second, third, fourth and fifth shade. Without it, by rank: the busiest days of this very grid get the full shade. */
  levels?: [number, number, number, number]
  value?: ActivitySpan | null
  defaultValue?: ActivitySpan | null
  /** The days between two clicks, or under a drag; `null` when nothing is chosen. */
  onValueChange?: (value: ActivitySpan | null) => void
  /** Once, after a click, when the hand lets go or a key has done its work. Load or save here. */
  onValueCommitted?: (value: ActivitySpan | null) => void
  /** The days can still be read, but not chosen. */
  disabled?: boolean
  labels?: Partial<(typeof activityGridLabels)["en"]>
}

const DAY = 86400000
const GAP = 4
const ms = (date: string) => Date.parse(`${date}T00:00Z`)
const iso = (time: number) => new Date(time).toISOString().slice(0, 10)
// One hue, from a breath to full: over a light ground it gets darker, over a dark one brighter.
const shades = ["bg-foreground/6", "bg-chart-2/25", "bg-chart-2/50", "bg-chart-2/75", "bg-chart-2"]

export function ActivityGrid({ label, data, today, weeks = 53, weekStart, levels, value: controlled, defaultValue = null, onValueChange, onValueCommitted, disabled = false, labels, className, "aria-label": ariaLabel, ref, ...props }: ActivityGridProps) {
  const t = useLabels(activityGridLabels, labels), locale = useLocale()
  const starts = weekStart ?? (locale === "zh" ? 1 : 0)
  const [own, setOwn] = React.useState<ActivitySpan | null>(defaultValue)
  const value = controlled === undefined ? own : controlled
  /** A first click, waiting for the second, for as long as it is still chosen. */
  const [first, setOpen] = React.useState<string | null>(null)
  const open = value?.includes(first!) ? first : null
  const [focused, setFocused] = React.useState<number>()
  const [told, setTold] = React.useState({ at: -1, on: false, slide: false })
  const root = React.useRef<HTMLDivElement>(null)
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => root.current!, [])
  const scroller = React.useRef<HTMLDivElement>(null)
  const grid = React.useRef<HTMLDivElement>(null)
  const tip = React.useRef<HTMLDivElement>(null)
  const lifted = React.useRef<HTMLElement>(null)
  const [held, setHeld] = React.useState(false)
  /** What was chosen when the drag began. */
  const origin = React.useRef<ActivitySpan | null>(null)
  /** What was chosen before the hand or a key changed it. `undefined`: nobody has, so there is nothing to save. */
  const before = React.useRef<ActivitySpan | null>(undefined)
  const [finished, finish] = React.useReducer((n: number) => n + 1, 0)
  /** After Escape the mouse is still down; letting go of it is not a click. */
  const dropped = React.useRef(false)

  const names = React.useMemo(() => {
    const make = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
    return { day: make({ month: "short", day: "numeric", weekday: "short" }), plain: make({ month: "short", day: "numeric" }), full: make({ dateStyle: "full" }), month: make({ month: "short" }), week: make({ weekday: "short" }) }
  }, [locale])

  const { days, blank, columns, total } = React.useMemo(() => {
    const counts = new Map(data.map((d) => [d.date, d.count]))
    const end = ms(today), blank = 6 - ((new Date(end).getUTCDay() - starts + 7) % 7), size = weeks * 7 - blank
    const days = Array.from({ length: size }, (_, i) => {
      const time = end - (size - 1 - i) * DAY
      return { time, date: iso(time), count: counts.get(iso(time)) ?? 0 }
    })
    // By rank, not by size: one wild day would make all the others look alike.
    const some = days.map((d) => d.count).filter((n) => n > 0).sort((a, b) => a - b)
    const from = levels ?? [1, ...[0.3, 0.6, 0.85].map((q) => some[Math.floor(q * some.length)] ?? Infinity)]
    // The month is written over the first full week in it, and only where the next one leaves room.
    const columns = Array.from({ length: weeks }, (_, w) => {
      const first = new Date(days[w * 7]!.time)
      return first.getUTCDate() <= 7 && w < weeks - 1 ? names.month.format(first) : ""
    })
    return { days: days.map((d) => ({ ...d, level: from.filter((n) => d.count >= n).length })), blank, columns, total: some.reduce((sum, n) => sum + n, 0) }
  }, [data, today, weeks, starts, levels, names])

  const last = days.length - 1
  const place = new Map(days.map((d, i) => [d.date, i]))
  const span = value ? [clamp(place.get(value[0]) ?? 0, 0, last), clamp(place.get(value[1]) ?? last, 0, last)] as const : null
  const between = ([a, b]: readonly [number, number]) => (a === b ? names.plain.format(days[a]!.time) : `${names.plain.format(days[a]!.time)} – ${names.plain.format(days[b]!.time)}`)
  const inside = span && days.slice(span[0], span[1] + 1)
  const chosen = inside && `${between(span)} (${t.days(inside.length)}), ${t.count(inside.reduce((sum, d) => sum + d.count, 0))}`

  const choose = (next: ActivitySpan | null) => {
    if (before.current === undefined) before.current = value
    setOwn(next)
    onValueChange?.(next)
  }
  const commit = () => { if (before.current !== undefined) finish() }
  // After the redraw: what is saved is what the parent has made of it.
  React.useLayoutEffect(() => {
    const was = before.current
    before.current = undefined
    if (was !== undefined && String(was) !== String(value)) onValueCommitted?.(value)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when something is finished
  }, [finished])
  const ordered = (a: number, b: number): ActivitySpan => [days[Math.min(a, b)]!.date, days[Math.max(a, b)]!.date]
  const click = (i: number, extend = false) => {
    const date = days[i]!.date, from = extend ? (open ?? value?.[0]) : open
    if (from && from !== date) {
      setOpen(null)
      choose(ordered(place.get(from) ?? i, i))
    } else if (value?.[0] === date && value[1] === date) {
      setOpen(null)
      choose(null)
    } else {
      setOpen(date)
      choose([date, date])
    }
    commit()
  }

  const cellOf = (i: number) => grid.current?.querySelector<HTMLElement>(`[data-i="${i}"]`)
  // Straight on the elements: a mouse crosses dozens of days in a second, and there are hundreds of them.
  const point = (i: number | null) => {
    const cell = i === null ? null : cellOf(i)
    if (lifted.current === (cell ?? null)) return
    delete lifted.current?.dataset.at
    if (cell) cell.dataset.at = ""
    lifted.current = cell ?? null
    for (const name of root.current!.querySelectorAll<HTMLElement>("[data-row],[data-column]")) {
      const { row, column } = name.dataset
      name.toggleAttribute("data-on", i !== null && (row !== undefined ? Number(row) === i % 7 : Number(column) <= Math.floor(i / 7) && (Number(name.dataset.until) < 0 || Number(name.dataset.until) > Math.floor(i / 7))))
    }
    setTold((old) => (i === null ? { ...old, on: false } : { at: i, on: true, slide: old.on }))
  }
  /** Where the first cell begins, and how far it is to the next. Measured on the rows, because a lifted cell is bigger. */
  const frame = () => {
    const box = grid.current!.getBoundingClientRect(), row = grid.current!.querySelector("[data-cells]")!.getBoundingClientRect()
    return { left: row.left, top: box.top, x: (row.width + GAP) / weeks, y: (box.height + GAP) / 7 }
  }
  /** The day at a place. Between two of them is still one of them, so nothing flickers. */
  const under = (x: number, y: number, inside = false) => {
    const { left, top, ...pitch } = frame()
    let w = Math.floor((x - left) / pitch.x), d = Math.floor((y - top) / pitch.y)
    if (inside) [w, d] = [clamp(w, 0, weeks - 1), clamp(d, 0, 6)]
    const i = w * 7 + d
    return w < 0 || w >= weeks || d < 0 || d > 6 ? null : i <= last ? i : inside ? last : null
  }
  React.useLayoutEffect(() => {
    const home = root.current?.getBoundingClientRect(), own = tip.current
    if (!home || !own || !told.on) return
    const { left, top, ...pitch } = frame(), x = left + Math.floor(told.at / 7) * pitch.x + (pitch.x - GAP) / 2 - home.left
    own.style.translate = `${clamp(x - own.offsetWidth / 2, 4, Math.max(home.width - own.offsetWidth - 4, 4))}px ${top + (told.at % 7) * pitch.y - home.top - own.offsetHeight - 7}px`
  })

  // A narrow screen begins with the newest days.
  React.useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [weeks, today])

  const drag = useDrag({
    threshold: 4,
    disabled,
    onStart: ({ x, y, dx, dy }, event) => {
      const from = event.pointerType === "touch" ? null : under(x - dx, y - dy)
      if (from === null) return false
      origin.current = value
      setHeld(true)
      setOpen(null)
      setFocused(from)
      choose([days[from]!.date, days[from]!.date])
    },
    onMove: ({ x, y, dx, dy }) => {
      const from = under(x - dx, y - dy), to = under(x, y, true)!
      if (from === null) return
      const next = ordered(from, to)
      if (next.join() !== value?.join()) choose(next)
    },
    onEnd: (_, cancelled) => {
      setHeld(false)
      dropped.current = cancelled
      if (cancelled) choose(origin.current)
      commit()
    },
  })

  const active = focused ?? span?.[1] ?? last
  const onKeyDown = (event: React.KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, PageUp: -28, PageDown: 28, Home: -Infinity, End: Infinity }
    const step = steps[event.key]
    if (step !== undefined) {
      event.preventDefault()
      const next = clamp(active + step, 0, last)
      setFocused(next)
      cellOf(next)?.focus()
      if (event.shiftKey && next !== active && !disabled) {
        const from = open ?? (span ? days[active === span[0] ? span[1] : span[0]]!.date : days[active]!.date)
        setOpen(from)
        choose(ordered(place.get(from)!, next))
      }
    } else if (disabled) {
      return
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      if (!event.repeat) click(active, event.shiftKey)
    } else if (event.key === "Escape" && value) {
      event.stopPropagation()
      setOpen(null)
      choose(null)
      commit()
    }
  }

  const shown = days[told.at]
  // Kept as it is while the mouse only passes over it.
  const from = span?.[0], to = span?.[1]
  const rows = React.useMemo(() => Array.from({ length: 7 }, (_, d) => {
    const weekday = new Date(days[d]!.time)
    return (
      <div key={d} role="row" className="flex">
        {/* Stays at the edge when the grid is scrolled. Every other day is written; the rest say so when they are meant. */}
        <span role="rowheader" data-row={d} className={cn("sticky left-0 z-20 flex w-8 shrink-0 items-center bg-card text-xs leading-none text-muted-foreground transition-colors duration-150 after:absolute after:-inset-y-1 after:left-[calc(100%-1px)] after:hidden after:w-3 after:bg-linear-to-r after:from-card after:to-transparent group-data-scrolled/scroll:after:block data-on:text-foreground motion-reduce:transition-none", weekday.getUTCDay() % 2 === 0 && "text-transparent")}>{names.week.format(weekday)}</span>
        <div role="none" data-cells style={{ gridTemplateColumns: `repeat(${weeks}, minmax(var(--cell, 9px), 1fr))` }} className="grid flex-1 gap-1">
          {Array.from({ length: weeks - (d > 6 - blank ? 1 : 0) }, (_, w) => {
            const i = w * 7 + d, day = days[i]!, picked = from !== undefined && i >= from && i <= to!
            return (
              <div
                key={w}
                role="gridcell"
                data-i={i}
                tabIndex={i === active ? 0 : -1}
                aria-selected={picked}
                aria-label={`${names.full.format(day.time)}: ${day.count ? t.count(day.count) : t.none}`}
                className={cn(
                  "relative aspect-square rounded-[24%] outline-none transition-[scale,opacity,box-shadow] duration-300 ease-hf-glide focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring data-at:z-10 data-at:scale-140 data-at:shadow-md data-at:ring-2 data-at:ring-card data-at:duration-75 motion-reduce:transition-none",
                  shades[day.level],
                  from !== undefined && !picked && "opacity-35 data-at:opacity-100"
                )}
              />
            )
          })}
        </div>
      </div>
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the words change with the language, and names do too
  }), [days, blank, weeks, names, from, to, active])

  return (
    <div ref={root} data-slot="activity-grid" {...props} className={cn("relative w-full min-w-0 rounded-2xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10", className)}>
      <div className="rounded-xl bg-card pt-3 pb-2 shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-4 text-sm">
          <span className="min-w-0 font-medium wrap-anywhere">{label}</span>
          <span dir="auto" className="text-xs text-muted-foreground tabular-nums">{held ? chosen : <Roll text={chosen ?? t.total(t.count(total))} />}</span>
        </div>
        {/* Time runs from left to right, also on a page that does not. */}
        <div ref={scroller} dir="ltr" onScroll={(event) => event.currentTarget.toggleAttribute("data-scrolled", event.currentTarget.scrollLeft > 1)} className={cn("group/scroll mx-4 mt-3 -mr-px overflow-x-auto overflow-y-hidden pr-4 pb-2 [scrollbar-width:thin] pointer-coarse:[--cell:18px]", disabled && "cursor-not-allowed opacity-70")}>
          <div className="min-w-max">
            <div aria-hidden className="flex h-5 text-xs leading-none text-muted-foreground">
              <span className="sticky left-0 z-20 w-8 shrink-0 bg-card after:absolute after:inset-y-0 after:left-[calc(100%-1px)] after:hidden after:w-3 after:bg-linear-to-r after:from-card after:to-transparent group-data-scrolled/scroll:after:block" />
              <div className="relative flex-1">{columns.map((name, w) => name && <span key={w} data-column={w} data-until={columns.findIndex((n, i) => n && i > w)} style={{ left: `${(w / weeks) * 100}%` }} className="absolute top-0.5 whitespace-nowrap transition-colors duration-150 data-on:text-foreground motion-reduce:transition-none">{name}</span>)}</div>
            </div>
            {/* holdfast-ui-ignore H10: the cells take the focus, and Enter and Space do the same */}
            <div
              ref={grid}
              role="grid"
              aria-label={ariaLabel ?? label}
              aria-multiselectable
              aria-disabled={disabled || undefined}
              className="flex min-w-full flex-col gap-1 select-none"
              onPointerDown={(event) => { dropped.current = false; point(under(event.clientX, event.clientY)); drag.onPointerDown(event) }}
              onKeyDown={onKeyDown}
              onKeyUp={() => { if (!held) commit() }}
              onFocus={(event) => { const { i } = (event.target as HTMLElement).dataset; if (i && event.target.matches(":focus-visible")) point(Number(i)) }}
              onBlur={(event) => { point(null); if (!held && !event.currentTarget.contains(event.relatedTarget)) commit() }}
              onPointerMove={(event) => point(under(event.clientX, event.clientY))}
              onPointerLeave={() => point(null)}
              onClick={(event) => {
                // A screen reader presses the day itself, and not a place.
                const i = event.detail ? under(event.clientX, event.clientY) : Number((event.target as HTMLElement).dataset.i ?? NaN)
                if (disabled || i === null || Number.isNaN(i) || dropped.current) return
                setFocused(i)
                click(i, event.shiftKey)
              }}
            >
              {rows}
            </div>
          </div>
        </div>
      </div>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 px-4 text-xs text-muted-foreground">
        <span className={cn(disabled && "invisible")}>{t.hint}</span>
        <span aria-hidden className="flex items-center gap-1.5">{t.less}<span className="flex gap-1">{shades.map((shade) => <span key={shade} className={cn("size-2.5 rounded-[24%]", shade)} />)}</span>{t.more}</span>
      </div>
      <div ref={tip} aria-hidden dir="auto" data-slot="activity-tip" className={cn("pointer-events-none absolute top-0 left-0 z-20 rounded-md bg-foreground px-2.5 py-1 text-xs whitespace-nowrap text-background tabular-nums shadow-md transition-opacity duration-150 motion-reduce:transition-none", told.slide && "transition-[translate,opacity] ease-out", !told.on && "opacity-0")}>
        {shown && <>{names.day.format(shown.time)} <span className="opacity-70">{shown.count ? t.count(shown.count) : t.none}</span></>}
      </div>
      <LiveRegion message={chosen && !held ? chosen : ""} />
    </div>
  )
}
```
