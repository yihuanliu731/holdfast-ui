# Color picker (`color-picker`)

Pick a colour with a drop that holds it. While you drag, the picker says whether white or black text reads better on it, with the contrast ratio.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/color-picker
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/color-picker
```

## Use

```tsx
import { ColorField, ColorPicker } from "@/components/holdfast-ui/color-picker"
import { FormRow } from "@/components/holdfast-ui/form-row"

<ColorPicker
  label="Accent"
  value={accent}
  onValueChange={setAccent}
  onValueCommitted={save}
  presets={[{ value: "#0e9f6e", label: "Moss" }, { value: "#ef5b3c", label: "Persimmon" }]}
/>

// As one field among others, with the picker in a popover:
<ColorField label="Accent" name="accent" value={accent} onValueChange={setAccent} />

// In a form the row has the name:
<FormRow label="Accent" error={error}>
  {(control) => <ColorField {...control} name="accent" />}
</FormRow>
```

## When to use it

- People choose a colour of their own: a brand, a label, a chart.
- Text will stand on that colour, so it has to stay readable.

## When to use something else

- A handful of fixed colours is enough. Use `radio-group` with swatches.
- Light or dark, one of two or three looks. Use `segmented`.

## Props

### ColorPicker

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What the colour is for, for screen readers. Inside a `form-row`, which has a name already, leave it out. |
| `value` | `string` |  | `#rrggbb`, or `#rrggbbaa` with `alpha`, when you keep it yourself. |
| `defaultValue` | `string` | `"#2b7fff"` | Where it starts otherwise. |
| `onValueChange` | `(value: string) => void` |  | On every change, also in the middle of a drag. |
| `onValueCommitted` | `(value: string) => void` |  | Once, when the hand lets go, a key has done its work, or a preset was pressed. Save here. |
| `alpha` | `boolean` | `false` | Adds a bar for the opacity. |
| `presets` | `{ value: string; label: string }[]` | `[]` | Colours to start from, usually those of your brand. The label is the name for screen readers. |
| `contrast` | `boolean` | `true` | Says whether white or black text reads better on the colour, and whether it passes WCAG. See-through colours are judged on white. |
| `name` | `string` |  | Sends the colour with a form. |
| `disabled` | `boolean` | `false` | Cannot be changed. |
| `labels` | `{ saturation, brightness, hue, opacity, hex, pick, white, black, clearer, low, large, unclear, choose }` |  | Replace the built-in texts. |

### ColorField

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What the colour is for, for screen readers. Inside a `form-row`, which has a name already, leave it out. |
| `value` | `string` |  | `#rrggbb`, or `#rrggbbaa` with `alpha`, when you keep it yourself. |
| `defaultValue` | `string` | `"#2b7fff"` | Where it starts otherwise. |
| `onValueChange` | `(value: string) => void` |  | On every change, also in the middle of a drag. |
| `onValueCommitted` | `(value: string) => void` |  | Once, when the hand lets go, a key has done its work, or a preset was pressed. Save here. |
| `alpha` | `boolean` | `false` | Adds a bar for the opacity. |
| `presets` | `{ value: string; label: string }[]` | `[]` | Colours to start from, usually those of your brand. The label is the name for screen readers. |
| `contrast` | `boolean` | `true` | Says whether white or black text reads better on the colour, and whether it passes WCAG. See-through colours are judged on white. |
| `name` | `string` |  | Sends the colour with a form. |
| `disabled` | `boolean` | `false` | Cannot be changed. |
| `labels` | `{ saturation, brightness, hue, opacity, hex, pick, white, black, clearer, low, large, unclear, choose }` |  | Replace the built-in texts. |
| `id` | `string` |  | The id of the field. A `form-row` hands it over. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ← → | Saturation, one per cent. With Shift, ten. |
| ↑ ↓ | Brightness, one per cent. With Shift, ten. |
| Enter | In the field: takes `#abc`, `#aabbcc` or `rgb(…)`. |
| Enter / Space / ↓ | On the field: opens the picker. |
| Escape | During a drag: back to the old colour. While typing: forgets what was typed. Otherwise it closes the popover. |

## Reduced motion

The drop stays round and is at its new place at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `input`
- shadcn/ui `popover`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { PipetteIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { still, Tick, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { clamp, scaleOf, useDrag, useValue } from "@/lib/holdfast-ui/use-drag"

export const colorPickerLabels = {
  en: { saturation: "Saturation", brightness: "Brightness", hue: "Hue", opacity: "Opacity", hex: "Hex value", pick: "Pick a colour from the screen", white: "White", black: "Black", clearer: "reads better", low: "Too weak", large: "AA large", unclear: "Not a colour yet. Write it like #2b7fff.", choose: "Choose a colour" },
  zh: { saturation: "饱和度", brightness: "明度", hue: "色相", opacity: "不透明度", hex: "十六进制色值", pick: "从屏幕上取色", white: "白字", black: "黑字", clearer: "更清楚", low: "太弱", large: "只够大字", unclear: "这还不是一个颜色，写成 #2b7fff 这样。", choose: "选颜色" },
}

export interface ColorPreset { value: string; label: string }

export interface ColorPickerProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  /** What the colour is for, for screen readers. Inside a `form-row`, which has a name already, leave it out. */
  label?: string
  /** `#rrggbb`, or `#rrggbbaa` with `alpha`. */
  value?: string
  defaultValue?: string
  /** On every change, also in the middle of a drag. */
  onValueChange?: (value: string) => void
  /** Once, when the hand lets go, a key has done its work, or a preset was pressed. Save here. */
  onValueCommitted?: (value: string) => void
  /** Adds a bar for the opacity. */
  alpha?: boolean
  /** Colours to start from, usually those of your brand. */
  presets?: ColorPreset[]
  /** Says whether white or black text reads better on the colour, and whether it passes WCAG. */
  contrast?: boolean
  /** Sends the colour with a form. */
  name?: string
  disabled?: boolean
  labels?: Partial<(typeof colorPickerLabels)["en"]>
}

/** Hue 0–360, everything else 0–1. */
interface Colour { h: number; s: number; v: number; a: number }

// holdfast-ui-ignore H1: a colour picker has to begin with some colour
const START = "#2b7fff"
/** Half a drop: so far do its centre and the ends of every gradient stay away from the edge. */
const EDGE = 14, BAR = 10
const inset = (share: number, edge: number) => `calc(${edge}px + ${share.toFixed(4)} * (100% - ${2 * edge}px))`
// holdfast-ui-ignore H1: the spectrum itself
const RAINBOW = `linear-gradient(to right, ${["#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#ff00ff", "#ff0000"].map((c, i) => `${c} ${inset(i / 6, BAR)}`).join(", ")})`
// holdfast-ui-ignore H1: white to the left and black at the bottom are what saturation and brightness are
const SHADE = `linear-gradient(to top, #000000 ${EDGE}px, transparent calc(100% - ${EDGE}px)), linear-gradient(to right, #ffffff ${EDGE}px, transparent calc(100% - ${EDGE}px))`
// holdfast-ui-ignore H1: a see-through colour is judged on white, in the dark theme too, so it is shown on white
const PAPER = "linear-gradient(#ffffff, #ffffff)"
const CHECKS = "repeating-conic-gradient(color-mix(in oklab, var(--foreground) 18%, var(--card)) 0 25%, var(--card) 0 50%) 0 0 / 8px 8px"

/** `#abc`, `abcdef`, `#rrggbbaa` or `rgb(43 127 255 / 50%)`, as red, green, blue and opacity. */
function read(text: string): [number, number, number, number] | undefined {
  const plain = text.normalize("NFKC").trim().toLowerCase(), hex = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.exec(plain)?.[1]
  if (hex) {
    const [r = 0, g = 0, b = 0, a = 255] = (hex.length < 5 ? [...hex].map((c) => c + c) : hex.match(/../g)!).map((c) => parseInt(c, 16))
    return [r, g, b, a / 255]
  }
  const parts = /^rgba?\(([^)]+)\)$/.exec(plain)?.[1]?.split(/[\s,/]+/).filter(Boolean)
  if (!parts || parts.length < 3 || parts.length > 4) return
  const [r = NaN, g = NaN, b = NaN, a = 1] = parts.map((p, i) => (parseFloat(p) / (p.endsWith("%") ? 100 : 1)) * (p.endsWith("%") && i < 3 ? 255 : 1))
  return [r, g, b, a].some(Number.isNaN) ? undefined : [clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255), clamp(a, 0, 1)]
}
const sameColour = (a: string, b: string) => a === b || String(read(a)) === String(read(b))
/** Grey has no hue and black no saturation: there the drop stays where it was. */
function colourOf(text: string, old: Colour): Colour {
  const [r, g, b, a] = read(text) ?? read(START)!, max = Math.max(r, g, b), by = max - Math.min(r, g, b)
  const turn = !by ? old.h / 60 : max === r ? (g - b) / by : max === g ? 2 + (b - r) / by : 4 + (r - g) / by
  return { h: (turn * 60 + 360) % 360, s: max ? by / max : old.s, v: max / 255, a }
}
function rgbOf({ h, s, v }: Colour) {
  return [5, 3, 1].map((n) => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))) }) as [number, number, number]
}
const hexOf = (colour: Colour, alpha: boolean) => `#${[...rgbOf(colour), ...(alpha ? [Math.round(colour.a * 255)] : [])].map((n) => n.toString(16).padStart(2, "0")).join("")}`

/** How far white and black text stand out from the colour, by the formula of WCAG 2. See-through colours are judged on white. */
function contrastOf(colour: Colour) {
  const [r, g, b] = rgbOf(colour).map((n) => { const c = (n * colour.a + 255 * (1 - colour.a)) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }) as [number, number, number]
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b
  // Cut off, not rounded: 4.499 does not pass.
  return { white: Math.floor(105 / (light + 0.05)) / 100, black: Math.floor((light + 0.05) * 2000) / 100 }
}

/**
 * The grip: a drop that holds the colour. It swells in the hand, trails a little behind it, and
 * when let go it sways back into a circle. Called from outside it runs over in a straight line.
 */
function Drop({ x, y, colour, held, finger }: { x: number; y: number; colour: string; held: boolean; finger: boolean }) {
  const place = React.useRef<HTMLSpanElement>(null), body = React.useRef<HTMLSpanElement>(null), skin = React.useRef<HTMLSpanElement>(null)
  const state = React.useRef({ x, y, vx: 0, vy: 0, px: x, py: y, size: 1, ds: 0, tx: 0, ty: 0, dtx: 0, dty: 0, up: 0, ox: 0, oy: 0, frame: 0, last: 0 })
  React.useLayoutEffect(() => { const { current } = state; return () => cancelAnimationFrame(current.frame) }, [])
  React.useLayoutEffect(() => {
    const d = state.current, home = place.current!
    const draw = () => {
      home.style.left = inset(d.x, EDGE)
      home.style.top = inset(d.y, EDGE)
      home.style.translate = `0 ${-d.up}px`
      const pull = Math.min(Math.hypot(d.tx, d.ty), 0.42)
      home.style.scale = String(d.size)
      body.current!.style.transform = pull < 0.004 ? "none" : `rotate(${Math.atan2(d.ty, d.tx).toFixed(3)}rad) scale(${(1 + pull * 0.62).toFixed(3)}, ${(1 - pull * 0.34).toFixed(3)})`
      skin.current!.style.borderBottomLeftRadius = `${(50 - pull * 74).toFixed(1)}%`
    }
    // Pressed somewhere else, the drop comes over instead of jumping. From then on it is right under the hand.
    if (held && d.size < 1.1 && !d.ox && !d.oy) Object.assign(d, { ox: d.x - x, oy: d.y - y })
    if (held) Object.assign(d, { x: x + d.ox, y: y + d.oy })
    else Object.assign(d, { ox: 0, oy: 0 })
    if (still()) {
      Object.assign(d, { x, y, size: held ? 1.3 : 1, tx: 0, ty: 0, up: held && finger ? 40 : 0 })
      return draw()
    }
    draw()
    const run = (now: number) => {
      const time = Math.min(now - (d.last || now - 8), 34) / 1000, dt = time / 3, box = home.parentElement!
      d.last = now
      if (held) {
        const left = time * 28 > 0.02 && Math.abs(d.ox) + Math.abs(d.oy) > 0.002 ? Math.exp(-time * 28) : 0
        Object.assign(d, { ox: d.ox * left, oy: d.oy * left })
        Object.assign(d, { x: x + d.ox, y: y + d.oy })
        Object.assign(d, { vx: ((d.x - d.px) * box.clientWidth) / Math.max(time, 0.004), vy: ((d.y - d.py) * box.clientHeight) / Math.max(time, 0.004) })
      }
      // px per second make the tail, up to a point.
      const speed = Math.hypot(d.vx, d.vy), tail = speed ? Math.min(speed / 1200, 0.4) / speed : 0
      for (let i = 0; i < 3; i++) {
        if (!held) {
          const wide = box.clientWidth - 2 * EDGE, high = box.clientHeight - 2 * EDGE
          d.vx += (230 * (x - d.x) * wide - 28 * d.vx) * dt
          d.vy += (230 * (y - d.y) * high - 28 * d.vy) * dt
          d.x += (d.vx * dt) / wide
          d.y += (d.vy * dt) / high
        }
        d.dtx += (620 * (d.vx * tail - d.tx) - 19 * d.dtx) * dt
        d.dty += (620 * (d.vy * tail - d.ty) - 19 * d.dty) * dt
        d.tx += d.dtx * dt
        d.ty += d.dty * dt
        d.ds += (520 * ((held ? 1.42 : 1) - d.size) - 25 * d.ds) * dt
        d.size += d.ds * dt
        d.up += ((held && finger ? 40 : 0) - d.up) * Math.min(1, dt * 18)
      }
      Object.assign(d, { px: d.x, py: d.y })
      const calm = !held && Math.abs(d.x - x) + Math.abs(d.y - y) < 0.0004 && speed < 2 && Math.abs(d.size - 1) < 0.002 && Math.hypot(d.tx, d.ty) < 0.004 && Math.hypot(d.dtx, d.dty) < 0.05 && d.up < 0.3
      if (calm) Object.assign(d, { x, y, vx: 0, vy: 0, size: 1, ds: 0, tx: 0, ty: 0, dtx: 0, dty: 0, up: 0, last: 0 })
      else d.frame = requestAnimationFrame(run)
      draw()
    }
    cancelAnimationFrame(d.frame)
    d.frame = requestAnimationFrame(run)
  }, [x, y, held, finger])
  return (
    <span ref={place} aria-hidden data-drop="" className="pointer-events-none absolute z-10 size-0 drop-shadow-md" style={{ left: inset(x, EDGE), top: inset(y, EDGE) }}>
      <span ref={body} className="absolute -inset-2.75">
        {/* holdfast-ui-ignore H2: the rim lies on real colours, not on the theme */}
        <span ref={skin} className={cn("absolute inset-0 rotate-45 border-2 border-white ring-1 ring-black/15 group-data-keys/plane:ring-3 group-data-keys/plane:ring-ring", !held && "transition-[background-color] duration-300 motion-reduce:transition-none")} style={{ backgroundColor: colour, borderRadius: "50%" }} />
      </span>
      {/* holdfast-ui-ignore H2: light on the drop */}
      <span className="absolute -top-1.5 -left-1.5 h-1 w-1.5 -rotate-45 rounded-full bg-white/70 blur-[0.5px]" />
    </span>
  )
}

type Aria = Pick<React.AriaAttributes, "aria-describedby" | "aria-invalid" | "aria-required">

/** Hue and opacity: a bar with a round grip. */
function Bar({ label, value, max, text, ground, colour, disabled, aria, onHold, onSlide, onDone, onDrop }: { aria: Aria; label: string; value: number; max: number; text: string; ground: string; colour: string; disabled: boolean; onHold: () => void; onSlide: (value: number) => void; onDone: () => void; onDrop: () => void }) {
  const box = React.useRef<HTMLDivElement>(null), range = React.useRef<HTMLInputElement>(null)
  const [held, setHeld] = React.useState(false), [keys, setKeys] = React.useState(false)
  const follow = (x: number) => { const { left } = box.current!.getBoundingClientRect(); onSlide(clamp(((x - left) / scaleOf(box.current!) - BAR) / (box.current!.offsetWidth - 2 * BAR), 0, 1) * max) }
  const drag = useDrag({
    disabled,
    onStart: ({ x }, event) => { event.preventDefault(); range.current?.focus({ preventScroll: true }); setKeys(false); setHeld(true); onHold(); follow(x) },
    onMove: ({ x }) => follow(x),
    onEnd: (_, cancelled) => { setHeld(false); if (cancelled) onDrop(); else onDone() },
  })
  return (
    <div ref={box} data-held={held || undefined} data-keys={keys || undefined} {...drag} className="group/bar relative h-5 cursor-ew-resize touch-pan-y before:absolute before:inset-x-0 before:-inset-y-1 pointer-coarse:my-1 pointer-coarse:before:-inset-y-3">
      <span aria-hidden className="absolute inset-x-0 inset-y-1 rounded-full" style={{ background: ground }} />
      <span aria-hidden className="absolute inset-x-0 inset-y-1 rounded-full ring-1 ring-foreground/12 ring-inset" />
      <span aria-hidden className={cn("pointer-events-none absolute top-1/2 size-0 transition-[left,scale] ease-hf-spring motion-reduce:transition-none", held ? "scale-115 [transition-duration:0ms,300ms]" : "duration-400")} style={{ left: inset(value / max, BAR) }}>
        {/* holdfast-ui-ignore H2: the rim lies on real colours, not on the theme */}
        <span className="absolute -inset-2.25 rounded-full border-2 border-white shadow-md ring-1 ring-black/15 group-data-keys/bar:ring-3 group-data-keys/bar:ring-ring" style={{ background: colour }} />
      </span>
      <input ref={range} type="range" className="sr-only" {...aria} aria-label={label} aria-valuetext={text} min={0} max={max} step={max / 100 > 1 ? 1 : max / 100} value={value} disabled={disabled} onChange={(event) => onSlide(event.target.valueAsNumber)} onKeyDown={() => setKeys(true)} onKeyUp={(event) => { if (event.key === "Tab") setKeys(true); else onDone() }} onBlur={() => setKeys(false)} />
    </div>
  )
}

/** White and black text on the colour. The one that reads better takes the room, on the raised sheet. */
function Contrast({ colour, hex, t }: { colour: Colour; hex: string; t: (typeof colorPickerLabels)["en"] }) {
  const found = contrastOf(colour), best = found.white >= found.black ? "white" : "black"
  const turned = useChanged(best)
  return (
    <div className="flex gap-1 text-xs">
      <span className="sr-only">{`${t[best]} ${t.clearer}, ${found[best]}:1, ${found[best] >= 7 ? "AAA" : "AA"}`}</span>
      {(["white", "black"] as const).map((ink) => {
        const ratio = found[ink], wins = ink === best
        return (
          <span key={ink} aria-hidden data-best={wins || undefined} style={{ flexGrow: wins ? 1.5 : 1 }} className={cn("flex min-w-0 basis-0 flex-col gap-1 rounded-lg p-1 ring-1 transition-[flex-grow,background-color,box-shadow] duration-400 ease-hf-spring motion-reduce:transition-none", wins ? "bg-card shadow-sm ring-foreground/8 dark:bg-foreground/12" : "ring-transparent")}>
            {/* The words are written as they would be. That some of them can hardly be read is the point. */}
            {/* holdfast-ui-ignore H2: this is about black and white */}
            <span className={cn("flex h-8 items-center justify-center overflow-clip rounded-md px-1.5 text-sm font-medium whitespace-nowrap ring-1 ring-foreground/8 ring-inset", ink === "white" ? "text-white" : "text-black")} style={{ background: `linear-gradient(${hex}, ${hex}), ${PAPER}` }}>
              {t[ink]}{wins && <span className="whitespace-pre">{/\w$/.test(t[ink]) && " "}{t.clearer}</span>}
            </span>
            <span className={cn("flex items-center justify-between gap-1 px-1 tabular-nums", !wins && "text-muted-foreground")}>
              {ratio.toFixed(2)}
              <span className={cn("flex items-center gap-0.5 whitespace-nowrap", wins ? "font-medium text-success" : "")}>
                {ratio >= 4.5 && <Tick key={ink + String(wins)} draw={turned && wins} className="size-3" />}
                {ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? t.large : t.low}
              </span>
            </span>
          </span>
        )
      })}
    </div>
  )
}

interface EyeDropperWindow { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }
const never = () => () => {}

export function ColorPicker({ label, value: controlled, defaultValue = START, onValueChange, onValueCommitted, alpha = false, presets = [], contrast = true, name, disabled = false, labels, id, className, "aria-label": ariaLabel = label, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid = false, "aria-required": required, onBlur, ...props }: ColorPickerProps) {
  const t = useLabels(colorPickerLabels, labels)
  const { value: written, change: ask, commit, undo } = useValue(controlled ?? undefined, defaultValue, { onValueChange, onValueCommitted, same: sameColour })
  const [kept, setKept] = React.useState<Colour>(() => colourOf(controlled ?? defaultValue, { h: 215, s: 0, v: 0, a: 1 }))
  // Many colours have the same hex value, all the blacks for example. Ours is the one that was meant, as long as it fits.
  const given = hexOf(colourOf(written, kept), alpha), colour = hexOf(kept, alpha) === given ? kept : colourOf(given, kept)
  const [held, setHeld] = React.useState<"mouse" | "finger">(), [keys, setKeys] = React.useState(false)
  const [typed, setTyped] = React.useState<string>(), [wrong, setWrong] = React.useState(false)
  const plane = React.useRef<HTMLDivElement>(null), across = React.useRef<HTMLInputElement>(null), along = React.useRef<HTMLInputElement>(null), field = React.useRef<HTMLSpanElement>(null)
  const latest = React.useRef(colour), saved = React.useRef(colour)
  React.useLayoutEffect(() => { latest.current = colour })
  const canPick = React.useSyncExternalStore(never, () => "EyeDropper" in window, () => false)

  const change = (part: Partial<Colour>) => {
    const next = { ...latest.current, ...part }, hex = hexOf(next, alpha), was = hexOf(latest.current, alpha)
    latest.current = next
    setKept(next)
    if (hex !== was) ask(hex)
  }
  const begin = () => { saved.current = latest.current }
  /** Back to where the hand began, with the hue it had there. */
  const back = () => { change(saved.current); undo() }
  /** A colour from somewhere else: a preset, the screen, the field. */
  const take = (text: string) => {
    const next = colourOf(text, latest.current)
    change(alpha ? next : { ...next, a: 1 })
    commit()
  }

  const follow = (x: number, y: number) => {
    const box = plane.current!, { left, top } = box.getBoundingClientRect(), scale = scaleOf(box)
    change({ s: clamp(((x - left) / scale - EDGE) / (box.offsetWidth - 2 * EDGE), 0, 1), v: 1 - clamp(((y - top) / scale - EDGE) / (box.offsetHeight - 2 * EDGE), 0, 1) })
  }
  const drag = useDrag({
    disabled,
    onStart: ({ x, y }, event) => {
      event.preventDefault()
      begin()
      across.current?.focus({ preventScroll: true })
      setKeys(false)
      setHeld(event.pointerType === "touch" ? "finger" : "mouse")
      follow(x, y)
    },
    onMove: ({ x, y }) => follow(x, y),
    onEnd: (_, cancelled) => {
      setHeld(undefined)
      if (cancelled) back()
      else commit()
    },
  })
  const plainKeys = (event: React.KeyboardEvent) => {
    const by = event.shiftKey ? 0.1 : 0.01, { s, v } = latest.current
    const move: Partial<Colour> | undefined = { ArrowLeft: { s: s - by }, ArrowRight: { s: s + by }, ArrowDown: { v: v - by }, ArrowUp: { v: v + by }, PageDown: { v: v - 0.1 }, PageUp: { v: v + 0.1 }, Home: { s: 0 }, End: { s: 1 } }[event.key]
    setKeys(true)
    if (!move) return
    event.preventDefault()
    // The one that changes has the focus, so its new value is what is read out.
    ;(move.s === undefined ? along : across).current?.focus()
    change({ ...(move.s !== undefined && { s: clamp(move.s, 0, 1) }), ...(move.v !== undefined && { v: clamp(move.v, 0, 1) }) })
  }
  const aria = { "aria-describedby": describedBy, "aria-invalid": invalid || undefined, "aria-required": required }
  const bar = { disabled, aria, onHold: begin, onDone: commit, onDrop: back }
  const range = { ...aria, type: "range", min: 0, max: 100, disabled, onKeyDown: plainKeys, onBlur: () => setKeys(false), onKeyUp: (event: React.KeyboardEvent) => { if (event.key === "Tab") setKeys(true); else commit() } } as const

  const write = (strict: boolean) => {
    if (typed === undefined) return
    if (read(typed)) take(typed)
    else if (strict) {
      setWrong(true)
      if (!still()) field.current?.animate([0, -5, 4, -2, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 320, easing: "ease-out" })
      return
    }
    setTyped(undefined)
    setWrong(false)
  }
  const solid = hexOf(colour, false), pure = hexOf({ h: colour.h, s: 1, v: 1, a: 1 }, false), percent = (n: number) => `${Math.round(n * 100)}%`

  const enter = () => across.current?.focus()

  return (
    <div
      role="group"
      data-slot="color-picker"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy ?? (ariaLabel ? undefined : id)}
      aria-disabled={disabled || undefined}
      {...props}
      // The focus may be gone before the key comes up.
      onBlur={(event) => { onBlur?.(event); if (!held && !event.currentTarget.contains(event.relatedTarget)) commit() }}
      className={cn("isolate flex w-66 max-w-full min-w-0 flex-col gap-1 rounded-xl bg-secondary p-1 text-sm select-none", String(invalid) === "true" ? "inset-ring-1 inset-ring-destructive ring-3 ring-destructive/20 dark:ring-destructive/40" : "ring-1 ring-foreground/6 ring-inset", disabled && "opacity-50", className)}
    >
      {/* The `<label>` of a form row can only reach one control. From here the focus goes on to the first. */}
      {id && <button type="button" id={id} tabIndex={-1} aria-hidden disabled={disabled} onFocus={enter} onClick={enter} className="sr-only" />}
      {/* More is to the right on every page: the drop, the bars, the hand and the arrow keys all count on it. */}
      <div ref={plane} dir="ltr" data-keys={keys || undefined} data-held={held} data-plane="" {...drag} className={cn("group/plane relative h-40 cursor-crosshair touch-none rounded-lg ring-1 ring-foreground/8 ring-inset", held && "cursor-none", !held && "transition-[background-color] duration-300 motion-reduce:transition-none")} style={{ backgroundColor: pure, backgroundImage: SHADE }}>
        <input ref={across} className="sr-only" {...range} aria-label={t.saturation} aria-valuetext={percent(colour.s)} value={Math.round(colour.s * 100)} onChange={(event) => change({ s: event.target.valueAsNumber / 100 })} />
        <input ref={along} className="sr-only" {...range} tabIndex={-1} aria-label={t.brightness} aria-valuetext={percent(colour.v)} value={Math.round(colour.v * 100)} onChange={(event) => change({ v: event.target.valueAsNumber / 100 })} />
        <Drop x={colour.s} y={1 - colour.v} colour={solid} held={held !== undefined} finger={held === "finger"} />
      </div>

      <div dir="ltr" className="flex flex-col gap-1.5 px-1 py-1.5">
        <Bar {...bar} label={t.hue} value={colour.h} max={360} text={`${Math.round(colour.h)}°`} ground={RAINBOW} colour={pure} onSlide={(h) => change({ h: Math.min(h, 359.9) })} />
        {alpha && <Bar {...bar} label={t.opacity} value={colour.a} max={1} text={percent(colour.a)} ground={`linear-gradient(to right, transparent ${BAR}px, ${solid} calc(100% - ${BAR}px)), ${CHECKS}`} colour={`linear-gradient(${hexOf(colour, true)}, ${hexOf(colour, true)}), ${CHECKS}`} onSlide={(a) => change({ a })} />}
      </div>

      {contrast && <Contrast colour={colour} hex={hexOf(colour, alpha)} t={t} />}

      <div className="flex items-center gap-1 p-1">
        <span ref={field} dir="ltr" className="relative min-w-0 flex-1">
          <Input
            aria-label={t.hex}
            aria-invalid={wrong || undefined}
            spellCheck={false}
            autoComplete="off"
            disabled={disabled}
            value={typed ?? given.toUpperCase()}
            className="bg-card tabular-nums"
            onFocus={(event) => { const input = event.currentTarget as HTMLInputElement; requestAnimationFrame(() => { if (document.activeElement === input) input.select() }) }}
            onChange={(event) => { setTyped(event.target.value); setWrong(false) }}
            onBlur={() => write(false)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && typed !== undefined) { event.preventDefault(); write(true) }
              if (event.key === "Escape" && typed !== undefined) { event.stopPropagation(); setTyped(undefined); setWrong(false) }
            }}
          />
          {alpha && <span aria-hidden className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-muted-foreground tabular-nums">{percent(colour.a)}</span>}
        </span>
        {canPick && (
          <Button type="button" variant="ghost" size="icon" aria-label={t.pick} disabled={disabled} className="text-muted-foreground hover:bg-foreground/8 hover:text-foreground" onClick={() => {
            // Leaving with Escape is no mistake.
            new (window as unknown as Required<EyeDropperWindow>).EyeDropper().open().then(({ sRGBHex }) => take(sRGBHex), () => {})
          }}>
            <PipetteIcon aria-hidden />
          </Button>
        )}
      </div>

      {presets.length > 0 && (
        <div className="flex flex-wrap pb-0.5">
          {presets.map((preset) => {
            const hex = hexOf(colourOf(preset.value, kept), alpha), on = hex === given
            return (
              <Button key={preset.value} type="button" variant="ghost" size="icon-sm" aria-label={preset.label} aria-pressed={on} disabled={disabled} onClick={() => take(preset.value)} className="group/preset hover:bg-transparent">
                <span className={cn("size-5 rounded-md ring-1 ring-foreground/12 ring-inset transition-shadow duration-120 group-hover/preset:ring-2 group-hover/preset:ring-foreground/40 motion-reduce:transition-none pointer-coarse:size-7", on && "outline-2 outline-offset-2 outline-foreground/70")} style={{ background: `linear-gradient(${hex}, ${hex}), ${CHECKS}` }} />
              </Button>
            )
          })}
        </div>
      )}
      {name && <input type="hidden" name={name} value={given} disabled={disabled} />}
      <LiveRegion message={wrong ? t.unclear : ""} />
    </div>
  )
}

export interface ColorFieldProps
  extends Pick<ColorPickerProps, "label" | "value" | "defaultValue" | "onValueChange" | "onValueCommitted" | "alpha" | "presets" | "contrast" | "name" | "disabled" | "labels">,
    Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children" | "type" | "name"> {
  id?: string
}

/** A button with the colour and its hex value on it. The picker opens beside it. */
export function ColorField({ label, value: controlled, defaultValue = START, onValueChange, onValueCommitted, alpha = false, presets, contrast, labels, disabled = false, id, name, className, "aria-label": ariaLabel = label, onKeyDown, ...props }: ColorFieldProps) {
  const t = useLabels(colorPickerLabels, labels)
  const [open, setOpen] = React.useState(false)
  const [own, setOwn] = React.useState(defaultValue)
  const value = hexOf(colourOf(controlled ?? own, { h: 0, s: 0, v: 0, a: 1 }), alpha)
  // In a form row the name belongs to the field, and cannot be had from there.
  const name_ = ariaLabel ?? t.choose
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        // A name, a value and a popup: a combobox, as `select` is. Only so can it be required.
        role="combobox"
        aria-label={ariaLabel}
        disabled={disabled}
        {...props}
        onKeyDown={(event) => { onKeyDown?.(event); if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true) } }}
        render={<Button type="button" variant="outline" data-slot="color-field" className={cn("justify-start pl-1.5 font-normal tabular-nums", className)} />}
      >
        <span aria-hidden className="size-5 rounded-md ring-1 ring-foreground/12 ring-inset" style={{ background: `linear-gradient(${value}, ${value}), ${CHECKS}` }} />
        <span dir="ltr">{value.toUpperCase()}</span>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label={name_} className="w-66 max-w-(--available-width) rounded-xl p-0">
        <ColorPicker label={name_} {...{ alpha, presets, contrast, labels, value, onValueCommitted }} onValueChange={(next) => { setOwn(next); onValueChange?.(next) }} />
      </PopoverContent>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    </Popover>
  )
}
```
