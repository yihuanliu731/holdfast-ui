const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { RunTimeline, type RunStep, type RunStepStatus } from "@/registry/base-nova/components/holdfast-ui/run-timeline"

const names = {
  en: ["Read the project files", "Plan the changes", "Edit the order form", "Run the type check", "Run the tests", "Build the site", "Open a preview", "Write the summary"],
  zh: ["读取项目文件", "规划改动", "修改订单表单", "运行类型检查", "运行测试", "构建网站", "打开预览", "撰写总结"],
}
const make = (count: number, at: number, locale: keyof typeof names): RunStep[] =>
  Array.from({ length: count }, (_, i) => ({
    id: \`s\${i}\`,
    title: count <= names[locale].length ? names[locale][i] : locale === "zh" ? \`第 \${i + 1} 步：检查文件 \${i + 1}\` : \`Step \${i + 1}: check file \${i + 1}\`,
    status: i < at ? "done" : i === at ? "running" : "queued",
    detail: i < at ? \`\${(i % 5) + 1} \${locale === "zh" ? "秒" : "s"}\` : undefined,
  }))

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ speed = 1500, maxHeight = 320 }: { speed?: number; maxHeight?: number }) {
  const [at, setAt] = React.useState(2)
  const [paused, setPaused] = React.useState(false)
  const locale = useLocale()
  const total = names[locale].length
  React.useEffect(() => {
    if (paused || at >= total) return
    const timer = setTimeout(() => setAt((n) => n + 1), speed)
    return () => clearTimeout(timer)
  }, [at, paused, speed, total])
  return <RunTimeline className="max-w-xl" steps={make(total, at, locale)} maxHeight={maxHeight} paused={paused} onPause={() => setPaused(true)} onResume={() => setPaused(false)} />
}

function Driven() {
  const locale = useLocale()
  const [steps, setSteps] = React.useState(() => make(30, 14, locale))
  const advance = () =>
    setSteps((all) => {
      const at = all.findIndex((step) => step.status === "running")
      return [...all.map((step, i): RunStep => (i === at ? { ...step, status: "done" } : i === at + 1 ? { ...step, status: "running" } : step))]
    })
  const set = (id: number, status: RunStepStatus) => setSteps((all) => all.map((step, i) => (i === id ? { ...step, status } : step)))
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={advance}>Next step</Button>
        <Button variant="outline" onClick={() => { set(20, "running"); set(21, "done"); set(22, "skipped") }}>Burst</Button>
        <Button variant="outline" onClick={() => { set(23, "failed"); set(24, "waiting"); set(25, "done") }}>Trouble</Button>
      </div>
      <RunTimeline steps={steps} maxHeight={240} />
      <div className="h-screen" />
    </div>
  )
}

function Worst() {
  const locale = useLocale()
  const zh = locale === "zh"
  return (
    <RunTimeline
      className="max-w-xl"
      title={zh ? "数据迁移任务".repeat(10) : "Migration_".repeat(12)}
      onPause={() => {}}
      steps={make(1000, 500, locale).map((step, i) =>
        i === 500
          ? {
              ...step,
              title: zh ? "这一步的标题写得特别长".repeat(12) : "x".repeat(200),
              detail: (zh ? "服务器的响应比平时慢得多，这一步还在等它返回结果。" : "The server took much longer than usual to answer, so the step is still waiting for it. ").repeat(4),
            }
          : step
      )}
    />
  )
}

function Statuses() {
  const locale = useLocale()
  return (
    <RunTimeline
      className="max-w-xl"
      maxHeight={600}
      paused
      onResume={() => {}}
      steps={(["done", "skipped", "failed", "waiting", "running", "queued"] as const).map((status, i) => ({ id: status, title: names[locale][i], status }))}
    />
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground speed={60_000} />,
  worst: () => <Worst />,
  empty: () => <RunTimeline className="max-w-xl" steps={[]} />,
  statuses: () => <Statuses />,
  driven: () => <Driven />,
  playing: () => <Playground speed={400} />,
}
`;export{e as default};
