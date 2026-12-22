import * as React from "react"

import { PlanReview, type PlanDecisions, type PlanStep, type PlanStepStatus } from "@/registry/base-nova/components/holdfast-ui/plan-review"

const plan: PlanStep[] = [
  { id: "schema", title: "Add a due date to orders", detail: "One new column and a migration." },
  { id: "form", title: "Show the date field in the form" },
  { id: "mail", title: "Send a reminder the day before", detail: "Uses the existing mail queue." },
]

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ speed = 900 }: { speed?: number }) {
  const [running, setRunning] = React.useState(false)
  const [status, setStatus] = React.useState<Record<string, PlanStepStatus>>({})
  const [queue, setQueue] = React.useState<string[]>([])
  React.useEffect(() => {
    if (!running) return
    const next = queue.find((id) => status[id] !== "done")
    if (!next) return setRunning(false)
    const timer = setTimeout(() => setStatus((all) => ({ ...all, [next]: all[next] === "running" ? "done" : "running" })), speed / 2)
    return () => clearTimeout(timer)
  }, [running, queue, status, speed])
  return (
    <PlanReview
      className="max-w-xl"
      steps={plan.map((step) => ({ ...step, status: status[step.id] }))}
      running={running}
      onRun={(ids) => { setStatus({}); setQueue(ids); setRunning(true) }}
    />
  )
}

const button = "min-h-11 rounded-lg border px-3 text-sm"

function Driven() {
  const [running, setRunning] = React.useState(false)
  const [status, setStatus] = React.useState<Record<string, PlanStepStatus>>({})
  const [calls, setCalls] = React.useState<string[]>([])
  const [decisions, setDecisions] = React.useState<PlanDecisions>({})
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => setStatus({ schema: "done" })}>Finish first</button>
        <button type="button" className={button} onClick={() => setStatus({ schema: "running" })}>Retry first</button>
        <button type="button" className={button} onClick={() => setDecisions({})}>Clear decisions</button>
        <button type="button" className={button} onClick={() => { setStatus({ schema: "done", form: "failed", mail: "done" }); setRunning(false) }}>Finish all</button>
      </div>
      <PlanReview
        steps={plan.map((step) => ({ ...step, status: status[step.id] }))}
        decisions={decisions}
        onDecisionsChange={setDecisions}
        running={running}
        onRun={(ids) => { setCalls((all) => [...all, ids.join(",")]); setRunning(true) }}
      />
      <output data-testid="calls" className="text-sm">{calls.join(" ")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => (
    <PlanReview
      className="max-w-xl"
      title={"Refactor_".repeat(12)}
      onRun={() => {}}
      steps={Array.from({ length: 100 }, (_, i) => ({
        id: `s${i}`,
        title: i === 0 ? "x".repeat(160) : `Step ${i + 1}: update the module and every place that imports it`,
        detail: i === 1 ? "This touches the public interface, so the documentation, the examples and the change log all need the same edit. ".repeat(4) : undefined,
      }))}
    />
  ),
  empty: () => <PlanReview className="max-w-xl" steps={[]} onRun={() => {}} />,
  driven: () => <Driven />,
  finished: () => (
    <PlanReview
      className="max-w-xl"
      running
      defaultDecisions={{ schema: "approved", form: "skipped", mail: "approved" }}
      steps={plan.map((step, i) => ({ ...step, status: i === 0 ? "done" : i === 2 ? "running" : undefined }))}
      onRun={() => {}}
    />
  ),
}
