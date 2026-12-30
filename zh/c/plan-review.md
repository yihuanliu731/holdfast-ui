# 计划审批 (`plan-review`)

计划先逐条批准或跳过，再运行。运行按钮点不了的时候写明为什么；运行中总数固定是你批准的那几步。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/plan-review
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/plan-review
```

## 用法

```tsx
import { PlanReview } from "@/components/holdfast-ui/plan-review"

<PlanReview steps={plan.steps} running={plan.running} onRun={(ids) => agent.run(ids)} />
```

## 什么时候用

- agent 提出好几步，要人挑哪些能跑。

## 什么时候别用

- 只有一个动作，用 `approval-card`。
- 没什么要决定、只看进度，用 `run-timeline`。

## 参数

### PlanReview

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `steps` | `{ id, title, detail?, status? }[]` |  | `status` 有 queued、running、done、failed，运行时读它。 |
| `decisions` | `Record<string, "approved" \| "skipped">` |  | 自己保存决定时传。里面没有的就是没表态。 |
| `defaultDecisions` | `PlanDecisions` | `{}` | 不自己保存时的初始决定。 |
| `onDecisionsChange` | `(decisions) => void` |  | 每改一次调用一次。 |
| `running` | `boolean` | `false` | 批准的步骤正在执行。 |
| `onRun` | `(approvedIds: string[]) => unknown` |  | 在这里把 `running` 设上。返回 promise 时，它结束前再按无效；如果失败，会显示原因。 |
| `title` | `string` | `"Plan"` | 卡片标题。 |
| `labels` | `Partial<labels>` |  | 换掉自带的文字。 |
| `className` | `string` |  | 给卡片加类名。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| ↑ ↓ | 跳到上一步、下一步的同一个按钮。 |
| Tab | 依次到每个按钮。没有单字母快捷键。 |
| Enter / Space | 表态；同一个选项再按一次就撤回。 |

## 减少动画时

选择、勾和进度条直接到位。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `badge`
- shadcn/ui `button`
- shadcn/ui `card`

## 更新记录

- 0.3.0, 2026-12-28: 选中的底块跟着手滑，跳过的划一条线，「其余全部批准」顺着列表一路打勾。
- 0.2.0, 2026-12-23: 新外观：批准和跳过合成一个开关。 手快多点一下，不会再启动两次。
- 0.1.0, 2026-12-23: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { CheckIcon, CircleDashedIcon, CircleSlashIcon, ListChecksIcon, OctagonXIcon, PlayIcon, SkipForwardIcon } from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Arc, Glide, Ripple, Roll, Tick, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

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
  running: { Icon: Arc, tone: "text-info" },
  done: { Icon: Tick, tone: "bg-success-vivid text-background" },
  failed: { Icon: OctagonXIcon, tone: "text-destructive" },
  skipped: { Icon: CircleSlashIcon, tone: "text-muted-foreground" },
}

/** The number of a step, until it is decided or running. */
function Mark({ number, decision, status, delay }: { number: number; decision?: PlanDecision; status: keyof typeof looks | null; delay: number }) {
  const state = status ?? (decision === "approved" ? "approved" : "open")
  const changed = useChanged(state)
  const style = delay ? { animationDelay: `${delay}ms` } : undefined
  const solid = state === "approved" || state === "done"
  const Icon = status && !solid ? looks[status].Icon : null
  return (
    <span aria-hidden className={cn("relative mt-px grid size-5 shrink-0 place-items-center rounded-full text-xs font-medium tabular-nums transition-colors duration-200 motion-reduce:transition-none", solid ? "bg-success-vivid text-background" : status ? looks[status].tone : "bg-muted text-muted-foreground")} style={solid && delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {solid && changed && <Ripple key={state} style={style} className="bg-success-vivid/60" />}
      {solid ? <Tick key={state} draw={changed} style={style} className="relative size-3.5" /> : Icon ? <Icon key={state} className={cn("size-4", changed && status !== "running" && "animate-hf-pop motion-reduce:animate-none")} /> : number}
    </span>
  )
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
  // Approving all at once runs down the list instead of hitting every row in the same moment.
  const [wave, setWave] = React.useState(false)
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
    setWave(false)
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
    <Card data-slot="plan-review" data-phase={phase} className={cn(surface.tray, "w-full min-w-0", className)} onFocus={(event) => (lastFocus.current = event.target)}>
      <div className={surface.sheet}>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2 p-0">
        <CardTitle className="min-w-0"><h2 className="wrap-anywhere">{title ?? t.title}</h2></CardTitle>
        {run && (
          <div className="flex flex-wrap items-center gap-2">
            {failures > 0 && <Badge variant="destructive"><OctagonXIcon aria-hidden />{t.failures(failures)}</Badge>}
            <Badge variant="secondary" className="tabular-nums"><Roll text={progress} /></Badge>
          </div>
        )}
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-2 p-0">
        {run && (
          <div role="progressbar" aria-label={title ?? t.title} aria-valuemin={0} aria-valuemax={total} aria-valuenow={finished} aria-valuetext={progress} className="relative h-1.5 animate-hf-rise overflow-hidden rounded-full bg-muted motion-reduce:animate-none">
            <div className="h-full origin-left rounded-full bg-success-vivid transition-transform duration-500 ease-hf-glide motion-reduce:transition-none" style={{ transform: `scaleX(${total ? finished / total : 0})` }} />
            {running && <span aria-hidden className="absolute inset-0 animate-hf-sweep bg-linear-to-r from-transparent via-info-vivid/40 to-transparent motion-reduce:hidden" />}
          </div>
        )}
        <ol className="flex flex-col" onKeyDown={move}>
          {steps.map((step, index) => {
            const titleId = `${id}-${index}`
            const decision = decisions[step.id]
            const inRun = run?.ids.includes(step.id)
            const status = run ? (!inRun ? "skipped" : run.finished.includes(step.id) && step.status !== "failed" ? "done" : (step.status ?? "queued")) : null
            const word = status && (status === "running" ? t.stepRunning : t[status])
            const skipped = run ? !inRun : decision === "skipped"
            return (
              <li key={step.id} data-status={status ?? undefined} data-decision={decision} aria-current={status === "running" ? "step" : undefined} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
                <div className="flex min-w-0 flex-1 basis-36 gap-3">
                  <Mark number={index + 1} decision={decision} status={status} delay={wave ? Math.min(index, 8) * 60 : 0} />
                  <div className="min-w-0">
                    <p id={titleId} className={cn("wrap-anywhere", skipped ? "text-muted-foreground" : "font-medium")}>
                      {/* Struck out by hand: the line runs along the words, over every line of them. */}
                      <span data-skipped={skipped || undefined} className={cn("bg-[linear-gradient(currentColor,currentColor)] bg-position-[0_55%] bg-no-repeat box-decoration-clone transition-[background-size] duration-400 ease-hf-glide motion-reduce:transition-none", skipped ? "bg-size-[100%_1px]" : "bg-size-[0%_1px]")}>{step.title}</span>
                    </p>
                    {step.detail && <p className="text-xs text-muted-foreground wrap-anywhere">{step.detail}</p>}
                  </div>
                </div>
                {word ? (
                  <span className={cn("text-xs text-muted-foreground", status === "failed" && "text-destructive", status === "running" && "text-info")}><Roll text={word} /></span>
                ) : (
                  <div className="relative isolate ml-8 flex gap-0.5 rounded-lg bg-muted p-0.5 sm:ml-0">
                    <Glide to="[aria-pressed=true]" className="rounded-md border border-border bg-card shadow-sm dark:bg-secondary" />
                    <Button type="button" variant="ghost" size="sm" data-action="approve" aria-pressed={decision === "approved"} aria-describedby={titleId} onClick={() => decide(step.id, "approved")} className={cn(touch, "rounded-md px-2 text-muted-foreground hover:bg-transparent aria-pressed:text-success dark:hover:bg-transparent")}>
                      <CheckIcon aria-hidden />{t.approve}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" data-action="skip" aria-pressed={decision === "skipped"} aria-describedby={titleId} onClick={() => decide(step.id, "skipped")} className={cn(touch, "rounded-md px-2 text-muted-foreground hover:bg-transparent aria-pressed:text-foreground dark:hover:bg-transparent")}>
                      <SkipForwardIcon aria-hidden />{t.skip}
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </CardContent>
      </div>
      <CardContent className={cn(surface.controls, "justify-between")}>
        <div className="min-w-0 flex-1 basis-48">
          <p id={`${id}-why`} className="text-muted-foreground wrap-anywhere">
            <Roll text={phase === "running" ? progress : phase === "done" ? t.finished : blocked || t.ready(approved.length, steps.length)} />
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
              onClick={() => {
                if (!undecided) return
                setWave(true)
                change(Object.fromEntries(steps.map((step) => [step.id, decisions[step.id] ?? "approved"])))
              }}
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
            className={cn(touch, "transition-colors aria-disabled:cursor-not-allowed", phase === "reviewing" ? "aria-disabled:bg-foreground/6 aria-disabled:text-muted-foreground" : "aria-disabled:opacity-70")}
          >
            {phase === "running" ? <Arc /> : phase === "done" ? <Tick draw /> : <PlayIcon aria-hidden />}
            {phase === "running" ? t.running : phase === "done" ? t.finished : t.run}
          </Button>
        </div>
      </CardContent>
      <LiveRegion message={phase === "done" ? `${t.finished}. ${progress}` : progress} />
    </Card>
  )
}
```
