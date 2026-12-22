import * as React from "react"

import type { ApprovalRequest } from "@/registry/base-nova/components/holdfast-ui/approval-card"
import { useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { PageConsole, type ConsoleTask } from "@/registry/base-nova/components/holdfast-ui/page-console"
import type { PlanDecisions, PlanStep } from "@/registry/base-nova/components/holdfast-ui/plan-review"
import type { RunStep } from "@/registry/base-nova/components/holdfast-ui/run-timeline"

import { Frame } from "../page-shell/demo"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

const sample: ConsoleTask[] = [
  { id: "deploy", title: "Ship the new checkout", detail: "Waiting since 14:02", tone: "warning", status: "Waiting for you" },
  { id: "tests", title: "Fix the flaky tests", detail: "Step 3 of 5", tone: "progress", status: "Running" },
  { id: "notes", title: "Write the release notes", detail: "Finished 12 minutes ago", tone: "success", status: "Done" },
  { id: "images", title: "Shrink the product images", tone: "danger", status: "Failed" },
]

const requests: ApprovalRequest[] = [
  { id: "migrate", title: "Run the database migration", command: "npm run db:migrate -- --env production", reason: "The new checkout needs the orders.currency column.", risks: ["Writes to the production database"], scope: "database migrations" },
]

const runs: Record<string, RunStep[]> = {
  deploy: [
    { id: "a", title: "Build the app", detail: "42 s", status: "done" },
    { id: "b", title: "Run the tests", detail: "318 passed", status: "done" },
    { id: "c", title: "Run the database migration", status: "waiting" },
    { id: "d", title: "Switch traffic over", status: "queued" },
  ],
  tests: [
    { id: "a", title: "Find the failing tests", detail: "4 found", status: "done" },
    { id: "b", title: "Reproduce locally", status: "done" },
    { id: "c", title: "Replace the fixed waits", status: "running" },
    { id: "d", title: "Run everything twenty times", status: "queued" },
  ],
  notes: [{ id: "a", title: "Read the merged changes", status: "done" }, { id: "b", title: "Draft the notes", status: "done" }],
  images: [{ id: "a", title: "Resize 1,284 images", detail: "Ran out of disk space", status: "failed" }],
}

const planned: PlanStep[] = [
  { id: "1", title: "Back up the orders table" },
  { id: "2", title: "Add the currency column", detail: "Defaults to EUR" },
  { id: "3", title: "Switch traffic over" },
]

function Console({ tasks = sample, waiting = requests, steps, failing = false }: { tasks?: ConsoleTask[]; waiting?: ApprovalRequest[]; steps?: RunStep[]; failing?: boolean }) {
  const loads = React.useRef(0)
  const request = useAsyncData(async () => {
    await wait(100)
    if (failing && loads.current++ === 0) throw new Error("offline")
    return tasks
  }, [])
  const [selected, setSelected] = React.useState(tasks[0]?.id ?? "")
  const [decisions, setDecisions] = React.useState<PlanDecisions>({})
  const [approved, setApproved] = React.useState<string[]>([])
  const [ran, setRan] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const [answers, setAnswers] = React.useState<string[]>([])
  const running = approved.length > 0 && ran < approved.length

  React.useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setRan((n) => n + 1), 500)
    return () => clearTimeout(timer)
  }, [running, ran])

  const current = request.data?.find((task) => task.id === selected)

  return (
    <Frame at="#/runs" width="list">
      <PageConsole
        title="Runs"
        description="What is being worked on, and what needs you."
        tasks={request}
        selected={selected}
        onSelect={setSelected}
        approvals={{
          requests: waiting,
          onDecide: async (id, decision) => {
            await wait(200)
            setAnswers((all) => [...all, `${id}:${decision}`])
          },
        }}
        plan={
          current?.id === "deploy"
            ? {
                steps: planned.map((step) => {
                  const at = approved.indexOf(step.id)
                  return { ...step, status: at < 0 ? undefined : at < ran ? "done" : at === ran ? "running" : "queued" }
                }),
                decisions,
                onDecisionsChange: setDecisions,
                running,
                onRun: setApproved,
              }
            : undefined
        }
        timeline={current ? { title: current.title, steps: steps ?? runs[current.id] ?? [], paused, onPause: () => setPaused(true), onResume: () => setPaused(false) } : undefined}
      />
      <p className="sr-only" data-testid="answers">{answers.join(" ")}</p>
    </Frame>
  )
}

/** The live example on the component page. */
export function Playground() {
  return <Console />
}

const long = "Pneumonoultramicroscopicsilicovolcanoconiosis"

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Console />,
  failing: () => <Console failing />,
  worst: () => (
    <Console
      tasks={Array.from({ length: 1000 }, (_, i) => ({ id: `t${i}`, title: i % 2 ? `${long}${long} ${i}` : `A task with a very long name that keeps going, number ${i}`, detail: long, tone: "progress" as const, status: i ? "Running" : long }))}
      waiting={[{ id: "w", title: `${long}${long}`, command: `curl ${"https://example.com/".repeat(20)}`, reason: long.repeat(3), risks: [long], scope: long }]}
      steps={Array.from({ length: 200 }, (_, i) => ({ id: `s${i}`, title: `${long} ${i}`, detail: long, status: i < 100 ? "done" : i === 100 ? "running" : "queued" }))}
    />
  ),
  empty: () => <Console tasks={[]} waiting={[]} />,
}
