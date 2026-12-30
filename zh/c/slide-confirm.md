# 滑动确认 (`slide-confirm`)

把滑块推到头才算确认，用来付款、发布。越往后越轻，最后一段会被吸过去，身后露出下一步要做什么；没推到头就弹回去。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/slide-confirm
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/slide-confirm
```

## 用法

```tsx
import { SlideConfirm } from "@/components/holdfast-ui/slide-confirm"

<SlideConfirm
  action={() => api.pay(order.id)}
  labels={{ release: "Let go to pay", pending: "Paying…", success: "Paid €268.50" }}
>
  Slide to pay €268.50
</SlideConfirm>
```

## 什么时候用

- 付款、发布、发送：不能因为手滑就发生的事。
- 手机页面最底下的最后一步。

## 什么时候别用

- 一天要做很多次的事，用 `async-button`。
- 桌面上的删除，用 `hold-button`，占地小，也不用瞄准。

## 参数

### SlideConfirm

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `children` | `ReactNode` |  | 写在轨道上，也是读屏软件念的名字。 |
| `action` | `() => unknown` |  | 推到头松手后做的事，可以返回 promise。抛出 `Error` 时，它的文字会显示在下面。 |
| `onStatusChange` | `(status) => void` |  | 状态变化时调用：`idle`、`armed`、`pending`、`success`、`error`。 |
| `onError` | `(error: unknown) => void` |  | `action` 抛出错误时调用。 |
| `icon` | `ReactNode` |  | 滑块上的图标，默认是箭头。 |
| `successDuration` | `number` |  | 结果显示多久后可以再滑，单位毫秒。不传就一直停在完成。 |
| `tone` | `"default" \| "danger"` | `"default"` | `danger` 用在不能反悔的事上。 |
| `disabled` | `boolean` | `false` | 不能滑。 |
| `labels` | `{ release, how, again, pending, success, failed }` |  | 换掉自带的文字。`release` 是滑块身后露出来的那句。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Enter / Space | 把滑块推出一小段，并提示「再按一次 Enter 确认」；再按一次就执行。 |
| Escape | 退回，拖动途中也一样。 |

## 减少动画时

滑块仍然跟手，其余一切直接到位。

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
import { ArrowRightIcon, CircleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Arc, still, Tick, unfold } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease } from "@/lib/holdfast-ui/motion"
import { clamp, rubber, scaleOf, useDrag } from "@/lib/holdfast-ui/use-drag"

export const slideConfirmLabels = {
  en: {
    release: "Let go to confirm",
    how: "Drag to the end, or press Enter twice.",
    again: "Press Enter again to confirm",
    pending: "Working…",
    success: "Done",
    failed: "That did not work. Slide again to retry.",
  },
  zh: {
    release: "松手确认",
    how: "拖到头，或者按两次 Enter。",
    again: "再按一次 Enter 确认",
    pending: "正在处理…",
    success: "完成",
    failed: "操作失败，再滑一次重试。",
  },
}

export type SlideConfirmStatus = "idle" | "armed" | "pending" | "success" | "error"

export interface SlideConfirmProps extends Omit<React.ComponentProps<"div">, "onError"> {
  /** The work to do, once the knob is let go at the end. Throw an `Error` and its message is shown below. */
  action?: () => unknown
  onStatusChange?: (status: SlideConfirmStatus) => void
  onError?: (error: unknown) => void
  /** On the knob, instead of the arrow. */
  icon?: React.ReactNode
  /** How long the result stays before it can be used again, in milliseconds. Without it, it stays for good. */
  successDuration?: number
  /** `danger` is for what cannot be undone. */
  tone?: "default" | "danger"
  disabled?: boolean
  labels?: Partial<(typeof slideConfirmLabels)["en"]>
}

/** From here on the end pulls. It only lets go again further back. */
const PULL = 0.9
const LOOSE = 0.82
/** A second press sooner than this belongs to the first. */
const TWICE = 300

// How far the knob goes for a hand at `t`: heavy at the start, lighter with every step.
const feel = (t: number) => 0.72 * t + 0.28 * t * t
const unfeel = (p: number) => (Math.sqrt(0.5184 + 1.12 * p) - 0.72) / 0.56

/** `--knob` is the knob with the 4 px around it on both sides. */
const place = (p: number) => `calc(var(--way) * ${p.toFixed(4)} * (100cqw - var(--knob))) 0`
/** What comes to light ends behind the middle of the knob. At the end it fills the track. */
const lit = (p: number) => ({ width: p <= 0 ? "0px" : p >= 1 ? "100cqw" : `calc(var(--knob) / 2 + ${p.toFixed(4)} * (100cqw - var(--knob)))` })

/** `hop` is a place on the way where nothing comes to light. */
interface Step { p: number; hop?: boolean; offset?: number; easing?: string }

export function SlideConfirm({ action, onStatusChange, onError, icon, successDuration, tone = "default", disabled = false, labels, className, children, ...props }: SlideConfirmProps) {
  const t = useLabels(slideConfirmLabels, labels)
  const words = React.useId(), how = React.useId()
  const [status, setStatus] = React.useState<SlideConfirmStatus>("idle")
  const [reason, setReason] = React.useState("")
  const [held, setHeld] = React.useState(false)
  const [runs, setRuns] = React.useState(0)
  const track = React.useRef<HTMLDivElement>(null)
  const knob = React.useRef<HTMLButtonElement>(null)
  const light = React.useRef<HTMLSpanElement>(null)
  const result = React.useRef<HTMLSpanElement>(null)
  const note = React.useRef<HTMLParagraphElement>(null)
  const running = React.useRef(false)
  const mounted = React.useRef(false)
  const since = React.useRef(0)
  const touched = React.useRef(-Infinity)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const grab = React.useRef({ x: 0, t: 0, way: 1, room: 1, scale: 1, end: false })
  /** Work takes its time. It has to end with what the page says by then. */
  const latest = React.useRef({ action, onStatusChange, onError, successDuration, t })
  React.useLayoutEffect(() => { latest.current = { action, onStatusChange, onError, successDuration, t } })

  React.useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; clearTimeout(timer.current) }
  }, [])
  // Ready again only once the end of the last run is on the screen.
  React.useLayoutEffect(() => { running.current = false }, [runs])
  // Done: the whole track draws in around its last words.
  React.useLayoutEffect(() => {
    const element = track.current!
    element.style.width = status === "success" ? `min(calc(${result.current!.offsetWidth + 16}px + var(--knob)), 100%)` : ""
  }, [status])
  React.useLayoutEffect(() => { if (reason) unfold(note.current) }, [reason])

  const change = (next: SlideConfirmStatus) => {
    setStatus(next)
    latest.current.onStatusChange?.(next)
  }

  /** Puts the knob at `p`, from 0 to 1, and stops whatever was moving it. */
  const put = (p: number) => {
    for (const element of [knob.current!, light.current!]) for (const animation of element.getAnimations()) if (!(animation instanceof CSSTransition)) animation.cancel()
    knob.current!.style.translate = place(p)
    Object.assign(light.current!.style, lit(p))
  }
  /** Where the knob is right now, also halfway to somewhere else. `room` is in px before any scaling. */
  const here = () => {
    const box = track.current!.getBoundingClientRect(), at = knob.current!.getBoundingClientRect(), scale = scaleOf(track.current!), wide = knob.current!.offsetWidth + 8, room = Math.max(box.width / scale - wide, 1)
    const way = getComputedStyle(track.current!).direction === "rtl" ? -1 : 1
    return { way, room, scale, p: clamp(((way > 0 ? (at.left + at.right) / 2 - box.left : box.right - (at.left + at.right) / 2) / scale - wide / 2) / room, 0, 1) }
  }
  const go = (steps: Step[], duration: number) => {
    put(steps.at(-1)!.p)
    if (still()) return
    knob.current!.animate(steps.map(({ p, offset, easing }) => ({ translate: place(p), offset, easing })), duration)
    light.current!.animate(steps.map(({ p, hop, offset, easing }) => ({ ...lit(hop ? 0 : p), offset, easing })), duration)
  }
  const slide = (to: number, duration = 260) => go([{ p: here().p, easing: ease.glide }, { p: to }], duration)
  /** Not far enough: it runs back, knocks against the start and rebounds a little. */
  const rebound = () => {
    const { p, room } = here(), hop = Math.min(p * room * 0.06, 7) / room
    if (p < 0.01) return put(0)
    go([{ p, easing: "cubic-bezier(0.45, 0, 0.9, 0.55)" }, { p: 0, offset: 0.55, easing: "ease-out" }, { p: hop, hop: true, offset: 0.76, easing: "ease-in" }, { p: 0 }], 440)
    if (!still()) track.current!.animate([{ translate: "0 0" }, { translate: `calc(var(--way) * -${Math.min(p * 6, 3).toFixed(1)}px) 0` }, { translate: "calc(var(--way) * 1px) 0" }, { translate: "0 0" }], { duration: 200, delay: 240, easing: "ease-out" })
  }

  const run = async () => {
    if (running.current) return
    running.current = true
    clearTimeout(timer.current)
    setReason("")
    change("pending")
    slide(1)
    try {
      await latest.current.action?.()
      if (!mounted.current) return
      change("success")
      const { successDuration } = latest.current
      if (successDuration !== undefined) timer.current = setTimeout(() => { change("idle"); slide(0, 420) }, successDuration)
    } catch (error) {
      if (!mounted.current) return
      change("error")
      setReason(error instanceof Error && error.message ? error.message : latest.current.t.failed)
      rebound()
      latest.current.onError?.(error)
    } finally {
      setRuns((n) => n + 1)
    }
  }
  const disarm = () => {
    clearTimeout(timer.current)
    change("idle")
    slide(0)
  }
  /** Without a hand: the first press gives it a push, the second one confirms. */
  const push = () => {
    if (running.current || disabled || status === "success") return
    const now = performance.now()
    if (status === "armed") return void (now - since.current > TWICE && run())
    since.current = now
    change("armed")
    slide(Math.min(28 / here().room, 1), 320)
    clearTimeout(timer.current)
    timer.current = setTimeout(disarm, 6000)
  }

  const drag = useDrag({
    disabled: disabled || status === "pending" || status === "success",
    onStart: ({ x }) => {
      if (running.current) return false
      clearTimeout(timer.current)
      const { way, room, scale, p } = here()
      put(p)
      grab.current = { x, t: unfeel(p), way, room, scale, end: false }
      if (status === "armed") change("idle")
      setHeld(true)
    },
    onMove: ({ x }) => {
      const g = grab.current, t = g.t + ((x - g.x) * g.way) / g.scale / g.room, p = feel(clamp(t, 0, 1))
      track.current!.style.translate = `${g.way * (rubber(Math.max(t - 1, 0) * g.room, 5) + rubber(Math.min(t, 0) * g.room, 5))}px`
      const end = p > (g.end ? LOOSE : PULL)
      // The last bit is pulled in, and going back it comes loose again.
      if (end !== g.end) slide(end ? 1 : p, 160)
      else if (!end && !knob.current!.getAnimations().some((a) => !(a instanceof CSSTransition))) put(p)
      else if (!end) slide(p, 60)
      g.end = end
    },
    onEnd: (_, cancelled) => {
      const { end } = grab.current
      touched.current = performance.now()
      setHeld(false)
      const pulled = track.current!.style.translate
      track.current!.style.translate = ""
      if (pulled && !still()) track.current!.animate([{ translate: pulled }, { translate: "0 0" }], { duration: 300, easing: ease.spring })
      if (end && !cancelled && !disabled) void run()
      else rebound()
    },
  })

  const busy = status === "pending", done = status === "success"
  const dry = [["idle", children], ["armed", t.again]] as const
  const under = [["release", t.release], ["pending", t.pending], ["success", t.success]] as const
  const above = status === "armed" ? "armed" : "idle", below = busy ? "pending" : done ? "success" : "release"
  const turns = (on: boolean) => cn("col-start-1 row-start-1 transition-[opacity,translate,filter,visibility] ease-hf-glide motion-reduce:transition-none", on ? "duration-400" : "invisible translate-y-[0.6em] opacity-0 blur-xs duration-150")

  return (
    <div data-slot="slide-confirm" data-status={status} data-held={held || undefined} {...props} className={cn("group/slide w-full min-w-0 text-sm font-medium", className)}>
      <div className="grid [--knob:3rem] pointer-coarse:[--knob:3.5rem]">
        {/* As high as the longest of the texts, and as wide as there is room, also while the track draws in. */}
        <span aria-hidden className="invisible col-start-1 row-start-1 grid min-h-(--knob) min-w-0 px-(--knob) py-2 text-center text-balance wrap-anywhere">
          {[...dry, ...under].map(([name, text]) => <span key={name} className="col-start-1 row-start-1">{text}</span>)}
        </span>
        <div
          ref={track}
          className={cn(
            "@container relative isolate col-start-1 row-start-1 w-full justify-self-center overflow-hidden rounded-xl bg-secondary transition-[width] duration-480 ease-hf-spring [--way:1] motion-reduce:transition-none has-focus-visible:ring-3 has-focus-visible:ring-ring/50 [&:dir(rtl)]:[--way:-1]",
            disabled && "opacity-50"
          )}
        >
          <span id={words} className="absolute inset-0 grid items-center px-(--knob) text-center text-balance text-muted-foreground wrap-anywhere select-none">
            {dry.map(([name, text]) => <span key={name} className={turns(name === above)}>{text}</span>)}
          </span>
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-foreground/8 ring-inset" />
          {/* The place where the knob has to arrive. */}
          <span aria-hidden className="absolute inset-y-1 end-1 w-[calc(var(--knob)-8px)] rounded-lg ring-1 ring-foreground/8 ring-inset" />
          {/* What lies behind the knob comes to light as it moves on: another ground, other words. */}
          <span ref={light} aria-hidden style={lit(0)} className={cn("absolute inset-y-0 start-0 overflow-hidden transition-colors duration-300 motion-reduce:transition-none", done ? "bg-success text-success-foreground" : tone === "danger" ? "bg-destructive text-background" : "bg-primary text-primary-foreground")}>
            <span className={cn("absolute inset-y-0 start-0 grid w-[100cqw] items-center pe-(--knob) wrap-anywhere text-balance transition-[padding] duration-480 ease-hf-spring select-none motion-reduce:transition-none", done ? "ps-4 text-start" : "ps-(--knob) text-center")}>
              {under.map(([name, text]) => <span key={name} ref={name === "success" ? result : undefined} className={cn(turns(name === below), name === "success" && "w-max max-w-full")}>{text}</span>)}
            </span>
          </span>
          <Button
            ref={knob}
            data-knob=""
            variant="ghost"
            disabled={disabled}
            // Not `disabled`: a disabled button drops the keyboard focus.
            aria-disabled={busy || done || undefined}
            aria-busy={busy || undefined}
            aria-labelledby={words}
            aria-describedby={how}
            {...drag}
            onPointerUp={() => { touched.current = performance.now() }}
            // Enter, the space bar and screen readers. What a hand does is a drag.
            onClick={() => { if (performance.now() - touched.current > 400) push() }}
            onKeyDown={(event) => {
              if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault()
              if (event.key === "Escape" && status === "armed") { event.stopPropagation(); disarm() }
            }}
            onBlur={() => { if (status === "armed") disarm() }}
            style={{ translate: place(0) }}
            className={cn(
              "absolute inset-y-1 start-1 h-auto w-[calc(var(--knob)-8px)] cursor-grab touch-pan-y rounded-lg bg-card p-0 text-foreground shadow-sm ring-1 ring-foreground/8 transition-[border-radius,scale,box-shadow] duration-300 ease-hf-spring after:absolute after:-inset-1 hover:bg-card focus-visible:border-transparent focus-visible:ring-1 focus-visible:ring-foreground/8 motion-reduce:transition-none dark:bg-[color-mix(in_oklab,var(--card),var(--foreground)_22%)] dark:hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_22%)]",
              held && "cursor-grabbing shadow-md",
              // Half its size and not `full`: on the way back a spring would carry that huge number below zero, and the corners would turn sharp.
              (busy || done) && "my-auto h-[calc(var(--knob)-8px)] scale-80 cursor-default rounded-[calc(var(--knob)/2)]"
            )}
          >
            <span className="grid place-items-center">
              <span className={cn("col-start-1 row-start-1 transition-[opacity,translate,scale] duration-200 ease-hf-glide motion-reduce:transition-none [&:dir(rtl)]:-scale-x-100 [&:dir(rtl)]:group-hover/slide:-translate-x-0.5", (busy || done) && "scale-50 opacity-0")}>{icon ?? <ArrowRightIcon aria-hidden />}</span>
              {busy && <Arc className="col-start-1 row-start-1 size-5" />}
              {done && <Tick draw className="col-start-1 row-start-1 size-5 text-success" />}
            </span>
          </Button>
        </div>
      </div>
      {reason && (
        <p ref={note} className="flex items-start justify-center gap-1.5 pt-2 font-normal text-destructive">
          <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" /><span className="min-w-0 wrap-anywhere">{reason}</span>
        </p>
      )}
      <span id={how} className="sr-only">{t.how}</span>
      <LiveRegion message={status === "armed" ? t.again : done ? t.success : status === "error" ? reason : ""} />
    </div>
  )
}
```
