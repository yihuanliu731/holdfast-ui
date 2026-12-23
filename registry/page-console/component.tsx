"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/registry/base-nova/ui/card"
import { ApprovalList, type ApprovalListProps } from "@/registry/base-nova/components/holdfast-ui/approval-card"
import { DataView, type DataViewProps } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { PageHeader } from "@/registry/base-nova/components/holdfast-ui/page-shell"
import { PlanReview, type PlanReviewProps } from "@/registry/base-nova/components/holdfast-ui/plan-review"
import { RunTimeline, type RunTimelineProps } from "@/registry/base-nova/components/holdfast-ui/run-timeline"
import { StatusTag, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

export const pageConsoleLabels = {
  en: { tasks: "Tasks" },
  zh: { tasks: "任务" },
}

export interface ConsoleTask {
  id: string
  title: string
  detail?: string
  tone: StatusTone
  /** The word in the tag: “Running”, “Waiting for you”. */
  status: string
}

export interface PageConsoleProps {
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  /** The state of the request for the tasks, as `useAsyncData` returns it. */
  tasks: Pick<DataViewProps<ConsoleTask[]>, "status" | "data" | "error" | "attempt" | "failedAt" | "refreshing" | "onRetry">
  selected?: string
  onSelect: (id: string) => void
  /** Questions from every task, so that none waits unseen behind another one. */
  approvals?: ApprovalListProps
  /** The plan of the selected task. Control `decisions` to keep them while looking elsewhere. */
  plan?: PlanReviewProps
  /** The run of the selected task. */
  timeline?: RunTimelineProps
  /** Replaces “nothing here yet” when there are no tasks. */
  empty?: React.ReactNode
  labels?: Partial<(typeof pageConsoleLabels)["en"]>
  className?: string
}

export function PageConsole({ title, description, actions, tasks, selected, onSelect, approvals, plan, timeline, empty, labels, className }: PageConsoleProps) {
  const t = useLabels(pageConsoleLabels, labels)
  return (
    <div data-slot="page-console" className={cn("@container flex w-full min-w-0 flex-col gap-4 *:data-[slot=page-header]:mb-2", className)}>
      <PageHeader title={title} description={description} actions={actions} />
      {/* First in the page and on the screen: these are what stops the work. */}
      {approvals && <ApprovalList {...approvals} />}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 @3xl:grid-cols-[18rem_minmax(0,1fr)]">
        <Card data-slot="console-tasks" className="min-w-0">
          <CardHeader>
            <CardTitle>
              <h2>{t.tasks}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="-mt-3 min-w-0 px-2">
            <DataView<ConsoleTask[]> {...tasks} empty={empty}>
              {(list) => (
                <ul className="flex max-h-80 flex-col gap-1 overflow-y-auto p-1 @3xl:max-h-[calc(100svh-16rem)]">
                  {list.map((task) => (
                    <li key={task.id}>
                      <Button
                        variant="ghost"
                        aria-current={task.id === selected ? "true" : undefined}
                        onClick={() => onSelect(task.id)}
                        className={cn(touch, "h-auto w-full shrink flex-col items-start gap-1.5 border-transparent px-2.5 py-2.5 text-left whitespace-normal aria-[current=true]:bg-muted")}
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
              )}
            </DataView>
          </CardContent>
        </Card>
        <div className="flex min-w-0 flex-col gap-4">
          {/* Keyed by task: scroll position and focus belong to one run. */}
          {plan && <PlanReview key={`plan-${selected}`} {...plan} />}
          {timeline && <RunTimeline key={`run-${selected}`} {...timeline} />}
        </div>
      </div>
    </div>
  )
}
