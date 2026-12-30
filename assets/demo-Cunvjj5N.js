const n=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { PlanReview, type PlanDecisions, type PlanStep, type PlanStepStatus } from "@/registry/base-nova/components/holdfast-ui/plan-review"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const planFor = (t: (en: string, cn: string) => string): PlanStep[] => [
  { id: "schema", title: t("Add a due date to orders", "给订单加上到期日期"), detail: t("One new column and a migration.", "新增一列，加一次迁移。") },
  { id: "form", title: t("Show the date field in the form", "在表单里显示日期字段") },
  { id: "mail", title: t("Send a reminder the day before", "提前一天发送提醒"), detail: t("Uses the existing mail queue.", "沿用现有的邮件队列。") },
]

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ speed = 900 }: { speed?: number }) {
  const [running, setRunning] = React.useState(false)
  const [status, setStatus] = React.useState<Record<string, PlanStepStatus>>({})
  const [queue, setQueue] = React.useState<string[]>([])
  const plan = planFor(useT())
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

function Driven() {
  const [running, setRunning] = React.useState(false)
  const [status, setStatus] = React.useState<Record<string, PlanStepStatus>>({})
  const [calls, setCalls] = React.useState<string[]>([])
  const [decisions, setDecisions] = React.useState<PlanDecisions>({})
  const plan = planFor(useT())
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setStatus({ schema: "done" })}>Finish first</Button>
        <Button variant="outline" onClick={() => setStatus({ schema: "running" })}>Retry first</Button>
        <Button variant="outline" onClick={() => setDecisions({})}>Clear decisions</Button>
        <Button variant="outline" onClick={() => { setStatus({ schema: "done", form: "failed", mail: "done" }); setRunning(false) }}>Finish all</Button>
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

function Worst() {
  const t = useT()
  return (
    <PlanReview
      className="max-w-xl"
      title={t("Refactor_".repeat(12), "重构订单模块".repeat(10))}
      onRun={() => {}}
      steps={Array.from({ length: 100 }, (_, i) => ({
        id: \`s\${i}\`,
        title: i === 0 ? t("x".repeat(160), "这一步的标题写得特别长".repeat(10)) : t(\`Step \${i + 1}: update the module and every place that imports it\`, \`第 \${i + 1} 步：更新模块，以及所有引用它的地方\`),
        detail: i === 1 ? t("This touches the public interface, so the documentation, the examples and the change log all need the same edit. ", "这一步会改到公开接口，所以文档、示例和更新日志都要一起改。").repeat(4) : undefined,
      }))}
    />
  )
}

function Finished() {
  const plan = planFor(useT())
  return (
    <PlanReview
      className="max-w-xl"
      running
      defaultDecisions={{ schema: "approved", form: "skipped", mail: "approved" }}
      steps={plan.map((step, i) => ({ ...step, status: i === 0 ? "done" : i === 2 ? "running" : undefined }))}
      onRun={() => {}}
    />
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  refused: () => {
    const [tries, setTries] = React.useState(0)
    return <PlanReview className="max-w-xl" steps={[{ id: "a", title: "Migrate" }]} defaultDecisions={{ a: "approved" }} running={tries > 1} onRun={async () => { setTries((n) => n + 1); if (!tries) throw new Error("The agent is offline.") }} />
  },
  /** The plan is handed over first, and only then marked as running. */
  slow: () => {
    const [running, setRunning] = React.useState(false), [calls, setCalls] = React.useState(0)
    return (
      <>
        <PlanReview className="max-w-xl" steps={[{ id: "a", title: "Migrate" }]} defaultDecisions={{ a: "approved" }} running={running} onRun={async () => { setCalls((n) => n + 1); await new Promise((done) => setTimeout(done, 50)); setRunning(true) }} />
        <output data-testid="calls">{calls}</output>
      </>
    )
  },
  empty: () => <PlanReview className="max-w-xl" steps={[]} onRun={() => {}} />,
  driven: () => <Driven />,
  finished: () => <Finished />,
}
`;export{n as default};
