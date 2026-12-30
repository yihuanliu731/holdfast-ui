# Run timeline (`run-timeline`)

The steps of a long run in a box of fixed height that follows the current one, and stops following as soon as you scroll back.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/run-timeline
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/run-timeline
```

## Use

```tsx
import { RunTimeline } from "@/components/holdfast-ui/run-timeline"

<RunTimeline steps={run.steps} paused={run.paused} onPause={run.pause} onResume={run.resume} />
```

## When to use it

- An agent, a deploy or an import that goes through named steps while someone watches.

## When to use something else

- One wait with no steps. Use `async-button`.
- Steps that still need a person’s yes. Use `plan-review` first.

## Props

### RunTimeline

| Name | Type | Default | What it does |
|---|---|---|---|
| `steps` | `{ id, title, detail?, time?, status }[]` |  | `status` is queued, running, waiting, done, failed or skipped. List the steps to come as queued so their place is held. |
| `onPause` | `() => void` |  | Shows a pause button while the run is unfinished. |
| `onResume` | `() => void` |  | Shows a resume button when `paused`. |
| `paused` | `boolean` | `false` | Whether the run is paused. |
| `maxHeight` | `number \| string` | `320` | Height of the scrolling list. |
| `flush` | `boolean` | `false` | For a panel that has an edge of its own: no tray, no edge, no shadow. |
| `title` | `string` | `"Run"` | Heading of the card. |
| `headingLevel` | `2 \| 3 \| 4` | `2` | Where the title stands in the order of headings on the page. |
| `labels` | `Partial<labels>` |  | Replace any of the built-in texts. |
| `className` | `string` |  | Classes for the card. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | To the list, then the buttons. |
| ↑ ↓ PageUp PageDown Home End | Scroll the list. Scrolling back stops the following. |
| Enter / Space | On “Back to current step”, follows again. |

## Reduced motion

Nothing slides or turns. Words, colours and ticks still change.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `badge`
- shadcn/ui `button`
- shadcn/ui `card`

## Changes

- 0.3.0, 2026-12-28: The highlight slides on to the next step, the line grows with it, and each step done draws its tick.
- 0.2.0, 2026-12-23: New look: steps on a rail, a bar for the whole run, `time` for each step. Pause is an icon in the title line.
- 0.1.0, 2026-12-23: First version.

## Source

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
