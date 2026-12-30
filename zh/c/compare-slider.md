# 前后对比 (`compare-slider`)

两张图叠在一起，拖中间的缝看差别。拖得快时，缝会像弦一样弯过去，松手再弹直。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/compare-slider
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/compare-slider
```

## 用法

```tsx
import { CompareSlider } from "@/components/holdfast-ui/compare-slider"

<CompareSlider label="The harbour, 1990 and today" before={<img src="/1990.jpg" alt="…" />} after={<img src="/today.jpg" alt="…" />} />
```

## 什么时候用

- 同一个画面的两个版本：修图前后、两个年份的地图、改版前后的页面。
- 差别在细处，想盯着同一个位置来回看。

## 什么时候别用

- 两张图对不上位置时，并排放，或用 `image-viewer`。
- 看文字或代码改了哪里，用 `diff-review`。

## 参数

### CompareSlider

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 比的是什么，也是读屏软件念的名字。 |
| `before` | `ReactNode` |  | 左边（竖向时在上面）的内容，图片或别的都行。 |
| `after` | `ReactNode` |  | 右边（竖向时在下面）的内容。 |
| `value` | `number` |  | 露出多少「之前」，0 到 100，自己管理时传。 |
| `defaultValue` | `number` | `50` | 不自己管理时的初始值。 |
| `onValueChange` | `(value: number) => void` |  | 每次变化都调用，拖动途中也算。 |
| `onValueCommitted` | `(value: number) => void` |  | 松手或按键结束时调用一次。 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 缝往哪个方向走。 |
| `disabled` | `boolean` | `false` | 缝不能动。 |
| `labels` | `{ before, after, shares }` |  | 换掉自带的文字，比如换成「1990 年」和「现在」。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| ← → ↑ ↓ | 缝移动 1%。 |
| Page Up / Page Down | 走一大步。 |
| Home / End | 只看其中一张。 |
| Escape | 拖动时：回到原来的位置。 |

## 减少动画时

缝照样跟手，但不弯也不弹。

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
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "cn"

import { still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { clamp, rubber, toStep, useDrag } from "@/lib/holdfast-ui/use-drag"

export const compareSliderLabels = {
  en: { before: "Before", after: "After", shares: (before: number, after: number) => `${before}% before, ${after}% after` },
  zh: { before: "之前", after: "之后", shares: (before: number, after: number) => `之前占 ${before}%，之后占 ${after}%` },
}

export interface CompareSliderProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> {
  /** What is compared. The name of the slider for screen readers. */
  label: string
  /** On the left, or on top. A picture, or anything else. */
  before: React.ReactNode
  /** On the right, or below. */
  after: React.ReactNode
  /** How much of `before` is shown, from 0 to 100. */
  value?: number
  defaultValue?: number
  /** On every change, also in the middle of a drag. */
  onValueChange?: (value: number) => void
  /** Once, when the hand lets go or a key has done its work. */
  onValueCommitted?: (value: number) => void
  /** Which way the seam travels. */
  orientation?: "horizontal" | "vertical"
  disabled?: boolean
  labels?: Partial<(typeof compareSliderLabels)["en"]>
}

/** Half of the grip and the air around it: this close to an end the grip stays, and only the seam goes on. */
const REACH = 28
/** The furthest the ends of the seam may stay behind the hand. */
const LAG = 26

/** The seam is a string. Its middle is in the hand, its ends come after it by --bow. */
const seam = (vertical: boolean, shift: number) =>
  Array.from({ length: 17 }, (_, i) => {
    const t = i / 16, x = `calc(var(--at) * 1% + var(--bow) * ${((2 * t - 1) ** 2).toFixed(3)} + ${shift}px)`
    return vertical ? `${t * 100}% ${x}` : `${x} ${t * 100}%`
  })
const band = (vertical: boolean, half: number) => `polygon(${[...seam(vertical, -half), ...seam(vertical, half).reverse()].join()})`
const first = (vertical: boolean) => `polygon(0 0,${seam(vertical, 0).join()},${vertical ? "100% 0" : "0 100%"})`
const cuts = { horizontal: { first: first(false), line: band(false, 1), shade: band(false, 2.5) }, vertical: { first: first(true), line: band(true, 1), shade: band(true, 2.5) } }

export function CompareSlider({ label, before, after, value: controlled, defaultValue = 50, onValueChange, onValueCommitted, orientation = "horizontal", disabled = false, labels, className, style, ref, onPointerDown, onDoubleClick, ...props }: CompareSliderProps) {
  const t = useLabels(compareSliderLabels, labels)
  // In a box, so that every change draws again, also one that the parent does not take over.
  const [own, setOwn] = React.useState({ value: defaultValue })
  const value = clamp(controlled ?? own.value, 0, 100)
  const [start] = React.useState(value)
  const [held, setHeld] = React.useState(false)
  // The ring is for whoever came by keyboard. Under a hand it would only be in the way.
  const [byHand, setByHand] = React.useState(false)
  const vertical = orientation === "vertical", cut = cuts[orientation]
  const box = React.useRef<HTMLDivElement>(null)
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => box.current!, [])
  const range = React.useRef<HTMLInputElement>(null)
  const tags = React.useRef<(HTMLSpanElement | null)[]>([])
  const latest = React.useRef(value)
  /** What it was before the hand or a key changed it. `undefined`: nobody has, so there is nothing to save. */
  const unsaved = React.useRef<number>(undefined)
  const [finished, finish] = React.useReducer((n: number) => n + 1, 0)
  /** A key is down. Changes without one come from a screen reader, which never lets go of anything. */
  const key = React.useRef(false)
  /** What is on the screen right now. It changes on every frame, so React does not know about it. */
  const live = React.useRef({ at: value, speed: 0, hand: undefined as number | undefined, stop: undefined as number | undefined, late: 0, past: 0, bow: 0, swing: 0, time: 0, frame: 0, long: 0, tags: [0, 0] })

  const paint = React.useCallback(() => {
    const s = live.current, style = box.current?.style
    if (!style) return
    const x = (s.at / 100) * s.long, lean = clamp(-s.bow / LAG, -1.2, 1.2)
    style.setProperty("--at", s.at.toFixed(3))
    style.setProperty("--bow", `${s.bow.toFixed(2)}px`)
    style.setProperty("--past", `${s.past.toFixed(1)}px`)
    style.setProperty("--lean", lean.toFixed(3))
    style.setProperty("--far", Math.abs(lean).toFixed(3))
    // Each word steps aside before the seam runs into it.
    tags.current.forEach((tag, i) => {
      if (!tag || !s.long) return
      const room = clamp(((i ? s.long - x : x) - s.tags[i]! - 14) / 18, 0, 1)
      tag.style.opacity = String(room)
      tag.style.translate = vertical ? `0 ${(i ? 1 : -1) * (1 - room) * 8}px` : `${(i ? 1 : -1) * (1 - room) * 8}px 0`
    })
  }, [vertical])

  /** Runs only for as long as something still moves. */
  const wake = React.useCallback(() => {
    const s = live.current
    const tick = (time: number) => {
      const ms = clamp(time - s.time, 1, 34), was = s.at
      s.time = time
      const hand = s.stop ?? s.hand
      if (still()) Object.assign(s, { at: hand ?? latest.current, speed: 0, late: 0, bow: 0, swing: 0 })
      else {
        // In small steps, so that a slow frame does not throw the springs off.
        for (let left = ms; left > 0; left -= 4) {
          const dt = Math.min(left, 4) / 1000
          if (hand === undefined) {
            s.speed += ((latest.current - s.at) * 380 - s.speed * 34) * dt
            s.at += s.speed * dt
          } else s.late *= Math.exp(-dt / 0.045)
          const pace = hand === undefined ? 0 : ((s.at - was) / 100) * (s.long / ms)
          s.swing += ((Math.tanh(-pace * 1.5) * LAG - s.bow) * 520 - s.swing * 21) * dt
          s.bow += s.swing * dt
          if (hand !== undefined) s.at = hand + s.late
        }
      }
      const rest = hand === undefined && Math.abs(latest.current - s.at) + Math.abs(s.speed) / 50 < 0.02 && Math.abs(s.bow) + Math.abs(s.swing) / 20 < 0.05
      if (rest) Object.assign(s, { at: latest.current, speed: 0, bow: 0, swing: 0 })
      paint()
      s.frame = rest ? 0 : requestAnimationFrame(tick)
    }
    if (s.frame) return
    s.time = performance.now()
    s.frame = requestAnimationFrame(tick)
  }, [paint])

  React.useLayoutEffect(() => {
    const s = live.current
    latest.current = value
    // Where the parent does not follow, the seam does not either.
    s.stop = s.hand === undefined || toStep(s.hand, 1) === value ? undefined : value
    if (s.hand === undefined && s.at !== value) wake()
  })
  // After the redraw: what is saved is what the parent has made of it.
  React.useLayoutEffect(() => {
    const was = unsaved.current
    unsaved.current = undefined
    if (was !== undefined && was !== value) onValueCommitted?.(value)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when something is finished
  }, [finished])
  React.useLayoutEffect(() => {
    const s = live.current, element = box.current!
    const measure = () => {
      s.long = vertical ? element.clientHeight : element.clientWidth
      s.tags = tags.current.map((tag) => (tag ? (vertical ? tag.offsetTop + tag.offsetHeight : tag.offsetWidth) + 12 : 0))
      if (vertical) s.tags[1] = s.tags[0]!
      paint()
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(element)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(s.frame)
      s.frame = 0
    }
  }, [paint, vertical, t.before, t.after])

  const change = (next: number) => {
    if (next === latest.current) return
    unsaved.current ??= latest.current
    latest.current = next
    setOwn({ value: next })
    onValueChange?.(next)
    wake()
  }
  const commit = () => { if (unsaved.current !== undefined) finish() }
  const origin = React.useRef(value)
  const follow = (at: { x: number; y: number }) => {
    const s = live.current, area = box.current!.getBoundingClientRect()
    const way = vertical ? at.y - area.top : at.x - area.left, long = vertical ? area.height : area.width
    s.hand = clamp((way / Math.max(long, 1)) * 100, 0, 100)
    s.past = way < 0 ? rubber(way, 7) : way > long ? rubber(way - long, 7) : 0
    change(toStep(s.hand, 1))
    wake()
  }
  const drag = useDrag({
    disabled,
    onStart: (at, event) => {
      event.preventDefault()
      range.current?.focus({ preventScroll: true })
      origin.current = latest.current
      setHeld(true)
      setByHand(true)
      const s = live.current, from = s.at
      follow(at)
      // It hurries to the hand instead of jumping there.
      s.late = from - s.hand!
    },
    onMove: follow,
    onEnd: (_, cancelled) => {
      setHeld(false)
      Object.assign(live.current, { hand: undefined, stop: undefined, speed: 0, past: 0 })
      if (cancelled) change(origin.current)
      commit()
      wake()
    },
  })

  const letGo = () => {
    key.current = false
    if (!held) commit()
  }
  const tag = "pointer-events-none absolute z-10 max-w-[calc(50%-1.5rem)] truncate rounded-md bg-background/85 px-2 py-1 text-xs font-medium text-foreground shadow-sm ring-1 ring-foreground/6"
  const arrow = "size-4 shrink-0 transition-[margin] duration-200 ease-hf-glide motion-reduce:transition-none"

  return (
    <div
      ref={box}
      data-slot="compare-slider"
      data-orientation={orientation}
      data-held={held || undefined}
      onPointerDown={(event) => { onPointerDown?.(event); drag.onPointerDown(event) }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event)
        if (disabled) return
        change(50)
        commit()
      }}
      {...props}
      style={{ "--at": start, "--bow": "0px", "--past": "0px", "--lean": 0, "--far": 0, ...style } as React.CSSProperties}
      className={cn(
        "group/compare relative isolate grid w-full min-w-0 overflow-hidden rounded-xl shadow-sm select-none [&_img]:pointer-events-none [&_img]:max-w-full",
        vertical ? "cursor-ns-resize touch-pan-x" : "cursor-ew-resize touch-pan-y",
        disabled && "cursor-not-allowed",
        className
      )}
    >
      {/* Both lie in the same cell, so the larger one decides how big it is. */}
      <div data-slot="compare-after" className="col-start-1 row-start-1 grid min-w-0 [&>img]:size-full">{after}</div>
      <div data-slot="compare-before" className="col-start-1 row-start-1 grid min-w-0 [&>img]:size-full" style={{ clipPath: cut.first }}>{before}</div>

      <span ref={(node) => void (tags.current[0] = node)} aria-hidden className={cn(tag, vertical ? "top-3 left-3" : "bottom-3 left-3")}>{t.before}</span>
      <span ref={(node) => void (tags.current[1] = node)} aria-hidden className={cn(tag, vertical ? "bottom-3 left-3" : "right-3 bottom-3")}>{t.after}</span>

      {/* A light line with a dark edge, so it is seen on any picture. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-foreground/20 dark:bg-background/30" style={{ clipPath: cut.shade }} />
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-background dark:bg-foreground" style={{ clipPath: cut.line }} />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-foreground/10 ring-inset" />

      {/* The grip. It leans into the movement, and the arrow in front gets ahead of the other. */}
      <span
        aria-hidden
        // Left is left, also on a page that runs from right to left.
        dir="ltr"
        className={cn("pointer-events-none absolute z-10", vertical ? "left-1/2 -translate-1/2 rotate-90" : "top-1/2 -translate-1/2")}
        style={{ [vertical ? "top" : "left"]: `calc(clamp(${REACH}px, var(--at) * 1%, 100% - ${REACH}px) + var(--past))` }}
      >
        <span
          className={cn(
            "flex h-9 items-center justify-center rounded-full bg-background text-foreground shadow-md ring-1 ring-foreground/10 transition-[scale,box-shadow] duration-200 ease-hf-spring group-data-held/compare:scale-94 motion-reduce:transition-none dark:bg-foreground dark:text-background dark:ring-background/20",
            !byHand && "group-has-[[type=range]:focus-visible]/compare:ring-3 group-has-[[type=range]:focus-visible]/compare:ring-ring dark:group-has-[[type=range]:focus-visible]/compare:ring-ring",
            disabled && "text-muted-foreground"
          )}
          style={{ width: "calc(2.25rem + var(--far) * 0.875rem)" }}
        >
          <ChevronLeftIcon className={cn(arrow, "-mr-0.5 group-hover/compare:mr-0")} style={{ translate: "calc((min(var(--lean), 0) * 9 + max(var(--lean), 0) * 2) * 1px)", opacity: "calc(0.25 + var(--at) / 4)" }} />
          <ChevronRightIcon className={cn(arrow, "-ml-0.5 group-hover/compare:ml-0")} style={{ translate: "calc((max(var(--lean), 0) * 9 + min(var(--lean), 0) * 2) * 1px)", opacity: "calc(0.25 + (100 - var(--at)) / 4)" }} />
        </span>
      </span>

      {/* A real slider underneath: keys, Home and End, and screen readers come with it. */}
      <input
        ref={range}
        type="range"
        dir="ltr"
        // Safari leaves a slider out of the Tab order unless it is told not to.
        tabIndex={0}
        className="sr-only"
        aria-label={label}
        aria-orientation={orientation}
        aria-valuetext={t.shares(value, 100 - value)}
        {...{ min: 0, max: 100, step: 1, value, disabled }}
        onChange={(event) => {
          change(event.target.valueAsNumber)
          if (!key.current && !held) commit()
        }}
        onKeyDown={(event) => {
          setByHand(false)
          key.current = true
          // The seam goes where the arrow points. A slider would go up for more.
          const down = vertical && !held && { ArrowDown: 1, ArrowUp: -1 }[event.key]
          if (!down) return
          event.preventDefault()
          change(clamp(latest.current + down, 0, 100))
        }}
        onBlur={() => { setByHand(false); letGo() }}
        onKeyUp={letGo}
      />
    </div>
  )
}
```
