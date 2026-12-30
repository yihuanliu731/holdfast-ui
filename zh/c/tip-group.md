# 会移动的提示 (`tip-group`)

一排按钮共用一个提示。从一个移到下一个时，提示滑过去，同时变宽变窄，里面的字顺着手的方向换。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/tip-group
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/tip-group
```

## 用法

```tsx
import { Button } from "@/components/ui/button"
import { Tip, TipGroup } from "@/components/holdfast-ui/tip-group"

<TipGroup>
  <Tip content="Bold" keys="⌘B"><Button size="icon" aria-label="Bold"><BoldIcon /></Button></Tip>
  <Tip content="Link" keys="⌘K" description="Paste an address onto selected words.">
    <Button size="icon" aria-label="Link"><LinkIcon /></Button>
  </Tip>
</TipGroup>
```

## 什么时候用

- 全是图标的工具栏，大家会一个个扫过去找。
- 顺便教快捷键：名字和按键写在一起。

## 什么时候别用

- 必须看到或要点的内容。触屏上没有提示，改用 `popover`。
- 只有一个按钮时，用普通的 `tooltip` 就够了。

## 参数

### TipGroup

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | 提示在按钮的哪一边。那边放不下时会自己换边。 |
| `delay` | `number` | `450` | 第一次出现前等多少毫秒。之后立刻跟上，直到鼠标离开了一会儿。 |
| `container` | `RefObject<HTMLElement \| null>` |  | 提示画在哪个元素里，默认在页面末尾。 |

### Tip

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `content` | `ReactNode` |  | 这个按钮做什么，一两个词。 |
| `keys` | `string` |  | 快捷键，比如 `⌘B`；先后按的写成 `G I`。读屏会跟着按钮一起念。 |
| `description` | `ReactNode` |  | 名字说不清时，再加一两行说明。 |
| `figure` | `ReactNode` |  | 放在文字上方的小图。 |
| `disabled` | `boolean` | `false` | 按钮上已经写着字时用：不再弹提示。 |
| `children` | `ReactElement` |  | 按钮本身。只有图标的按钮，仍要自己写 `aria-label`。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Tab | 提示立刻跟着焦点走。 |
| Escape | 收起提示，焦点留在按钮上。 |

## 减少动画时

提示直接出现在下一个按钮旁，不滑动。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `kbd`

## 更新记录

- 0.3.0, 2026-12-28: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { Tooltip } from "@base-ui/react/tooltip"
import { cn } from "cn"

import { Kbd } from "@/components/ui/kbd"
import { still } from "@/lib/holdfast-ui/animate"
import { ease } from "@/lib/holdfast-ui/motion"
import { clamp } from "@/lib/holdfast-ui/use-drag"

export interface TipGroupProps {
  children: React.ReactNode
  /** Which side of the buttons it stands on. Without room there, it changes over by itself. */
  side?: "top" | "bottom" | "left" | "right"
  /** Wait before the first one, in ms. After that it follows at once, until the hand has been away for a moment. */
  delay?: number
  /** Where the tip is drawn, instead of at the end of the page. */
  container?: React.RefObject<HTMLElement | null>
}

export interface TipProps {
  /** What the button does, in a word or two. */
  content: React.ReactNode
  /** The shortcut: `⌘B`, or `G I` for one key after the other. Screen readers get it with the button. */
  keys?: string
  /** One or two more lines, for what the name cannot say. */
  description?: React.ReactNode
  /** A small picture above the words. */
  figure?: React.ReactNode
  /** For a button whose words are there to read: no tip then. */
  disabled?: boolean
  /** The button itself. An icon alone still needs its own `aria-label`. */
  children: React.ReactElement<Record<string, unknown>>
}

type Said = Pick<TipProps, "content" | "keys" | "description" | "figure"> & { at: React.RefObject<HTMLElement | null> }

/** Buttons that share one tip. It glides from one to the next instead of going out here and on there. */
export function TipGroup({ children, side = "top", delay = 450, container }: TipGroupProps) {
  return (
    <Tooltip.Provider delay={delay} closeDelay={100} timeout={350}>
      <Tooltip.Root<Said>>
        {({ payload }) => (
          <>
            {children}
            <Tooltip.Portal container={container}>
              <Tooltip.Positioner side={side} sideOffset={9} collisionPadding={8} collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "none" }} className="isolate z-50">
                <Tooltip.Popup data-slot="tooltip-content" className="origin-(--transform-origin) transition-[opacity,scale] duration-180 ease-hf-glide data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-120 data-starting-style:scale-90 data-starting-style:opacity-0 motion-reduce:transition-none">
                  {payload && <Sheet said={payload} />}
                </Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </>
        )}
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}

const names: Record<string, string> = { "⌘": "Meta", "⌃": "Control", "⌥": "Alt", "⇧": "Shift", "↵": "Enter", "⌫": "Backspace" }
/** `⌘ ⇧ X` as browsers and screen readers write it: `Meta+Shift+X`. */
const spelled = (keys: string) => {
  const marks = [...keys].filter((key) => names[key]).map((key) => names[key]), rest = [...keys].filter((key) => !names[key]).join("").trim()
  return marks.length ? [...marks, rest].filter(Boolean).join("+") : rest
}

export function Tip({ content, keys, description, figure, disabled, children }: TipProps) {
  const at = React.useRef<HTMLElement>(null)
  const payload = React.useMemo((): Said => ({ content, keys, description, figure, at }), [content, keys, description, figure])
  return <Tooltip.Trigger ref={at as React.RefObject<HTMLButtonElement | null>} payload={payload} disabled={disabled} aria-keyshortcuts={keys && spelled(keys)} aria-description={typeof description === "string" ? description : undefined} render={children} />
}

function Words({ content, keys, description, figure }: Said) {
  return (
    <>
      {figure && <span className="m-1 mb-0 block overflow-clip rounded-md *:min-w-full">{figure}</span>}
      <span className={cn("flex min-h-7 items-center gap-2.5 px-2.5 py-1 font-medium", keys && "pe-1")}>
        <span className="min-w-0 wrap-anywhere">{content}</span>
        {/* The keys of a keyboard are named in the same order in every language. */}
        {keys && <span dir="ltr" className="ms-auto flex gap-0.5">{keys.split(" ").map((key, i) => <Kbd key={i}>{key}</Kbd>)}</span>}
      </span>
      {description && <span className="-mt-0.5 block px-2.5 pb-2 text-pretty opacity-70">{description}</span>}
    </>
  )
}

/**
 * Base UI puts the empty popup where it belongs, at once. What can be seen is this sheet, and
 * it follows like a spring, from wherever it is at that moment, also in the middle of a quick sweep.
 */
function Sheet({ said }: { said: Said }) {
  const [state, setState] = React.useState<{ now: Said; was?: Said; turn: number }>({ now: said, turn: 0 })
  if (state.now !== said) setState({ now: said, was: state.now, turn: state.turn + 1 })
  const sheet = React.useRef<HTMLSpanElement>(null), tail = React.useRef<SVGSVGElement>(null)
  const now = React.useRef<HTMLSpanElement>(null), was = React.useRef<HTMLSpanElement>(null)
  const [follower] = React.useState(createFollower)

  React.useLayoutEffect(() => {
    const popup = sheet.current!.parentElement!, words = now.current!
    // The place is worked out for the new size, while the sheet still has the old one.
    popup.style.width = `${words.offsetWidth}px`
    popup.style.height = `${words.offsetHeight}px`
    follower.start(popup.parentElement!, sheet.current!, tail.current!, () => state.now.at.current)
    if (!state.was || still()) return
    const a = state.was.at.current?.getBoundingClientRect(), b = state.now.at.current?.getBoundingClientRect()
    const dx = a && b ? b.left - a.left : 0, dy = a && b ? b.top - a.top : 0, across = Math.abs(dx) >= Math.abs(dy)
    const way = (much: number) => (across ? `${Math.sign(dx) * much}px 0` : `0 ${Math.sign(dy) * much}px`)
    words.animate([{ translate: way(20), opacity: 0, filter: "blur(2px)" }, { translate: "0 0", opacity: 1, filter: "blur(0)" }], { duration: 260, easing: ease.glide })
    was.current?.animate([{ translate: "0 0", opacity: 1 }, { translate: way(-20), opacity: 0, filter: "blur(2px)" }], { duration: 140, easing: "ease-out" })
  }, [state, follower])
  React.useLayoutEffect(() => () => follower.stop(), [follower])

  // A layer as large as its words, with its middle in the middle of the sheet.
  const layer = "w-max max-w-[min(16rem,calc(100vw-1rem))] [grid-area:1/1]"
  return (
    <>
      <svg ref={tail} aria-hidden viewBox="0 0 16 7" className="absolute top-0 -left-2 h-1.75 w-4 origin-top text-foreground"><path d="M0 0H16C12 0 11 1.8 9.6 4.4Q8 7.2 6.4 4.4C5 1.8 4 0 0 0Z" fill="currentColor" /></svg>
      <span ref={sheet} data-slot="tip-sheet" className="absolute top-0 left-0 grid place-content-center place-items-center overflow-clip rounded-lg bg-foreground text-xs text-background shadow-lg">
        <span ref={now} key={state.turn} className={layer}><Words {...state.now} /></span>
        {state.was && <span ref={was} key={`was ${state.turn}`} aria-hidden inert className={cn(layer, "pointer-events-none opacity-0")}><Words {...state.was} /></span>}
      </span>
    </>
  )
}

/** Four edges and a tail, each on a spring of its own. The edge in front pulls harder, so the sheet stretches a little on its way. */
function createFollower() {
  type Edge = "left" | "right" | "top" | "bottom" | "x" | "y"
  const edges: Edge[] = ["left", "right", "top", "bottom", "x", "y"]
  const at = {} as Record<Edge, number>, speed = {} as Record<Edge, number>
  let home: HTMLElement | null = null, sheet: HTMLElement, tail: SVGElement, anchor: () => HTMLElement | null
  let frame = 0, last = 0, begun = false, fresh = 0
  const watch = typeof MutationObserver === "undefined" ? null : new MutationObserver(() => { write(); wake() })

  /** Where everything belongs, in the measure of the page, so that scrolling moves nothing. */
  const aim = (): Record<Edge, number> => {
    const box = home!.getBoundingClientRect(), on = (anchor() ?? home!).getBoundingClientRect(), { scrollX, scrollY } = window
    return { left: box.left + scrollX, right: box.right + scrollX, top: box.top + scrollY, bottom: box.bottom + scrollY, x: on.left + on.width / 2 + scrollX, y: on.top + on.height / 2 + scrollY }
  }
  const write = () => {
    if (!home || !begun) return
    const box = home.getBoundingClientRect(), left = box.left + window.scrollX, top = box.top + window.scrollY, side = home.dataset.side ?? "top"
    const width = Math.max(at.right - at.left, 24), height = Math.max(at.bottom - at.top, 20)
    sheet.style.width = `${width.toFixed(2)}px`
    sheet.style.height = `${height.toFixed(2)}px`
    sheet.style.transform = `translate(${(at.left - left).toFixed(2)}px, ${(at.top - top).toFixed(2)}px)`
    const across = side === "top" || side === "bottom"
    // It never leaves the straight part of the edge.
    const x = across ? clamp(at.x, at.left + 16, at.left + width - 16) : side === "left" ? at.left + width - 0.5 : at.left + 0.5
    const y = across ? (side === "top" ? at.top + height - 0.5 : at.top + 0.5) : clamp(at.y, at.top + 14, at.top + height - 14)
    tail.style.transform = `translate(${(x - left).toFixed(2)}px, ${(y - top).toFixed(2)}px) rotate(${{ top: 0, bottom: 180, left: -90, right: 90 }[side] ?? 0}deg)`
  }
  const step = (dt: number, to: Record<Edge, number>) => {
    let moving = false
    for (const edge of edges) {
      const way = to[edge] - at[edge], first = edge === "x" || edge === "y" || (way > 0 ? edge === "right" || edge === "bottom" : edge === "left" || edge === "top")
      const k = first ? 640 : 400
      speed[edge] += (way * k - speed[edge] * 1.75 * Math.sqrt(k)) * dt
      at[edge] += speed[edge] * dt
      if (Math.abs(to[edge] - at[edge]) > 0.1 || Math.abs(speed[edge]) > 2) moving = true
      else Object.assign(at, { [edge]: to[edge] })
    }
    return moving
  }
  const tick = (now: number) => {
    // The first frame has no time before it.
    const dt = last ? clamp((now - last) / 1000, 0, 1 / 24) : 1 / 120, to = aim()
    last = now
    let moving = false
    for (let i = 0; i < 4; i++) moving = step(dt / 4, to)
    write()
    frame = moving ? requestAnimationFrame(tick) : 0
  }
  const jump = () => {
    Object.assign(at, aim())
    for (const edge of edges) speed[edge] = 0
    begun = true
    write()
  }
  const wake = () => {
    if (!begun || fresh || still()) return jump()
    if (frame) return
    last = 0
    frame = requestAnimationFrame(tick)
  }
  return {
    start(positioner: HTMLElement, own: HTMLElement, end: SVGElement, button: () => HTMLElement | null) {
      sheet = own
      tail = end
      anchor = button
      if (home !== positioner) {
        home = positioner
        // Just opened, it is still being put in its place: nobody has seen it anywhere else yet.
        fresh = requestAnimationFrame(() => { fresh = requestAnimationFrame(() => { fresh = 0 }) })
        watch?.disconnect()
        watch?.observe(positioner, { attributes: true, attributeFilter: ["style", "data-side"] })
      }
      write()
      wake()
    },
    stop() {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(fresh)
      watch?.disconnect()
      frame = fresh = 0
      home = null
      begun = false
    },
  }
}
```
