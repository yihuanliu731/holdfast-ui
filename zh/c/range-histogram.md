# 区间直方图 (`range-histogram`)

按价格、时长这类区间来筛选，同时看得见东西都集中在哪。拖动一头，柱子一根根亮起或沉下，上方实时写着范围和件数；两头也能直接打字。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/range-histogram
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/range-histogram
```

## 用法

```tsx
import { RangeHistogram } from "@/components/holdfast-ui/range-histogram"

<RangeHistogram label="Price" values={items.map((item) => item.price)} step={10} value={range} onValueChange={setRange} onValueCommitted={reload} format={(n) => `$${n}`} />
```

## 什么时候用

- 按数字筛选，而大家心里没有行情的时候：价格、面积、路上的时间。
- 想让人在筛空之前就看出来会筛空。

## 什么时候别用

- 只选一个数时，用 `fine-slider`。
- 选一段日期，用 `date-range`。
- 上百万条数据：它要在浏览器里拿到每一条的数值。这时传一份有代表性的抽样，件数自己写。

## 参数

### RangeHistogram

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 按什么筛选。画在里面，也是读屏的名字。放进 `FormRow` 时不用传，会用那一行的标签。 |
| `values` | `number[]` |  | 每一件的数值。柱子和件数都从这里算。 |
| `value` | `[from, to]` |  | 自己管理区间时传。 |
| `defaultValue` | `[from, to]` | `everything` | 不自己管理时的初始区间。 |
| `onValueChange` | `(value: [from, to]) => void` |  | 每次变化都调用，拖动途中也算。 |
| `onValueCommitted` | `(value: [from, to]) => void` |  | 松手、按键结束或打字确认时调用一次，在这里去筛列表。 |
| `min` | `number` | `the smallest value` | 刻度的左端。 |
| `max` | `number` | `the largest value` | 刻度的右端。 |
| `step` | `number` | `1` | 相邻两个值的间隔。 |
| `bars` | `number` | `40` | 画几根柱子。 |
| `format` | `(value: number) => string` | `in the language of the page` | 数字怎么写，比如带上货币。 |
| `name` | `string` |  | 随表单提交两头的数，下限在前，用同一个名字：`form.getAll("price")`。 |
| `disabled` | `boolean` | `false` | 看得见区间但改不了，也不随表单提交。 |
| `labels` | `{ from, to, items, all, empty }` |  | 换掉自带的文字，比如把「件」换成「个航班」。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Tab | 依次到下限、上限，再到两个输入框。 |
| ← → ↑ ↓ | 把这一头挪一步，碰到另一头就停。 |
| Page Up / Page Down, Home / End | 走一大步，或一直到头。 |
| Enter | 在输入框里：确认数字，并回到对应的那一头。 |
| Escape | 拖动时：回到原来的区间。在输入框里：放弃刚才输入的。 |

## 减少动画时

柱子直接亮灭，白板直接到位，不滑动。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `input`

## 更新记录

- 0.3.0, 2026-12-28: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Roll } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { clamp, rubber, scaleOf, toStep, useDrag } from "@/lib/holdfast-ui/use-drag"

export const rangeHistogramLabels = {
  en: {
    from: (name: string) => `${name}, from`,
    to: (name: string) => `${name}, to`,
    items: (n: string) => `${n} items`,
    all: "Show all",
    empty: "Nothing to filter yet",
  },
  zh: {
    from: (name: string) => `${name}，从`,
    to: (name: string) => `${name}，到`,
    items: (n: string) => `${n} 件`,
    all: "看全部",
    empty: "还没有可以筛选的内容",
  },
}

type Range = [from: number, to: number]

export interface RangeHistogramProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Stands above the bars, and is the name for screen readers. Leave it out inside a `FormRow`. */
  label?: string
  /** The price, length or age of every single item. The bars and the count come from it. */
  values: number[]
  value?: Range
  defaultValue?: Range
  /** On every change, also in the middle of a drag. */
  onValueChange?: (value: Range) => void
  /** Once, when the hand lets go or a number has been typed. Filter the list here. */
  onValueCommitted?: (value: Range) => void
  min?: number
  max?: number
  step?: number
  /** How many bars. */
  bars?: number
  /** Writes a number, for example with its currency. */
  format?: (value: number) => string
  /** Sends both ends with a form, one after the other under the same name. */
  name?: string
  disabled?: boolean
  labels?: Partial<(typeof rangeHistogramLabels)["en"]>
}

/** The sheet lies this much over both ends of the range, so there is always something to hold. */
const LEDGE = 10

const never = () => () => {}
/** The words of a `<label for>` outside, for example those of a `FormRow`. There are four fields in here, and it only names the first. */
function outside(id: string | undefined) {
  const label = id && document.querySelector(`label[for="${CSS.escape(id)}"]`)?.cloneNode(true)
  if (!label) return ""
  for (const mark of (label as Element).querySelectorAll("[aria-hidden]")) mark.remove()
  return label.textContent!.trim()
}

export function RangeHistogram({ label, values, value: controlled, defaultValue, onValueChange, onValueCommitted, min: givenMin, max: givenMax, step = 1, bars = 40, format, name, disabled = false, labels, className, id, "aria-label": ariaLabel, "aria-describedby": describedBy, "aria-invalid": invalid, "aria-required": required, ...props }: RangeHistogramProps) {
  const t = useLabels(rangeHistogramLabels, labels), locale = useLocale()
  const given = ariaLabel ?? label
  const found = React.useSyncExternalStore(never, () => given ?? outside(id), () => given ?? "")
  // Without any name it says only which end it is.
  const names = { from: t.from(found).replace(/^[\s,，]+/, ""), to: t.to(found).replace(/^[\s,，]+/, "") }
  const off = disabled || !values.length, wrong = !!invalid && invalid !== "false"
  const sorted = React.useMemo(() => [...values].sort((a, b) => a - b), [values])
  const min = givenMin ?? Math.floor((sorted[0] ?? 0) / step) * step, max = Math.max(givenMax ?? Math.ceil((sorted.at(-1) ?? 1) / step) * step, min + step)
  const [own, setOwn] = React.useState<Range>()
  const [lo, hi] = controlled ?? own ?? defaultValue ?? [min, max]
  const [held, setHeld] = React.useState<"from" | "to" | "both" | null>(null)
  const [byHand, setByHand] = React.useState(false)
  const [pull, setPull] = React.useState(0)
  const plot = React.useRef<HTMLDivElement>(null)
  const sign = React.useRef<HTMLDivElement>(null)
  const ends = React.useRef<Record<"from" | "to", HTMLInputElement | null>>({ from: null, to: null })
  const latest = React.useRef<Range>([lo, hi])
  /** What it was before the hand or a key changed it. `undefined`: nobody has, so there is nothing to save. */
  const before = React.useRef<Range>(undefined)
  const [finished, finish] = React.useReducer((n: number) => n + 1, 0)
  /** A key is down. Changes without one come from a screen reader, which never lets go of anything. */
  const key = React.useRef(false)
  /** What the drag holds, where it was taken, and what the range was then. */
  const grip = React.useRef({ part: "to" as "from" | "to" | "both" | "new" | "either", at: 0, range: [lo, hi] as Range })
  React.useLayoutEffect(() => {
    latest.current = [lo, hi]
  })
  // After the redraw: what is saved is what the parent has made of it.
  React.useLayoutEffect(() => {
    const was = before.current
    before.current = undefined
    if (was && was.join() !== latest.current.join()) onValueCommitted?.(latest.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when something is finished
  }, [finished])

  const share = (n: number) => clamp((n - min) / (max - min), 0, 1)
  const below = (n: number, inclusive: boolean) => {
    let a = 0, b = sorted.length
    while (a < b) {
      const middle = (a + b) >> 1
      if (inclusive ? sorted[middle]! <= n : sorted[middle]! < n) a = middle + 1
      else b = middle
    }
    return a
  }
  const count = below(hi, true) - below(lo, false)
  const write = format ?? new Intl.NumberFormat(locale).format
  const amount = t.items(new Intl.NumberFormat(locale).format(count))

  const heights = React.useMemo(() => {
    const found = Array.from({ length: bars }, () => 0)
    for (const n of sorted) if (n >= min && n <= max) found[Math.min(Math.floor(((n - min) / (max - min)) * bars), bars - 1)]!++
    const most = Math.max(...found, 1)
    // A single item among thousands is still a line of 2 px.
    return found.map((n) => (n ? `max(2px, ${(n / most) * 100}%)` : "0px"))
  }, [sorted, bars, min, max])

  const snap = (n: number) => clamp(toStep(n, step, min), min, max)
  // Only the end that is moved goes to a step. The other one may have been set in between two of them.
  const moveFrom = (n: number, to: number): Range => [Math.min(snap(n), to), to]
  const moveTo = (from: number, n: number): Range => [from, Math.max(snap(n), from)]
  const change = (next: Range) => {
    if (next[0] === latest.current[0] && next[1] === latest.current[1]) return
    before.current ??= latest.current
    latest.current = next
    setOwn(next)
    onValueChange?.(next)
  }
  const commit = () => { if (before.current) finish() }
  const letGo = () => {
    key.current = false
    if (!held) commit()
  }
  const take = (next: Range) => {
    change(next)
    commit()
  }
  const read = (x: number) => {
    const box = plot.current!.getBoundingClientRect()
    return min + ((x - box.left) / box.width) * (max - min)
  }
  const drag = useDrag({
    disabled: off,
    onStart: ({ x }, event) => {
      event.preventDefault()
      const box = plot.current!.getBoundingClientRect(), reach = (event.pointerType === "mouse" ? LEDGE + 4 : 24) * scaleOf(plot.current!)
      const [a, b] = latest.current, xa = box.left + share(a) * box.width, xb = box.left + share(b) * box.width
      const nearA = Math.abs(x - xa + LEDGE / 2), nearB = Math.abs(x - xb - LEDGE / 2)
      const whole = a <= min && b >= max
      const part = Math.min(nearA, nearB) <= reach ? (a === b ? "either" : nearA < nearB ? "from" : "to") : x > xa && x < xb && !whole ? "both" : "new"
      grip.current = { part, at: read(x), range: [a, b] }
      ends.current[part === "from" ? "from" : "to"]?.focus({ preventScroll: true })
      setByHand(true)
      setHeld(part === "new" || part === "either" ? null : part)
    },
    onMove: ({ x, dx }) => {
      const at = read(x), moved = grip.current, [a, b] = moved.range
      // Both ends in one place: the way it goes says which one it is.
      if (moved.part === "either" && dx) setHeld((moved.part = dx < 0 ? "from" : "to"))
      if (moved.part === "new" && Math.abs(dx) > 4) {
        change([snap(Math.min(moved.at, at)), snap(Math.max(moved.at, at))])
        setHeld(at < moved.at ? "from" : "to")
      } else if (moved.part === "both") {
        const wide = b - a, from = a + at - moved.at, next = Math.min(snap(clamp(from, min, max - wide)), max - wide)
        change([next, Number((next + wide).toFixed(10))])
        const past = from < min ? from - min : Math.max(from - (max - wide), 0)
        setPull(rubber((past / (max - min)) * plot.current!.clientWidth, 8))
      } else if (moved.part === "from") change(moveFrom(at, b))
      else if (moved.part === "to") change(moveTo(a, at))
    },
    onEnd: ({ dx }, cancelled) => {
      const { part, at, range: [a, b] } = grip.current
      setHeld(null)
      setPull(0)
      if (cancelled) change([a, b])
      // Only a press: the end that is nearer comes here.
      else if (part === "new" && Math.abs(dx) <= 4) change(Math.abs(at - a) < Math.abs(at - b) ? moveFrom(at, b) : moveTo(a, at))
      commit()
    },
  })

  // The words stay over the middle of the sheet, and always inside.
  const place = React.useRef(() => {})
  React.useLayoutEffect(() => {
    place.current = () => {
      const width = plot.current?.clientWidth ?? 0, own = sign.current?.offsetWidth ?? 0
      sign.current?.style.setProperty("translate", `${clamp(((share(lo) + share(hi)) / 2) * width - own / 2 + pull, -LEDGE, Math.max(width - own + LEDGE, -LEDGE))}px 0`)
    }
    place.current()
  })
  // Also when the window or a font that arrives late changes how wide they are.
  React.useLayoutEffect(() => {
    const sizes = new ResizeObserver(() => place.current())
    sizes.observe(plot.current!)
    sizes.observe(sign.current!)
    return () => sizes.disconnect()
  }, [])

  const a = share(lo), b = share(hi), all = lo <= min && hi >= max
  // Under the hand without any delay. Everything else, a key or a typed number, travels.
  const glide = held ? "duration-0" : "duration-400 ease-hf-spring"
  const slider = (end: "from" | "to") => (
    <input
      ref={(element) => { ends.current[end] = element }}
      id={end === "from" ? id : undefined}
      type="range"
      // Safari only stops at a slider that asks for it.
      tabIndex={0}
      className="sr-only"
      aria-label={names[end]}
      aria-valuetext={`${write(end === "from" ? lo : hi)}, ${amount}`}
      aria-describedby={describedBy}
      aria-invalid={invalid}
      {...{ min, max, step }}
      value={end === "from" ? lo : hi}
      disabled={off}
      onChange={(event) => {
        change(end === "from" ? moveFrom(event.target.valueAsNumber, hi) : moveTo(lo, event.target.valueAsNumber))
        if (!key.current && !held) commit()
      }}
      onKeyDown={() => { setByHand(false); key.current = true }}
      onKeyUp={letGo}
      onBlur={() => { setByHand(false); letGo() }}
    />
  )
  const field = { disabled: off, "aria-describedby": describedBy, "aria-invalid": invalid, "aria-required": required }
  return (
    <div role="group" aria-label={found || undefined} aria-disabled={disabled || undefined} data-slot="range-histogram" data-invalid={wrong || undefined} {...props} className={cn("w-full min-w-0 rounded-2xl bg-secondary p-1 text-sm ring-1 ring-foreground/6 ring-inset", disabled && "cursor-not-allowed", className)}>
      {/* The button goes away once it is pressed. A second press on the same spot must not take the focus with it. */}
      <div onMouseDown={(event) => event.preventDefault()} className="flex min-h-9 items-center justify-between gap-3 ps-3 pe-1">
        <span className={cn("min-w-0 font-medium wrap-anywhere", disabled && "opacity-50")}>{label}</span>
        {/* Leaves its room behind, so nothing jumps when the first filter is set. */}
        <Button variant="ghost" size="sm" className={cn("text-muted-foreground transition-opacity duration-150 motion-reduce:transition-none", all && "invisible opacity-0")} disabled={off} onClick={() => { take([min, max]); ends.current.from?.focus({ preventScroll: true }) }}>{t.all}</Button>
      </div>
      {/* Numbers run from left to right, also on a page that does not. */}
      <div dir="ltr" className={cn("px-4", disabled && "pointer-events-none opacity-50")}>
        <div
          ref={plot}
          data-held={held || undefined}
          {...drag}
          style={{ "--a": a, "--b": b, "--pull": `${pull}px` } as React.CSSProperties}
          className={cn("group/plot relative isolate h-40 touch-pan-y select-none", values.length > 0 && "cursor-crosshair")}
        >
          {slider("from")}
          {slider("to")}
          <div ref={sign} aria-hidden className={cn("pointer-events-none absolute top-0 left-0 z-10 flex h-7 items-center gap-1.5 whitespace-nowrap tabular-nums", !held && "transition-[translate] duration-400 ease-hf-spring motion-reduce:transition-none")}>
            {values.length > 0 && (
              <>
                <span className="font-medium">{`${write(lo)} – ${write(hi)}`}</span>
                <span dir="auto" className="text-muted-foreground">{held ? amount : <Roll text={amount} />}</span>
              </>
            )}
          </div>
          {!values.length && <p dir="auto" className="absolute inset-0 grid place-items-center text-muted-foreground">{t.empty}</p>}
          {/* All the bars, lying in the tray. */}
          <Bars heights={heights} className={cn("top-10 text-foreground/18", !values.length && "border-b border-foreground/15")} />
          {/* The sheet over the part that is chosen. */}
          <div
            aria-hidden
            data-sheet
            className={cn(
              "absolute top-7 -bottom-1 cursor-grab rounded-lg bg-card shadow-sm ring-1 ring-foreground/8 transition-[left,right,box-shadow] group-data-held/plot:shadow-md group-data-[held=both]/plot:cursor-grabbing motion-reduce:transition-none dark:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_12%)]",
              glide,
              all && "cursor-crosshair",
              !values.length && "hidden",
              !byHand && "group-has-[:focus-visible]/plot:ring-2 group-has-[:focus-visible]/plot:ring-ring/60"
            )}
            style={{ left: `calc(var(--a) * 100% - ${LEDGE}px + var(--pull))`, right: `calc((1 - var(--b)) * 100% - ${LEDGE}px - var(--pull))` }}
          >
            {(["from", "to"] as const).map((end) => (
              <span key={end} data-grip={end} className={cn("absolute inset-y-0 flex w-3 cursor-ew-resize items-center justify-center", end === "from" ? "-left-0.5" : "-right-0.5")}>
                <span className={cn("h-6 w-0.75 rounded-full bg-foreground/25 transition-[height,background-color] duration-200 ease-hf-glide group-hover/plot:bg-foreground/45 motion-reduce:transition-none", held === end && "h-9 bg-foreground group-hover/plot:bg-foreground")} />
              </span>
            ))}
          </div>
          {/* The same bars once more, standing on the sheet. Each one gets up when the edge has passed its middle. */}
          <Bars heights={heights} from={a} to={b} className={cn("top-10 text-chart-1 transition-[clip-path] motion-reduce:transition-none", glide)} style={{ clipPath: `inset(-12px calc((1 - var(--b)) * 100% - ${LEDGE - 2}px - var(--pull)) 0 calc(var(--a) * 100% - ${LEDGE - 2}px + var(--pull)))` }} />
        </div>
        <div aria-hidden className="mt-2.5 flex justify-between gap-3 text-xs text-muted-foreground tabular-nums"><span>{write(min)}</span><span>{write(max)}</span></div>
      </div>
      <div dir="ltr" className="flex items-center gap-2 px-1 pt-2.5 pb-1">
        <Field {...field} aria-label={names.from} value={lo} write={write} onTake={(n) => take(moveFrom(n, hi))} onLeave={() => ends.current.from?.focus()} />
        <span aria-hidden className="h-px w-2 shrink-0 bg-foreground/25" />
        <Field {...field} aria-label={names.to} value={hi} write={write} onTake={(n) => take(moveTo(lo, n))} onLeave={() => ends.current.to?.focus()} />
      </div>
      {name && !off && [lo, hi].map((n, i) => <input key={i} type="hidden" name={name} value={n} />)}
    </div>
  )
}

const Bars = React.memo(function Bars({ heights, from, to = 1, className, style }: { heights: string[]; from?: number; to?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <div aria-hidden style={style} className={cn("pointer-events-none absolute inset-x-0 bottom-0 flex items-end gap-0.5", className)}>
      {heights.map((height, i) => {
        const middle = (i + 0.5) / heights.length, up = from === undefined || (middle >= from && middle <= to)
        // holdfast-ui-ignore H8: a bar is 7 px wide; the smallest step of the scale would make it a bullet
        return <span key={i} style={{ height }} className={cn("min-w-0 flex-1 origin-bottom rounded-t-xs bg-current transition-[scale,opacity] duration-300 ease-hf-spring motion-reduce:transition-none", !up && "scale-y-60 opacity-0 duration-150")} />
      })}
    </div>
  )
})

interface FieldProps extends Omit<React.ComponentProps<"input">, "value"> { value: number; write: (n: number) => string; onTake: (n: number) => void; onLeave: () => void }

/** Shows the number as it is written, and takes it as it is typed. Whoever only comes past changes nothing. */
function Field({ value, write, onTake, onLeave, ...props }: FieldProps) {
  const [here, setHere] = React.useState(false)
  const [typed, setTyped] = React.useState<string>()
  const dropped = React.useRef(false)
  return (
    <Input
      {...props}
      inputMode="decimal"
      dir="auto"
      className="flex-1 text-center tabular-nums"
      value={typed ?? (here ? String(value) : write(value))}
      onFocus={(event) => {
        const field = event.target as HTMLInputElement
        dropped.current = false
        setHere(true)
        // After the redraw, and only if it is still wanted.
        requestAnimationFrame(() => { if (document.activeElement === field) field.select() })
      }}
      onChange={(event) => setTyped(event.target.value)}
      onBlur={() => {
        const digits = (typed ?? "").replace("−", "-").replace(/[^\d.-]/g, "")
        setTyped(undefined)
        setHere(false)
        if (!dropped.current && digits && !Number.isNaN(Number(digits))) onTake(Number(digits))
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== "Escape") return
        event.preventDefault()
        if (event.key === "Escape") event.stopPropagation()
        dropped.current = event.key === "Escape"
        onLeave()
      }}
    />
  )
}
```
