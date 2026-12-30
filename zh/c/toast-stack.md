# 通知叠 (`toast-stack`)

几条通知叠成一摞，鼠标移上去就展开。同一条会从「正在上传」原地变成「已上传」，撤销按钮的底色随着时间退掉，不想看就往旁边甩掉。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/toast-stack
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/toast-stack
```

## 用法

```tsx
import { toast, ToastStack } from "@/components/holdfast-ui/toast-stack"

// Once, next to the root of the app
<ToastStack />

// Anywhere
toast({ title: "Moved to the bin", action: { label: "Undo", within: 8000, onClick: restore } })
toast.success("Link copied")
toast.promise(upload(files), { loading: "Uploading", success: "Uploaded", error: "Not uploaded" })

// The same toast, changed in place
const id = toast.loading({ title: "Uploading", progress: 0 })
toast.update(id, { progress: 0.6 })
toast.success({ id, title: "Uploaded" })
```

## 什么时候用

- 刚才发起的事有了结果，而页面上看不出来。
- 能撤销的操作：直接做，再给一个「撤销」。

## 什么时候别用

- 要先问清楚才能做的，用 `confirm`。
- 表单填错了，在那一项下面说，用 `form-row`。
- 按钮自己已经显示了结果，用 `async-button` 就够了。

## 参数

### ToastStack

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `toast` | `ToastFunction` | `toast` | 显示哪一组通知。只有要第二摞时才传，用 `createToast()` 创建。 |
| `limit` | `number` | `5` | 展开后最多看几条。收拢时露出三条边。 |
| `timeout` | `number` | `5000` | 没有单独指定时，一条停留多少毫秒。鼠标在上面、键盘焦点在里面、窗口不在前台时停表。 |
| `align` | `"start" \| "center" \| "end"` | `"end"` | 靠屏幕哪一边。手机上占满宽度。 |
| `container` | `RefObject<HTMLElement \| null>` |  | 放在这个元素的底部，而不是整个窗口的底部。元素要是 `relative`。 |
| `labels` | `{ region, close }` |  | 换掉自带的文字。 |
| `className` | `string` |  | 加在外层的类名。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| F6 | 进到通知里，整摞展开。再按一次回到原处。 |
| Tab | 在通知和它的按钮之间移动。 |
| Escape | 关掉焦点所在的那条。拖动途中则放回原位。 |

## 减少动画时

通知直接出现和消失，展开时不滑动，撤销按钮的底色分八格退掉。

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
import { Toast as Parts } from "@base-ui/react/toast"
import { XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { settle, still, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { clamp, useDrag } from "@/lib/holdfast-ui/use-drag"

export const toastStackLabels = {
  en: { region: "Notifications", close: "Close" },
  zh: { region: "通知", close: "关闭" },
}

export interface ToastAction {
  label: string
  /** The toast goes at once, unless this gives the same toast something new to say. */
  onClick: () => unknown
  /** How long the action is on offer, in ms. The ground of the button runs out with it. Without it, the toast waits. */
  within?: number
}

export interface ToastOptions {
  /** The same id again changes the toast that is there, instead of adding one. */
  id?: string
  title: React.ReactNode
  description?: React.ReactNode
  /** One action at most, such as Undo. */
  action?: ToastAction
  /** From 0 to 1. A ring on the left fills up, and closes into a tick when it is done. */
  progress?: number
  /** A small picture on the left: a thumbnail, a few cells. 44 by 44 px. */
  figure?: React.ReactNode
  /** Time on the screen in ms. 0 keeps it. Anything with an action, and anything that failed, stays by itself. */
  timeout?: number
  onClose?: () => void
}

type Tone = "loading" | "success" | "error" | undefined
type Said = Pick<ToastOptions, "action" | "progress" | "figure"> & { tone: Tone }
type Text<T> = string | ToastOptions | ((value: T) => string | ToastOptions)

/** A `toast` of its own, for a second stack: hand it to `<ToastStack toast={…}>`. */
export function createToast() {
  const manager = Parts.createToastManager<Said>()
  const now = new Map<string, { tone: Tone; options: ToastOptions }>()
  // While no stack is on the page, what is said waits here. The app may speak before it has drawn everything.
  const waiting = new Map<string, { at: number; toast: Parameters<typeof manager.add>[0] }>()
  let count = 0, stacks = 0

  const show = (tone: Tone, given: string | ToastOptions) => {
    const options = typeof given === "string" ? { title: given } : given
    const { title, description, action, progress, figure, onClose } = options, id = options.id ?? `toast-${++count}`
    const waits = tone === "loading" || tone === "error" || (action && !action.within) || (progress !== undefined && progress < 1)
    now.set(id, { tone, options })
    const toast = {
      id, title, description,
      type: tone,
      priority: tone === "error" ? "high" as const : "low" as const,
      timeout: options.timeout ?? action?.within ?? (waits ? 0 : undefined),
      onClose: () => { now.delete(id); onClose?.() },
      data: { tone, action, progress, figure },
    }
    if (stacks) manager.add(toast)
    else waiting.set(id, { at: Date.now(), toast })
    return id
  }
  const dismiss = (id?: string) => {
    for (const [key, { toast }] of waiting) if (id === undefined || key === id) { waiting.delete(key); toast.onClose?.() }
    manager.close(id)
  }
  const read = <T,>(text: Text<T>, value: T) => {
    const said = typeof text === "function" ? text(value) : text
    return typeof said === "string" ? { title: said } : said
  }

  return Object.assign((options: string | ToastOptions) => show(undefined, options), {
    success: (options: string | ToastOptions) => show("success", options),
    error: (options: string | ToastOptions) => show("error", options),
    loading: (options: string | ToastOptions) => show("loading", options),
    /** Changes only what is named, in place. Does nothing when the toast has been closed. */
    update: (id: string, options: Partial<ToastOptions>) => {
      const old = now.get(id)
      if (old) show(old.tone, { ...old.options, ...options, id })
    },
    /** One toast from "working on it" to the result. Closed early, it still comes back if the work fails. */
    promise: <T,>(given: PromiseLike<T>, text: { loading: string | ToastOptions; success: Text<T>; error: Text<unknown> }) => {
      // A query is sent every time somebody waits for it. This way that happens once.
      const work = Promise.resolve(given)
      const first = read(text.loading, undefined)
      let closed = false
      const id = show("loading", { ...first, onClose: () => { closed = true; first.onClose?.() } })
      work.then((value) => { if (!closed) show("success", { ...read(text.success, value), id }) }, (error) => show("error", { ...read(text.error, error), id }))
      return work
    },
    /** Without an id, all of them. */
    dismiss,
    /** For the stack. Runs the action, and closes the toast if it has nothing new to say. */
    act: async (id: string) => {
      const before = now.get(id)
      if (!before) return
      // Waited for, because some work is only sent then. What goes wrong, at once or later, is for the app to say.
      const work = (async () => before.options.action?.onClick())()
      if (now.get(id) === before) dismiss(id)
      await work
    },
    /** For the stack: it is on the page, and shows what has been waiting. What would have gone by now is left out. Returns how it goes. */
    attach: (timeout: number) => {
      stacks++
      for (const [id, { at, toast }] of waiting) {
        waiting.delete(id)
        const time = toast.timeout ?? timeout
        if (!time || Date.now() - at < time) manager.add(toast)
        else toast.onClose?.()
      }
      return () => void stacks--
    },
    manager,
  })
}

export type ToastFunction = ReturnType<typeof createToast>

export const toast = createToast()

export interface ToastStackProps {
  /** Which toasts to show. Only for a second stack, made with `createToast()`. */
  toast?: ToastFunction
  /** How many can be looked at when it is fanned out. Folded up it shows three edges. */
  limit?: number
  /** Time on the screen in ms, for toasts that say nothing about it. It stands still under the pointer, during keyboard focus and while the window is in the background. */
  timeout?: number
  /** Which side of the screen it stands on. On a phone it takes the whole width. */
  align?: "start" | "center" | "end"
  /** Puts the stack at the bottom of this element, which has to be `relative`, instead of the window. */
  container?: React.RefObject<HTMLElement | null>
  labels?: Partial<(typeof toastStackLabels)["en"]>
  className?: string
}

/** What lies behind the front one shows an edge. Its buttons wait until the stack is fanned out. */
const hidden = "group-[&[data-behind]:not([data-expanded])]/body:invisible"

/** Once in the app, next to the root. */
export function ToastStack({ toast: source = toast, limit = 5, timeout = 5000, align = "end", container, labels, className }: ToastStackProps) {
  const t = useLabels(toastStackLabels, labels)
  const [away, setAway] = React.useState(false)
  const from = React.useRef<HTMLElement>(null)
  // Runs after the effects of what is inside, and by then the provider listens.
  const { attach } = source, time = React.useRef(timeout)
  React.useEffect(() => attach(time.current), [attach])
  // The clock stops while nobody is looking. The ground of the action has to stop with it.
  React.useEffect(() => {
    const leave = (event: FocusEvent) => { if (event.target === window) setAway(true) }, back = () => setAway(false)
    window.addEventListener("blur", leave)
    window.addEventListener("focus", back)
    return () => {
      window.removeEventListener("blur", leave)
      window.removeEventListener("focus", back)
    }
  }, [])
  return (
    <Parts.Provider toastManager={source.manager} limit={limit} timeout={timeout}>
      <Parts.Portal container={container}>
        <Parts.Viewport
          data-slot="toast-stack"
          data-away={away || undefined}
          aria-label={t.region}
          onFocus={(event) => {
            const old = event.relatedTarget
            if (old instanceof HTMLElement && !event.currentTarget.contains(old)) from.current = old
          }}
          className={cn(
            "group/stack pointer-events-none inset-x-4 bottom-4 z-50 mx-auto max-w-90 outline-none focus-visible:**:data-[slot=toast-sheet]:ring-3 focus-visible:**:data-[slot=toast-sheet]:ring-ring/50",
            container ? "absolute" : "fixed",
            align === "end" && "me-0",
            align === "start" && "ms-0",
            className
          )}
        >
          <Cards source={source} close={t.close} fromRef={from} />
        </Parts.Viewport>
      </Parts.Portal>
    </Parts.Provider>
  )
}

function Cards({ source, close, fromRef }: { source: ToastFunction; close: string; fromRef: React.RefObject<HTMLElement | null> }) {
  const { toasts } = Parts.useToastManager<Said>()
  const some = toasts.length > 0
  // Who came in with Tab, and closed the last one, goes back to where they were.
  React.useEffect(() => {
    if (some || !fromRef.current) return
    if (document.activeElement === document.body) fromRef.current.focus({ preventScroll: true })
    fromRef.current = null
  }, [some, fromRef])
  const front = toasts.find((one) => one.transitionStatus !== "ending")?.height
  return toasts.map((one) => <Card key={one.id} toast={one} front={front} source={source} close={close} />)
}

function Card({ toast: one, front, source, close }: { toast: Parts.Root.ToastObject<Said>; front?: number; source: ToastFunction; close: string }) {
  const { tone, action, progress, figure } = one.data!
  const root = React.useRef<HTMLDivElement>(null)
  const body = React.useRef<HTMLDivElement>(null)
  const { update } = Parts.useToastManager()
  // A closing toast counts as 0 px high, so that the others move up. The sheet itself keeps its size.
  const [height, setHeight] = React.useState(one.height)
  if (one.height && one.height !== height) setHeight(one.height)

  // More to say, or less: the sheet grows upwards, and what stands on it goes along.
  const before = React.useRef(height)
  React.useLayoutEffect(() => {
    const more = (height ?? 0) - (before.current ?? 0)
    if (before.current && more && !still()) body.current?.animate([{ translate: `0 ${more}px`, clipPath: `inset(0 0 ${more}px 0)` }, { translate: "0 0", clipPath: "inset(0 0 0 0)" }], { duration: 420, easing: ease.spring })
    before.current = height
  }, [height])

  const finger = React.useRef(false)
  const drag = useDrag({
    threshold: 6,
    onStart: ({ dx, dy }, event) => {
      if (Math.abs(dy) > Math.abs(dx)) return false
      finger.current = event.pointerType !== "mouse"
      // A mouse on the stack has stopped the clock already. A finger has not.
      if (finger.current) update(one.id, { timeout: 0 })
      root.current!.dataset.held = ""
    },
    onMove: ({ dx }) => {
      const node = root.current!
      node.style.translate = `${dx}px 0`
      node.style.opacity = String(1 - Math.min(Math.abs(dx) / node.offsetWidth, 1) * 0.7)
    },
    onEnd: ({ dx, vx }, cancelled) => {
      const node = root.current!, width = node.offsetWidth, opacity = node.style.opacity || "1"
      delete node.dataset.held
      node.style.translate = node.style.opacity = ""
      const thrown = Math.abs(vx) > 0.4 && Math.sign(vx) === Math.sign(dx)
      if (cancelled || !(thrown || Math.abs(dx) > width * 0.4)) {
        settle(node, `${dx}px 0`)
        if (finger.current) update(one.id, { timeout: one.timeout })
        return
      }
      const out = Math.sign(dx) * (width + 40)
      // It leaves with the speed the hand gave it.
      if (!still()) node.animate([{ translate: `${dx}px 0`, opacity }, { translate: `${out}px 0`, opacity: 0 }], { duration: clamp(Math.abs(out - dx) / Math.max(Math.abs(vx), 1), 120, 280), easing: "ease-out", fill: "forwards" })
      source.dismiss(one.id)
    },
  })

  return (
    <Parts.Root
      ref={root}
      data-slot="toast"
      toast={one}
      swipeDirection={[]}
      // Base UI says a failure aloud in a region of its own. Once is enough.
      {...(tone === "error" && { "aria-hidden": false, "aria-live": "off" as const })}
      {...drag}
      // Until it has been measured, it is as high as it is.
      style={{ "--front": front ?? height ? `${front ?? height}px` : "100%", "--own": height ? `${height}px` : "100%" } as React.CSSProperties}
      className={cn(
        "group/toast pointer-events-auto absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))] origin-bottom touch-pan-y outline-none select-none focus-visible:*:data-[slot=toast-sheet]:ring-3 focus-visible:*:data-[slot=toast-sheet]:ring-ring/50",
        // Folded up: each one a little smaller and 10 px higher than the one before it. The fourth is out of sight.
        "[--size:calc(1-var(--toast-index)*0.055)] [transform:translateY(calc(var(--toast-index)*-10px-(1-var(--size))*var(--front)))_scale(var(--size))] opacity-[calc(3-var(--toast-index))]",
        "data-expanded:[transform:translateY(calc(var(--toast-offset-y)*-1-var(--toast-index)*8px))] data-expanded:opacity-100",
        "[transition:transform_420ms_var(--ease-hf-spring),opacity_180ms] motion-reduce:[transition:none] data-held:[transition:none]",
        "data-limited:opacity-0 data-starting-style:[transform:translateY(calc(100%+1.5rem))] data-ending-style:opacity-0",
        // The gap below belongs to it too, or the stack would fold up between two toasts.
        "after:absolute after:inset-x-0 after:top-full after:h-2"
      )}
    >
      {/* The sheet is a layer of its own: Base UI measures the content, and the sheet follows with a spring. */}
      <span
        aria-hidden
        data-slot="toast-sheet"
        className="absolute inset-x-0 bottom-0 -z-10 h-(--front) overflow-clip rounded-xl bg-popover shadow-lg ring-1 ring-foreground/8 dark:bg-secondary transition-[height] duration-420 ease-hf-spring group-data-expanded/toast:h-(--own) before:absolute before:inset-0 before:bg-foreground [--veil:0.035] before:opacity-[calc(var(--toast-index)*var(--veil))] before:transition-opacity before:duration-200 group-data-expanded/toast:before:opacity-0 motion-reduce:transition-none motion-reduce:before:transition-none dark:ring-foreground/12 dark:[--veil:0.25] dark:before:bg-background"
      />
      <Parts.Content ref={body} className="group/body flex min-h-13 items-center gap-1 p-1 transition-opacity duration-200 data-behind:opacity-0 data-expanded:opacity-100 motion-reduce:transition-none">
        {(figure || tone || progress !== undefined) && (
          <span className={cn("relative grid size-11 shrink-0 place-items-center self-start overflow-clip rounded-lg transition-colors duration-300 motion-reduce:transition-none", tone === "success" ? "bg-success-vivid/12 text-success" : tone === "error" ? "bg-destructive/8 text-destructive" : "bg-secondary dark:bg-foreground/8")}>
            {figure ?? <Mark tone={progress === 1 ? "success" : tone} progress={progress} />}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-1 ps-2 wrap-anywhere">
          <Parts.Title render={<div />} className="text-sm font-medium"><Line text={one.title} /></Parts.Title>
          {one.description && <Parts.Description render={<div />} className="text-xs text-pretty text-muted-foreground"><Line text={one.description} /></Parts.Description>}
        </div>
        {action && (
          <Parts.Action render={<Button variant="outline" size="sm" />} className={cn("relative ms-1", touch, hidden, action.within && "border-foreground/12")} onClick={() => source.act(one.id)}>
            {/* How long it can still be pressed: the ground behind the word runs out. */}
            {action.within && (
              <span key={one.updateKey} aria-hidden className="absolute inset-0 overflow-hidden rounded-[inherit]">
                <span style={{ animationDuration: `${action.within}ms` }} className="absolute inset-0 origin-left animate-hf-drain bg-foreground/10 group-data-away/stack:[animation-play-state:paused] group-data-expanded/toast:[animation-play-state:paused] motion-reduce:[animation-timing-function:steps(8)] rtl:origin-right" />
              </span>
            )}
            <span className="relative">{action.label}</span>
          </Parts.Action>
        )}
        <Parts.Close render={<Button variant="ghost" size="icon-sm" />} aria-label={close} aria-hidden={false} className={cn(touch, hidden, "me-1 text-muted-foreground")}>
          <XIcon />
        </Parts.Close>
      </Parts.Content>
    </Parts.Root>
  )
}

/** What it said leaves upwards while the next comes from below. */
function Line({ text }: { text: React.ReactNode }) {
  const [state, setState] = React.useState<{ now: React.ReactNode; was?: React.ReactNode; turn: number }>({ now: text, turn: 0 })
  if (state.now !== text) setState({ now: text, was: state.now, turn: state.turn + 1 })
  if (!state.turn) return text
  return (
    <span key={state.turn} className="relative block">
      <span aria-hidden className="absolute inset-x-0 top-0 animate-hf-sink motion-reduce:hidden">{state.was}</span>
      <span className="block animate-hf-rise motion-reduce:animate-none">{state.now}</span>
    </span>
  )
}

/** One ring for the whole story: it turns or fills up, closes, and the tick or the cross is drawn into it. */
function Mark({ tone, progress }: { tone: Tone; progress?: number }) {
  const changed = useChanged(tone), over = tone === "success" || tone === "error"
  const part = over ? 1 : (progress ?? 0.25)
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-6">
      <circle cx={12} cy={12} r={9.5} strokeOpacity={0.14} />
      <g className={cn("origin-center", !over && progress === undefined && "animate-spin motion-reduce:animate-none")}>
        <circle cx={12} cy={12} r={9.5} pathLength={1} transform="rotate(-90 12 12)" className="transition-[stroke-dasharray] duration-300 ease-out motion-reduce:transition-none" style={{ strokeDasharray: `${part} 1`, strokeOpacity: part ? 1 : 0 }} />
      </g>
      {over && <path key={tone} d={tone === "success" ? "M8 12.4 10.9 15.2 16.2 9.4" : "M9 9 15 15M15 9 9 15"} pathLength={1} className={cn(changed && "animate-hf-draw [animation-delay:160ms] [stroke-dasharray:1] motion-reduce:animate-none")} />}
    </svg>
  )
}
```
