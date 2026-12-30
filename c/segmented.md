# Segmented control (`segmented`)

One of a few options, on a sheet you can take hold of. It flattens a little under the hand, darkens the words it passes, and springs into the nearest place when you let go.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/segmented
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/segmented
```

## Use

```tsx
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Segmented } from "@/components/holdfast-ui/segmented"

<Segmented
  label="Period"
  value={range}
  onValueChange={setRange}
  options={[
    { value: "day", label: "Day" },
    { value: "week", label: "Week", count: 12 },
    { value: "month", label: "Month" },
  ]}
/>

// In a form the row has the name:
<FormRow label="Paper size" error={error}>
  {(control) => <Segmented {...control} name="paper" options={sizes} />}
</FormRow>
```

## When to use it

- Two to five short options that people switch between often: day, week, month.
- The same data shown in another way: list or board.

## When to use something else

- Parts of a page with a heading each. Use shadcn/ui `tabs`.
- More than about seven options, or long ones. Use `search-select`.
- A value on a scale. Use `fine-slider`.

## Props

### Segmented

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What is being chosen. Read out by screen readers, not shown. Inside a `form-row`, which has a name already, leave it out. |
| `options` | `{ value, label, icon?, count?, disabled? }[]` |  | The options, in order. |
| `value` | `string` |  | The chosen value, when you keep it yourself. |
| `defaultValue` | `string` | `the first option` | Where it starts otherwise. One option is always chosen. |
| `onValueChange` | `(value) => void` |  | Once per choice. A drag reports when the hand lets go. |
| `equal` | `boolean` | `false` | All options as wide as the widest one. With `className="w-full"` they share the line. |
| `iconOnly` | `boolean` | `false` | Shows the icons alone. The labels stay as names. |
| `size` | `"sm" \| "default"` | `"default"` | `sm` is as high as a normal button. |
| `name` | `string` |  | Sends the value with a form. |
| `disabled` | `boolean` | `false` | Nothing can be chosen. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | To the chosen option, then on to what follows. |
| ← → ↑ ↓ | Chooses the next option, past the ones that cannot be chosen. |
| Escape | During a drag: back to where it was. |

## Reduced motion

The sheet is at its new place at once. It still follows a drag.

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

import { byKeys, Roll, still } from "@/lib/holdfast-ui/animate"
import { clamp, creeper, rubber, scaleOf, useDrag } from "@/lib/holdfast-ui/use-drag"

export interface SegmentedOption<T extends string = string> {
  value: T
  /** Its text, and its name for screen readers. */
  label: string
  icon?: React.ReactNode
  /** A number after the label, for example how many are waiting. */
  count?: number
  disabled?: boolean
}

export interface SegmentedProps<T extends string = string> extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  /** What is being chosen. Read out by screen readers, not shown. Inside a `form-row`, which has a name already, leave it out. */
  label?: string
  options: readonly SegmentedOption<T>[]
  value?: T
  /** Where it starts otherwise. One option is always chosen: the first, if you say nothing. */
  defaultValue?: T
  /** Once per choice. A drag reports when the hand lets go. */
  onValueChange?: (value: T) => void
  /** All options as wide as the widest one. With `className="w-full"` they share the line. */
  equal?: boolean
  /** Shows the icons alone. The labels stay as names. */
  iconOnly?: boolean
  /** `sm` is as high as a normal button. */
  size?: "sm" | "default"
  /** Sends the value with a form. */
  name?: string
  disabled?: boolean
}

/** The sheet, in px inside the row: its two edges, and how much it is pressed flat. */
interface Sheet { left: number; right: number; flat: number }

const INSET = 4
/** How far the sheet may reach into the 4 px at the ends. */
const OVER = 1.5
/** Text that is not on the sheet. As light as muted text, but it can fade. */
const FAINT = 0.66

const outline = ({ left, right, flat }: Sheet) => ({ left: `${left}px`, width: `${right - left}px`, top: `${INSET + flat}px`, bottom: `${INSET + flat}px` })
/** The more of an option the sheet covers, the darker its text. */
const shade = (s: Sheet, cell: HTMLElement) => FAINT + (1 - FAINT) * clamp((Math.min(s.right, cell.offsetLeft + cell.offsetWidth) - Math.max(s.left, cell.offsetLeft)) / cell.offsetWidth, 0, 1)
/** A line between two options is gone by the time the sheet touches it. */
const line = (s: Sheet, x: number) => clamp((Math.max(s.left - x, x - s.right) - 2) / 8, 0, 1)

/** A spring `t` ms after it was let go `far` from its place at `speed` px per ms. */
function spring(far: number, speed: number, pace: number, t: number) {
  const calm = 0.84 * pace, swing = Math.sqrt(1 - 0.84 ** 2) * pace
  return Math.exp(-calm * t) * (far * Math.cos(swing * t) + ((speed + calm * far) / swing) * Math.sin(swing * t))
}

/** The way from one place to another. The edge in front hurries, so the sheet is longer while it travels. It never goes through the ends. */
function travel(from: Sheet, to: Sheet, speed: number, room: number): Sheet[] {
  const right = to.left + to.right > from.left + from.right
  return Array.from({ length: 31 }, (_, i) => {
    if (i === 30) return to
    const at = (edge: "left" | "right") => to[edge] + spring(from[edge] - to[edge], speed, right === (edge === "right") ? 0.024 : 0.0175, i * 16)
    const left = Math.max(at("left"), -OVER), end = Math.min(at("right"), room + OVER)
    const longer = end - left - (to.right - to.left)
    return { left, right: end, flat: to.flat + (from.flat - to.flat) * Math.exp(-i / 6) + clamp(longer * 0.07, 0, 2.5) }
  })
}

export function Segmented<T extends string = string>({ label, options, value: controlled, defaultValue, onValueChange, equal = false, iconOnly = false, size = "default", name, disabled = false, id, className, "aria-label": ariaLabel = label, "aria-labelledby": labelledBy, "aria-invalid": invalid = false, onPointerDownCapture, onKeyDownCapture, onBlurCapture, onKeyDown, ...props }: SegmentedProps<T>) {
  const group = React.useId()
  const [own, setOwn] = React.useState(defaultValue ?? options.find((o) => !o.disabled)?.value)
  const value = controlled ?? own
  const chosen = options.findIndex((o) => o.value === value)
  const [held, setHeld] = React.useState(false)
  // The ring is for whoever came by keyboard. Under a hand it would only be in the way.
  const [byHand, setByHand] = React.useState(false)
  // Goes up when the hand lets go, so the sheet finds its place even when the choice stays the same.
  const [drops, setDrops] = React.useState(0)
  const view = React.useRef<HTMLDivElement>(null)
  const row = React.useRef<HTMLDivElement>(null)
  const sheet = React.useRef<HTMLSpanElement>(null)
  const last = React.useRef<{ chosen: number; drops: number; place: string }>(undefined)
  const speed = React.useRef(0)
  const [creep] = React.useState(() => creeper(10))
  const hand = React.useRef<{ x: number; grab: number; from: Sheet; middle: number; smooth: number; frame: number }>(undefined)

  const wrong = String(invalid) === "true"
  const cells = () => [...row.current!.querySelectorAll<HTMLElement>("label")]
  /** What changes with the sheet: the words under it and the lines beside it. */
  const parts = () => cells().flatMap((cell) => [...cell.querySelectorAll<HTMLElement>("[data-words], [data-line]")].map((part) => ({ part, opacity: (s: Sheet) => ("line" in part.dataset ? line(s, cell.offsetLeft + part.offsetLeft) : shade(s, cell)) })))
  const over = (cell: HTMLElement): Sheet => ({ left: cell.offsetLeft, right: cell.offsetLeft + cell.offsetWidth, flat: 0 })

  const show = (s: Sheet) => {
    Object.assign(sheet.current!.style, outline(s))
    for (const { part, opacity } of parts()) part.style.opacity = String(opacity(s))
  }
  const stop = () => {
    for (const element of [sheet.current!, ...parts().map((p) => p.part)]) for (const animation of element.getAnimations()) if (!(animation instanceof CSSTransition)) animation.cancel()
  }
  /** Where the sheet is right now, also halfway to somewhere else. */
  const now = (): Sheet => {
    const { left, width, top } = getComputedStyle(sheet.current!)
    return { left: parseFloat(left), right: parseFloat(left) + parseFloat(width), flat: parseFloat(top) - INSET }
  }
  /** Too many for the line: their ends fade as far as there is something behind them. */
  const fade = () => {
    const { scrollLeft, scrollWidth, clientWidth, style } = view.current!, gone = Math.abs(scrollLeft)
    const [before, after] = [gone, scrollWidth - clientWidth - gone].map((n) => `${clamp(n, 0, 28)}px`)
    const flipped = getComputedStyle(view.current!).direction === "rtl"
    style.setProperty("--before", (flipped ? after : before)!)
    style.setProperty("--after", (flipped ? before : after)!)
  }

  const settle = () => {
    const cell = cells()[chosen], was = last.current, box = view.current!
    fade()
    sheet.current!.style.opacity = cell ? "1" : "0"
    box.parentElement!.dataset.ready = ""
    if (!cell || hand.current) return
    const to = over(cell), place = `${to.left} ${to.right}`
    if (was?.chosen === chosen && was.drops === drops && was.place === place) return
    last.current = { chosen, drops, place }
    // After a drag the focus is on the option that was let go on, not on the one it came from.
    if (was && was.drops !== drops) cell.querySelector("input")!.focus({ preventScroll: true })
    const moved = was && (was.chosen !== chosen || was.drops !== drops) && !still() && !byKeys()
    // Brings the chosen one to the middle, with its neighbours in sight.
    if (box.scrollWidth > box.clientWidth) {
      const seen = cell.getBoundingClientRect(), home = box.getBoundingClientRect()
      box.scrollBy({ left: (seen.left + seen.width / 2 - home.left - home.width / 2) / scaleOf(box), behavior: moved ? "smooth" : "instant" })
    }
    const from = moved ? now() : to
    stop()
    show(to)
    if (!moved) return
    const way = travel(from, to, speed.current, row.current!.offsetWidth), timing = { duration: 480 }
    speed.current = 0
    sheet.current!.animate(way.map(outline), timing)
    for (const { part, opacity } of parts()) part.animate(way.map((s) => ({ opacity: opacity(s) })), timing)
  }
  // After every redraw: a label or a count may have changed its width.
  React.useLayoutEffect(settle)
  const latest = React.useRef(settle)
  React.useLayoutEffect(() => { latest.current = settle })
  React.useLayoutEffect(() => {
    const sizes = new ResizeObserver(() => latest.current())
    sizes.observe(view.current!)
    sizes.observe(row.current!)
    return () => {
      sizes.disconnect()
      cancelAnimationFrame(hand.current?.frame ?? 0)
    }
  }, [])

  /** One picture of the drag: where the sheet is under the hand, as wide as what lies below it. */
  const follow = () => {
    const h = hand.current!, all = cells().map(over), middles = all.map((s) => (s.left + s.right) / 2)
    // The hand is on the screen, after any scaling. The sheet and everything it lies on are placed before it.
    const box = view.current!.getBoundingClientRect(), scale = scaleOf(row.current!)
    // Close to an end with more behind it: go on scrolling.
    const push = Math.min((h.x - box.left) / scale - 28, 0) + Math.max((h.x - box.right) / scale + 28, 0)
    view.current!.scrollLeft += creep(view.current!.scrollWidth - view.current!.clientWidth > 2 ? push : 0)
    const wanted = h.middle + (h.x - row.current!.getBoundingClientRect().left) / scale - h.grab
    const order = middles.map((m, i) => ({ m, w: all[i]!.right - all[i]!.left })).sort((a, b) => a.m - b.m)
    const middle = clamp(wanted, order[0]!.m, order.at(-1)!.m), past = rubber(wanted - middle, 10)
    const next = Math.max(order.findIndex((o) => o.m >= middle), 0), b = order[next]!, a = order[next - 1] ?? b
    const width = b.m === a.m ? b.w : a.w + ((b.w - a.w) * (middle - a.m)) / (b.m - a.m)
    const before = h.from
    h.smooth = h.smooth * 0.8 + (middle - (before.left + before.right) / 2) * 0.2
    // Pressed a little flat and wider, more so in a hurry. Against an end it is squeezed.
    const longer = Math.min(Math.abs(h.smooth) * 0.8, 8)
    h.from = {
      left: Math.max(middle - width / 2 - OVER - (h.smooth > 0 ? longer : 0), -OVER) + Math.max(past, 0),
      right: Math.min(middle + width / 2 + OVER + (h.smooth < 0 ? longer : 0), row.current!.offsetWidth + OVER) + Math.min(past, 0),
      flat: 1.5 + longer * 0.15,
    }
    show(h.from)
    h.frame = requestAnimationFrame(follow)
  }
  const choose = (next: T | undefined) => {
    if (next === undefined || next === value) return
    setOwn(next)
    onValueChange?.(next)
  }
  const drag = useDrag({
    disabled: disabled || chosen < 0,
    onStart: ({ x }, event) => {
      const at = sheet.current!.getBoundingClientRect()
      // Only the sheet can be dragged. A press beside it stays a press on that option.
      if (x < at.left || x > at.right) return false
      event.preventDefault()
      cells()[chosen]!.querySelector("input")!.focus({ preventScroll: true })
      const from = now()
      stop()
      hand.current = { x, grab: (x - row.current!.getBoundingClientRect().left) / scaleOf(row.current!), from, middle: (from.left + from.right) / 2, smooth: 0, frame: 0 }
      setHeld(true)
      follow()
    },
    onMove: ({ x }) => { hand.current!.x = x },
    onEnd: (last, cancelled) => {
      const { frame, from } = hand.current!, vx = last.vx / scaleOf(row.current!)
      cancelAnimationFrame(frame)
      hand.current = undefined
      setHeld(false)
      setDrops((n) => n + 1)
      speed.current = cancelled ? 0 : clamp(vx, -2, 2)
      if (cancelled) return
      // A throw lands a little further on.
      const goal = (from.left + from.right) / 2 + vx * 90
      const near = cells().map((cell, i) => ({ i, away: Math.abs(cell.offsetLeft + cell.offsetWidth / 2 - goal) })).filter(({ i }) => !options[i]!.disabled).sort((a, b) => a.away - b.away)[0]
      choose(near && options[near.i]!.value)
    },
  })

  /** To the chosen one, or to the first that can be chosen. */
  const enter = () => { const all = [...row.current!.querySelectorAll<HTMLInputElement>("input:enabled")]; (all.find((o) => o.checked) ?? all[0])?.focus() }
  return (
    <div
      role="radiogroup"
      data-slot="segmented"
      data-held={held || undefined}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy ?? (ariaLabel ? undefined : id)}
      aria-invalid={invalid || undefined}
      {...props}
      onPointerDownCapture={(event) => { onPointerDownCapture?.(event); setByHand(true) }}
      onKeyDownCapture={(event) => { onKeyDownCapture?.(event); setByHand(false) }}
      onBlurCapture={(event) => { onBlurCapture?.(event); if (!event.currentTarget.contains(event.relatedTarget)) setByHand(false) }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        const by = { ArrowLeft: 1, ArrowRight: -1 }[event.key]
        // Safari goes to the next one with the arrow to the right, also where the next one stands on the left.
        if (!by || event.ctrlKey || event.metaKey || event.altKey || getComputedStyle(row.current!).direction !== "rtl") return
        const all = [...row.current!.querySelectorAll<HTMLInputElement>("input:enabled")], next = all.at((all.indexOf(event.target as HTMLInputElement) + by) % all.length)
        event.preventDefault()
        next?.focus()
        next?.click()
      }}
      className={cn(
        "group/segmented flex w-fit max-w-full min-w-0 rounded-lg bg-secondary text-sm font-medium select-none",
        wrong ? "inset-ring-1 inset-ring-destructive ring-3 ring-destructive/20 dark:ring-destructive/40" : "ring-1 ring-foreground/6 ring-inset",
        size === "sm" ? "h-8" : "h-9",
        "pointer-coarse:h-11",
        disabled && "opacity-50",
        className
      )}
    >
      {/* The `<label>` of a form row can only reach a real form control. From here the focus goes on to the chosen option. */}
      {id && <button type="button" id={id} tabIndex={-1} aria-hidden disabled={disabled} onFocus={enter} onClick={enter} className="sr-only" />}
      <div
        ref={view}
        onScroll={fade}
        {...drag}
        className="min-w-0 flex-1 [scrollbar-width:none] [mask-image:linear-gradient(to_right,transparent,black_var(--before,0px),black_calc(100%-var(--after,0px)),transparent)] overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-lg px-1 [&::-webkit-scrollbar]:hidden"
      >
        <div ref={row} className={cn("relative isolate h-full w-max min-w-full", equal ? "grid auto-cols-fr grid-flow-col" : "flex")}>
          {/* The sheet. Its place is measured, so it is put there before the first picture. */}
          <span ref={sheet} aria-hidden data-sheet="" style={{ opacity: 0 }} className={cn("absolute -z-10 rounded-sm bg-card shadow-sm ring-1 ring-foreground/8 transition-shadow duration-150 group-data-held/segmented:shadow-md dark:bg-foreground/14", !byHand && "group-has-focus-visible/segmented:ring-3 group-has-focus-visible/segmented:ring-ring/60")} />
          {options.map((option, i) => {
            const off = disabled || option.disabled
            return (
              <label
                key={option.value}
                title={iconOnly ? option.label : undefined}
                className={cn(
                  "group/cell relative flex min-w-0 items-center justify-center pointer-coarse:min-w-11",
                  iconOnly ? (size === "sm" ? "w-8" : "w-9") : size === "sm" ? "px-2.5" : "px-3",
                  off ? "cursor-not-allowed" : "cursor-pointer has-checked:cursor-grab group-data-held/segmented:cursor-grabbing",
                  // A finger on the sheet drags it. Everywhere else it still scrolls the row.
                  "has-checked:touch-pan-y",
                  "before:absolute before:inset-x-0 before:inset-y-1 before:-z-20 before:rounded-sm",
                  !off && "hover:not-has-checked:before:bg-foreground/5",
                  // On a page from the server the sheet is measured a moment later. Until then the option brings its own.
                  "group-not-data-ready/segmented:has-checked:before:bg-card group-not-data-ready/segmented:has-checked:before:shadow-sm"
                )}
              >
                {/* A real radio button: arrow keys, forms and screen readers come with it. Without a name it stays out of the form. */}
                <input type="radio" className="sr-only" name={name ?? group} form={name ? undefined : ""} value={option.value} checked={i === chosen} disabled={off} onChange={() => choose(option.value)} />
                {i > 0 && <span aria-hidden data-line="" className="absolute start-0 h-3.5 w-px bg-foreground/14" />}
                <span data-words="" className={cn("flex min-w-0 items-center gap-1.5 opacity-66 group-has-checked/cell:opacity-100 [&_svg]:size-4 [&_svg]:shrink-0", option.disabled && !disabled && "[&>*]:opacity-45")}>
                  {option.icon && <span aria-hidden className="contents">{option.icon}</span>}
                  <span className={iconOnly ? "sr-only" : "max-w-64 truncate"}>{option.label}</span>
                  {option.count !== undefined && !iconOnly && <span className="rounded-full bg-foreground/6 px-1.5 text-xs leading-5 tabular-nums"><Roll text={option.count.toLocaleString("en-US")} /></span>}
                </span>
              </label>
            )
          })}
        </div>
      </div>
    </div>
  )
}
```
