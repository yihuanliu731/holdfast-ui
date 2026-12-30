# Console page (`page-console`)

A workbench for work that is running: the tasks on the left with those waiting for you first, what is being done in the middle with a box to write into, and what needs your answer on the right. Two columns and one on smaller screens.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/page-console
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/page-console
```

## Use

```tsx
import { PageConsole } from "@/components/holdfast-ui/page-console"
import { PromptBox } from "@/components/holdfast-ui/prompt-box"
import { ToolCalls } from "@/components/holdfast-ui/tool-call"

// Inside a PageShell with width="bleed".
<PageConsole
  layout="bench"
  title="Runs"
  tasks={tasks}
  selected={id}
  onSelect={setId}
  approvals={{ requests, onDecide: (request, decision, note) => api.decide(request, decision, note) }}
  timeline={{ steps }}
  prompt={<PromptBox onSend={(message) => api.send(id, message)} />}
>
  <ToolCalls calls={calls} />
</PageConsole>
```

## When to use it

- Agents, builds, imports: several long jobs that sometimes stop to ask.

## When to use something else

- A history of finished jobs: use `page-list`.
- One job inside another page: put a `run-timeline` there.

## Props

### PageConsole

| Name | Type | Default | What it does |
|---|---|---|---|
| `title` | `ReactNode` |  | Page title. |
| `description` | `ReactNode` |  | One line under it. |
| `actions` | `ReactNode` |  | The page’s buttons. |
| `layout` | `"page" \| "bench"` | `"page"` | `page` is one column that scrolls. `bench` fills the window, and every column scrolls by itself: use it in a `page-shell` with `width="bleed"`. |
| `tasks` | `{ status, data, error?, attempt?, failedAt?, refreshing?, onRetry? }` |  | The request for the tasks. Each is `{ id, title, detail?, tone, status, group? }`; the same `group` stands under one heading. |
| `selected` | `string` |  | The id being looked at. |
| `onSelect` | `(id) => void` |  | A task was picked. |
| `approvals` | `ApprovalListProps` |  | What waits for approval: that of the selected task, or that of every task if each says which one it belongs to. |
| `plan` | `PlanReviewProps` |  | Plan of the selected task. |
| `questions` | `ReactNode` |  | More that waits for an answer, for example a `question-card`. |
| `timeline` | `RunTimelineProps` |  | Run of the selected task. |
| `children` | `ReactNode` |  | The work itself: messages, `tool-call`, `answer-stream`. |
| `prompt` | `ReactNode` |  | Stays at the bottom of the work: a `prompt-box`. |
| `aside` | `ReactNode` |  | Below the questions, for example how full the context is. Only where there are three columns. |
| `empty` | `ReactNode` |  | Shown when there are no tasks. |
| `labels` | `{ tasks }` |  | Replace the list heading. |
| `className` | `string` |  | Added to the outer element. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab, Enter | Moves through the questions, then the tasks, then the selected run. |

## Reduced motion

Spinners stand still.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `card`
- holdfast-ui `approval-card`
- holdfast-ui `data-view`
- holdfast-ui `page-shell`
- holdfast-ui `plan-review`
- holdfast-ui `run-timeline`
- holdfast-ui `status-tag`

## Changes

- 0.3.0, 2026-12-28: `layout="bench"`: three columns that fill the window, with room for the story of a task, a box to write into and questions. Tasks can be grouped. The page from before stays the default.
- 0.2.0, 2026-12-23: New look: state and detail of a task share a line.
- 0.1.0, 2026-12-23: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ApprovalList, type ApprovalListProps } from "@/components/holdfast-ui/approval-card"
import { DataView, type DataViewProps } from "@/components/holdfast-ui/data-view"
import { PageHeader } from "@/components/holdfast-ui/page-shell"
import { PlanReview, type PlanReviewProps } from "@/components/holdfast-ui/plan-review"
import { RunTimeline, type RunTimelineProps } from "@/components/holdfast-ui/run-timeline"
import { StatusTag, type StatusTone } from "@/components/holdfast-ui/status-tag"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { touch } from "@/lib/holdfast-ui/motion"

export const pageConsoleLabels = {
  en: { tasks: "Tasks", needed: "Waiting for you" },
  zh: { tasks: "任务", needed: "等你处理" },
}

export interface ConsoleTask {
  id: string
  title: string
  detail?: string
  tone: StatusTone
  /** The word in the tag: “Running”, “Waiting for you”. */
  status: string
  /** Tasks with the same group stand together under this heading, in the order given: what waits for somebody first. */
  group?: string
}

export interface PageConsoleProps {
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  /** `page` is one column that scrolls. `bench` fills the window: tasks, the work, and what needs an answer, each scrolling by itself. Use it in a `page-shell` with `width="bleed"`. */
  layout?: "page" | "bench"
  /** The state of the request for the tasks, as `useAsyncData` returns it. */
  tasks: Pick<DataViewProps<ConsoleTask[]>, "status" | "data" | "error" | "attempt" | "failedAt" | "refreshing" | "onRetry">
  selected?: string
  onSelect: (id: string) => void
  /** What waits for approval: that of the selected task, or that of every task if each says which one it belongs to. */
  approvals?: ApprovalListProps
  /** The plan of the selected task. Control `decisions` to keep them while looking elsewhere. */
  plan?: PlanReviewProps
  /** More that waits for an answer, for example a `question-card`. Stands with the approvals. */
  questions?: React.ReactNode
  /** The run of the selected task. */
  timeline?: RunTimelineProps
  /** The work itself, below the run: messages, `tool-call`, `answer-stream`. */
  children?: React.ReactNode
  /** Stays at the bottom of the work: a `prompt-box`. */
  prompt?: React.ReactNode
  /** Below the questions: how full the context is, what it costs. Only where there is room for three columns. */
  aside?: React.ReactNode
  /** Replaces “nothing here yet” when there are no tasks. */
  empty?: React.ReactNode
  labels?: Partial<(typeof pageConsoleLabels)["en"]>
  className?: string
}

export function PageConsole({ layout = "page", ...props }: PageConsoleProps) {
  return layout === "bench" ? <Bench {...props} /> : <Page {...props} />
}

type LayoutProps = Omit<PageConsoleProps, "layout">

function TaskList({ list, selected, onSelect, className }: { list: ConsoleTask[]; selected?: string; onSelect: (id: string) => void; className?: string }) {
  const groups = [...new Set(list.map((task) => task.group))]
  return (
    <div className={cn("relative flex flex-col gap-3 overflow-y-auto p-1", className)}>
      {groups.map((group) => (
        <section key={group ?? ""} aria-label={group}>
          {group && <h2 className="flex justify-between px-2.5 pt-1 pb-1.5 text-xs font-medium text-muted-foreground">{group}<span className="tabular-nums">{list.filter((task) => task.group === group).length}</span></h2>}
          <ul className="flex flex-col gap-0.5">
            {list.filter((task) => task.group === group).map((task) => (
              <li key={task.id}>
                <Button
                  variant="ghost"
                  aria-current={task.id === selected ? "true" : undefined}
                  onClick={() => onSelect(task.id)}
                  className={cn(touch, "h-auto w-full shrink flex-col items-start gap-1.5 border-transparent px-2.5! py-2.5 text-left whitespace-normal aria-[current=true]:bg-foreground/6 dark:aria-[current=true]:bg-foreground/10")}
                >
                  <span className="max-w-full wrap-anywhere">{task.title}</span>
                  <span className="flex max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                    <StatusTag tone={task.tone}>{task.status}</StatusTag>
                    {task.detail && <span className="min-w-0 text-xs font-normal text-muted-foreground wrap-anywhere">{task.detail}</span>}
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Page({ title, description, actions, tasks, selected, onSelect, approvals, plan, questions, timeline, children, prompt, aside, empty, labels, className }: LayoutProps) {
  const t = useLabels(pageConsoleLabels, labels)
  return (
    <div data-slot="page-console" className={cn("@container flex w-full min-w-0 flex-col gap-4 *:data-[slot=page-header]:mb-2", className)}>
      <PageHeader title={title} description={description} actions={actions} />
      {/* First in the page and on the screen: these are what stops the work. */}
      {approvals && <ApprovalList {...approvals} />}
      {questions}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 @3xl:grid-cols-[18rem_minmax(0,1fr)]">
        <Card data-slot="console-tasks" className="min-w-0">
          <CardHeader>
            <CardTitle>
              <h2>{t.tasks}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="-mt-3 min-w-0 px-2">
            <DataView<ConsoleTask[]> {...tasks} empty={empty}>
              {(list) => <TaskList list={list} selected={selected} onSelect={onSelect} className="max-h-80 @3xl:max-h-[calc(100svh-16rem)]" />}
            </DataView>
          </CardContent>
        </Card>
        <div className="flex min-w-0 flex-col gap-4">
          {/* Keyed by task: scroll position and focus belong to one run. */}
          {plan && <PlanReview key={`plan-${selected}`} {...plan} />}
          {timeline && <RunTimeline key={`run-${selected}`} {...timeline} />}
          {children}
          {prompt}
          {aside}
        </div>
      </div>
    </div>
  )
}

/** Below the top bar, down to the edge of the window. */
const tall = "@3xl:h-[calc(100svh-(--spacing(12)))]"

function Bench({ title, description, actions, tasks, selected, onSelect, approvals, plan, questions, timeline, children, prompt, aside, empty, labels, className }: LayoutProps) {
  const t = useLabels(pageConsoleLabels, labels), id = React.useId()
  const current = tasks.data?.find((task) => task.id === selected)
  const work = React.useRef<HTMLDivElement>(null), foot = React.useRef<HTMLDivElement>(null)

  // Whoever is at the end, or has just written something, stays at the end while more comes. Whoever has scrolled up is left alone.
  React.useEffect(() => {
    const content = work.current!
    let box: HTMLElement | null = content
    const scroller = () => { for (box = content; box && !/auto|scroll/.test(getComputedStyle(box).overflowY); box = box.parentElement); return box }
    let low = false, tall = content.offsetHeight
    const seen = () => { const box = scroller(); if (box) low = box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 48 }
    const sizes = new ResizeObserver(() => {
      const box = scroller(), grown = content.offsetHeight > tall
      tall = content.offsetHeight
      if (box && grown && (low || foot.current?.contains(document.activeElement))) box.scrollTop = box.scrollHeight
    })
    sizes.observe(content)
    document.addEventListener("scroll", seen, { capture: true, passive: true })
    return () => { sizes.disconnect(); document.removeEventListener("scroll", seen, { capture: true }) }
  }, [selected])

  return (
    <div data-slot="page-console" className={cn("@container w-full min-w-0 flex-1", className)}>
      <div className={cn("grid grid-cols-[minmax(0,1fr)] @3xl:grid-cols-[16rem_minmax(0,1fr)] @3xl:grid-rows-[minmax(0,1fr)] @5xl:grid-cols-[16rem_minmax(0,1fr)_22rem] @6xl:grid-cols-[16rem_minmax(0,1fr)_24rem]", tall)}>
        <div data-slot="console-tasks" className="order-2 flex min-h-0 min-w-0 flex-col border-border @max-3xl:border-b @3xl:order-none @3xl:border-e">
          <div className="flex min-h-14 items-center justify-between gap-2 px-4">
            <h1 className="min-w-0 text-base font-semibold wrap-anywhere">{title}</h1>
            {actions}
          </div>
          {description && <p className="-mt-2 px-4 pb-2 text-xs text-pretty text-muted-foreground">{description}</p>}
          <DataView<ConsoleTask[]> {...tasks} empty={empty} className="min-h-0 flex-1 px-1.5 pb-2 [&>[data-slot=data-view-content]]:min-h-0 [&>[data-slot=data-view-error]]:m-2 [&>[data-slot=data-view-loading]]:p-2">
            {(list) => <TaskList list={list} selected={selected} onSelect={onSelect} className="max-h-80 @3xl:max-h-full" />}
          </DataView>
        </div>

        {/* Each column is `relative`: words that only a screen reader gets are placed in it, and would otherwise make the page itself scroll. */}
        {/* With two columns the questions and the work are one, with three they are two: then this box is not there. */}
        <div className="contents @3xl:relative @3xl:block @3xl:min-h-0 @3xl:overflow-y-auto @5xl:contents">
          <aside aria-label={t.needed} className="relative order-1 flex min-h-0 min-w-0 flex-col gap-4 *:shrink-0 empty:hidden @max-5xl:[&:not(:has(>:not(.sr-only)))]:p-0 @max-5xl:px-4 @max-5xl:pt-4 @3xl:@max-5xl:px-6 @5xl:order-3 @5xl:overflow-y-auto @5xl:border-s @5xl:bg-muted/40 @5xl:p-4">
            {/* Always there, so that the first request is announced like the second. */}
            {approvals && <div className={cn(!approvals.requests.length && "sr-only")}><ApprovalList {...approvals} /></div>}
            {questions}
            {plan && <PlanReview key={`plan-${selected}`} {...plan} />}
            {aside && <div className="mt-auto hidden @5xl:block">{aside}</div>}
          </aside>
          <section aria-labelledby={current && `${id}-work`} className="relative order-3 flex min-h-0 min-w-0 flex-col @5xl:order-2 @5xl:overflow-y-auto">
            {current && (
              <div className="z-10 flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b bg-background px-4 py-2 @3xl:px-6 @5xl:sticky @5xl:top-0">
                <h2 id={`${id}-work`} className="min-w-0 text-base font-semibold wrap-anywhere">{current.title}</h2>
                <StatusTag tone={current.tone}>{current.status}</StatusTag>
              </div>
            )}
            <div ref={work} className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-5 @3xl:px-6">
              {timeline && <RunTimeline key={`run-${selected}`} {...timeline} />}
              {children}
            </div>
            {prompt && <div ref={foot} className="sticky bottom-0 z-10 bg-background px-4 pb-4 before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-8 before:bg-linear-to-t before:from-background before:to-transparent @3xl:px-6"><div className="mx-auto w-full max-w-3xl">{prompt}</div></div>}
          </section>
        </div>
      </div>
    </div>
  )
}
```
