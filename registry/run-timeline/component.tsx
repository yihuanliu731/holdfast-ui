"use client"

import * as React from "react"
import { ArrowDownToLineIcon, CircleCheckIcon, CircleDashedIcon, CircleSlashIcon, HandIcon, LoaderCircleIcon, OctagonXIcon, PauseIcon, PlayIcon } from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/registry/base-nova/ui/badge"
import { Button } from "@/registry/base-nova/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/registry/base-nova/ui/card"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { LiveRegion } from "@/registry/base-nova/lib/holdfast-ui/live-region"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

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
  title?: string
  labels?: Partial<(typeof runTimelineLabels)["en"]>
  className?: string
}

// A different shape for every status, so that colour is never the only clue.
const looks: Record<RunStepStatus, { Icon: typeof HandIcon; tone: string }> = {
  queued: { Icon: CircleDashedIcon, tone: "text-muted-foreground" },
  running: { Icon: LoaderCircleIcon, tone: "text-info animate-spin motion-reduce:animate-none" },
  waiting: { Icon: HandIcon, tone: "text-warning" },
  done: { Icon: CircleCheckIcon, tone: "text-success" },
  failed: { Icon: OctagonXIcon, tone: "text-destructive" },
  skipped: { Icon: CircleSlashIcon, tone: "text-muted-foreground" },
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

export function RunTimeline({ steps, onPause, onResume, paused = false, maxHeight = 320, title, labels, className }: RunTimelineProps) {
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
    const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop
    list.scrollTop = Math.max(0, top - Math.max(0, list.clientHeight - row.offsetHeight) / 2)
    lastTop.current = list.scrollTop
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

  return (
    <Card
      data-slot="run-timeline"
      className={cn("w-full min-w-0", className)}
      onFocus={(event) => (lastFocus.current = event.target)}
    >
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle className="min-w-0"><h2 className="wrap-anywhere">{title ?? t.title}</h2></CardTitle>
        <div className="flex items-center gap-2">
          {paused && <Badge variant="outline"><PauseIcon aria-hidden />{t.paused}</Badge>}
          <Badge variant="secondary" className="tabular-nums">{t.progress(done, steps.length)}</Badge>
        </div>
      </CardHeader>
      <CardContent className="relative min-w-0">
        <div
          ref={box}
          role="region"
          aria-label={t.steps}
          tabIndex={0}
          onScroll={onScroll}
          style={{ maxHeight }}
          className="overflow-y-auto rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {steps.length === 0 ? (
            <p className="text-muted-foreground">{t.empty}</p>
          ) : (
            <ol className="flex flex-col">
              {steps.map((step) => {
                const { Icon, tone } = looks[step.status]
                return (
                  <li
                    key={step.id}
                    ref={(element) => {
                      if (element) rows.current.set(step.id, element)
                      else rows.current.delete(step.id)
                    }}
                    data-status={step.status}
                    aria-current={step.id === current ? "step" : undefined}
                    className="flex gap-3 rounded-lg px-2 py-2 aria-[current=step]:bg-muted"
                  >
                    <Icon aria-hidden className={cn("mt-1 size-4 shrink-0", tone)} />
                    <div className="min-w-0 flex-1">
                      <p className={cn("wrap-anywhere", step.status === "queued" || step.status === "skipped" ? "text-muted-foreground" : "font-medium")}>{step.title}</p>
                      {/* Present from the start, so a step keeps its height when it begins. */}
                      <p className="text-xs text-muted-foreground wrap-anywhere">
                        <span className={cn(step.status === "failed" && "text-destructive", step.status === "waiting" && "text-warning")}>{t[step.status]}</span>
                        {step.detail && ` · ${step.detail}`}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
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
      {toggle && unfinished && (
        <CardFooter className="justify-end">
          <Button type="button" variant="outline" onClick={() => toggle()} className={touch}>
            {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
            {paused ? t.resume : t.pause}
          </Button>
        </CardFooter>
      )}
      <LiveRegion message={spoken.polite} />
      <LiveRegion message={spoken.urgent} urgent />
    </Card>
  )
}
