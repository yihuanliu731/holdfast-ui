# 用量条 (`usage-meter`)

额度用了多少、分别用在哪。指到某一类，它就从条上抬起来，数字滚成它的数；用超了，条会顶出边框，并写明超了多少。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/usage-meter
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/usage-meter
```

## 用法

```tsx
import { Button } from "@/components/ui/button"
import { UsageMeter } from "@/components/holdfast-ui/usage-meter"

<UsageMeter
  label="Storage"
  limit={100}
  unit=" GB"
  parts={[{ key: "photos", label: "Photos", value: 31.2 }, { key: "videos", label: "Videos", value: 24.6 }]}
  note="Starts again on 1 January"
  action={<Button size="sm">Get more</Button>}
/>
```

## 什么时候用

- 存储、席位、点数、请求次数：凡是有上限、要花钱的。
- 看完就要决定清理哪一类的时候。

## 什么时候别用

- 会走到头的事，比如上传，用进度条。
- 没有上限、只是分几类时，列出数字就够了。

## 参数

### UsageMeter

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 什么东西的额度。 |
| `limit` | `number` |  | 上限，也就是整条的长度。 |
| `parts` | `{ key; label; value }[]` |  | 一到五类，颜色按顺序来。 |
| `unit` | `string` |  | 跟在每个数后面，要空格就自己带上，比如 ` GB`。 |
| `format` | `(value: number) => string` | `one decimal at most` | 数字怎么写，不含单位。 |
| `look` | `"bar" \| "cells"` | `"bar"` | 一整条，或几十个逐格填满的小格。 |
| `warnAt` | `number` | `0.85` | 用到几成开始提醒快用完了。 |
| `note` | `ReactNode` |  | 下方的一句话，比如什么时候重置。 |
| `action` | `ReactNode` |  | 下方的一个按钮，比如升级。 |
| `onPartPress` | `(key: string) => void` |  | 让每一类都能点，比如点进去看明细。 |
| `labels` | `{ of, left, low, full, over, share, empty }` |  | 换掉自带的文字。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Tab | 传了 `onPartPress` 时，逐类移动；焦点到哪，哪一段就抬起来。 |
| Enter / Space | 打开这一类。 |

## 减少动画时

条、小格和数字都直接变，不滚动。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`

## 更新记录

- 0.3.0, 2026-12-28: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Glide, Roll } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { touch } from "@/lib/holdfast-ui/motion"
import { clamp } from "@/lib/holdfast-ui/use-drag"

export const usageMeterLabels = {
  en: {
    of: (limit: string) => `of ${limit}`,
    left: (rest: string) => `${rest} left`,
    low: (rest: string) => `Only ${rest} left`,
    full: "Nothing left",
    over: (much: string) => `${much} over the limit`,
    share: (share: string) => `${share} of what is used`,
    empty: "Nothing used yet",
  },
  zh: {
    of: (limit: string) => `/ ${limit}`,
    left: (rest: string) => `还剩 ${rest}`,
    low: (rest: string) => `只剩 ${rest}`,
    full: "已经用完",
    over: (much: string) => `超出 ${much}`,
    share: (share: string) => `占已用的 ${share}`,
    empty: "还没有用量",
  },
}

export interface UsagePart {
  key: string
  label: string
  value: number
}

export interface UsageMeterProps extends Omit<React.ComponentProps<"section">, "children"> {
  label: string
  limit: number
  /** What the limit is used up by. One to five; the colours follow the order. */
  parts: UsagePart[]
  /** Written after every number, for example ` GB`. */
  unit?: string
  format?: (value: number) => string
  /** One bar, or a row of small cells that fill one by one. */
  look?: "bar" | "cells"
  /** From which share of the limit on it says that little is left. */
  warnAt?: number
  /** One line below: `Starts again on 1 January`. */
  note?: React.ReactNode
  /** One button below, for example to get more. */
  action?: React.ReactNode
  /** Makes the names of the parts pressable. Focus then lifts a part out just as the mouse does. */
  onPartPress?: (key: string) => void
  labels?: Partial<(typeof usageMeterLabels)["en"]>
}

const inks = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"]
const CELLS = 48

export function UsageMeter({ label, limit, parts, unit = "", format, look = "bar", warnAt = 0.85, note, action, onPartPress, labels, className, ...props }: UsageMeterProps) {
  const t = useLabels(usageMeterLabels, labels), locale = useLocale()
  const [on, setOn] = React.useState<string | null>(null)
  const bar = React.useRef<HTMLDivElement>(null)

  const plain = format ?? new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format
  const write = (n: number) => `${plain(n)}${unit}`
  const share = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format
  const used = parts.reduce((sum, part) => sum + part.value, 0), rest = limit - used
  const state = rest < 0 ? "over" : rest === 0 ? "full" : used >= limit * warnAt ? "low" : "ok"
  const status = state === "over" ? t.over(write(-rest)) : state === "full" ? t.full : state === "low" ? t.low(write(rest)) : used ? t.left(write(rest)) : t.empty

  // Where each part begins and ends on the bar. What lies past the limit is not drawn to scale: it sticks out.
  const places = parts.map((part, i) => {
    const from = parts.slice(0, i).reduce((sum, p) => sum + p.value, 0)
    return { part, ink: inks[i] ?? "bg-foreground/40", from: clamp(from / limit, 0, 1), to: clamp((from + part.value) / limit, 0, 1), past: part.value > 0 && from + part.value > limit }
  })
  const current = places.find(({ part }) => part.key === on)?.part
  const seen = (key: string) => on !== null && current && (key === on ? "on" : "off")

  // The nearest part, so that one that is 3 px wide can be met as well.
  const read = (event: React.PointerEvent) => {
    const box = bar.current!.getBoundingClientRect(), x = (event.clientX - box.left) / box.width
    const drawn = places.filter(({ part }) => part.value > 0), end = drawn.at(-1)?.to ?? 0
    const near = x > end + 12 / box.width && state !== "over" ? undefined : drawn.find(({ from, to }) => x <= Math.max(to, from + 6 / box.width)) ?? drawn.at(-1)
    setOn(near?.part.key ?? null)
  }

  return (
    <section aria-label={label} data-slot="usage-meter" data-state={state} {...props} className={cn("w-full min-w-0 rounded-2xl bg-secondary p-1 text-sm ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10", className)}>
      <div className="rounded-xl bg-card px-4 pt-3 pb-2 shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10" onPointerLeave={() => setOn(null)}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="min-w-0 font-medium wrap-anywhere">{label}</span>
          <p className="ms-auto flex min-w-0 flex-wrap items-baseline justify-end gap-x-1.5 text-muted-foreground tabular-nums">
            <Roll text={plain(current ? current.value : used)} className="text-2xl font-semibold tracking-tight text-foreground" />
            <Roll text={current ? `${unit.trim()} ${current.label}`.trim() : t.of(write(limit))} className={cn(current && "max-w-40 truncate")} />
          </p>
        </div>

        {/* 24 px to meet, however thin the bar is. */}
        <div
          role="meter"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={Math.min(used, limit)}
          aria-valuetext={`${write(used)} ${t.of(write(limit))}, ${status}`}
          onPointerMove={read}
          className="py-2.5"
        >
          {/* It fills up from the left, also on a page that runs the other way: the pointer is measured from there. */}
          <div ref={bar} dir="ltr" className={cn("relative", look === "bar" ? "h-3" : "h-6")}>
            {look === "bar" ? (
              <>
                <span className={cn("absolute inset-0 rounded-full transition-colors duration-300 motion-reduce:transition-none", "bg-foreground/6 dark:bg-foreground/10")} />
                {/* What is left, once it is little: striped, so it is not taken for a part. */}
                <span className={cn("absolute inset-0 rounded-full bg-[repeating-linear-gradient(-45deg,var(--warning-vivid)_0_2px,transparent_2px_5px)] transition-opacity duration-300 motion-reduce:transition-none", state === "low" ? "opacity-70" : "opacity-0")} />
                {places.map(({ part, ink, from, to }, i) => part.value > 0 && (
                  <span
                    key={part.key}
                    data-seen={seen(part.key) || undefined}
                    style={{ left: `calc(${from * 100}% + ${from ? 1 : 0}px)`, width: `max(calc(${(to - from) * 100}% - ${from ? 2 : 1}px), ${to > from ? 2 : 0}px)` }}
                    className={cn("absolute inset-y-0 transition-[left,width,top,bottom,opacity,border-radius,box-shadow] duration-300 ease-hf-glide data-[seen=off]:opacity-25 data-[seen=on]:-inset-y-1 data-[seen=on]:rounded-sm data-[seen=on]:shadow-md motion-reduce:transition-none", ink, i === 0 && "rounded-l-full", to === 1 ? state !== "over" && "rounded-r-full" : places.slice(i + 1).every((p) => !p.part.value) && "rounded-r-sm")}
                  />
                ))}
              </>
            ) : <Cells places={places} seen={seen} low={state === "low"} />}
            {/* Over the limit: the bar comes out of its frame. */}
            <span aria-hidden data-over data-seen={(current && (places.some(({ part, past }) => past && part.key === on) ? "on" : "off")) || undefined} className={cn("absolute inset-y-0 left-full flex w-7 origin-left gap-0.5 pl-px transition-[scale,opacity,top,bottom] data-[seen=off]:opacity-25 data-[seen=on]:-inset-y-1 duration-400 ease-hf-spring motion-reduce:transition-none", state !== "over" && "scale-x-0 opacity-0")}>
              {look === "bar" ? <span className="flex-1 rounded-r-full bg-destructive" /> : [0, 1, 2].map((i) => <span key={i} className="flex-1 rounded-full bg-destructive" />)}
            </span>
          </div>
        </div>

        <ul className="relative isolate -mx-2">
          <Glide to="[data-seen=on]" className="rounded-md bg-foreground/5" />
          {places.map(({ part, ink }) => {
            const inside = (
              <>
                <span aria-hidden className={cn("size-2 shrink-0 rounded-full transition-opacity duration-200 motion-reduce:transition-none", ink, seen(part.key) === "off" && "opacity-25")} />
                <span className={cn("min-w-0 flex-1 truncate text-start transition-colors duration-200 motion-reduce:transition-none", seen(part.key) === "off" && "text-muted-foreground")}>{part.label}</span>
                <span dir="auto" className={cn("shrink-0 font-medium tabular-nums transition-colors duration-200 motion-reduce:transition-none", seen(part.key) === "off" && "text-muted-foreground")}>{write(part.value)}</span>
                <span className="w-9 shrink-0 text-end text-xs text-muted-foreground tabular-nums"><span className="sr-only">{t.share(share(used ? part.value / used : 0))}</span><span aria-hidden>{share(used ? part.value / used : 0)}</span></span>
              </>
            )
            return (
              <li key={part.key} data-part={part.key} data-seen={seen(part.key) || undefined} onPointerMove={() => setOn(part.key)}>
                {onPartPress ? (
                  <Button variant="ghost" size="sm" className={cn(touch, "h-8 w-full gap-2 px-2 text-sm font-normal hover:bg-transparent dark:hover:bg-transparent")} onFocus={(event) => { if (event.target.matches(":focus-visible")) setOn(part.key) }} onBlur={() => setOn(null)} onClick={() => onPartPress(part.key)}>{inside}</Button>
                ) : <div className="flex h-8 items-center gap-2 px-2">{inside}</div>}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1.5 ps-4 pe-1.5">
        <p className="flex min-w-0 flex-wrap items-center gap-x-3 text-xs text-muted-foreground tabular-nums">
          <span role="status" className={cn("inline-flex items-center gap-1 transition-colors duration-300 motion-reduce:transition-none", state === "low" && "font-medium text-warning", (state === "over" || state === "full") && "font-medium text-destructive")}>
            {(state !== "ok") && <TriangleAlertIcon aria-hidden className="size-3.5 shrink-0" />}
            <span dir="auto"><Roll text={status} /></span>
          </span>
          {note && <span className="min-w-0">{note}</span>}
        </p>
        {action}
      </div>
    </section>
  )
}

/** The same bar in small pieces. When it grows or shrinks, they change one after the other. */
function Cells({ places, seen, low }: { places: { part: UsagePart; ink: string; from: number; to: number }[]; seen: (key: string) => unknown; low: boolean }) {
  // Every part that is there gets at least one cell.
  const owner: number[] = []
  places.forEach(({ part, to }, i) => { if (part.value > 0) for (let n = Math.max(Math.round(to * CELLS) - owner.length, 1); n > 0 && owner.length < CELLS; n--) owner.push(i) })
  const [{ now, was }, setFill] = React.useState({ now: owner.length, was: owner.length })
  if (now !== owner.length) setFill({ now: owner.length, was: now })
  const step = Math.min(18, 300 / Math.max(Math.abs(now - was), 1))
  return (
    <span aria-hidden className="absolute inset-0 flex gap-0.5">
      {Array.from({ length: CELLS }, (_, i) => {
        const place = places[owner[i] ?? -1], state = place && seen(place.part.key)
        const wait = i >= Math.min(now, was) && i < Math.max(now, was) ? (now > was ? i - was : was - 1 - i) * step : 0
        return (
          <span
            key={i}
            data-seen={state || undefined}
            style={{ transitionDelay: `${wait}ms, 0ms, 0ms` }}
            className={cn("min-w-0 flex-1 rounded-full transition-[background-color,scale,opacity] duration-200 ease-hf-glide data-[seen=off]:opacity-25 data-[seen=on]:scale-y-125 motion-reduce:transition-none", place?.ink ?? (low ? "bg-transparent ring-1 ring-warning-vivid ring-inset" : "bg-foreground/8 dark:bg-foreground/12"))}
          />
        )
      })}
    </span>
  )
}
```
