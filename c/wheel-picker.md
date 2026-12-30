# Wheel picker (`wheel-picker`)

Turning wheels to pick from, side by side. Throw one and it coasts, slows down and drops into a row. For the time there is a ready-made one.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/wheel-picker
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/wheel-picker
```

## Use

```tsx
import { FormRow } from "@/components/holdfast-ui/form-row"
import { TimeWheel, WheelPicker } from "@/components/holdfast-ui/wheel-picker"

<TimeWheel label="Wake me at" minuteStep={5} value={time} onValueChange={setTime} onValueCommitted={save} />

<WheelPicker
  label="Shoe size"
  columns={[
    { id: "system", label: "System", options: [{ value: "eu", label: "EU" }, { value: "us", label: "US" }] },
    { id: "size", label: "Size", options: sizes },
  ]}
  value={size}
  onValueChange={setSize}
/>

// In a form the row has the name:
<FormRow label="Pick-up time" error={error}>
  {(control) => <TimeWheel {...control} name="time" />}
</FormRow>
```

## When to use it

- A time, a length, a weight on a phone: a value in a known order, picked with one thumb.
- Two or three parts that only mean something together.

## When to use something else

- Options nobody can guess the order of. Use `select` or `search-select`.
- A day, or a span of days. Use `date-range`.

## Props

### TimeWheel

| Name | Type | Default | What it does |
|---|---|---|---|
| `value` | `string` |  | `HH:mm`, always in 24 hours, when you keep it yourself. An empty one counts from 00:00. |
| `defaultValue` | `string` | `"09:00"` | Where it starts otherwise. |
| `onValueChange` | `(value: string) => void` |  | Each time another row comes to the middle, also while the wheel is still turning. |
| `onValueCommitted` | `(value: string) => void` |  | Once, when the wheel has found where to stop. Save here. |
| `minuteStep` | `number` | `1` | Minutes from one row to the next. A value between two steps is still shown as it is. |
| `hour12` | `boolean` | `false` | Shows 7:30 PM instead of 19:30. The value stays the same, and passing 12 changes the half of the day. |
| `name` | `string` |  | Sends the time with a form. |
| `labels` | `{ hour, minute, period, am, pm, hourUnit, minuteUnit }` |  | Replace the built-in texts. |
| `rows` | `3 \| 5 \| 7` | `5` | How many rows can be seen. |
| `scroll` | `boolean` | `true` | `false` leaves the mouse wheel to the page: for a picker so large that it would hold the page up. |
| `label` | `string` |  | What is being picked, for screen readers. It names the group of wheels. Inside a `form-row`, which has a name already, leave it out. |
| `disabled` | `boolean` | `false` | Cannot be changed. |

### WheelPicker

| Name | Type | Default | What it does |
|---|---|---|---|
| `columns` | `WheelColumn[]` |  | The wheels: `id`, `label`, `options`, and if you like `loop` (after the last the first again) and `unit` (stands still beside the middle row; a single mark such as `:` stands between two wheels). |
| `value` | `Record<string, string>` |  | The chosen option of every column, by the column's `id`, when you keep it yourself. |
| `defaultValue` | `Record<string, string>` | `the first options` | Where it starts otherwise. |
| `onValueChange` | `(value: Record<string, string>) => void` |  | Each time another option comes to the middle, also while the wheel is still turning. When an option goes away, the 31st in February for example, it reports the nearest one that is left. |
| `onValueCommitted` | `(value: Record<string, string>) => void` |  | Once, when the wheel has found where to stop. Save here. |
| `name` | `string` |  | Sends every wheel with a form, under this name and its own `id`: `date.month`. |
| `rows` | `3 \| 5 \| 7` | `5` | How many rows can be seen. |
| `scroll` | `boolean` | `true` | `false` leaves the mouse wheel to the page: for a picker so large that it would hold the page up. |
| `label` | `string` |  | What is being picked, for screen readers. It names the group of wheels. Inside a `form-row`, which has a name already, leave it out. |
| `disabled` | `boolean` | `false` | Cannot be changed. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ↑ ↓ | To the row above or below. |
| ← → | To the wheel beside it. |
| 0–9, A–Z | To the option that begins like this. When the number is complete, the next wheel is up: 0 7 3 0 sets half past seven. |
| Page Up / Page Down, Home / End | Five rows at once, or to the first or last one. |
| Escape | During a drag: back to where it was. |

## Reduced motion

The wheel follows the hand, and stands in its row at once when let go.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

-

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { cn } from "cn"

import { still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { clamp, rubber, scaleOf, useDrag, useValue } from "@/lib/holdfast-ui/use-drag"

export const wheelPickerLabels = {
  en: { hour: "Hour", minute: "Minute", period: "AM or PM", am: "AM", pm: "PM", hourUnit: ":", minuteUnit: "" },
  zh: { hour: "小时", minute: "分钟", period: "上午或下午", am: "上午", pm: "下午", hourUnit: "时", minuteUnit: "分" },
}

export interface WheelOption { value: string; label: string }
export interface WheelColumn {
  id: string
  /** What this column is about, for screen readers. */
  label: string
  options: WheelOption[]
  /** After the last one comes the first again. */
  loop?: boolean
  /** Stands still beside the middle row, for example `kg`. A single mark such as `:` stands between this wheel and the next. */
  unit?: string
}

interface WheelBaseProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  /** What is being picked, for screen readers. Inside a `form-row`, which has a name already, leave it out. */
  label?: string
  /** How many rows can be seen. */
  rows?: 3 | 5 | 7
  /** `false` leaves the mouse wheel to the page: for a picker so large that it would hold the page up. */
  scroll?: boolean
  disabled?: boolean
}

export interface WheelPickerProps extends WheelBaseProps {
  columns: WheelColumn[]
  /** The chosen option of every column, by the column's `id`. */
  value?: Record<string, string>
  defaultValue?: Record<string, string>
  /** Each time another option comes to the middle, also while the wheel is still turning. */
  onValueChange?: (value: Record<string, string>) => void
  /** Once, when the wheel has found where to stop. Save here. */
  onValueCommitted?: (value: Record<string, string>) => void
  /** Sends every wheel with a form, under this name and its own `id`: `date.month`. */
  name?: string
}

/** The angle from one row to the next, in radians. The wheel is one row high for every radian of it. */
const TURN = 0.35
/** How fast a thrown wheel slows down, how strongly its rows hold it, and the speed below which one of them catches it. */
const FRICTION = 2.4, COGS = 200, CATCH = 4.4
const SLOTS = 11, FRONT = 3
const mod = (n: number, by: number) => ((n % by) + by) % by
/** In characters. Chinese ones are nearly twice as wide. */
const width = (text: string) => [...text].reduce((n, c) => n + (c > "\u2e7f" ? 1.7 : 1), 0)

/** Where a row lies on the cylinder, `d` rows away from the middle. */
function face(d: number) {
  const a = clamp(d * TURN, -Math.PI / 2, Math.PI / 2)
  if (!a) return "none"
  return `translateY(calc(var(--row) * ${(Math.sin(a) / TURN).toFixed(4)})) translateZ(calc(var(--row) * ${((Math.cos(a) - 1) / TURN).toFixed(4)})) rotateX(${(-a).toFixed(4)}rad)`
}
/** A slot always shows the row nearest to the middle that is its own: slot 3 of 11 shows 3, 14, 25 … */
const rowOf = (slot: number, slots: number, pos: number) => slot + slots * Math.round((pos - slot) / slots)

/** The option for `value`, or what comes nearest to it when it is not there: the 28th for the 31st of February. `place` is where it was in the list. */
function nearest(options: WheelOption[], value: string | undefined, place = 0) {
  // Without any options they are still on their way, and nothing is lost yet.
  if (!value || !options.length || options.some((o) => o.value === value)) return value || (options[0]?.value ?? "")
  const away = (o: WheelOption) => Math.abs(Number(o.value) - Number(value))
  if (options.some((o) => Number.isNaN(away(o)))) return options[Math.min(place, options.length - 1)]!.value
  return options.reduce((a, b) => (away(b) < away(a) ? b : a)).value
}
const alike = (a: Record<string, string>, b: Record<string, string>) => [...Object.keys(a), ...Object.keys(b)].every((key) => a[key] === b[key])

interface WheelProps {
  column: WheelColumn
  value: string | undefined
  scroll: boolean
  disabled: boolean
  /** Another option is in the middle. */
  onTurn: (value: string) => void
  /** It has found where to stop. */
  onChosen: () => void
  onNext: () => void
  describedBy?: string
  invalid?: React.AriaAttributes["aria-invalid"]
  required?: React.AriaAttributes["aria-required"]
}

/**
 * One column. A listbox, not a spinbutton: what one sees is a list, so the arrow down has to go to the row
 * below, which in a spinbutton would have to mean less; and its options are often words. Only the options
 * around the chosen one are in the page, and say themselves which of how many they are.
 */
function Wheel({ column: { label, options, loop = false, unit }, value, scroll, disabled: off, onTurn, onChosen, onNext, describedBy, invalid, required }: WheelProps) {
  const id = React.useId()
  // Without options there is nothing to turn to.
  const disabled = off || !options.length
  const count = options.length, index = Math.max(0, options.findIndex((o) => o.value === value)), list = options.map((o) => o.value).join("\0")
  const [first] = React.useState(index)
  const box = React.useRef<HTMLDivElement>(null)
  /** `goal` is the row it is falling into; without one it is in the hand, or coasting. Of the options, `told` was reported last and `saved` was the last choice. */
  const wheel = React.useRef({ pos: index, speed: 0, goal: index as number | undefined, told: index, saved: index, sent: [] as number[], held: false, turning: false, start: 0, frame: 0, typed: "", typedAt: 0, quiet: undefined as ReturnType<typeof setTimeout> | undefined })
  const now = React.useRef({ index, options, count, loop, list, onTurn, onChosen })

  const draw = () => {
    const { pos } = wheel.current, { options, count, loop } = now.current
    for (const [name, slots] of [["back", SLOTS], ["front", FRONT]] as const) {
      box.current?.querySelectorAll<HTMLElement>(`[data-${name}]`).forEach((slot, i) => {
        const row = rowOf(i, slots, pos), text = loop || (row >= 0 && row < count) ? options[mod(row, count)]?.label ?? "" : ""
        if (slot.textContent !== text) slot.textContent = text
        slot.style.transform = face(row - pos)
      })
    }
  }
  const tell = (row: number) => {
    const w = wheel.current, at = mod(row, now.current.count)
    if (w.told === at) return
    w.told = at
    w.sent.push(at)
    now.current.onTurn(now.current.options[at]!.value)
  }
  const choose = () => {
    wheel.current.saved = wheel.current.told
    now.current.onChosen()
  }
  const rest = () => {
    const w = wheel.current
    w.sent = []
    // Whoever keeps the value did not take this one.
    if (!w.held && now.current.index !== w.told) to(near(now.current.index), false)
  }
  const bound = (row: number) => (now.current.loop ? row : clamp(row, 0, now.current.count - 1))
  const spin = () => {
    const w = wheel.current
    cancelAnimationFrame(w.frame)
    let last = 0
    const turn = (time: number) => {
      // Four small steps a frame, so that a fast wheel does not jump over its own rows.
      const dt = (last ? Math.min(time - last, 34) : 8) / 4000, end = now.current.count - 1
      last = time
      for (let i = 0; i < 4; i++) {
        if (w.goal === undefined) {
          w.speed -= (FRICTION * w.speed + (COGS / 2 / Math.PI) * Math.sin(2 * Math.PI * w.pos)) * dt
          const out = !now.current.loop && (w.pos < 0 || w.pos > end)
          if (out || Math.abs(w.speed) < CATCH) w.goal = bound(Math.round(w.pos + (out ? 0 : w.speed * 0.05)))
        } else w.speed += (210 * (w.goal - w.pos) - 21 * w.speed) * dt
        w.pos += w.speed * dt
      }
      if (w.goal === undefined) tell(bound(Math.round(w.pos)))
      else if (w.turning) {
        w.turning = false
        tell(w.goal)
        choose()
      }
      if (w.goal !== undefined && Math.abs(w.goal - w.pos) < 0.003 && Math.abs(w.speed) < 0.05) {
        Object.assign(w, { pos: w.goal, speed: 0 })
        rest()
      } else w.frame = requestAnimationFrame(turn)
      draw()
    }
    w.frame = requestAnimationFrame(turn)
  }
  /** Falls into `row`. What a key chooses is chosen at once; the wheel follows. */
  function to(row: number, own = true) {
    const w = wheel.current, goal = bound(row)
    // Against the stop: it leans over and comes back.
    if (goal !== row) w.speed += Math.sign(row - goal) * 5
    Object.assign(w, { goal, turning: false })
    if (own) { tell(goal); choose() }
    else w.told = w.saved = mod(goal, now.current.count)
    if (!still()) return spin()
    cancelAnimationFrame(w.frame)
    Object.assign(w, { pos: goal, speed: 0 })
    draw()
    if (own) setTimeout(rest)
  }
  const here = () => wheel.current.goal ?? Math.round(wheel.current.pos)
  /** From the row it is at to option `at`, the short way round. */
  const near = (at: number) => {
    const { count, loop } = now.current, from = here(), way = at - mod(from, count)
    return !loop ? at : from + (Math.abs(way) > count / 2 ? way - Math.sign(way) * count : way)
  }

  React.useLayoutEffect(() => {
    const w = wheel.current, was = now.current
    now.current = { index, options, count, loop, list, onTurn, onChosen }
    let before = was.index
    // Options that come in later: it simply stands there.
    if (!was.count) Object.assign(w, { pos: index, goal: index, speed: 0, told: index, saved: index })
    else if (was.list !== list && count) {
      // Other options: the one in the middle stays there, in its new place among them.
      const place = (at: number) => options.findIndex((o) => o.value === was.options[at]?.value), told = place(w.told)
      if (told < 0) {
        // It is gone. The one that took its place drops in from the next row, unless a hand is on the wheel.
        w.sent = []
        const goal = near(index)
        if (w.held) Object.assign(w, { told: index, saved: index })
        else {
          w.pos = goal + clamp(w.pos - goal, -1, 1)
          to(goal, false)
        }
      } else {
        const by = told - (loop ? rowOf(w.told, was.count, here()) : w.told), saved = place(w.saved)
        Object.assign(w, { pos: w.pos + by, start: w.start + by, goal: w.goal === undefined ? undefined : w.goal + by, told, saved: saved < 0 ? index : saved, sent: w.sent.map(place) })
      }
      before = place(before)
    }
    // A fast wheel is further on by the time its own report comes back as the value.
    const echo = w.sent.indexOf(index)
    if (echo >= 0) w.sent.splice(0, echo + 1)
    else if (index !== w.told && index !== before) {
      const by = near(index) - here()
      // The same word in another place, 7 in the evening instead of in the morning: nothing to see.
      if (loop && options[index]?.label === options[w.told]?.label) Object.assign(w, { pos: w.pos + by, goal: here() + by, told: index, saved: index })
      else to(near(index), false)
    }
    draw()
  })
  React.useLayoutEffect(() => { const w = wheel.current; return () => { cancelAnimationFrame(w.frame); clearTimeout(w.quiet) } }, [])

  const high = () => box.current!.querySelector<HTMLElement>("[data-band]")!.offsetHeight
  /** The height of a row on the screen, where the hand is. */
  const row = () => high() * scaleOf(box.current!)
  const letGo = (speed: number) => {
    const w = wheel.current
    w.held = false
    if (still()) return to(bound(Math.round(w.pos + speed / FRICTION)))
    Object.assign(w, { speed: clamp(speed, -75, 75), goal: undefined, turning: true })
    spin()
  }
  const roll = (raw: number) => {
    const w = wheel.current, in_ = bound(raw)
    cancelAnimationFrame(w.frame)
    Object.assign(w, { pos: in_ + rubber((raw - in_) * 36, 30) / 36, speed: 0, goal: undefined })
    tell(bound(Math.round(raw)))
    draw()
  }
  const drag = useDrag({
    disabled,
    onStart: () => {
      const w = wheel.current
      // Touching a wheel that turns stops it, and is no choice.
      Object.assign(w, { held: true, start: w.pos, turning: Math.abs(w.speed) > 1 })
      cancelAnimationFrame(w.frame)
    },
    onMove: ({ dy }) => { if (Math.abs(dy) > 2 || wheel.current.goal === undefined) roll(wheel.current.start - dy / row()) },
    onEnd: ({ y, dy, vy }, cancelled) => {
      const w = wheel.current
      if (cancelled) {
        w.held = false
        return to(near(w.saved))
      }
      if (Math.abs(dy) > 2 || w.turning) return letGo((-vy * 1000) / row())
      w.held = false
      // A press on a row above or below goes there. The rows lie on a cylinder, so the way back is an arc.
      const middle = box.current!.getBoundingClientRect(), sine = ((y - middle.top - middle.height / 2) / row()) * TURN
      to(clamp(Math.round(w.pos + Math.asin(clamp(sine, -1, 1)) / TURN), loop ? -Infinity : 0, loop ? Infinity : count - 1))
    },
  })

  const scrolled = (event: WheelEvent) => {
    const w = wheel.current, by = Math.sign(event.deltaY)
    if (disabled || !scroll || w.held || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    if (!loop && bound(here() + by) === here() && w.quiet === undefined) return
    event.preventDefault()
    // A mouse wheel comes in notches, one row each. A trackpad comes in crumbs, which add up.
    if (w.quiet === undefined && (event.deltaMode || Math.abs(event.deltaY) >= 50)) return to(here() + by * Math.max(1, Math.round(Math.abs(event.deltaY) / 120)))
    if (w.quiet === undefined) w.start = w.pos
    roll(clamp(w.pos + event.deltaY / high(), loop ? -Infinity : -0.6, loop ? Infinity : count - 0.4))
    clearTimeout(w.quiet)
    w.quiet = setTimeout(() => {
      w.quiet = undefined
      // However little it was, it was meant: at least one row.
      to(bound(Math.abs(w.pos - w.start) < 0.5 ? Math.round(w.start) + by : Math.round(w.pos)))
    }, 110)
  }
  // Assistive technology presses the option itself.
  const pressed = (event: MouseEvent) => {
    const at = (event.target as Element).closest<HTMLElement>("[role=option]")?.dataset.at
    if (at && !disabled) to(near(Number(at)))
  }
  const heard = React.useRef({ scrolled, pressed })
  React.useLayoutEffect(() => { heard.current = { scrolled, pressed } })
  React.useEffect(() => {
    // React listens to the mouse wheel passively, and could not keep the page still.
    const element = box.current!, onWheel = (event: WheelEvent) => heard.current.scrolled(event), onClick = (event: MouseEvent) => heard.current.pressed(event)
    element.addEventListener("wheel", onWheel, { passive: false })
    element.addEventListener("click", onClick)
    return () => { element.removeEventListener("wheel", onWheel); element.removeEventListener("click", onClick) }
  }, [])

  const type = (key: string, time: number): void => {
    const w = wheel.current
    w.typed = (time - w.typedAt < 1000 ? w.typed : "") + key.toLowerCase()
    w.typedAt = time
    const same = (o: WheelOption) => o.label.toLowerCase() === w.typed || (/^\d+$/.test(w.typed) && /^\d+$/.test(o.label) && Number(o.label) === Number(w.typed))
    const starts = (o: WheelOption) => o.label.toLowerCase().startsWith(w.typed)
    const test = options.some(same) ? same : options.some(starts) ? starts : undefined
    if (!test) {
      if (w.typed.length > 1) { w.typed = ""; type(key, time) }
      return
    }
    // A dial that says everything twice, 1 to 12 for the whole day, stays in the half it is in.
    const hits = options.flatMap((o, i) => (test(o) ? [i] : [])), again = options.findIndex((o, i) => i > 0 && o.label === options[0]!.label), round = again > 0 ? again : count
    const current = mod(here(), count)
    to(near(hits.find((i) => Math.floor(i / round) === Math.floor(current / round)) ?? hits[0]!))
    // Nothing longer begins like this, so whatever comes next is for the next column.
    if (/^\d+$/.test(w.typed) && !options.some((o) => String(Number(o.label)).startsWith(String(Number(w.typed))) && String(Number(o.label)).length > String(Number(w.typed)).length) && (w.typed.length > 1 || w.typed !== "0")) {
      w.typed = ""
      onNext()
    }
  }

  const longest = Math.max(0, ...options.map((o) => width(o.label))), between = /^[^\p{L}\p{N}]$/u.test(unit ?? ""), aside = unit && !between ? width(unit) + 0.6 : 0
  const slots = (name: "back" | "front", slots: number) =>
    Array.from({ length: slots }, (_, i) => {
      const row = rowOf(i, slots, first)
      return (
        <span key={i} {...{ [`data-${name}`]: "" }} style={{ transform: face(row - first) }} className="absolute inset-x-0 top-1/2 -mt-[calc(var(--row)/2)] block h-(--row) truncate px-1 text-center leading-(--row) backface-hidden">
          {loop || (row >= 0 && row < count) ? options[mod(row, count)]?.label : ""}
        </span>
      )
    })

  return (
    <div
      ref={box}
      role="listbox"
      tabIndex={disabled ? undefined : 0}
      aria-label={label}
      aria-disabled={disabled || undefined}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      aria-required={required}
      aria-activedescendant={count ? `${id}-${index}` : undefined}
      {...drag}
      onKeyDown={(event) => {
        if (disabled || event.metaKey || event.ctrlKey || event.altKey) return
        const goal = { ArrowDown: here() + 1, ArrowUp: here() - 1, PageDown: bound(here() + 5), PageUp: bound(here() - 5), Home: near(0), End: near(count - 1) }[event.key]
        if (goal !== undefined) { event.preventDefault(); to(goal) }
        else if (event.key.length === 1 && event.key !== " ") { event.preventDefault(); type(event.key, event.timeStamp) }
      }}
      style={{ flexGrow: Math.min(longest, 12) + aside + 1.5 }}
      className="group/wheel relative h-full min-w-0 basis-0 cursor-grab touch-pan-x outline-none active:cursor-grabbing aria-disabled:cursor-not-allowed"
    >
      <span className="sr-only">
        {[-1, 0, 1].map((by) => (loop || (index + by >= 0 && index + by < count) ? mod(index + by, count) : -1)).filter((at, i, all) => at >= 0 && all.indexOf(at) === i).map((at) => (
          <span key={options[at]!.value} id={`${id}-${at}`} role="option" data-at={at} aria-selected={at === index} aria-posinset={at + 1} aria-setsize={count}>{options[at]!.label}{!between && unit && ` ${unit}`}</span>
        ))}
      </span>
      {/* The rows on the cylinder. They fade towards its edges, where it turns away. */}
      <span aria-hidden className="absolute inset-0 -z-20 overflow-clip text-muted-foreground mask-y-from-55% mask-y-to-94% perspective-(--far)" style={{ insetInline: `${-aside / 2}ch ${aside / 2}ch` }}>{slots("back", SLOTS)}</span>
      {/* The same rows once more, only where the sheet is: a word changes its colour exactly at the edge. */}
      <span aria-hidden data-band="" className="absolute inset-x-0 top-1/2 h-(--row) -translate-y-1/2 overflow-clip rounded-lg">
        <span className="absolute inset-0 perspective-(--far)" style={{ insetInline: `${-aside / 2}ch ${aside / 2}ch` }}>{slots("front", FRONT)}</span>
        <span className="absolute inset-0.5 rounded-md ring-ring/60 ring-inset group-focus-visible/wheel:ring-2" />
      </span>
      {unit && (
        <span aria-hidden className={cn("pointer-events-none absolute top-1/2 flex h-(--row) -translate-y-1/2 items-center", between ? "end-0 -mt-px w-0 justify-center" : "text-sm text-muted-foreground dark:text-foreground/75")} style={between ? undefined : { insetInlineStart: `min(calc(50% + ${(longest - aside) / 2 + 0.5}ch), calc(100% - ${aside}ch))` }}>{unit}</span>
      )}
    </div>
  )
}

export function WheelPicker({ label, columns, value: controlled, defaultValue = {}, onValueChange, onValueCommitted, rows = 5, scroll = true, name, disabled = false, id, className, style, ref, "aria-label": ariaLabel = label, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid = false, "aria-required": required, onKeyDown, ...props }: WheelPickerProps) {
  const { value: given, now, change, commit } = useValue(controlled ?? undefined, defaultValue, { onValueChange, onValueCommitted, same: alike })
  const [, redraw] = React.useReducer((n: number) => n + 1, 0)
  // Where every choice stands in its list, for when it is no longer there.
  const [places, setPlaces] = React.useState<Record<string, number>>({})
  const found = Object.fromEntries(columns.map(({ id, options }) => [id, options.findIndex((o) => o.value === given[id])]).filter(([, at]) => (at as number) >= 0)) as Record<string, number>
  if (Object.keys(found).some((id) => found[id] !== places[id])) setPlaces({ ...places, ...found })
  const fit = (choice: Record<string, string>) => Object.fromEntries(columns.map(({ id, options }) => [id, nearest(options, choice[id], places[id])]))
  const value = fit(given)
  const box = React.useRef<HTMLDivElement>(null)
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => box.current!, [])
  /** One wheel can take options away from another. `lost` is what was chosen there: while the first is still turning, February only passes by, and in March the 31st is back. */
  const turning = React.useRef(false), chosen = React.useRef(false), lost = React.useRef<Record<string, string>>({})
  const asked = React.useRef("")
  React.useLayoutEffect(() => {
    const next = fit({ ...given, ...lost.current }), off = columns.filter(({ id }) => given[id] && given[id] !== next[id]).map(({ id }) => id)
    const wish = JSON.stringify([given, next])
    // What can be seen is what is reported. Asked once: whoever keeps the value may say no.
    if (!off.length) asked.current = ""
    else if (asked.current !== wish) {
      asked.current = wish
      if (turning.current) for (const id of off) lost.current[id] ??= given[id]!
      return change({ ...given, ...next })
    }
    if (!chosen.current) return
    turning.current = chosen.current = false
    lost.current = {}
    commit()
  })

  const wheels = () => [...(box.current?.querySelectorAll<HTMLElement>("[role=listbox]") ?? [])]
  const step = (by: number) => { const all = wheels(), at = all.indexOf(document.activeElement as HTMLElement); all[at + by]?.focus() }

  const enter = () => wheels()[0]?.focus()
  const wrong = String(invalid) === "true"

  return (
    <div
      ref={box}
      role="group"
      data-slot="wheel-picker"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy ?? (ariaLabel ? undefined : id)}
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
        if (by) { event.preventDefault(); step(getComputedStyle(event.currentTarget).direction === "rtl" ? -by : by) }
      }}
      style={{ height: `calc(var(--row) * ${((2 * Math.sin((rows * TURN) / 2)) / TURN).toFixed(3)} + 0.5rem)`, ...style }}
      className={cn("relative isolate flex w-64 max-w-full min-w-0 overflow-clip rounded-xl bg-muted px-1 text-(length:--face) leading-7 tabular-nums select-none [--face:1.25rem] [--far:calc(var(--face)*20.8)] [--row:2.25rem] pointer-coarse:[--row:2.75rem]", wrong ? "inset-ring-1 inset-ring-destructive ring-3 ring-destructive/20 dark:ring-destructive/40" : "ring-1 ring-foreground/6 ring-inset", disabled && "opacity-50", className)}
    >
      {/* The `<label>` of a form row can only reach a real form control. From here the focus goes on to the first wheel. */}
      {id && <button type="button" id={id} tabIndex={-1} aria-hidden disabled={disabled} onFocus={enter} onClick={enter} className="sr-only" />}
      {/* The light lies on the middle of the cylinder. */}
      <span aria-hidden className="absolute inset-0 -z-30 bg-linear-to-b from-foreground/6 via-transparent to-foreground/6" />
      <span aria-hidden className="absolute inset-x-1 top-1/2 -z-10 h-(--row) -translate-y-1/2 rounded-lg bg-card shadow-md ring-1 ring-foreground/6 dark:bg-[color-mix(in_oklab,var(--foreground)_16%,var(--secondary))]" />
      {columns.map((column, i) => (
        <Wheel
          key={column.id}
          column={column}
          value={value[column.id]}
          {...{ scroll, disabled }}
          onTurn={(next) => {
            turning.current = true
            delete lost.current[column.id]
            change({ ...now(), ...fit(now()), [column.id]: next })
          }}
          onChosen={() => { chosen.current = true; redraw() }}
          onNext={() => wheels()[i + 1]?.focus()}
          // Read out once on the way in. What is wrong is said on every wheel.
          describedBy={!i || wrong ? describedBy : undefined}
          {...{ invalid, required }}
        />
      ))}
      {name && columns.map(({ id }) => <input key={id} type="hidden" name={`${name}.${id}`} value={value[id]} disabled={disabled} />)}
    </div>
  )
}

export interface TimeWheelProps extends WheelBaseProps {
  /** `HH:mm`, always in 24 hours, for example `19:30`. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onValueCommitted?: (value: string) => void
  /** Minutes from one row to the next. */
  minuteStep?: number
  /** Shows 7:30 PM instead of 19:30. The value stays the same. */
  hour12?: boolean
  /** Sends the time with a form. */
  name?: string
  labels?: Partial<(typeof wheelPickerLabels)["en"]>
}

const two = (n: number) => String(n).padStart(2, "0")

export function TimeWheel({ value: controlled, defaultValue = "09:00", onValueChange, onValueCommitted, minuteStep = 1, hour12 = false, name, labels, ...props }: TimeWheelProps) {
  const t = useLabels(wheelPickerLabels, labels)
  const [own, setOwn] = React.useState(defaultValue)
  const value = controlled ?? own, part = (at: number, most: number) => two(clamp(parseInt(value.split(":")[at] ?? "") || 0, 0, most))
  // Not set yet is 00:00 for the wheels: whatever is turned first, the time that is reported is whole.
  const hour = part(0, 23), minute = part(1, 59)
  const half = (hour: string) => (hour < "12" ? "am" : "pm")
  /** The other half of the day was chosen, unless it was the hours that went past twelve. */
  const timeOf = (next: Record<string, string>) => `${next.period && next.hour === hour && next.period !== half(hour) ? two((Number(hour) + 12) % 24) : next.hour}:${next.minute}`

  const minutes = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => two(i * minuteStep))
  // 9:03 is shown as 9:03, even in steps of five.
  if (!minutes.includes(minute)) minutes.splice(minutes.filter((m) => m < minute).length, 0, minute)
  const period: WheelColumn = { id: "period", label: t.period, options: [{ value: "am", label: t.am }, { value: "pm", label: t.pm }] }
  const time: WheelColumn[] = [
    // The hours go once around the whole day, so passing 12 turns AM into PM as well.
    { id: "hour", label: t.hour, unit: t.hourUnit, loop: true, options: Array.from({ length: 24 }, (_, i) => ({ value: two(i), label: hour12 ? String(i % 12 || 12) : two(i) })) },
    { id: "minute", label: t.minute, unit: t.minuteUnit, loop: true, options: minutes.map((m) => ({ value: m, label: m })) },
  ]
  // 上午 stands before the time, AM after it.
  const columns = !hour12 ? time : t.am > "\u2e7f" ? [period, ...time] : [...time, period]

  return (
    <>
      <WheelPicker
        data-slot="time-wheel"
        {...props}
        columns={columns}
        value={{ hour, minute, period: half(hour) }}
        onValueChange={(next) => {
          setOwn(timeOf(next))
          onValueChange?.(timeOf(next))
        }}
        onValueCommitted={(next) => onValueCommitted?.(timeOf(next))}
        // Hours before minutes, also on a page from right to left.
        dir="ltr"
      />
      {name && <input type="hidden" name={name} value={value && `${hour}:${minute}`} disabled={props.disabled} />}
    </>
  )
}
```
