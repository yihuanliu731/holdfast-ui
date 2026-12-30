# Date range (`date-range`)

A calendar in which the range is one ribbon running through the weeks. Click twice, drag across the days, take hold of an end, pick a common range, or type the dates.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/date-range
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/date-range
```

## Use

```tsx
import { DateRange } from "@/components/holdfast-ui/date-range"

<DateRange label="Orders from" defaultValue={{ from: "2026-12-01", to: "2026-12-24" }} onValueCommitted={load} />
```

## When to use it

- Filtering a report or a list by time.
- Bookings and time off, where some days cannot be chosen.
- `DateRangeCalendar` puts the same calendar into the page, without a popup.

## When to use something else

- A date everybody knows by heart, such as a birthday. Three plain fields are quicker.
- Only a handful of fixed periods and nothing in between. Use `segmented`.

## Props

### DateRange

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | Says what the dates are for. Not drawn, but read out before them. |
| `mode` | `"range" \| "single"` | `"range"` | `single` picks one day: `from` and `to` are the same. |
| `value` | `{ from: string; to: string } \| null` |  | The range, when you keep it yourself. Both days belong to it, written as `2026-12-24`. A time behind it is left out, and what is no date counts as `null`. |
| `defaultValue` | `{ from: string; to: string } \| null` | `null` | Where it starts otherwise. |
| `onValueChange` | `(value) => void` |  | On every change, also in the middle of a drag. |
| `onValueCommitted` | `(value) => void` |  | Once, when both ends are placed, with what `value` has become by then. Load or save here. |
| `today` | `string` | `the visitor's own day` | The day that is marked, and that the common ranges count from. |
| `min` | `string` |  | The first day that can be picked. |
| `max` | `string` |  | The last day that can be picked. |
| `isDisabled` | `(day: string) => boolean` |  | Days that cannot be an end. A range may still reach across them. |
| `weekStartsOn` | `0 \| 1` | `1` | 0 is Sunday, 1 is Monday. |
| `presets` | `{ label: string; range: (today) => value }[]` |  | Replaces the common ranges. `[]` leaves them out. |
| `months` | `1 \| 2` |  | How many months side by side. Left out, it follows the room there is. |
| `name` | `string` |  | Sends both days with a form under this one name, the first one first: `data.getAll(name)`. With `single` it is one. |
| `labels` | `Partial<typeof dateRangeLabels.en>` |  | Replace the built-in texts. |
| `className` | `string` |  | For the outer element. |
| `disabled` | `boolean` | `false` | Cannot be opened or typed into, and is not sent with a form. |
| `id` | `string` |  | For the first date, so that a label can point to it. `form-row` sets it. |
| `aria-label` | `string` |  | The same as `label`. |
| `aria-describedby` | `string` |  | The id of a hint or an error. `form-row` sets it. |
| `aria-invalid` | `boolean` |  | Marks the dates as wrong. `form-row` sets it. |
| `aria-required` | `boolean` |  | Says that the dates are needed. `form-row` sets it. |

### DateRangeCalendar

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | Says what the dates are for. Not drawn, but read out before them. |
| `mode` | `"range" \| "single"` | `"range"` | `single` picks one day: `from` and `to` are the same. |
| `value` | `{ from: string; to: string } \| null` |  | The range, when you keep it yourself. Both days belong to it, written as `2026-12-24`. A time behind it is left out, and what is no date counts as `null`. |
| `defaultValue` | `{ from: string; to: string } \| null` | `null` | Where it starts otherwise. |
| `onValueChange` | `(value) => void` |  | On every change, also in the middle of a drag. |
| `onValueCommitted` | `(value) => void` |  | Once, when both ends are placed, with what `value` has become by then. Load or save here. |
| `today` | `string` | `the visitor's own day` | The day that is marked, and that the common ranges count from. |
| `min` | `string` |  | The first day that can be picked. |
| `max` | `string` |  | The last day that can be picked. |
| `isDisabled` | `(day: string) => boolean` |  | Days that cannot be an end. A range may still reach across them. |
| `weekStartsOn` | `0 \| 1` | `1` | 0 is Sunday, 1 is Monday. |
| `presets` | `{ label: string; range: (today) => value }[]` |  | Replaces the common ranges. `[]` leaves them out. |
| `months` | `1 \| 2` |  | How many months side by side. Left out, it follows the room there is. |
| `name` | `string` |  | Sends both days with a form under this one name, the first one first: `data.getAll(name)`. With `single` it is one. |
| `labels` | `Partial<typeof dateRangeLabels.en>` |  | Replace the built-in texts. |
| `className` | `string` |  | For the outer element. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ← → ↑ ↓ | One day, or one week. In a date field, ↑ ↓ move it by a day, and the other date along with it when it is in the way. |
| Home / End | To the start or the end of the week. |
| Page Up / Page Down | One month. With Shift, one year. |
| Enter / Space | Places one end, then the other. |
| Escape | During a drag, or with one end placed: back to the range before. |

## Reduced motion

The ribbon, the months and the digits change at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `input`
- shadcn/ui `popover`
- holdfast-ui `adaptive-dialog`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { AdaptiveDialog } from "@/components/holdfast-ui/adaptive-dialog"
import { byKeys, Glide, Roll, still } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, motion, touch } from "@/lib/holdfast-ui/motion"
import { clamp, useDrag, type Drag } from "@/lib/holdfast-ui/use-drag"
import { useMediaQuery } from "@/lib/holdfast-ui/use-media-query"

export const dateRangeLabels = {
  en: {
    title: "Pick dates", open: "Open the calendar", from: "Start date", to: "End date", date: "Date", empty: "Pick dates", done: "Done",
    previous: "Previous month", next: "Next month", presets: "Common ranges",
    days: (n: number) => (n === 1 ? "1 day" : `${n} days`), start: "start", end: "end", now: "today",
    half: (day: string) => `${day}. Now pick the other end.`, wrong: "Not a date that can be picked",
    today: "Today", yesterday: "Yesterday", last7: "Last 7 days", last30: "Last 30 days", thisMonth: "This month", lastMonth: "Last month", thisYear: "This year",
  },
  zh: {
    title: "选择日期", open: "打开日历", from: "开始日期", to: "结束日期", date: "日期", empty: "选择日期", done: "完成",
    previous: "上个月", next: "下个月", presets: "常用区间",
    days: (n: number) => `${n} 天`, start: "开始", end: "结束", now: "今天",
    half: (day: string) => `${day}，再选另一头`, wrong: "这个日期选不了",
    today: "今天", yesterday: "昨天", last7: "最近 7 天", last30: "最近 30 天", thisMonth: "本月", lastMonth: "上个月", thisYear: "今年",
  },
}

/** Both days belong to it. Written as `2026-12-24`, so no time zone can move them. */
export interface DateRangeValue { from: string; to: string }
export interface DateRangePreset { label: string; range: (today: string) => DateRangeValue }

export interface DateRangeCalendarProps {
  /** Says what the dates are for. Read out before them, not drawn. */
  label?: string
  /** `single` picks one day: `from` and `to` are the same. */
  mode?: "range" | "single"
  /** What is no date counts as `null`, and a time behind a date is left out. */
  value?: DateRangeValue | null
  defaultValue?: DateRangeValue | null
  /** On every change, also in the middle of a drag. */
  onValueChange?: (value: DateRangeValue) => void
  /** Once, when both ends are placed, with what `value` has become by then. Load or save here. */
  onValueCommitted?: (value: DateRangeValue) => void
  /** The visitor's own day, unless you know better: `2026-12-24`. */
  today?: string
  min?: string
  max?: string
  /** Days that cannot be an end. A range may still reach across them. */
  isDisabled?: (day: string) => boolean
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1
  /** Replaces the list on the left. `[]` leaves it out. */
  presets?: DateRangePreset[]
  /** How many months side by side. Left out, it follows the room there is. */
  months?: 1 | 2
  /** Sends both days with a form under this name, the first one first. With `single` it is one. */
  name?: string
  labels?: Partial<(typeof dateRangeLabels)["en"]>
  className?: string
}

export interface DateRangeProps extends DateRangeCalendarProps {
  disabled?: boolean
  /** For the first date, so that a label can point to it. */
  id?: string
  "aria-label"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
  "aria-required"?: boolean
}

/* Days are whole numbers in here, counted from 1 January 1970, and months are too. */
const DAY = 864e5
const toIso = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)
const toDay = (iso?: string | null) => {
  const date = /^\d{4}-\d\d-\d\d(?=$|[T ])/.exec(iso ?? "")?.[0], day = Date.parse(`${date}T00:00:00Z`) / DAY
  // Some browsers quietly turn 31 February into 3 March.
  return Number.isNaN(day) || toIso(day) !== date ? undefined : day
}
/** Both ends, the earlier one first. */
type Days = readonly [number, number]
const span = (a: number, b: number): Days => [Math.min(a, b), Math.max(a, b)]
const alike = (a?: Days, b?: Days) => a?.[0] === b?.[0] && a?.[1] === b?.[1]
/** Half a range is none. */
const toDays = (value: DateRangeValue | null | undefined, mode: string) => {
  const to = toDay(value?.to), from = mode === "single" ? to : toDay(value?.from)
  return from === undefined || to === undefined ? undefined : span(from, to)
}
const toValue = ([from, to]: Days): DateRangeValue => ({ from: toIso(from), to: toIso(to) })
const monthOf = (day: number) => { const d = new Date(day * DAY); return d.getUTCFullYear() * 12 + d.getUTCMonth() }
const firstOf = (month: number) => Date.UTC(Math.floor(month / 12), month % 12, 1) / DAY
const weekStart = (day: number, starts: number) => day - ((day + 4 - starts) % 7 + 7) % 7
const addMonths = (day: number, n: number) => { const month = monthOf(day) + n; return Math.min(firstOf(month) + day - firstOf(monthOf(day)), firstOf(month + 1) - 1) }
const thisDay = () => { const d = new Date(); return toIso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY) }
const never = () => () => {}
const fromRight = (element: Element) => getComputedStyle(element).direction === "rtl"

/** What is on the screen. Whoever only listens for the end of it (`onValueCommitted`) hands down the old value until then, so on the way there the choice is kept here. */
function useShown(given: DateRangeValue | null | undefined, first: DateRangeValue | null, told: boolean) {
  const [state, setState] = React.useState(given ?? first), key = JSON.stringify(given), [last, setLast] = React.useState(key)
  if (key !== last) {
    setLast(key)
    if (given !== undefined) setState(given)
  }
  return [given === undefined || !told ? state : given, setState] as const
}

/** Runs `then` once a change has been taken in. What the parent has made of it counts, not what was asked for. */
function useAfter(then: () => void) {
  const [turn, next] = React.useReducer((n: number) => n + 1, 0)
  const done = React.useRef(0)
  const run = React.useEffectEvent(then)
  React.useEffect(() => {
    if (turn === done.current) return
    done.current = turn
    run()
  }, [turn])
  return next
}

function useDates() {
  const locale = useLocale() === "zh" ? "zh-CN" : "en-US"
  return React.useMemo(() => {
    const write = (options: Intl.DateTimeFormatOptions) => { const format = new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }); return (day: number) => format.format(day * DAY) }
    const near = write({ month: "short", day: "numeric" }), far = write({ year: "numeric", month: "short", day: "numeric" })
    return { month: write({ year: "numeric", month: "long" }), full: write({ dateStyle: "full" }), letter: write({ weekday: "narrow" }), short: (day: number, today?: number) => (today !== undefined && monthOf(day) - (monthOf(day) % 12) === monthOf(today) - (monthOf(today) % 12) ? near : far)(day) }
  }, [locale])
}

/** Reads what people really type: 12/24, 2026-12-24, 20261224, 24 Dec, 12月24日, or only 24. */
function readDay(text: string, near: number) {
  const name = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].findIndex((m) => text.toLowerCase().includes(m))
  let n = (/^\s*\d{8}\s*$/.test(text) ? text.trim().replace(/(....)(..)(..)/, "$1 $2 $3") : text).match(/\d+/g)?.map(Number) ?? []
  const year = Math.floor(monthOf(near) / 12)
  if (name >= 0) n = [n.find((x) => x > 31) ?? year, name + 1, n.find((x) => x <= 31) ?? 1]
  else if (n.length === 1) n = [year, (monthOf(near) % 12) + 1, n[0]!]
  else if (n.length === 2) n = [year, ...n]
  // 12/24/2026, and 24.12.2026, where the first cannot be a month.
  else if (n.length === 3 && n[0]! <= 31) n = n[0]! > 12 ? [n[2]!, n[1]!, n[0]!] : [n[2]!, n[0]!, n[1]!]
  if (n.length !== 3) return
  const [y, m, d] = [n[0]! < 100 ? n[0]! + 2000 : n[0]!, n[1]!, n[2]!], day = Date.UTC(y, m - 1, d) / DAY
  // 31 February would quietly become 3 March.
  return m >= 1 && m <= 12 && monthOf(day) === y * 12 + m - 1 ? day : undefined
}

const A = "--hf-range-a", B = "--hf-range-b"
/** Two numbers that CSS can count through. Where a browser cannot, the band is simply there. */
function learnToCount() {
  for (const name of [A, B]) try { CSS.registerProperty({ name, syntax: "<number>", inherits: true, initialValue: "0" }) } catch { /* Known already, or never. */ }
}

/*
 * The band is one ribbon that runs through all weeks. Its ends are two numbers, and each
 * week shows the piece that falls into it, from `--lo` to `--hi`. So it is enough to move
 * the numbers: it runs out at the end of a week and comes in at the start of the next.
 */
const piece = {
  insetInlineStart: `calc((clamp(var(--lo), var(${A}), var(--hi)) - var(--s)) / 7 * 100%)`,
  insetInlineEnd: `calc((var(--s) + 7 - clamp(var(--lo), var(${B}), var(--hi))) / 7 * 100%)`,
  // Round where it ends, nearly straight where it only goes on in the next week.
  "--l": `calc(4px + (var(--radius) - 4px) * clamp(0, (var(${A}) - var(--lo)) * 4 + 1, 1))`,
  "--r": `calc(4px + (var(--radius) - 4px) * clamp(0, (var(--hi) - var(${B})) * 4 + 1, 1))`,
  borderStartStartRadius: "var(--l)", borderEndStartRadius: "var(--l)", borderStartEndRadius: "var(--r)", borderEndEndRadius: "var(--r)",
} as React.CSSProperties
const end = (at: string) => ({ insetInlineStart: `calc((${at} - var(--s)) / 7 * 100%)`, opacity: `calc(1 - max(0, var(--lo) - ${at}, ${at} - var(--hi) + 1) * 3)` })
const ends = [end(`var(${A})`), end(`(var(${B}) - 1)`)]

type Pick = { anchor: number; at: number; hand?: boolean }

function Calendar({ label, mode = "range", value: controlled, defaultValue = null, onValueChange, onValueCommitted, today: given, min, max, isDisabled, weekStartsOn = 1, presets, months, name, labels, className, frame = "tray" }: DateRangeCalendarProps & { frame?: "tray" | "popover" | "dialog" }) {
  const t = useLabels(dateRangeLabels, labels), dates = useDates()
  const wrap = React.useRef<HTMLDivElement>(null)
  const track = React.useRef<HTMLDivElement>(null)
  const seen = React.useRef<number>(null)
  const goto = React.useRef<number>(null)

  // Only a browser knows the visitor's day and the room there is. Both are right before anything is painted.
  const own = React.useSyncExternalStore(never, thisDay, () => undefined)
  const room = React.useSyncExternalStore(
    React.useCallback((notify) => { const watch = new ResizeObserver(notify); watch.observe(wrap.current!); return () => watch.disconnect() }, []),
    () => { const width = wrap.current?.clientWidth ?? 999; return width < 430 ? 0 : width < 700 ? 1 : 2 }, () => 2)
  const count = months ?? (room < 2 ? 1 : 2), beside = frame === "popover" || (frame === "tray" && room > 0)
  const now = toDay(given) ?? toDay(own)

  const [value, setState] = useShown(controlled, defaultValue, !!onValueChange), held = toDays(value, mode)
  const [pick, showPick] = React.useState<Pick | null>(null)
  // A quick hand moves and lets go before anything is drawn again, so what counts is kept here as well.
  const live = React.useRef<Pick | null>(null)
  /** What Escape goes back to, and what the parent has been told since. */
  const undo = React.useRef<{ value: DateRangeValue | null; view: number; sent?: Days }>({ value: null, view: 0 })
  const setPick = (next: Pick | null) => { live.current = next; showPick(next) }
  const from = pick ? Math.min(pick.anchor, pick.at) : held?.[0], to = pick ? Math.max(pick.anchor, pick.at) : held?.[1]
  const [pinned, setView] = React.useState(from === undefined ? undefined : monthOf(from))
  const [focus, setFocus] = React.useState<number>()
  const [sliding, setSliding] = React.useState(false)
  const [said, setSaid] = React.useState("")
  const low = toDay(min) ?? -Infinity, high = toDay(max) ?? Infinity

  const fits = (month: number) => Math.max(low === -Infinity ? low : monthOf(low), high === Infinity ? month : Math.min(month, monthOf(high) - count + 1))
  const view = fits(pinned ?? monthOf(now ?? 20454))
  const last = firstOf(view + count) - 1

  // The first range is simply there. After that the ribbon runs: close to the hand while one is on it, in one sweep otherwise.
  const [before, setBefore] = React.useState({ from, to, pace: "" as "" | "near" | "far", fresh: false })
  if (before.from !== from || before.to !== to) {
    // Set from outside, to somewhere that cannot be seen: go there.
    if (!pick && from !== undefined && (from > last || to! < firstOf(view))) setView(monthOf(from))
    setBefore({ from, to, pace: before.from === undefined || from === undefined ? "" : pick ? "near" : "far", fresh: before.from === undefined })
  }

  React.useLayoutEffect(learnToCount, [])
  React.useLayoutEffect(() => {
    const strip = track.current, trip = view - (seen.current ?? view)
    seen.current = view
    if (!strip || !trip || still()) return
    if (byKeys()) {
      for (const old of strip.getAnimations()) if (!(old instanceof CSSTransition)) old.cancel()
      return
    }
    const slot = (strip.offsetWidth + 24) / count
    const way = fromRight(strip) ? -trip : trip
    // From wherever it is by now: turning pages quickly never waits and never jumps.
    const under = strip.getBoundingClientRect().left - strip.parentElement!.getBoundingClientRect().left - strip.offsetLeft
    for (const old of strip.getAnimations()) if (!(old instanceof CSSTransition)) old.cancel()
    strip.animate([{ translate: `${clamp(under + way * slot, -2 * slot, 2 * slot)}px 0` }, { translate: "0 0" }], { duration: 420, easing: ease.glide }).finished.then(() => setSliding(false), () => {})
  }, [view, count])
  React.useLayoutEffect(() => {
    if (goto.current === null) return
    track.current?.querySelector<HTMLElement>(`[data-day="${goto.current}"]`)?.focus({ preventScroll: true })
    goto.current = null
  })

  const show = (month: number) => {
    if (fits(month) === view) return
    setView(fits(month))
    setSliding(!still() && !byKeys())
  }
  const reveal = (a: number, b: number) => {
    const first = monthOf(a), end = monthOf(b)
    if (end - first >= count) show(end - count + 1)
    else if (first < view) show(first)
    else if (end >= view + count) show(end - count + 1)
  }
  const closed = (day: number) => day < low || day > high || !!isDisabled?.(toIso(day))
  const emit = (days: Days, next = toValue(days)) => { undo.current.sent = days; setState(next); onValueChange?.(next) }
  const tell = (a: number, b: number) => (a === b ? dates.full(a) : `${dates.full(Math.min(a, b))} – ${dates.full(Math.max(a, b))}, ${t.days(Math.abs(b - a) + 1)}`)
  const settled = useAfter(() => {
    // A parent that only wants the end of it has not been asked yet, and still hands down the old value.
    const end = onValueChange ? held : (undo.current.sent ?? held)
    if (!end) return
    setSaid(tell(...end))
    onValueCommitted?.(toValue(end))
  })
  const commit = (next: Days) => {
    setPick(null)
    if (!alike(next, held)) emit(next)
    else undo.current.sent = next
    settled()
  }
  const choose = (day: number) => {
    if (closed(day)) return
    setFocus(day)
    if (mode === "single") commit([day, day])
    else if (live.current) commit(span(live.current.anchor, day))
    else {
      setPick({ anchor: day, at: day })
      setSaid(t.half(dates.full(day)))
    }
  }

  /** The day under a point, or the nearest one: a drag may leave the calendar. Measured where the months come to rest, also while they still slide. */
  const hit = (x: number, y: number, first = view) => {
    const home = track.current!.parentElement!.getBoundingClientRect(), panel = track.current!.querySelector("[data-month]:not([inert])")!, box = panel.getBoundingClientRect()
    const across = fromRight(track.current!) ? home.right - x : x - home.left, apart = count > 1 ? (home.width - box.width) / (count - 1) : home.width
    const i = clamp(Math.round((across - box.width / 2) / apart), 0, count - 1), start = firstOf(first + i), end = firstOf(first + i + 1) - 1
    const week = Math.max(Math.floor((y - home.top) / (box.height / panel.childElementCount)), 0), column = clamp(Math.floor(((across - i * apart) / box.width) * 7), 0, 6)
    return clamp(Math.min(weekStart(start, weekStartsOn) + week * 7, weekStart(end, weekStartsOn)) + column, start, end)
  }
  const stretch = (day: number, hand: boolean) => {
    const now = live.current
    if (!now || closed(day) || day === now.at) return
    const anchor = mode === "single" ? day : now.anchor
    setPick({ anchor, at: day, hand })
    // Without a range before there would be nothing to go back to on Escape: then only the end counts.
    if (hand && undo.current.value) emit(span(anchor, day))
  }
  /** Where the hand is, and which way it leans: -1 and 1 are beside the calendar, before the first month and after the last. */
  const hand = React.useRef({ x: 0, y: 0 })
  const [edge, setEdge] = React.useState(0)
  const turn = React.useEffectEvent(() => {
    show(view + edge)
    stretch(hit(hand.current.x, hand.current.y, fits(view + edge)), true)
  })
  // An end that rests at the edge goes on into the next month, and then into the one after that.
  React.useEffect(() => {
    if (!edge) return
    const timer = setTimeout(turn, 650)
    return () => clearTimeout(timer)
  }, [edge, view])
  const drag = useDrag({
    threshold: 4,
    onStart: ({ x, y, dx, dy }: Drag, event) => {
      // What was pressed, also while the months were still sliding under the hand.
      const pressed = (event.target as HTMLElement).closest<HTMLElement>("[data-day]"), day = pressed ? Number(pressed.dataset.day) : hit(x - dx, y - dy), grip = day === from || day === to
      // A finger that is not on an end wants to scroll.
      if ((event.pointerType === "touch" && !grip) || closed(day)) return false
      undo.current = { value: held ? value : null, view, sent: held }
      setFocus(undefined)
      const anchor = live.current ? live.current.anchor : mode === "range" && grip ? (day === from ? to! : from!) : day
      setPick({ anchor, at: day, hand: true })
    },
    onMove: ({ x, y }) => {
      const home = track.current!.parentElement!.getBoundingClientRect(), past = x < home.left ? -1 : x > home.right ? 1 : 0
      hand.current = { x, y }
      setEdge(fromRight(track.current!) ? 0 - past : past)
      stretch(hit(x, y), true)
    },
    onEnd: (_, cancelled) => {
      setEdge(0)
      if (!live.current) return
      const { anchor, at } = live.current, { value: old, view: month, sent } = undo.current, days = toDays(old, mode), next = span(anchor, at)
      // Back where it came from: nothing has happened.
      if (!cancelled && !alike(next, days)) {
        // It may have been left behind in a month that is out of sight by now.
        reveal(at, at)
        return commit(next)
      }
      setPick(null)
      if (cancelled) show(month)
      if (days && !alike(sent, days)) emit(days, old!)
    },
  })
  const pointer = {
    onPointerMove: (event: React.PointerEvent) => { if (pick && !pick.hand && event.pointerType !== "touch") stretch(hit(event.clientX, event.clientY), false) },
    onClick: (event: React.MouseEvent) => { const day = (event.target as HTMLElement).closest<HTMLElement>("[data-day]")?.dataset.day; if (day) choose(Number(day)) },
  }

  const inView = (day?: number) => day !== undefined && day >= firstOf(view) && day <= last
  const stop = [focus, pick?.at, from, to, now].find(inView) ?? firstOf(view)
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && pick) {
      event.preventDefault()
      event.stopPropagation()
      if (!pick.hand) setPick(null)
      return
    }
    const day = Number((event.target as HTMLElement).dataset.day)
    if (!day || event.ctrlKey || event.metaKey || event.altKey) return
    const week = weekStart(day, weekStartsOn), page = event.shiftKey ? 12 : 1, ahead = fromRight(event.currentTarget) ? -1 : 1
    const next = { ArrowLeft: day - ahead, ArrowRight: day + ahead, ArrowUp: day - 7, ArrowDown: day + 7, Home: week, End: week + 6, PageUp: addMonths(day, -page), PageDown: addMonths(day, page) }[event.key]
    if (next === undefined && event.key !== "Enter" && event.key !== " ") return
    event.preventDefault()
    if (next === undefined) return void (event.repeat || choose(day))
    const to = clamp(next, low, high)
    goto.current = to
    setFocus(to)
    if (!inView(to)) show(to < firstOf(view) ? monthOf(to) : monthOf(to) - count + 1)
    stretch(to, false)
  }

  const list = presets ?? ([["today", 0, 0], ["yesterday", 1, 1], ["last7", 6, 0], ["last30", 29, 0], ["thisMonth", -1, 0], ["lastMonth", -1, -1], ["thisYear", -12, 0]] as const).filter(([key], i) => (mode === "single" ? i < 2 : key !== "yesterday")).map(([key, a, b]): DateRangePreset => ({
    label: t[key],
    range: (iso) => {
      const day = toDay(iso)!, month = firstOf(monthOf(day))
      const days = key === "lastMonth" ? span(addMonths(month, -1), month - 1) : key === "thisYear" ? span(addMonths(month, -(monthOf(day) % 12)), day) : span(key === "thisMonth" ? month : day - a, day - Math.max(b, 0))
      return toValue(days)
    },
  }))
  const long = from !== undefined && to !== undefined ? t.days(to - from + 1) : ""
  const short = from === undefined || to === undefined ? t.empty : from === to || beside ? dates.short(from, now) : `${dates.short(from, now)} – ${dates.short(to, now)}`
  const weeks = Math.max(...Array.from({ length: count }, (_, i) => (firstOf(view + i + 1) - weekStart(firstOf(view + i), weekStartsOn)) / 7).map(Math.ceil))
  const panels = Array.from({ length: sliding ? count + 4 : count }, (_, i) => (sliding ? i - 2 : i))
  const place = (k: number) => ({ insetInlineStart: `calc(${k} * (100% + 1.5rem) / ${count})`, width: `calc((100% + 1.5rem) / ${count} - 1.5rem)` })
  const summary = (
    <p aria-hidden className={cn("flex min-w-0 tabular-nums", beside ? "mt-auto min-h-18 flex-col justify-end px-2.5 pt-2 pb-1" : "items-baseline justify-between gap-3 px-2.5 pt-2 pb-1.5", frame === "dialog" && "px-0 pb-0")}>
      {mode === "range" && long && <span className="text-xl font-semibold tracking-tight"><bdi>{pick ? long : <Roll text={long} />}</bdi></span>}
      {/* Two lines beside the calendar, always, so that a long date never pushes anything. */}
      <span className="truncate text-xs text-muted-foreground">{short}{beside && from !== to && " –"}</span>
      {beside && mode === "range" && long && <span className="min-h-4 truncate text-xs text-muted-foreground">{from !== to && dates.short(to!, now)}</span>}
    </p>
  )

  return (
    <div ref={wrap} data-slot="date-range-calendar" role={label ? "group" : undefined} aria-label={label} data-held={pick?.hand || undefined} onKeyDown={onKeyDown} className={cn("group/calendar w-full min-w-0 text-sm", now === undefined && from === undefined && "invisible", className)}>
      <div className={cn("flex w-fit max-w-full", !beside && "w-full max-w-90 flex-col", frame === "tray" && "rounded-xl bg-secondary p-1 ring-1 ring-foreground/8 dark:bg-background", frame === "dialog" && "-mt-3 max-w-none gap-1")}>
        <div className={cn("flex min-w-0", beside && "w-34 shrink-0 flex-col p-1 pe-2")}>
          {list.length > 0 && (
            <div role="group" data-slot="date-range-presets" aria-label={t.presets} className={cn("no-scrollbar relative isolate flex gap-0.5", beside ? "w-full flex-col" : "min-w-0 flex-1 overflow-x-auto pt-1 pe-6 pb-2 [mask-image:linear-gradient(to_right,black_calc(100%-1.5rem),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%-1.5rem),transparent)]", frame === "dialog" ? "-mx-4 px-1.5" : !beside && "-mx-1 px-1")}>
              <Glide to="[aria-pressed=true]" className="rounded-lg bg-card shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/12 dark:ring-foreground/10" />
              {list.map((preset) => {
                const range = now === undefined ? undefined : toDays(preset.range(toIso(now)), mode)
                const on = !!range && !pick && range[0] === from && range[1] === to
                return (
                  <Button
                    key={preset.label}
                    variant="ghost"
                    aria-pressed={on}
                    disabled={!range || range.some(closed)}
                    className={cn("max-w-60 justify-start font-normal hover:bg-foreground/5 aria-pressed:hover:bg-transparent dark:hover:bg-foreground/8", !on && "text-muted-foreground")}
                    onClick={() => { reveal(...range!); setFocus(undefined); commit(range!) }}
                  >
                    <span className="truncate">{preset.label}</span>
                  </Button>
                )
              })}
            </div>
          )}
          {beside && summary}
        </div>
        <div className={cn("relative min-w-0 overflow-clip", frame === "dialog" ? "-mx-4 px-4" : "rounded-lg bg-card p-3 shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10")}>
          <div className="flex h-7 items-center gap-6 pointer-coarse:h-11">
            {Array.from({ length: count }, (_, i) => <span key={i} aria-hidden className="flex-1 px-2.5 font-medium tabular-nums"><Roll text={dates.month(firstOf(view + i))} /></span>)}
          </div>
          <div className={cn("absolute end-3 top-3 flex", frame === "dialog" && "end-4 top-0")}>
            {([[-1, t.previous, ChevronLeftIcon], [1, t.next, ChevronRightIcon]] as const).map(([n, name, Icon]) => (
              <Button key={n} variant="ghost" size="icon-sm" aria-label={name} aria-disabled={fits(view + n) === view} className={cn(touch, "text-muted-foreground aria-disabled:opacity-35", edge === n && fits(view + n) !== view && "bg-muted text-foreground dark:bg-muted/50")} onClick={() => { if (fits(view + n) === view) return; show(view + n); setSaid(dates.month(firstOf(view + n))) }}>
                <Icon aria-hidden className="rtl:-scale-x-100" />
              </Button>
            ))}
          </div>
          <div aria-hidden className="flex h-7 gap-6 text-xs text-muted-foreground">
            {Array.from({ length: count }, (_, i) => <span key={i} className="grid flex-1 grid-cols-7 items-center text-center">{Array.from({ length: 7 }, (_, d) => <span key={d}>{dates.letter(weekStart(0, weekStartsOn) + d)}</span>)}</span>)}
          </div>
          <div className={cn("transition-[height] duration-300 ease-hf-glide [--row:2.5rem] motion-reduce:transition-none pointer-coarse:[--row:2.75rem]", count === 1 ? "min-w-63" : "w-132 max-w-full")} style={{ height: `calc(${weeks} * var(--row))` }}>
            <div
              ref={track}
              {...drag}
              {...pointer}
              className={cn("relative h-full touch-pan-y select-none group-data-held/calendar:cursor-grabbing motion-reduce:transition-none", before.pace && "transition-[--hf-range-a,--hf-range-b]", before.pace === "near" ? "duration-75 ease-out" : "duration-440 ease-hf-glide")}
              style={(from === undefined ? {} : { [A]: from, [B]: to! + 1 }) as React.CSSProperties}
            >
              {panels.map((k) => (
                <Month key={view + k} month={view + k} style={place(k)} hidden={k < 0 || k >= count} fresh={before.fresh && !sliding} far={before.pace === "far"} {...{ from, to, pick, now, stop, closed, dates, weekStartsOn, mode, t }} />
              ))}
            </div>
          </div>
        </div>
        {!beside && summary}
      </div>
      {name && held?.slice(mode === "single" ? 1 : 0).map((day, i) => <input key={i} type="hidden" name={name} value={toIso(day)} />)}
      <LiveRegion message={said} />
    </div>
  )
}

interface MonthProps {
  month: number; style: React.CSSProperties; hidden: boolean; from?: number; to?: number; pick: Pick | null; now?: number; stop: number
  closed: (day: number) => boolean; dates: ReturnType<typeof useDates>; weekStartsOn: number; mode: string; t: (typeof dateRangeLabels)["en"]
  /** The first range of all: its ends pop up where they are. */
  fresh: boolean
  /** The ends have a longer way to go, not one step under a hand. */
  far: boolean
}

function Month({ month, style, hidden, from, to, pick, now, stop, closed, dates, weekStartsOn, mode, t, fresh, far }: MonthProps) {
  const first = firstOf(month), next = firstOf(month + 1), start = weekStart(first, weekStartsOn)
  return (
    <div role="grid" data-month={month} aria-label={dates.month(first)} aria-multiselectable={mode === "range"} aria-hidden={hidden || undefined} inert={hidden} style={style} className="absolute top-0">
      {Array.from({ length: Math.ceil((next - start) / 7) }, (_, w) => {
        const s = start + w * 7
        return (
          <div key={w} role="row" className="group/week relative isolate has-focus-visible:z-10 grid h-(--row) grid-cols-7" style={{ "--s": s, "--lo": Math.max(s, first), "--hi": Math.min(s + 7, next) } as React.CSSProperties}>
            {from !== undefined && (
              <>
                <span aria-hidden data-slot="date-range-band" style={piece} className="absolute inset-y-0.5 -z-10 bg-secondary dark:bg-foreground/10" />
                {ends.slice(mode === "single" ? 1 : 0).map((at, i) => {
                  // Still in the hand, or waiting for its place: a raised white plate. Placed: dark.
                  const loose = pick && !(pick.anchor === pick.at) && (pick.at < pick.anchor) === (i === 0 && mode === "range")
                  return (
                    <span key={i} aria-hidden data-slot="date-range-end" style={at} className="absolute inset-y-0.5 -z-10 w-1/7 p-0.5">
                      {/* It rises under the mouse: this can be picked up. */}
                      <span className={cn("block size-full rounded-md shadow-sm transition-[background-color,box-shadow,scale] duration-200 ease-hf-spring motion-reduce:transition-none", loose ? "scale-108 bg-card shadow-md ring-1 ring-foreground/12 dark:bg-[color-mix(in_oklab,var(--card),var(--foreground)_34%)]" : "bg-primary", i || mode === "single" ? "group-has-[[data-tip~=to]:hover]/week:scale-108 group-has-[[data-tip~=to]:hover]/week:shadow-md" : "group-has-[[data-tip~=from]:hover]/week:scale-108 group-has-[[data-tip~=from]:hover]/week:shadow-md", fresh && "animate-hf-pop motion-reduce:animate-none")} />
                    </span>
                  )
                })}
              </>
            )}
            {Array.from({ length: 7 }, (_, d) => {
              const day = s + d
              if (day < first || day >= next) return <span key={d} role="gridcell" />
              const off = closed(day), tip = day === from || day === to, inside = from !== undefined && day >= from && day <= to!
              const loose = pick && pick.anchor !== pick.at && day === pick.at
              return (
                <div
                  key={d}
                  role="gridcell"
                  data-day={day}
                  data-tip={tip ? `${day === from ? "from" : ""} ${day === to ? "to" : ""}` : undefined}
                  tabIndex={!hidden && day === stop ? 0 : -1}
                  aria-selected={inside}
                  aria-disabled={off || undefined}
                  aria-current={day === now ? "date" : undefined}
                  aria-label={[dates.full(day), day === now && t.now, mode === "range" && day === from && t.start, mode === "range" && day === to && t.end].filter(Boolean).join(", ")}
                  className={cn(
                    "relative grid cursor-pointer place-items-center rounded-lg tabular-nums outline-none transition-colors duration-100 before:absolute before:inset-x-0.5 before:inset-y-1 before:-z-20 before:rounded-md hover:before:bg-foreground/6 focus-visible:before:z-10 focus-visible:before:bg-transparent focus-visible:before:ring-3 focus-visible:before:ring-ring/60 motion-reduce:transition-none",
                    tip && "touch-none font-medium group-not-data-held/calendar:cursor-grab",
                    tip && !loose && "text-primary-foreground",
                    // Its colour waits for the plate that is on its way.
                    tip && far && "delay-150",
                    off && "cursor-not-allowed text-muted-foreground/60 line-through decoration-muted-foreground/40 hover:before:bg-transparent",
                    day === now && "after:absolute after:bottom-2 after:size-1 after:rounded-full after:bg-current"
                  )}
                >
                  {day - first + 1}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

/** The calendar with its common ranges, in the page itself. */
export function DateRangeCalendar(props: DateRangeCalendarProps) {
  return <Calendar {...props} />
}

interface FieldProps {
  id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean; "aria-required"?: boolean
  label: string; day?: number; now?: number; disabled?: boolean; ref?: React.Ref<HTMLInputElement>
  /** Stands there while there is no date. */
  empty?: string
  onTake: (day: number) => void; onPress: () => void; onDone: () => void; allowed: (day: number) => boolean
}

/** One date in the bar. It is drawn, so that its digits roll; the field to type in lies over it. */
function Field({ label, day, now, empty, onTake, onPress, onDone, allowed, "aria-invalid": invalid, ...field }: FieldProps) {
  const dates = useDates()
  // Only what somebody has really typed. Otherwise it shows the date, whoever has set it.
  const [typed, setTyped] = React.useState<string>()
  const [wrong, setWrong] = React.useState(false)
  const box = React.useRef<HTMLLabelElement>(null)
  const pressed = React.useRef(false)
  const shown = day === undefined ? "" : dates.short(day, now)
  const read = () => (typed === undefined || typed === shown ? day : readDay(typed, day ?? now ?? 0))
  const back = () => { setTyped(undefined); setWrong(false) }
  const take = (next: number) => { back(); if (next !== day) onTake(next) }
  // All of it, so that typing replaces it. Once more after the press has put its caret, unless somebody is typing by then.
  const due = React.useRef(0)
  const mark = (input: HTMLInputElement) => {
    input.select()
    due.current = requestAnimationFrame(() => { if (document.activeElement === input) input.select() })
  }
  return (
    <label ref={box} className={cn("group/date relative flex h-6 shrink-0 cursor-text items-center rounded-md px-1.5 transition-colors duration-150 hover:bg-foreground/6 has-focus:bg-card has-focus:ring-2 has-focus:ring-ring/60 pointer-coarse:pointer-events-none pointer-coarse:h-full pointer-coarse:px-1 dark:has-focus:bg-secondary", wrong && "text-destructive has-focus:ring-destructive/40")}>
      <span aria-hidden className={cn("min-w-4 whitespace-pre group-has-focus/date:invisible", !shown && "text-muted-foreground")}>{shown ? typed ?? <Roll text={shown} /> : typed || empty}</span>
      <Input
        {...field}
        aria-label={label}
        aria-invalid={wrong || invalid || undefined}
        autoComplete="off"
        placeholder={empty}
        value={typed ?? shown}
        onFocus={(event) => mark(event.target as HTMLInputElement)}
        // A label outside leads here with a click of its own. That is no wish to see the calendar, except under a finger, which has no use for a field.
        onPointerDown={() => { pressed.current = true }}
        onClick={() => { if (pressed.current || window.matchMedia("(pointer: coarse)").matches) onPress(); pressed.current = false }}
        onChange={(event) => { cancelAnimationFrame(due.current); setTyped(event.target.value); setWrong(false) }}
        onBlur={() => { const next = read(); back(); if (typed !== undefined && next !== undefined && allowed(next)) take(next) }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return
          const step = { ArrowUp: 1, ArrowDown: -1 }[event.key]
          if (step) {
            event.preventDefault()
            const at = read() ?? day, next = at === undefined ? now : at + step
            if (next === undefined || !allowed(next)) return
            take(next)
            mark(event.currentTarget)
          }
          if (event.key === "Escape" && typed !== undefined && typed !== shown) { event.stopPropagation(); back() }
          if (event.key !== "Enter") return
          event.preventDefault()
          const next = read()
          if (next === day || (next !== undefined && allowed(next))) {
            if (next !== undefined) take(next)
            return onDone()
          }
          setWrong(true)
          if (!still()) box.current?.animate([{ translate: "0 0" }, { translate: "-4px 0" }, { translate: "3px 0" }, { translate: "0 0" }], { duration: 260, easing: "ease-out" })
        }}
        className="absolute inset-0 h-full border-0 bg-transparent bg-none px-1.5 py-0 shadow-none focus-visible:ring-0 aria-invalid:ring-0 not-focus:text-transparent not-focus:placeholder:text-transparent disabled:bg-transparent dark:bg-transparent dark:disabled:bg-transparent"
      />
    </label>
  )
}

/** The words of a label that stands outside and points to the field, as in `form-row`. */
const wordsFor = (input: HTMLInputElement | null) =>
  [...(input?.labels ?? [])].filter((one) => !one.contains(input)).flatMap((one) => [...one.childNodes]).filter((node) => !(node instanceof Element && node.ariaHidden === "true")).map((node) => node.textContent!.trim()).filter(Boolean).join(" ")

export function DateRange({ label, value: controlled, defaultValue = null, onValueChange, onValueCommitted, name, disabled = false, labels, className, id, "aria-label": ariaLabel, "aria-describedby": describedBy, "aria-invalid": invalid, "aria-required": required, ...rest }: DateRangeProps) {
  const t = useLabels(dateRangeLabels, labels), dates = useDates()
  const { mode = "range", min, max, isDisabled } = rest
  const [value, setState] = useShown(controlled, defaultValue, !!onValueChange)
  const [open, setOpen] = React.useState(false)
  const bar = React.useRef<HTMLDivElement>(null)
  const first = React.useRef<HTMLInputElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const typing = React.useRef(false)
  const wide = useMediaQuery("(min-width: 48rem)")
  const own = React.useSyncExternalStore(never, thisDay, () => undefined), now = toDay(rest.today) ?? toDay(own)
  const held = toDays(value, mode), [from, to] = held ?? []
  // A label outside names one element only. Its words go to every part of the bar.
  const outside = React.useSyncExternalStore(never, () => wordsFor(first.current), () => "")
  const title = label ?? ariaLabel ?? (outside || undefined)

  const typed = React.useRef<DateRangeValue>(undefined)
  const change = (next: DateRangeValue) => { typed.current = next; setState(next); onValueChange?.(next) }
  const settled = useAfter(() => { const end = onValueChange ? held && toValue(held) : typed.current; if (end) onValueCommitted?.(end) })
  const place = (from: number, to: number) => { change(toValue([from, to])); settled() }
  const allowed = (day: number) => day >= (toDay(min) ?? -Infinity) && day <= (toDay(max) ?? Infinity) && !isDisabled?.(toIso(day))
  const long = from !== undefined && to !== undefined ? t.days(to - from + 1) : ""
  const told = from === undefined ? t.empty : from === to ? dates.full(from) : `${dates.full(from)} – ${dates.full(to!)}, ${long}`
  const row = { "aria-describedby": describedBy, "aria-invalid": invalid || undefined }
  // Pressing a date opens the calendar as well, but leaves the keyboard in the date.
  const field = { ...row, "aria-required": required, now, disabled, allowed, onPress: () => { typing.current = true; setOpen(true) }, onDone: () => setOpen(false) }
  const calendar = { ...rest, value, labels, onValueChange: change, onValueCommitted: (next: DateRangeValue) => { onValueCommitted?.(next); if (mode === "single") setOpen(false) } }
  // It covers the whole bar, under the dates: everywhere else opens the calendar.
  const trigger = <Button variant="outline" disabled={disabled} {...row} aria-label={[title, told, t.open].filter(Boolean).join(", ")} className="absolute inset-0 -z-10 h-full w-full rounded-lg active:scale-100 active:translate-y-0" />

  return (
    <div ref={bar} data-slot="date-range" className={cn("relative isolate inline-flex h-9 max-w-full items-center rounded-lg ps-3 pe-2.5 text-sm tabular-nums pointer-coarse:h-11", disabled && "opacity-50", className)}>
      {wide ? (
        <Popover
          open={open && !disabled}
          onOpenChange={(next, details) => {
            // The dates in the bar belong to the calendar: going there does not close it.
            const target = details.reason === "focus-out" ? (details.event as FocusEvent).relatedTarget : details.event.target
            if (!next && /outside|focus/.test(details.reason) && bar.current?.contains(target as Node | null)) return details.cancel()
            typing.current = false
            setOpen(next)
          }}
        >
          <PopoverTrigger render={trigger} />
          <PopoverContent ref={popup} align="start" sideOffset={6} aria-label={t.title} initialFocus={() => !typing.current && (popup.current?.querySelector<HTMLElement>("[data-day][tabindex='0']") ?? true)} className={cn("w-auto max-w-none gap-0 rounded-xl bg-secondary p-1 shadow-lg ring-foreground/8 dark:bg-background dark:ring-foreground/12", motion.popup)}>
            <Calendar {...calendar} frame="popover" months={rest.months ?? 2} />
          </PopoverContent>
        </Popover>
      ) : (
        <AdaptiveDialog open={open && !disabled} onOpenChange={setOpen} trigger={trigger} title={title ?? t.title} footer={<Button className={touch} onClick={() => setOpen(false)}>{t.done}</Button>}>
          <Calendar {...calendar} frame="dialog" months={1} />
        </AdaptiveDialog>
      )}
      <CalendarIcon aria-hidden className="pointer-events-none me-1 size-4 shrink-0 text-muted-foreground" />
      {/* One that passes the other end takes it along. */}
      <Field {...field} ref={first} id={id} label={[title, mode === "single" ? t.date : t.from].filter(Boolean).join(", ")} day={from} empty={t.empty} onTake={(day) => place(day, mode === "single" ? day : Math.max(day, to ?? day))} />
      {mode === "range" && held && (
        <>
          <span aria-hidden className="pointer-events-none mx-0.5 text-muted-foreground">–</span>
          <Field {...field} label={[title, t.to].filter(Boolean).join(", ")} day={to} onTake={(day) => place(Math.min(from!, day), day)} />
          {/* Where there is no room for it, it wraps into a second line that nobody sees. */}
          <span aria-hidden className="pointer-events-none flex h-5 min-w-0 flex-1 flex-wrap overflow-hidden before:h-full"><span className="mx-1.5 h-full border-s ps-2.5 whitespace-nowrap text-muted-foreground"><bdi><Roll text={long} /></bdi></span></span>
        </>
      )}
      <ChevronDownIcon aria-hidden className={cn("pointer-events-none ms-auto size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-hf-glide motion-reduce:transition-none", open && "rotate-180")} />
      {name && held?.slice(mode === "single" ? 1 : 0).map((day, i) => <input key={i} type="hidden" name={name} value={toIso(day)} disabled={disabled} />)}
    </div>
  )
}
```
