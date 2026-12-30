# Fine slider (`fine-slider`)

A slider with its name and value inside the bar. The ruler rises around your hand, it gives a little at the ends, and the number can be typed.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/fine-slider
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/fine-slider
```

## Use

```tsx
import { FineSlider } from "@/components/holdfast-ui/fine-slider"
import { FormRow } from "@/components/holdfast-ui/form-row"

<FineSlider label="Corners" unit="px" max={64} home={24} value={radius} onValueChange={setRadius} onValueCommitted={save} />

// In a form the row has the name:
<FormRow label="Volume" error={error}>
  {(control) => <FineSlider {...control} name="volume" unit="%" />}
</FormRow>
```

## When to use it

- Settings people try out while they look at the result: size, opacity, speed.
- Several values below each other. Each one takes a single line.

## When to use something else

- A number people know by heart, such as an amount or an age. Use `number-scrub`.
- Three or four choices. Use `segmented`.

## Props

### FineSlider

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | Stands inside the bar, and is its name for screen readers. Inside a `form-row`, which has a name already, leave it out. |
| `value` | `number` |  | The value, when you keep it yourself. |
| `defaultValue` | `number` | `home, else min` | Where it starts otherwise. |
| `onValueChange` | `(value: number) => void` |  | On every change, also in the middle of a drag. |
| `onValueCommitted` | `(value: number) => void` |  | Once, when the hand lets go or a key has done its work. Save here. |
| `min` | `number` | `0` | Smallest value. |
| `max` | `number` | `100` | Largest value. |
| `step` | `number` | `1` | Distance between two values. Sets how many decimals are shown. |
| `from` | `number` | `min` | Where the filled part begins. For −50 to 50, use 0. |
| `home` | `number` |  | The recommended value. The bar holds on to it lightly, and a double click goes back to it. |
| `unit` | `string` |  | Written after the number, for example `px`. |
| `ticks` | `number` | `41` | How many lines the ruler has. 0 leaves it out. |
| `name` | `string` |  | Sends the value with a form. |
| `disabled` | `boolean` | `false` | Cannot be changed. |
| `labels` | `{ type }` |  | Replace the built-in text. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ← → ↑ ↓ | One step. |
| Page Up / Page Down | A bigger step. |
| Home / End | To the smallest or largest value. |
| Escape | During a drag: back to where it was. While typing: forgets what was typed. |

## Reduced motion

The bar and the ruler change at once, without gliding or springing back.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `input`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { cn } from "cn"

import { Input } from "@/components/ui/input"
import { Roll } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { clamp, rubber, scaleOf, toStep, useDrag, useValue } from "@/lib/holdfast-ui/use-drag"

export const fineSliderLabels = {
  en: { type: (name: string) => (name ? `${name}, type a value` : "Type a value") },
  zh: { type: (name: string) => (name ? `${name}，直接输入数值` : "直接输入数值") },
}

export interface FineSliderProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Stands inside the bar, and is its name for screen readers. Inside a `form-row`, which has a name already, leave it out. */
  label?: string
  value?: number
  defaultValue?: number
  /** On every change, also in the middle of a drag. */
  onValueChange?: (value: number) => void
  /** Once, when the hand lets go or a key has done its work. Save here. */
  onValueCommitted?: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Where the filled part begins. For −50 to 50, use 0. */
  from?: number
  /** The recommended value. The bar holds on to it lightly, and a double click goes back to it. */
  home?: number
  /** Written after the number, for example `px`. */
  unit?: string
  /** How many lines the ruler has. 0 leaves it out. */
  ticks?: number
  /** Sends the value with a form. */
  name?: string
  disabled?: boolean
  labels?: Partial<(typeof fineSliderLabels)["en"]>
}

/** The grip takes this much of the bar, so it is still there to hold at both ends. */
const GRIP = 18

export function FineSlider({ label, value: controlled, defaultValue, onValueChange, onValueCommitted, min = 0, max = 100, step = 1, from = min, home, unit = "", ticks = 41, name, disabled = false, labels, id, className, style, ref, "aria-label": ariaLabel = label, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid = false, "aria-required": required, onPointerDown, onDoubleClick, ...props }: FineSliderProps) {
  const t = useLabels(fineSliderLabels, labels)
  const { value: given, change, commit, undo } = useValue(controlled ?? undefined, defaultValue ?? home ?? min, { onValueChange, onValueCommitted })
  const value = clamp(given, min, max)
  // Pressed, and then under way: the sheet glides to where it was pressed, and from there on it is stuck to the hand.
  const [held, setHeld] = React.useState<false | "pressed" | "moving">(false)
  // The ring is for whoever came by keyboard. Under a hand it would only be in the way.
  const [byHand, setByHand] = React.useState(false)
  const [pull, setPull] = React.useState(0)
  const [typed, setTyped] = React.useState<string>()
  const [tight, setTight] = React.useState(false)
  const bar = React.useRef<HTMLDivElement>(null)
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => bar.current!, [])
  const name_ = React.useRef<HTMLSpanElement>(null)
  const number = React.useRef<HTMLLabelElement>(null)
  const range = React.useRef<HTMLInputElement>(null)
  const dropped = React.useRef(false)

  const share = (n: number) => (max > min ? (n - min) / (max - min) : 0)
  const at = share(value), start = share(clamp(from, min, max))
  const decimals = (String(step).split(".")[1] ?? "").length
  // A real minus sign is as wide as a digit.
  const write = (n: number) => n.toFixed(decimals).replace("-", "−")
  const shown = write(value)
  // As wide as the longest value, so nothing moves while it counts.
  const longest = Math.max(write(min).length, write(max).length) + unit.length

  const follow = (x: number) => {
    const { left } = bar.current!.getBoundingClientRect(), width = bar.current!.offsetWidth
    const way = ((x - left) / scaleOf(bar.current!) - GRIP / 2) / Math.max(width - GRIP, 1)
    setPull(way < 0 ? rubber(way * width, 8) : way > 1 ? rubber((way - 1) * width, 8) : 0)
    let next = clamp(toStep(min + way * (max - min), step, min), min, max)
    // A light hold: the last 1.5% on both sides of the recommended value belong to it.
    if (home !== undefined && Math.abs(way - share(home)) < 0.015) next = home
    change(next)
  }
  const drag = useDrag({
    disabled,
    onStart: ({ x }, event) => {
      if (number.current?.contains(event.target as Node)) return false
      event.preventDefault()
      range.current?.focus({ preventScroll: true })
      setHeld("pressed")
      setByHand(true)
      follow(x)
    },
    onMove: ({ x }) => {
      setHeld("moving")
      follow(x)
    },
    onEnd: (_, cancelled) => {
      setHeld(false)
      setPull(0)
      if (cancelled) undo()
      else commit()
    },
  })

  // The grip steps aside where it would stand in the words.
  React.useLayoutEffect(() => {
    const width = bar.current?.clientWidth ?? 0, x = GRIP / 2 + at * (width - GRIP)
    setTight(x < (name_.current?.offsetWidth ?? 0) + 22 || x > width - (number.current?.offsetWidth ?? 0) - 8)
  }, [at, shown, label])

  const take = () => {
    if (typed === undefined) return
    if (dropped.current) return void ((dropped.current = false), setTyped(undefined))
    const digits = typed.replace("−", "-").replace(/[^\d.,+-]/g, ""), next = Number(digits.replace(",", "."))
    setTyped(undefined)
    // 1,234 may be a thousand or a little more than one. Rather the old value than a wrong one.
    if (!digits || Number.isNaN(next) || /^[+-]?[1-9]\d{0,2},\d{3}$/.test(digits)) return
    change(clamp(toStep(next, step, min), min, max))
    commit()
  }
  const low = Math.min(at, start), wide = Math.abs(at - start), wrong = String(invalid) === "true"

  return (
    <div
      ref={bar}
      data-slot="fine-slider"
      data-held={held ? "" : undefined}
      {...props}
      onPointerDown={(event) => { onPointerDown?.(event); drag.onPointerDown(event) }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event)
        if (home === undefined || disabled || number.current?.contains(event.target as Node)) return
        change(home)
        commit()
      }}
      // More is to the right on every page. The bar, the ruler, the hand and the arrow keys all count on it.
      dir="ltr"
      style={{ "--at": at, "--low": low, "--wide": wide, "--pull": `${pull}px`, ...style } as React.CSSProperties}
      className={cn(
        "group/slider relative isolate flex h-11 w-full min-w-0 cursor-ew-resize touch-pan-y items-center justify-between gap-2 rounded-lg pr-3 pl-5 text-sm select-none",
        !byHand && "has-[[type=range]:focus-visible]:ring-3 has-[[type=range]:focus-visible]:ring-ring/50",
        wrong && "ring-3 ring-destructive/20 dark:ring-destructive/40",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      {/* The tray. It gives a little when it is pulled past its end. */}
      <span aria-hidden className={cn("absolute inset-y-0 -z-20 rounded-lg bg-secondary ring-1 ring-inset", wrong ? "ring-destructive" : "ring-foreground/6", !held && "transition-[left,right] duration-400 ease-hf-spring motion-reduce:transition-none")} style={{ left: Math.min(pull, 0), right: -Math.max(pull, 0) }} />
      {/* The sheet that is pulled over it. */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0.75 -z-10 min-w-3 rounded-md bg-card shadow-sm ring-1 ring-foreground/8 transition-[left,width,box-shadow] group-data-held/slider:shadow-md motion-reduce:transition-none dark:bg-foreground/12",
          held === "moving" ? "transition-[box-shadow]" : held ? "duration-120 ease-hf-glide" : "duration-400 ease-hf-spring"
        )}
        style={{ left: `calc(3px + var(--low) * (100% - ${GRIP}px) + min(var(--pull), 0px))`, width: `calc(${GRIP - 6}px + var(--wide) * (100% - ${GRIP}px) + max(var(--pull), var(--pull) * -1))` }}
      >
        {/* The grip, on the side that moves. */}
        <span className={cn("absolute top-1/2 h-4 w-0.75 -translate-y-1/2 rounded-full bg-foreground/25 transition-[height,background-color,opacity] duration-200 ease-hf-glide group-hover/slider:bg-foreground/45 group-data-held/slider:h-5 group-data-held/slider:bg-foreground motion-reduce:transition-none", at < start ? "left-1" : "right-1", tight && wide > 0.02 && "opacity-0")} />
      </span>
      {/* The ruler. Its lines rise like water around the hand. */}
      {ticks > 1 && (
        <span aria-hidden className="absolute inset-y-0 -z-10 opacity-50 transition-opacity duration-200 group-hover/slider:opacity-100 group-data-held/slider:opacity-100 motion-reduce:transition-none" style={{ left: GRIP / 2, right: GRIP / 2 }}>
          {Array.from({ length: ticks }, (_, i) => {
            const x = i / (ticks - 1), near = held ? Math.max(0, 1 - Math.abs(x - at) / 0.14) : 0
            return (
              <span
                key={i}
                className={cn("absolute bottom-1 h-4 w-px origin-bottom transition-[scale,background-color] duration-200 ease-out motion-reduce:transition-none", x >= low - 1e-6 && x <= low + wide + 1e-6 ? "bg-foreground/45" : "bg-foreground/18")}
                style={{ left: `calc(${x * 100}% - 0.5px)`, scale: `1 ${(i % 10 ? 0.15 : 0.32) + near * near * 0.62}` }}
              />
            )
          })}
        </span>
      )}
      {home !== undefined && <span aria-hidden className="absolute top-1.5 -z-10 size-1 -translate-x-1/2 rounded-full bg-foreground/30" style={{ left: `calc(${GRIP / 2}px + ${share(home)} * (100% - ${GRIP}px))` }} />}

      <span ref={name_} dir="auto" className="pointer-events-none truncate font-medium">{label}</span>
      {/* A real slider underneath: arrow keys, Home and End, forms and screen readers come with it. */}
      <input
        ref={range}
        type="range"
        // Safari leaves a slider out of the Tab order unless it is told not to.
        tabIndex={0}
        className="sr-only"
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-required={required}
        aria-valuetext={`${value.toFixed(decimals)}${unit}`}
        {...{ name, min, max, step, value, disabled }}
        onChange={(event) => change(event.target.valueAsNumber)}
        onKeyDown={() => setByHand(false)}
        // The focus may be gone before the key comes up.
        onBlur={() => { setByHand(false); if (!held) commit() }}
        onKeyUp={() => { if (!held) commit() }}
      />
      <label ref={number} className="relative -mr-1.5 flex shrink-0 cursor-text items-center rounded-md px-1.5 py-0.5 text-base tabular-nums pointer-coarse:min-h-11 md:text-sm transition-colors duration-150 hover:bg-foreground/6 has-focus-visible:bg-card has-focus-visible:ring-2 has-focus-visible:ring-ring/60">
        {/* What is read is drawn; the field to type in lies over it. */}
        <span aria-hidden className={cn("pointer-events-none flex justify-end", typed !== undefined && "invisible")} style={{ minWidth: `${longest}ch` }}>
          {/* Under the hand it has to keep up. Everywhere else its digits roll. */}
          {held || typed !== undefined ? typed ?? shown : <Roll text={shown} />}
          <span className="text-muted-foreground">{unit}</span>
        </span>
        <Input
          inputMode="decimal"
          aria-label={t.type(ariaLabel ?? "")}
          disabled={disabled}
          value={typed ?? shown}
          onFocus={(event) => {
            const field = event.target as HTMLInputElement
            setTyped(shown)
            // After the redraw, and only if it is still wanted: selecting brings the focus back in some browsers.
            requestAnimationFrame(() => { if (document.activeElement === field) field.select() })
          }}
          onChange={(event) => setTyped(event.target.value)}
          onBlur={take}
          onKeyDown={(event) => {
            if (event.key === "Enter") { event.preventDefault(); range.current?.focus() }
            if (event.key === "Escape") { event.stopPropagation(); dropped.current = true; range.current?.focus() }
          }}
          className={cn("absolute inset-x-0 top-1/2 h-full -translate-y-1/2 border-0 bg-transparent bg-none px-1.5 py-0 text-right shadow-none focus-visible:ring-0 dark:bg-transparent", typed === undefined && "text-transparent")}
        />
      </label>
    </div>
  )
}
```
