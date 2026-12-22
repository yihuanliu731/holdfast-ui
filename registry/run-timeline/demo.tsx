import * as React from "react"

import { RunTimeline, type RunStep, type RunStepStatus } from "@/registry/base-nova/components/holdfast-ui/run-timeline"

const names = ["Read the project files", "Plan the changes", "Edit the order form", "Run the type check", "Run the tests", "Build the site", "Open a preview", "Write the summary"]
const make = (count: number, at: number): RunStep[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `s${i}`,
    title: count <= names.length ? names[i] : `Step ${i + 1}: check file ${i + 1}`,
    status: i < at ? "done" : i === at ? "running" : "queued",
    detail: i < at ? `${(i % 5) + 1} s` : undefined,
  }))

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ speed = 1500, maxHeight = 320 }: { speed?: number; maxHeight?: number }) {
  const [at, setAt] = React.useState(2)
  const [paused, setPaused] = React.useState(false)
  React.useEffect(() => {
    if (paused || at >= names.length) return
    const timer = setTimeout(() => setAt((n) => n + 1), speed)
    return () => clearTimeout(timer)
  }, [at, paused, speed])
  return <RunTimeline className="max-w-xl" steps={make(names.length, at)} maxHeight={maxHeight} paused={paused} onPause={() => setPaused(true)} onResume={() => setPaused(false)} />
}

const button = "min-h-11 rounded-lg border px-3 text-sm"

function Driven() {
  const [steps, setSteps] = React.useState(() => make(30, 14))
  const advance = () =>
    setSteps((all) => {
      const at = all.findIndex((step) => step.status === "running")
      return [...all.map((step, i): RunStep => (i === at ? { ...step, status: "done" } : i === at + 1 ? { ...step, status: "running" } : step))]
    })
  const set = (id: number, status: RunStepStatus) => setSteps((all) => all.map((step, i) => (i === id ? { ...step, status } : step)))
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={advance}>Next step</button>
        <button type="button" className={button} onClick={() => { set(20, "running"); set(21, "done"); set(22, "skipped") }}>Burst</button>
        <button type="button" className={button} onClick={() => { set(23, "failed"); set(24, "waiting"); set(25, "done") }}>Trouble</button>
      </div>
      <RunTimeline steps={steps} maxHeight={240} />
      <div className="h-screen" />
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground speed={60_000} />,
  worst: () => (
    <RunTimeline
      className="max-w-xl"
      title={"Migration_".repeat(12)}
      onPause={() => {}}
      steps={make(1000, 500).map((step, i) => (i === 500 ? { ...step, title: "x".repeat(200), detail: "The server took much longer than usual to answer, so the step is still waiting for it. ".repeat(4) } : step))}
    />
  ),
  empty: () => <RunTimeline className="max-w-xl" steps={[]} />,
  statuses: () => (
    <RunTimeline
      className="max-w-xl"
      maxHeight={600}
      paused
      onResume={() => {}}
      steps={(["done", "skipped", "failed", "waiting", "running", "queued"] as const).map((status, i) => ({ id: status, title: names[i], status }))}
    />
  ),
  driven: () => <Driven />,
  playing: () => <Playground speed={400} />,
}
