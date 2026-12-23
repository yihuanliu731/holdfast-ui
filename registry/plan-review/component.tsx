"use client"

import * as React from "react"
import { CheckIcon, CircleCheckIcon, CircleDashedIcon, CircleSlashIcon, ListChecksIcon, LoaderCircleIcon, OctagonXIcon, PlayIcon, SkipForwardIcon } from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/registry/base-nova/ui/badge"
import { Button } from "@/registry/base-nova/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/registry/base-nova/ui/card"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { LiveRegion } from "@/registry/base-nova/lib/holdfast-ui/live-region"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

export const planReviewLabels = {
  en: {
    title: "Plan",
    approve: "Approve",
    skip: "Skip",
    approveAll: "Approve all",
    approveRest: "Approve the rest",
    run: "Run",
    running: "Running…",
    finished: "Finished",
    undecided: (n: number) => (n === 1 ? "1 step still needs a decision." : `${n} steps still need a decision.`),
    allSkipped: "Every step is skipped. Approve at least one to run.",
    empty: "There are no steps to run.",
    ready: (n: number, total: number) => `${n} of ${total} steps will run.`,
    progress: (done: number, total: number) => `${done} of ${total} finished`,
    failures: (n: number) => `${n} failed`,
    notStarted: "It did not start. You can run it again.",
    queued: "Queued",
    stepRunning: "Running",
    done: "Done",
    failed: "Failed",
    skipped: "Skipped",
  },
  zh: {
    title: "计划",
    approve: "批准",
    skip: "跳过",
    approveAll: "全部批准",
    approveRest: "其余全部批准",
    run: "开始运行",
    running: "正在运行…",
    finished: "运行完成",
    undecided: (n: number) => `还有 ${n} 步待决定。`,
    allSkipped: "所有步骤都已跳过，至少批准一步才能运行。",
    empty: "没有可运行的步骤。",
    ready: (n: number, total: number) => `共 ${total} 步，将运行 ${n} 步。`,
    progress: (done: number, total: number) => `完成 ${done} / ${total}`,
    failures: (n: number) => `${n} 步失败`,
    notStarted: "没能开始运行，可以再试一次。",
    queued: "排队中",
    stepRunning: "进行中",
    done: "完成",
    failed: "失败",
    skipped: "已跳过",
  },
}

export type PlanStepStatus = "queued" | "running" | "done" | "failed"
export type PlanDecision = "approved" | "skipped"
/** A step that is not in here has not been decided. */
export type PlanDecisions = Record<string, PlanDecision>

export interface PlanStep {
  id: string
  title: string
  detail?: string
  /** Read while the plan runs. */
  status?: PlanStepStatus
}

export interface PlanReviewProps {
  steps: PlanStep[]
  decisions?: PlanDecisions
  defaultDecisions?: PlanDecisions
  onDecisionsChange?: (decisions: PlanDecisions) => void
  running?: boolean
  /** Gets the approved ids in plan order. Set `running` once the work starts. */
  onRun: (approvedIds: string[]) => unknown
  title?: string
  labels?: Partial<(typeof planReviewLabels)["en"]>
  className?: string
}

const looks = {
  queued: { Icon: CircleDashedIcon, tone: "text-muted-foreground" },
  running: { Icon: LoaderCircleIcon, tone: "text-info animate-spin motion-reduce:animate-none" },
  done: { Icon: CircleCheckIcon, tone: "text-success" },
  failed: { Icon: OctagonXIcon, tone: "text-destructive" },
  skipped: { Icon: CircleSlashIcon, tone: "text-muted-foreground" },
}

interface Run {
  plan: string
  ids: string[]
  finished: string[]
}

/**
 * Freezes what was approved when the run began, and remembers every step that
 * has ever finished, so that neither the total nor the progress can go back.
 */
function useFrozenRun(steps: PlanStep[], approved: string[], running: boolean) {
  const [stored, setStored] = React.useState<Run | null>(null)
  const plan = JSON.stringify(steps.map((step) => step.id))
  let run = stored && (running || stored.plan === plan) ? stored : null
  if (running && !run) run = { plan, ids: approved, finished: [] }
  if (run) {
    const { ids, finished } = run
    const fresh = steps.filter((step) => (step.status === "done" || step.status === "failed") && ids.includes(step.id) && !finished.includes(step.id))
    if (fresh.length) run = { ...run, finished: [...finished, ...fresh.map((step) => step.id)] }
    // Stopped part way: back to reviewing.
    if (!running && run.finished.length < ids.length) run = null
  }
  if (run !== stored) setStored(run)
  return run
}

export function PlanReview({ steps, decisions: controlled, defaultDecisions = {}, onDecisionsChange, running = false, onRun, title, labels, className }: PlanReviewProps) {
  const t = useLabels(planReviewLabels, labels)
  const id = React.useId()
  const [own, setOwn] = React.useState<PlanDecisions>(defaultDecisions)
  const decisions = controlled ?? own
  const approved = steps.filter((step) => decisions[step.id] === "approved").map((step) => step.id)
  const undecided = steps.filter((step) => !decisions[step.id]).length
  const run = useFrozenRun(steps, approved, running)
  const phase = running ? "running" : run ? "done" : "reviewing"
  const starting = React.useRef(false)
  const [starts, setStarts] = React.useState(0)
  const [problem, setProblem] = React.useState<string>()
  const runButton = React.useRef<HTMLButtonElement>(null)
  const lastFocus = React.useRef<Element>(null)

  React.useLayoutEffect(() => {
    const gone = lastFocus.current
    if (gone && !gone.isConnected && document.activeElement === document.body) runButton.current?.focus({ preventScroll: true })
  })

  const change = (next: PlanDecisions) => {
    setOwn(next)
    onDecisionsChange?.(next)
  }
  const decide = (step: string, decision: PlanDecision) => {
    const next = { ...decisions }
    if (next[step] === decision) delete next[step]
    else next[step] = decision
    change(next)
  }

  const blocked = !steps.length ? t.empty : undecided ? t.undecided(undecided) : !approved.length ? t.allSkipped : ""
  const unavailable = phase !== "reviewing" || !!blocked

  // Free again only once the screen shows what came of it, or a press in between would start the plan twice.
  React.useLayoutEffect(() => {
    starting.current = false
  }, [starts])

  const start = async () => {
    if (unavailable || starting.current) return
    starting.current = true
    setProblem(undefined)
    try {
      await onRun(approved)
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : typeof cause === "string" ? cause : ""
      setProblem(reason ? `${t.notStarted} ${reason}` : t.notStarted)
    } finally {
      setStarts((n) => n + 1)
    }
  }

  const total = run?.ids.length ?? 0
  const finished = run?.finished.length ?? 0
  const failures = steps.filter((step) => step.status === "failed" && run?.ids.includes(step.id)).length
  const progress = run ? t.progress(finished, total) : ""

  const move = (event: React.KeyboardEvent<HTMLOListElement>) => {
    if ((event.key !== "ArrowUp" && event.key !== "ArrowDown") || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const target = event.target as HTMLElement
    const rows = [...event.currentTarget.children] as HTMLElement[]
    const at = rows.findIndex((row) => row.contains(target))
    const row = rows[at + (event.key === "ArrowDown" ? 1 : -1)]
    const next = row?.querySelector<HTMLElement>(`[data-action="${target.dataset.action}"]`)
    if (!next) return
    event.preventDefault()
    next.focus()
  }

  return (
    <Card data-slot="plan-review" data-phase={phase} className={cn("w-full min-w-0", className)} onFocus={(event) => (lastFocus.current = event.target)}>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle className="min-w-0"><h2 className="wrap-anywhere">{title ?? t.title}</h2></CardTitle>
        {run && (
          <div className="flex flex-wrap items-center gap-2">
            {failures > 0 && <Badge variant="destructive"><OctagonXIcon aria-hidden />{t.failures(failures)}</Badge>}
            <Badge variant="secondary" className="tabular-nums">{progress}</Badge>
          </div>
        )}
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-2">
        {run && (
          <div role="progressbar" aria-label={title ?? t.title} aria-valuemin={0} aria-valuemax={total} aria-valuenow={finished} aria-valuetext={progress} className="h-1 overflow-hidden rounded-full bg-muted">
            <div className="h-full origin-left bg-primary transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${total ? finished / total : 0})` }} />
          </div>
        )}
        <ol className="flex flex-col" onKeyDown={move}>
          {steps.map((step, index) => {
            const titleId = `${id}-${index}`
            const decision = decisions[step.id]
            const inRun = run?.ids.includes(step.id)
            const status = run ? (!inRun ? "skipped" : run.finished.includes(step.id) && step.status !== "failed" ? "done" : (step.status ?? "queued")) : null
            const look = status && looks[status]
            const word = status && (status === "running" ? t.stepRunning : t[status])
            const skipped = run ? !inRun : decision === "skipped"
            return (
              <li key={step.id} data-status={status ?? undefined} data-decision={decision} aria-current={status === "running" ? "step" : undefined} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
                <div className="flex min-w-0 flex-1 basis-36 gap-3">
                  {look ? <look.Icon aria-hidden className={cn("mt-1 size-4 shrink-0", look.tone)} /> : <span aria-hidden className={cn("mt-px grid size-5 shrink-0 place-items-center rounded-full text-xs font-medium tabular-nums transition-colors motion-reduce:transition-none", decision === "approved" ? "bg-success-vivid text-background" : "bg-muted text-muted-foreground")}>{decision === "approved" ? <CheckIcon className="size-3 stroke-3" /> : index + 1}</span>}
                  <div className="min-w-0">
                    <p id={titleId} className={cn("wrap-anywhere", skipped ? "text-muted-foreground line-through" : "font-medium")}>{step.title}</p>
                    {step.detail && <p className="text-xs text-muted-foreground wrap-anywhere">{step.detail}</p>}
                  </div>
                </div>
                {word ? (
                  <span className={cn("text-xs text-muted-foreground", status === "failed" && "text-destructive")}>{word}</span>
                ) : (
                  <div className="ml-8 flex gap-0.5 rounded-lg bg-muted p-0.5 sm:ml-0">
                    <Button type="button" variant="ghost" size="sm" data-action="approve" aria-pressed={decision === "approved"} aria-describedby={titleId} onClick={() => decide(step.id, "approved")} className={cn(touch, "rounded-md px-2 text-muted-foreground hover:bg-transparent aria-pressed:border-border aria-pressed:bg-card aria-pressed:text-success aria-pressed:shadow-xs dark:hover:bg-transparent dark:aria-pressed:bg-secondary")}>
                      <CheckIcon aria-hidden />{t.approve}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" data-action="skip" aria-pressed={decision === "skipped"} aria-describedby={titleId} onClick={() => decide(step.id, "skipped")} className={cn(touch, "rounded-md px-2 text-muted-foreground hover:bg-transparent aria-pressed:border-border aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-xs dark:hover:bg-transparent dark:aria-pressed:bg-secondary")}>
                      <SkipForwardIcon aria-hidden />{t.skip}
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </CardContent>
      <CardContent className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1 basis-48">
          <p id={`${id}-why`} className="text-muted-foreground wrap-anywhere">
            {phase === "running" ? progress : phase === "done" ? t.finished : blocked || t.ready(approved.length, steps.length)}
          </p>
          {problem && phase === "reviewing" && (
            <p role="alert" className="mt-1 flex gap-2 text-sm text-destructive">
              <OctagonXIcon aria-hidden className="mt-1 size-4 shrink-0" />
              <span className="min-w-0 wrap-anywhere">{problem}</span>
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {phase === "reviewing" && (
            <Button
              type="button"
              variant="outline"
              aria-disabled={!undecided || undefined}
              onClick={() => undecided && change(Object.fromEntries(steps.map((step) => [step.id, decisions[step.id] ?? "approved"])))}
              className={cn(touch, "aria-disabled:opacity-60")}
            >
              <ListChecksIcon aria-hidden />
              {undecided === steps.length ? t.approveAll : t.approveRest}
            </Button>
          )}
          <Button
            ref={runButton}
            type="button"
            aria-disabled={unavailable || undefined}
            aria-describedby={`${id}-why`}
            onClick={() => void start()}
            onKeyDown={(event) => {
              if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault()
            }}
            className={cn(touch, "transition-colors aria-disabled:cursor-not-allowed", phase === "reviewing" ? "aria-disabled:bg-muted aria-disabled:text-muted-foreground" : "aria-disabled:opacity-70")}
          >
            {phase === "running" ? <LoaderCircleIcon aria-hidden className="animate-spin motion-reduce:animate-none" /> : phase === "done" ? <CheckIcon aria-hidden /> : <PlayIcon aria-hidden />}
            {phase === "running" ? t.running : phase === "done" ? t.finished : t.run}
          </Button>
        </div>
      </CardContent>
      <LiveRegion message={phase === "done" ? `${t.finished}. ${progress}` : progress} />
    </Card>
  )
}
