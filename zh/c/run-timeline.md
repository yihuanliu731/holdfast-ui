# 运行时间线 (`run-timeline`)

长任务的步骤放在限高的框里，自动跟着当前这一步；你往回翻，它就不跟了。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/run-timeline
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/run-timeline
```

## 用法

```tsx
import { RunTimeline } from "@/components/holdfast-ui/run-timeline"

<RunTimeline steps={run.steps} paused={run.paused} onPause={run.pause} onResume={run.resume} />
```

## 什么时候用

- agent、部署、导入这类有步骤、有人盯着看的任务。

## 什么时候别用

- 只是等一下、没有步骤的事，用 `async-button`。
- 步骤还要人逐条点头的，先用 `plan-review`。

## 参数

### RunTimeline

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `steps` | `{ id, title, detail?, time?, status }[]` |  | `status` 有 queued、running、waiting、done、failed、skipped。还没走到的也先传进来占位。 |
| `onPause` | `() => void` |  | 没跑完时显示暂停按钮。 |
| `onResume` | `() => void` |  | `paused` 时显示继续按钮。 |
| `paused` | `boolean` | `false` | 现在是不是暂停着。 |
| `maxHeight` | `number \| string` | `320` | 步骤列表最高多少。 |
| `flush` | `boolean` | `false` | 放进本来就有边的面板里时用：去掉托盘、边线和阴影。 |
| `title` | `string` | `"Run"` | 卡片标题。 |
| `headingLevel` | `2 \| 3 \| 4` | `2` | 标题在页面里是第几级。 |
| `labels` | `Partial<labels>` |  | 换掉自带的文字。 |
| `className` | `string` |  | 给卡片加类名。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Tab | 到步骤列表，再到按钮。 |
| ↑ ↓ PageUp PageDown Home End | 滚动列表。往回翻就停止跟随。 |
| Enter / Space | 按「回到当前」重新跟随。 |

## 减少动画时

不滑也不转，文字、颜色和勾照样变。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `badge`
- shadcn/ui `button`
- shadcn/ui `card`

## 更新记录

- 0.3.0, 2026-12-28: 高亮滑到下一步，线跟着往下长，每做完一步画一个勾。
- 0.2.0, 2026-12-23: 新外观：步骤连成一条线，顶上一条总进度，每步可以传 `time`。暂停改成标题行里的图标。
- 0.1.0, 2026-12-23: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { ArrowDownToLineIcon, CircleDashedIcon, CircleSlashIcon, HandIcon, PauseIcon, PlayIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Arc, follow, Glide, Ripple, Roll, Tick, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { motion, touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

export const runTimelineLabels = {
  en: {
    title: "Run",
    steps: "Run steps",
    queued: "Queued",
    running: "Running",
    waiting: "Waiting for you",
    done: "Done",
    failed: "Failed",
    skipped: "Skipped",
    progress: (done: number, total: number) => `${done} of ${total} done`,
    current: "Back to current step",
    pause: "Pause",
    resume: "Resume",
    paused: "Paused",
    empty: "No steps yet.",
    announce: (title: string, status: string) => `${title}: ${status}`,
  },
  zh: {
    title: "运行记录",
    steps: "运行步骤",
    queued: "排队中",
    running: "进行中",
    waiting: "待处理",
    done: "完成",
    failed: "失败",
    skipped: "已跳过",
    progress: (done: number, total: number) => `完成 ${done} / ${total}`,
    current: "回到当前",
    pause: "暂停",
    resume: "继续",
    paused: "已暂停",
    empty: "还没有步骤。",
    announce: (title: string, status: string) => `${title}：${status}`,
  },
}

export type RunStepStatus = "queued" | "running" | "waiting" | "done" | "failed" | "skipped"

export interface RunStep {
  id: string
  title: string
  detail?: string
  /** How long it took, ready to read: "4.2 s". */
  time?: string
  status: RunStepStatus
}

export interface RunTimelineProps {
  steps: RunStep[]
  /** Without it there is no pause button. */
  onPause?: () => void
  /** Without it there is no resume button. */
  onResume?: () => void
  /** Whether the run is paused right now. */
  paused?: boolean
  /** Height of the scrolling list: a number of pixels or any CSS length. */
  maxHeight?: number | string
  /** For a panel that has an edge of its own: no tray, no edge, no shadow. */
  flush?: boolean
  title?: string
  /** Where the title stands in the order of headings on the page. */
  headingLevel?: 2 | 3 | 4
  labels?: Partial<(typeof runTimelineLabels)["en"]>
  className?: string
}

// A different shape for every status, so that colour is never the only clue.
const looks: Record<RunStepStatus, { Icon: React.ComponentType<{ className?: string }>; node: string; bar: string }> = {
  queued: { Icon: CircleDashedIcon, node: "text-muted-foreground", bar: "bg-border" },
  running: { Icon: Arc, node: "bg-info-vivid/14 text-info", bar: "bg-info-vivid" },
  waiting: { Icon: HandIcon, node: "bg-warning-vivid/18 text-warning", bar: "bg-warning-vivid" },
  done: { Icon: Tick, node: "bg-success-vivid text-background", bar: "bg-success-vivid" },
  failed: { Icon: XIcon, node: "bg-destructive/12 text-destructive", bar: "bg-destructive" },
  skipped: { Icon: CircleSlashIcon, node: "text-muted-foreground", bar: "bg-border" },
}

/** The mark of a step. Coming to its end it is drawn, and one ripple goes out from it. */
function Mark({ status }: { status: RunStepStatus }) {
  const changed = useChanged(status)
  const { Icon, node } = looks[status]
  const quiet = status === "queued" || status === "skipped"
  return (
    <span aria-hidden className={cn("relative grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-300 motion-reduce:transition-none", node)}>
      {status === "running" && <span className="absolute inset-0 animate-hf-halo rounded-full bg-info-vivid/50 motion-reduce:hidden" />}
      {changed && (status === "done" || status === "failed" || status === "waiting") && <Ripple key={status} className={looks[status].bar} />}
      {status === "done" ? <Tick draw={changed} className="relative size-3.5" /> : <Icon key={`icon-${status}`} className={cn("relative", quiet ? "size-4 opacity-60" : "size-3 stroke-3", changed && status !== "running" && "animate-hf-pop motion-reduce:animate-none")} />}
    </span>
  )
}

/** The step being worked on, or else the furthest one reached. */
function currentStep(steps: RunStep[]) {
  const latest = [...steps].reverse()
  return (latest.find((step) => step.status === "running" || step.status === "waiting") ?? latest.find((step) => step.status !== "queued"))?.id
}

/** One message a second at most; failures and requests for help are never dropped. */
function useAnnouncements(steps: RunStep[], say: (step: RunStep) => string) {
  const before = React.useRef<Map<string, RunStepStatus>>(null)
  const later = React.useRef<{ id: string; text: string }>(null)
  const urgentBatch = React.useRef<string[]>([])
  const politeTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const urgentTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const [polite, setPolite] = React.useState("")
  const [urgent, setUrgent] = React.useState("")

  React.useEffect(() => {
    const old = before.current
    before.current = new Map(steps.map((step) => [step.id, step.status]))
    if (!old) return
    for (const step of steps) {
      if (old.get(step.id) === step.status || step.status === "queued") continue
      if (step.status === "failed" || step.status === "waiting") {
        if (later.current?.id === step.id) later.current = null
        urgentBatch.current.push(say(step))
        setUrgent(urgentBatch.current.join(". "))
        clearTimeout(urgentTimer.current)
        urgentTimer.current = setTimeout(() => (urgentBatch.current = []), 1000)
      } else {
        later.current = { id: step.id, text: say(step) }
        politeTimer.current ??= setTimeout(() => {
          politeTimer.current = undefined
          if (later.current) setPolite(later.current.text)
          later.current = null
        }, 1000)
      }
    }
  }, [steps, say])

  React.useEffect(
    () => () => {
      clearTimeout(politeTimer.current)
      clearTimeout(urgentTimer.current)
      politeTimer.current = undefined
    },
    []
  )

  return { polite, urgent }
}

export function RunTimeline({ steps, onPause, onResume, paused = false, maxHeight = 320, flush = false, title, headingLevel = 2, labels, className }: RunTimelineProps) {
  const t = useLabels(runTimelineLabels, labels)
  const box = React.useRef<HTMLDivElement>(null)
  const rows = React.useRef(new Map<string, HTMLLIElement>())
  const lastTop = React.useRef(0)
  const lastFocus = React.useRef<Element>(null)
  const [following, setFollowing] = React.useState(true)
  const current = currentStep(steps)
  const done = steps.filter((step) => step.status === "done").length
  const unfinished = steps.some((step) => step.status === "queued" || step.status === "running" || step.status === "waiting")
  const toggle = paused ? onResume : onPause
  const spoken = useAnnouncements(steps, (step) => t.announce(step.title, t[step.status]))

  // Only the list's own `scrollTop`: `scrollIntoView` would drag the whole page along.
  const showCurrent = () => {
    const list = box.current
    const row = current === undefined ? undefined : rows.current.get(current)
    if (!list || !row) return
    // `offsetTop` and not the box on the screen, which may still be on its way.
    const top = row.offsetTop, from = list.scrollTop
    list.scrollTop = Math.max(0, top - Math.max(0, list.clientHeight - row.offsetHeight) / 2)
    lastTop.current = list.scrollTop
    follow(list.firstElementChild as HTMLElement | null, list.scrollTop - from)
  }

  React.useLayoutEffect(() => {
    const list = box.current
    if (!list || !following) return
    // The person has scrolled back but the scroll event has not arrived yet.
    if (list.scrollTop < lastTop.current - 1 && list.scrollTop < list.scrollHeight - list.clientHeight - 1) return setFollowing(false)
    showCurrent()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only news about the steps may move the list, not following again
  }, [steps])

  React.useLayoutEffect(() => {
    const gone = lastFocus.current
    if (gone && !gone.isConnected && document.activeElement === document.body) box.current?.focus({ preventScroll: true })
  })

  const onScroll = () => {
    const list = box.current!
    const top = list.scrollTop
    if (Math.abs(top - lastTop.current) < 1) return
    const back = top < lastTop.current
    lastTop.current = top
    if (back) {
      if (top < list.scrollHeight - list.clientHeight - 1) setFollowing(false)
      return
    }
    const row = current === undefined ? undefined : rows.current.get(current)
    if (!row) return
    const outer = list.getBoundingClientRect()
    const inner = row.getBoundingClientRect()
    if (inner.top >= outer.top - 1 && inner.bottom <= outer.bottom + 1) setFollowing(true)
  }

  const Heading = `h${headingLevel}` as const
  return (
    <Card
      data-slot="run-timeline"
      className={cn(surface.tray, "w-full min-w-0", flush && "rounded-none bg-transparent p-0 ring-0 dark:bg-transparent", className)}
      onFocus={(event) => (lastFocus.current = event.target)}
    >
      <CardHeader className={cn("flex flex-wrap items-center justify-between gap-2 pt-2 pb-3", flush ? "px-0" : "px-3")}>
        <CardTitle className="min-w-0"><Heading className="wrap-anywhere">{title ?? t.title}</Heading></CardTitle>
        <div className="flex items-center gap-2">
          {paused && <Badge variant="outline"><PauseIcon aria-hidden />{t.paused}</Badge>}
          <span className="text-xs text-muted-foreground tabular-nums"><Roll text={t.progress(done, steps.length)} /></span>
          {toggle && unfinished && (
            <Button type="button" variant="outline" size="icon-sm" aria-label={paused ? t.resume : t.pause} onClick={() => toggle()} className={touch}>
              {paused ? <PlayIcon key="play" aria-hidden className="animate-hf-pop motion-reduce:animate-none" /> : <PauseIcon key="pause" aria-hidden />}
            </Button>
          )}
        </div>
        {steps.length > 0 && steps.length <= 40 && (
          <div aria-hidden className="flex w-full basis-full gap-1 pt-1">
            {steps.map((step) => {
              const quiet = step.status === "queued" || step.status === "skipped"
              return (
                <span key={step.id} className="relative h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-foreground/8">
                  <span className={cn("absolute inset-0 origin-left rounded-full transition-[scale,background-color] duration-500 ease-hf-glide motion-reduce:transition-none", looks[step.status].bar, quiet ? "scale-x-0" : step.status === "running" ? "scale-x-60" : "scale-x-100")} />
                  {step.status === "running" && !paused && <span className="absolute inset-0 animate-hf-sweep bg-linear-to-r from-transparent via-info-vivid/60 to-transparent motion-reduce:hidden" />}
                </span>
              )
            })}
          </div>
        )}
      </CardHeader>
      <CardContent className={cn(surface.sheet, flush && "rounded-none bg-transparent px-0 py-0 shadow-none ring-0")}>
        <div
          ref={box}
          role="region"
          aria-label={t.steps}
          tabIndex={0}
          onScroll={onScroll}
          style={{ maxHeight }}
          // The highlight of the current step may reach past the text, the text itself lines up with the title.
          className="-mx-2 overflow-y-auto rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {steps.length === 0 ? (
            <p className="px-2 text-muted-foreground">{t.empty}</p>
          ) : (
            // The highlight belongs to the list, not to a row: it moves on with the work.
            <div className="relative isolate">
              <Glide to="[aria-current=step]" className="rounded-lg bg-muted" />
            <ol className="flex flex-col">
              {steps.map((step, index) => {
                const quiet = step.status === "queued" || step.status === "skipped"
                return (
                  <li
                    key={step.id}
                    ref={(element) => {
                      if (element) rows.current.set(step.id, element)
                      else rows.current.delete(step.id)
                    }}
                    data-status={step.status}
                    aria-current={step.id === current ? "step" : undefined}
                    className="relative flex gap-3 rounded-lg px-2 py-2"
                  >
                    {index < steps.length - 1 && (
                      <span aria-hidden className="absolute top-8 -bottom-1 left-4.5 w-px -translate-x-1/2 bg-border">
                        <span className={cn("block size-full origin-top bg-success-vivid transition-[scale] duration-500 ease-hf-glide motion-reduce:transition-none", step.status !== "done" && "scale-y-0")} />
                      </span>
                    )}
                    <Mark status={step.status} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3 leading-5">
                        <p className={cn("min-w-0 wrap-anywhere transition-colors duration-300 motion-reduce:transition-none", quiet ? "text-muted-foreground" : "font-medium", step.status === "running" && !paused && motion.shimmer)}>{step.title}</p>
                        {step.time && <span className="shrink-0 text-xs text-muted-foreground tabular-nums"><Roll text={step.time} /></span>}
                      </div>
                      {/* Present from the start, so a step keeps its height when it begins. */}
                      <p className="text-xs leading-4 text-muted-foreground wrap-anywhere">
                        <span className={cn(step.status === "running" && "text-info", step.status === "failed" && "text-destructive", step.status === "waiting" && "text-warning")}><Roll text={t[step.status]} /></span>
                        {step.detail && <> <span className="ms-1">{step.detail}</span></>}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
            </div>
          )}
        </div>
        {!following && current !== undefined && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFollowing(true)
              showCurrent()
              box.current?.focus({ preventScroll: true })
            }}
            // Laid over the list so that nothing shifts when it comes and goes.
            className={cn(touch, "absolute bottom-2 left-1/2 -translate-x-1/2 bg-card shadow-md dark:bg-card dark:hover:bg-muted")}
          >
            <ArrowDownToLineIcon aria-hidden />
            {t.current}
          </Button>
        )}
      </CardContent>
      <LiveRegion message={spoken.polite} />
      <LiveRegion message={spoken.urgent} urgent />
    </Card>
  )
}
```
