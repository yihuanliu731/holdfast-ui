# Number scrub (`number-scrub`)

A number field you change by dragging its name sideways. The digits turn like an odometer, a tape below shows how far you have gone, and it works out sums such as 12*3 or +10%.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/number-scrub
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/number-scrub
```

## Use

```tsx
import { FormRow } from "@/components/holdfast-ui/form-row"
import { NumberScrub } from "@/components/holdfast-ui/number-scrub"

const [price, setPrice] = useState<number | null>(1280)

<NumberScrub label="Price" min={0} step={0.5} format={{ style: "currency", currency: "USD" }}
  value={price} onValueChange={setPrice} onValueCommitted={save} />

// In a form the row has the name:
<FormRow label="Amount" error={error}>
  {(control) => <NumberScrub {...control} name="amount" min={0} />}
</FormRow>
```

## When to use it

- Numbers people know, and still want to nudge: a width, an amount, a quantity.
- A wide range with small steps, where a slider would be too coarse.

## When to use something else

- Trying out a value by eye, such as opacity. Use `fine-slider`.
- Digits that are not a quantity: phone numbers, card numbers, codes. Use `input` or `code-input`.

## Props

### NumberScrub

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | Stands in front, is what one drags, and is the name for screen readers. Inside a `form-row`, which has a name already, leave it out. |
| `icon` | `ReactNode` |  | Stands in front of the name, or in its place. |
| `value` | `number \| null` |  | The value, when you keep it yourself. `null` means nothing has been filled in yet. |
| `defaultValue` | `number \| null` | `null` | Where it starts otherwise. |
| `onValueChange` | `(value: number \| null) => void` |  | On every change, also in the middle of a drag. |
| `onValueCommitted` | `(value: number \| null) => void` |  | Once, when the hand lets go, a key has done its work, or typing is over. Save here. |
| `min` | `number` | `none` | Smallest value. |
| `max` | `number` | `none` | Largest value. |
| `step` | `number` | `1` | Distance between two values. Sets how many decimals are shown. |
| `unit` | `string` |  | Written after the number, for example `px`. |
| `format` | `Intl.NumberFormatOptions` |  | How the number is written: currency, percent, decimals. |
| `locale` | `string` | `from the built-in texts` | Language of the number, such as `de-DE`. What is typed is read the same way: there `1,5` is one and a half, and `1.5` is sent back with a message. |
| `travel` | `number` | `6` | How many px the hand moves for one step, from 4 up. With Shift every step counts ten. |
| `placeholder` | `string` |  | Shown while it is empty. |
| `size` | `"default" \| "lg"` | `"default"` | `lg` is for the one number a page is about. |
| `name` | `string` |  | Sends the plain number with a form. |
| `disabled` | `boolean` | `false` | Cannot be changed. |
| `labels` | `{ less, more, unclear }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ↑ ↓ | One step. With Shift, ten. |
| Page Up / Page Down | Ten steps. |
| Enter | Works out what was typed: `12*3`, `(8+4)/2`, `+10%`. Pressed again, it sends the form. |
| Escape | During a drag: back to where it was. While typing: forgets what was typed. |

## Reduced motion

Digits change at once and the tape appears without sliding out.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `input`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, MinusIcon, PlusIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { still } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease } from "@/lib/holdfast-ui/motion"
import { clamp, rubber, scaleOf, toStep, useDrag, useValue } from "@/lib/holdfast-ui/use-drag"

export const numberScrubLabels = {
  en: { less: "Decrease", more: "Increase", unclear: "Not a number yet. Check what you typed." },
  zh: { less: "减少", more: "增加", unclear: "这还不是一个数，检查一下输入的内容。" },
}

export interface NumberScrubProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  /** Stands in front, is what one drags, and is the name for screen readers. Inside a `form-row`, which has a name already, leave it out. */
  label?: string
  /** Stands in front of the name, or in its place. */
  icon?: React.ReactNode
  /** `null` means nothing has been filled in yet. */
  value?: number | null
  defaultValue?: number | null
  /** On every change, also in the middle of a drag. */
  onValueChange?: (value: number | null) => void
  /** Once, when the hand lets go, a key has done its work, or typing is over. Save here. */
  onValueCommitted?: (value: number | null) => void
  min?: number
  max?: number
  /** Distance between two values. Sets how many decimals are shown. */
  step?: number
  /** Written after the number, for example `px`. */
  unit?: string
  /** How the number is written, as for `Intl.NumberFormat`: currency, percent, decimals. */
  format?: Intl.NumberFormatOptions
  /** Language of the number, such as `de-DE`. Otherwise that of the built-in texts. */
  locale?: string
  /** How many px the hand moves for one step. Shift makes every step ten. */
  travel?: number
  placeholder?: string
  /** `lg` is for the one number a page is about. */
  size?: "default" | "lg"
  /** Sends the plain number with a form. */
  name?: string
  disabled?: boolean
  labels?: Partial<(typeof numberScrubLabels)["en"]>
}

/** −9 … 0 … 9 and round again, so that a wheel can pass through zero either way. */
const WHEEL = Array.from({ length: 21 }, (_, i) => Math.abs(i - 10) % 10).join("\n")
const turned = (at: number) => `0 ${(-(10 + (at % 10)) / 21) * 100}%`

/** One place of the written number. `count` is how often its wheel has gone on by one: 128 for the tens of 1,284. */
interface Place { key: string; text: string; on: boolean; count?: number }

/** The number, taken apart. Places it does not need yet are there too, folded up, so that they can open and close. */
function placesOf(value: number, write: Intl.NumberFormat, wide: Intl.NumberFormat, room: number): Place[] {
  const parts = write.formatToParts(value), minus = value < 0 && parts.some((p) => p.type === "minusSign")
  const whole = parts.filter((p) => p.type === "integer").map((p) => p.value).join(""), rest = parts.find((p) => p.type === "fraction")?.value ?? ""
  const length = Math.max(whole.length, room) + 1, digits = whole.padStart(length, "0") + rest
  // The wheels only have the digits 0 to 9. Arabic ones, for example, are simply written.
  if (/[^0-9]/.test(digits)) return []
  const percent = write.resolvedOptions().style === "percent" ? 100 : 1
  let at = 0
  return wide.formatToParts(-(10 ** (length - 1)) / percent).flatMap((part, i): Place[] => {
    if (part.type === "minusSign") return [{ key: "minus", text: "−", on: minus }]
    if (part.type === "integer" || part.type === "fraction")
      return [...part.value].map(() => {
        const place = length - 1 - at++
        return { key: `d${place}`, text: digits.at(at - 1) ?? "", on: place < whole.length && -place <= rest.length, count: Number(digits.slice(0, at)) * (minus ? -1 : 1) }
      })
    if (part.type === "group") return [{ key: `g${length - at}`, text: part.value, on: length - at < whole.length }]
    return [{ key: `${part.type}${i}`, text: part.value, on: part.type !== "decimal" || rest !== "" }]
  })
}

/** Turns only the wheels whose digit changes: up for more, down for less, and never more than once around. */
function Odometer({ places, quick }: { places: Place[]; quick: boolean }) {
  const box = React.useRef<HTMLSpanElement>(null)
  const wheels = React.useRef(new Map<string, { goal: number; at: number; to: number; speed: number; on: boolean }>())
  const frame = React.useRef(0)
  const pace = React.useRef(quick)
  React.useLayoutEffect(() => () => cancelAnimationFrame(frame.current), [])
  React.useLayoutEffect(() => {
    pace.current = quick
    const calm = still()
    const show = (key: string, at: number) => { box.current!.querySelector<HTMLElement>(`[data-wheel="${key}"]`)?.style.setProperty("translate", turned(at)) }
    let moving = false
    for (const { key, count, on } of places) {
      if (count === undefined) continue
      const wheel = wheels.current.get(key)
      if (!wheel || calm) wheels.current.set(key, { goal: count, at: count, to: count, speed: 0, on })
      else {
        // A place that opens comes in from right beside its digit: no zeros in front of a number that never had them.
        if (on && !wheel.on) Object.assign(wheel, { goal: count, at: count - 0.8 * Math.sign(count), to: count })
        wheel.on = on
        if (wheel.goal !== count) {
          const up = count > wheel.at
          let at = wheel.at % 10, to = count % 10
          if (up && to < at) { if (count > 0) to += 10; else at -= 10 }
          if (!up && to > at) { if (count >= 0) at += 10; else to -= 10 }
          Object.assign(wheel, { goal: count, at, to })
        }
        if (wheel.at !== wheel.to) moving = true
        show(key, wheel.at)
      }
    }
    cancelAnimationFrame(frame.current)
    if (!moving) return
    let last = 0
    const turn = (now: number) => {
      // Two small steps a frame: a stiff spring stays calm that way.
      const time = last ? Math.min(now - last, 34) / 2000 : 0.004, pull = pace.current ? 42 : 16, brake = pace.current ? 2 : 1.7
      last = now
      let busy = false
      for (const [key, wheel] of wheels.current) {
        if (wheel.at === wheel.to) continue
        for (let i = 0; i < 2; i++) {
          wheel.speed += (pull * pull * (wheel.to - wheel.at) - brake * pull * wheel.speed) * time
          wheel.at += wheel.speed * time
        }
        if (Math.abs(wheel.to - wheel.at) < 0.004 && Math.abs(wheel.speed) < 0.1) Object.assign(wheel, { at: wheel.to, speed: 0 })
        else busy = true
        show(key, wheel.at)
      }
      if (busy) frame.current = requestAnimationFrame(turn)
    }
    frame.current = requestAnimationFrame(turn)
  })
  return (
    <span ref={box} className="flex h-[1lh] overflow-clip mask-y-from-76%">
      {places.map(({ key, text, on, count }) => (
        <span key={key} style={{ gridTemplateColumns: on ? "1fr" : "0fr" }} className={cn("inline-grid transition-[grid-template-columns,opacity] ease-hf-glide motion-reduce:transition-none", on ? "duration-200" : "opacity-0 duration-120")}>
          <span className="h-[1lh] min-w-0 overflow-x-clip whitespace-pre">
            {count === undefined ? text : <span data-wheel={key} className="block" style={{ translate: turned(count) }}>{WHEEL}</span>}
          </span>
        </span>
      ))}
    </span>
  )
}

interface Marks { group: string; decimal: string; inner: number; last: number; digits: string[] }
/** How this language writes a number: its marks, how many digits stand between them, and the digits themselves. */
function marksOf(locale: string): Marks {
  const parts = new Intl.NumberFormat(locale).formatToParts(-1234567890.5), find = (type: string) => parts.find((p) => p.type === type)?.value.normalize("NFKC") ?? ""
  const lengths = parts.filter((p) => p.type === "integer").map((p) => p.value.length)
  const digits = new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210)
  return { group: find("group") || " ", decimal: find("decimal") || ".", inner: lengths.at(-2) ?? 3, last: lengths.at(-1) ?? 3, digits: [...digits].reverse() }
}
/** Every number in the text as a program writes it: `1.280,50` in German is 1280.50. A `?` where a mark is not in its place: there, 1.5 is neither 1,5 nor 15. */
function plainly(text: string, { group, decimal, inner, last }: Marks) {
  const between = `[${[...new Set([group, " ", "'", "’"])].filter((mark) => mark !== decimal).join("")}]`
  const whole = new RegExp(`^(\\d*|[1-9]\\d{0,2}(${between})(\\d{${inner}}\\2)*\\d{${last}})$`)
  return text.replace(/[\d.,'’٫٬ ]*\d[\d.,'’٫٬ ]*/g, (run) => {
    // Where the point is no thousands mark it can only be a decimal one, as on the number pad.
    const [front = "", end, more] = (group === "." ? run : run.replaceAll(".", decimal)).trim().split(decimal)
    return more === undefined && whole.test(front) && /^\d*$/.test(end ?? "") ? front.replace(/\D/g, "") + (end === undefined ? "" : `.${end}`) : "?"
  })
}

/** Works out `12*3`, `(8+4)/2` and, like a pocket calculator, `200+10%`. Undefined when it is no sum. */
function calculate(sum: string) {
  let i = 0
  const one = (): number => {
    if (sum[i] === "-") return i++, -one()
    if (sum[i] === "+") return i++, one()
    let n = NaN
    if (sum[i] === "(") { i++; n = all(); if (sum[i++] !== ")") return NaN }
    else { const digits = /^(\d+\.?\d*|\.\d+)/.exec(sum.slice(i))?.[0]; if (digits) { n = Number(digits); i += digits.length } }
    while (sum[i] === "%") { i++; n /= 100 }
    return n
  }
  const product = () => {
    let n = one()
    while (sum[i] === "*" || sum[i] === "/") n = sum[i++] === "*" ? n * one() : n / one()
    return n
  }
  const all = (): number => {
    let n = product()
    while (sum[i] === "+" || sum[i] === "-") {
      const sign = sum[i++] === "+" ? 1 : -1, from = i, next = product()
      n += sign * next * (/^[\d.]+%$/.test(sum.slice(from, i)) ? n : 1)
    }
    return n
  }
  const n = all()
  return i === sum.length && Number.isFinite(n) ? n : undefined
}

export function NumberScrub({ label, icon, value: controlled, defaultValue = null, onValueChange, onValueCommitted, min = -Infinity, max = Infinity, step = 1, unit, format, locale: tongue, travel = 6, placeholder, size = "default", name, disabled = false, labels, id, className, "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid, "aria-required": required, ...props }: NumberScrubProps) {
  const t = useLabels(numberScrubLabels, labels)
  const spoken = useLocale(), locale = tongue ?? (spoken === "zh" ? "zh-CN" : "en-US")
  const own = React.useId(), fieldId = id ?? own
  const { value, now, change, commit, undo } = useValue<number | null>(controlled, defaultValue, { onValueChange, onValueCommitted })
  const [typed, setTyped] = React.useState<string>()
  const [wrong, setWrong] = React.useState(false)
  // A new number, from outside for example: what could not be read is no longer in question.
  const [seen, setSeen] = React.useState(value)
  if (!Object.is(seen, value)) {
    setSeen(value)
    if (wrong) { setWrong(false); setTyped(undefined) }
  }
  const [held, setHeld] = React.useState(false)
  /** Where the tape was put in, in lines from its zero, and what one line of it is worth. */
  const [tape, setTape] = React.useState({ base: 0, gear: 1 })
  const field = React.useRef<HTMLInputElement>(null)
  const sheet = React.useRef<HTMLSpanElement>(null)
  const strip = React.useRef<HTMLSpanElement>(null)
  const hand = React.useRef({ x: 0, raw: 0, base: 0, gear: 1, scale: 1 })
  /** The press on a button that goes on counting. */
  const again = React.useRef<{ stop?: () => void; ran?: boolean }>({})
  React.useEffect(() => () => again.current.stop?.(), [])

  const decimals = (String(step).split(".")[1] ?? "").length, zero = Number.isFinite(min) ? min : 0, first = clamp(0, min, max)
  const wanted = JSON.stringify(format ?? {})
  const marks = React.useMemo(() => marksOf(locale), [locale])
  const { write, wide, plain, currency, percent } = React.useMemo(() => {
    const own = JSON.parse(wanted) as Intl.NumberFormatOptions, places = Math.max(0, decimals - (own.style === "percent" ? 2 : 0))
    // A currency with cents has two of them, whatever the step is.
    const free = own.minimumFractionDigits ?? own.maximumFractionDigits ?? own.notation ?? (own.style === "currency" && places ? "cents" : undefined)
    const fixed = free === undefined ? { minimumFractionDigits: places, maximumFractionDigits: places } : {}
    const write = new Intl.NumberFormat(locale, { ...own, ...fixed }), { maximumFractionDigits } = write.resolvedOptions()
    return {
      write,
      wide: new Intl.NumberFormat(locale, { ...own, minimumFractionDigits: maximumFractionDigits, maximumFractionDigits }),
      // The tape has no room for a currency on every line.
      plain: new Intl.NumberFormat(locale, { style: own.style === "percent" ? "percent" : "decimal", maximumFractionDigits }),
      currency: write.formatToParts(1).find((p) => p.type === "currency")?.value,
      percent: own.style === "percent",
    }
  }, [locale, wanted, decimals])
  // A real minus sign is as wide as a digit.
  const say = (n: number) => write.format(n).replace("-", "−")
  const shown = value === null ? "" : say(value)
  const ends = [min, max].filter(Number.isFinite), room = Math.max(0, ...ends.map((n) => Math.trunc(Math.abs(n) * (percent ? 100 : 1)).toString().length))
  const longest = Math.max(shown.length, ...ends.map((n) => say(n).length))
  const places = React.useMemo(() => (value === null ? [] : placesOf(value, write, wide, room)), [value, write, wide, room])
  // Unusual formats, 1.2K for example, have no wheels. They are simply written.
  const rolls = places.filter((p) => p.on).map((p) => p.text).join("") === shown

  const fit = (n: number) => clamp(toStep(n, step, zero), min, max)
  /** What the typed text comes to. A sign in front goes on from the number that is there. */
  const read = (text: string) => {
    // NFKC turns every kind of space into one, and full-width signs into plain ones. The marks for the writing direction are invisible.
    let sum = text.normalize("NFKC").replace(/[\u061c\u200e\u200f]|^\s*=/g, "")
    for (const extra of [unit, currency]) if (extra) sum = sum.replaceAll(extra.normalize("NFKC").trim(), "")
    marks.digits.forEach((digit, i) => { sum = sum.replaceAll(digit, String(i)) })
    sum = plainly(sum.replaceAll("−", "-").replaceAll(/[×x]/g, "*").replaceAll("÷", "/").replaceAll("。", ".").replaceAll("٪", "%"), marks).replace(/\s/g, "")
    if (percent) sum = sum.replaceAll("%", "")
    const scale = percent ? 100 : 1, onward = /^[+*/]/.test(sum) || (/^-/.test(sum) && (min >= 0 || /^-[\d.]+%$/.test(sum)))
    const result = calculate(onward ? `(${(now() ?? first) * scale})${sum}` : sum)
    return result === undefined ? undefined : { sum: onward || /\d[-+*/%(]/.test(sum), past: result / scale > max, value: fit(result / scale) }
  }
  const take = (strict: boolean) => {
    if (typed === undefined) return true
    const next = typed.trim() ? read(typed) : { value: null }
    if (!next && strict) {
      setWrong(true)
      if (!still()) sheet.current?.animate([0, -5, 4, -2, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 320, easing: "ease-out" })
      return false
    }
    setTyped(undefined)
    setWrong(false)
    if (next) change(next.value)
    commit()
    return true
  }
  /** Before the hand sets another number: says once that the text cannot be read. Whoever goes on all the same starts from the last number. */
  const leave = () => take(!wrong)
  const go = (steps: number) => {
    const from = now(), next = from === null ? first : fit(from + steps * step)
    // At the end it leans against the stop.
    if (next === from && !still()) sheet.current?.firstElementChild?.animate([{ translate: "0 0" }, { translate: `0 ${steps > 0 ? -3 : 3}px`, offset: 0.25 }, { translate: "0 0" }], { duration: 320, easing: ease.glide })
    change(next)
  }

  // A button that is held down counts on over many pictures: with the limits, and for the page, of now.
  const counting = React.useRef({ go, disabled })
  React.useLayoutEffect(() => { counting.current = { go, disabled } })

  const lay = () => {
    const { raw, base, gear } = hand.current, worth = step * gear, end = clamp(raw, min, max)
    strip.current?.style.setProperty("translate", `${-(((end - zero) / worth - base) * travel + rubber(((raw - end) / worth) * travel, 14))}px 0`)
  }
  const shift = (gear: number) => {
    const base = Math.round((hand.current.raw - zero) / (step * gear))
    Object.assign(hand.current, { gear, base })
    setTape({ base, gear })
  }
  const drag = useDrag({
    disabled,
    threshold: 3,
    onStart: ({ x, dx, shiftKey }) => {
      if (!leave()) return false
      Object.assign(hand.current, { x: x - dx, raw: now() ?? first, scale: scaleOf(sheet.current!) })
      shift(shiftKey ? 10 : 1)
      setHeld(true)
      lay()
    },
    onMove: ({ x, shiftKey }) => {
      const at = hand.current
      if (at.gear !== (shiftKey ? 10 : 1)) shift(shiftKey ? 10 : 1)
      const worth = step * at.gear, give = (60 / travel) * worth
      at.raw = clamp(at.raw + ((x - at.x) / at.scale / travel) * worth, min - give, max + give)
      at.x = x
      change(fit(at.raw))
      lay()
    },
    onEnd: (_, cancelled) => {
      setHeld(false)
      if (cancelled) undo()
      else commit()
      hand.current.raw = now() ?? first
      lay()
    },
  })
  const button = (by: 1 | -1) => ({
    tabIndex: -1,
    disabled,
    "aria-label": [by > 0 ? t.more : t.less, label].filter(Boolean).join(" "),
    "aria-disabled": value !== null && (by > 0 ? value >= max : value <= min),
    // The focus stays in the field.
    onMouseDown: (event: React.MouseEvent) => event.preventDefault(),
    onPointerDown: (event: React.PointerEvent) => {
      // One finger counts. A second one beside it is no second press.
      if (event.button || !event.isPrimary) return
      again.current.stop?.()
      // The click that follows does nothing either.
      if (!leave()) return void (again.current = { ran: true })
      const { pointerId } = event, over = new AbortController()
      let timer: ReturnType<typeof setTimeout>
      const stop = () => {
        clearTimeout(timer)
        over.abort()
        again.current.stop = undefined
        if (again.current.ran) commit()
      }
      const run = (ms: number) => {
        timer = setTimeout(() => {
          if (counting.current.disabled) return stop()
          again.current.ran = true
          counting.current.go(by)
          run(Math.max(ms * 0.88, 45))
        }, ms)
      }
      again.current = { stop, ran: false }
      run(420)
      for (const end of ["pointerup", "pointercancel"] as const) window.addEventListener(end, (e) => { if (e.pointerId === pointerId) stop() }, { signal: over.signal })
      // Another window came in between, and with it the end of the press.
      window.addEventListener("blur", stop, { signal: over.signal })
    },
    onClick: () => {
      // The press that has been counting is not one more.
      if (again.current.ran) return void (again.current.ran = false)
      go(by)
      commit()
    },
    className: "text-muted-foreground transition-[color,background-color,scale] hover:bg-foreground/8 hover:text-foreground aria-disabled:opacity-35 aria-disabled:hover:bg-transparent",
  })

  const bad = wrong || String(invalid) === "true"
  const preview = typed === undefined ? undefined : read(typed)
  const centre = Math.round(((value ?? first) - zero) / (step * tape.gear)), offset = Math.round(zero / (step * tape.gear)), every = plain.format((value ?? first) + 5 * step * tape.gear).length * 7 + 14 > travel * 10 ? 20 : 10
  const lines = Array.from({ length: 2 * Math.ceil(150 / travel) + 1 }, (_, i) => centre + i - Math.ceil(150 / travel)).filter((k) => zero + k * step * tape.gear >= min - 1e-9 && zero + k * step * tape.gear <= max + 1e-9)
  const Handle = label ? "label" : "span"
  const large = size === "lg"

  return (
    <div
      data-slot="number-scrub"
      data-held={held || undefined}
      {...props}
      // Numbers, their buttons and the tape run from left to right, also in Arabic and Hebrew.
      dir="ltr"
      className={cn(
        "group/scrub relative isolate flex w-full max-w-64 min-w-0 items-center rounded-lg text-base select-none has-[[role=spinbutton]:focus-visible]:ring-3 has-[[role=spinbutton]:focus-visible]:ring-ring/50 data-held:z-10 md:text-sm pointer-coarse:text-base",
        large ? "h-12" : "h-8 pointer-coarse:h-11",
        bad && "ring-3 ring-destructive/20 has-[[role=spinbutton]:focus-visible]:ring-destructive/30",
        disabled && "opacity-50",
        className
      )}
    >
      {/* The tray. While the hand is on the name it opens below, and the tape runs in it. */}
      <span aria-hidden className={cn("absolute inset-x-0 top-0 bottom-0 -z-20 overflow-clip rounded-lg bg-secondary ring-1 ring-foreground/6 ring-inset transition-[bottom,box-shadow] duration-400 ease-hf-spring group-data-held/scrub:-bottom-10 group-data-held/scrub:shadow-md group-data-held/scrub:duration-300 motion-reduce:transition-none", bad && "ring-destructive")}>
        <span className="absolute inset-x-1 bottom-0 h-10 overflow-clip opacity-0 transition-opacity duration-200 mask-x-from-70% group-data-held/scrub:opacity-100 motion-reduce:transition-none">
          <span ref={strip} className={cn("absolute top-2 left-1/2", !held && "transition-[translate] duration-200 ease-hf-glide motion-reduce:transition-none")}>
            {lines.map((k) => {
              const major = (k + offset) % every === 0
              return (
                <span key={k} className={cn("absolute top-0 w-px -translate-x-1/2", major ? "h-2.5 bg-foreground/55" : (k + offset) % 5 === 0 ? "h-2 bg-foreground/35" : "h-1.5 bg-foreground/20")} style={{ left: (k - tape.base) * travel }}>
                  {major && <span className="absolute top-3 left-1/2 -translate-x-1/2 text-xs leading-none whitespace-nowrap text-muted-foreground tabular-nums">{plain.format(zero + k * step * tape.gear).replace("-", "−")}</span>}
                </span>
              )
            })}
          </span>
        </span>
        <span className="absolute bottom-5 left-1/2 h-3 w-0.5 -translate-x-1/2 rounded-full bg-foreground opacity-0 transition-opacity duration-200 group-data-held/scrub:opacity-100 motion-reduce:transition-none" />
      </span>

      {/* The name is the handle. A press without a drag goes to the field, as on any label. */}
      <Handle {...(label && { htmlFor: fieldId })} {...drag} onClick={() => field.current?.focus()} data-scrub="" className={cn("group/handle relative flex h-full shrink-100 touch-pan-y items-center gap-1.5 px-4 text-muted-foreground transition-colors duration-150 group-data-held/scrub:text-foreground hover:text-foreground pointer-coarse:min-w-11 [&_svg]:size-4 [&_svg]:shrink-0", disabled ? "cursor-not-allowed" : "cursor-ew-resize", label ? "max-w-[45%] min-w-14" : "justify-center")}>
        <ChevronLeftIcon aria-hidden className="absolute left-0.5 size-3! opacity-40 transition-[opacity,translate] duration-200 ease-hf-glide group-hover/handle:-translate-x-px group-hover/handle:opacity-100 group-data-held/scrub:-translate-x-0.5 group-data-held/scrub:opacity-100 motion-reduce:transition-none" />
        {icon ?? (!label && <span aria-hidden className="mx-0.5 h-4 w-0.75 rounded-full bg-foreground/25" />)}
        {label && <span dir="auto" className="truncate">{label}</span>}
        <ChevronRightIcon aria-hidden className="absolute right-0.5 size-3! opacity-40 transition-[opacity,translate] duration-200 ease-hf-glide group-hover/handle:translate-x-px group-hover/handle:opacity-100 group-data-held/scrub:translate-x-0.5 group-data-held/scrub:opacity-100 motion-reduce:transition-none" />
      </Handle>

      {/* Where it gets narrow the number has the first right to the space: the buttons go over to a second line, which nobody sees. */}
      <span className="flex h-full min-w-min flex-1 flex-wrap content-start overflow-clip pr-0.5">
        {/* The raised sheet: what is read, and written, lies on it. */}
        <span ref={sheet} className={cn("relative flex h-full flex-1 items-center gap-1 px-2.5 tabular-nums", large ? "text-xl leading-9 font-medium" : "leading-6")} style={{ minWidth: `calc(${longest + (unit ? Math.min(unit.length, 4) + 1 : 0)}ch + 1.25rem)` }}>
          <span className="relative flex h-full flex-1 items-center justify-end [font-kerning:none]" style={{ minWidth: typed === undefined ? `${longest}ch` : 0 }}>
            <span aria-hidden className={cn("pointer-events-none flex shrink-0", typed !== undefined && "invisible")}>
              {value === null ? <span className="text-muted-foreground dark:text-foreground/75">{placeholder}</span> : rolls ? <Odometer places={places} quick={held} /> : shown}
            </span>
            <Input
              ref={field}
              id={fieldId}
              role="spinbutton"
              autoComplete="off"
              // The number pad of a phone has no minus sign.
              inputMode={min >= 0 ? "decimal" : "text"}
              disabled={disabled}
              aria-label={ariaLabel}
              aria-labelledby={labelledBy}
              aria-describedby={describedBy}
              aria-required={required}
              aria-invalid={wrong || invalid || undefined}
              aria-valuenow={value ?? undefined}
              aria-valuemin={Number.isFinite(min) ? min : undefined}
              aria-valuemax={Number.isFinite(max) ? max : undefined}
              aria-valuetext={value === null ? undefined : [write.format(value), unit].filter(Boolean).join(" ")}
              value={typed ?? shown}
              onFocus={(event) => {
                const input = event.currentTarget
                // After the press that brought the focus has put its caret.
                requestAnimationFrame(() => { if (document.activeElement === input) input.select() })
              }}
              onChange={(event) => { setTyped(event.target.value); setWrong(false) }}
              // What cannot be read stays, and says so, instead of vanishing without a word.
              onBlur={() => { take(true); commit() }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return
                const big = event.shiftKey ? 10 : 1, by = { ArrowUp: big, ArrowDown: -big, PageUp: 10, PageDown: -10 }[event.key]
                if (by) {
                  event.preventDefault()
                  if (take(true)) go(by)
                } else if (event.key === "Enter" && typed !== undefined) {
                  // The first Enter works it out, the next one sends the form.
                  event.preventDefault()
                  if (take(true)) requestAnimationFrame(() => field.current?.select())
                } else if (event.key === "Escape" && typed !== undefined) {
                  event.stopPropagation()
                  setTyped(undefined)
                  setWrong(false)
                }
              }}
              onKeyUp={(event) => { if (/^(Arrow(Up|Down)|Page)/.test(event.key) && typed === undefined) commit() }}
              className={cn("absolute inset-0 h-full min-h-0! rounded-none border-0 bg-transparent bg-none p-0 text-right text-[length:inherit]! leading-[inherit] font-[inherit] shadow-none selection:bg-info-vivid/25 focus-visible:ring-0 aria-invalid:ring-0 disabled:bg-transparent disabled:opacity-100 dark:bg-transparent dark:disabled:bg-transparent", typed === undefined ? "text-transparent caret-foreground selection:text-transparent" : wrong && "text-destructive")}
            />
          </span>
          {typed !== undefined && (wrong || preview?.sum || preview?.past) ? (
            <span className={cn("shrink-0", large && "text-base font-normal", wrong ? "text-destructive" : "text-muted-foreground dark:text-foreground/75")}>{wrong ? "= ?" : `${preview!.sum ? "=" : "→"} ${say(preview!.value)}`}</span>
          ) : unit && <span aria-hidden className={cn("min-w-0 truncate text-muted-foreground dark:text-foreground/75", large && "text-base font-normal")}>{unit}</span>}
          <span aria-hidden className="absolute inset-x-px inset-y-0.75 -z-10 rounded-md bg-card shadow-sm ring-1 ring-foreground/8 dark:bg-foreground/12" />
        </span>

        <span className="flex h-full shrink-0 items-center pl-1">
          <Button type="button" variant="ghost" size={large ? "icon-sm" : "icon-xs"} {...button(-1)}><MinusIcon aria-hidden /></Button>
          <Button type="button" variant="ghost" size={large ? "icon-sm" : "icon-xs"} {...button(1)}><PlusIcon aria-hidden /></Button>
        </span>
      </span>
      {name && <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />}
      <LiveRegion message={wrong ? t.unclear : ""} />
    </div>
  )
}
```
