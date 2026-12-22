import * as React from "react"

import type { ApprovalRequest } from "@/registry/base-nova/components/holdfast-ui/approval-card"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { PageConsole, type ConsoleTask } from "@/registry/base-nova/components/holdfast-ui/page-console"
import type { PlanDecisions, PlanStep } from "@/registry/base-nova/components/holdfast-ui/plan-review"
import type { RunStep } from "@/registry/base-nova/components/holdfast-ui/run-timeline"

import { Frame } from "../page-shell/demo"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The sample data in one language. */
function content(t: (en: string, cn: string) => string) {
  const tasks: ConsoleTask[] = [
    { id: "deploy", title: t("Ship the new checkout", "上线新版结算页"), detail: t("Waiting since 14:02", "14:02 起一直在等"), tone: "warning", status: t("Waiting for you", "等你处理") },
    { id: "tests", title: t("Fix the flaky tests", "修复不稳定的测试"), detail: t("Step 3 of 5", "第 3 步，共 5 步"), tone: "progress", status: t("Running", "进行中") },
    { id: "notes", title: t("Write the release notes", "撰写发布说明"), detail: t("Finished 12 minutes ago", "12 分钟前完成"), tone: "success", status: t("Done", "已完成") },
    { id: "images", title: t("Shrink the product images", "压缩商品图片"), tone: "danger", status: t("Failed", "失败") },
  ]

  const requests: ApprovalRequest[] = [
    { id: "migrate", title: t("Run the database migration", "执行数据库迁移"), command: "npm run db:migrate -- --env production", reason: t("The new checkout needs the orders.currency column.", "新版结算页需要 orders.currency 字段。"), risks: [t("Writes to the production database", "会写入生产数据库")], scope: t("database migrations", "数据库迁移") },
  ]

  const runs: Record<string, RunStep[]> = {
    deploy: [
      { id: "a", title: t("Build the app", "构建应用"), detail: t("42 s", "42 秒"), status: "done" },
      { id: "b", title: t("Run the tests", "运行测试"), detail: t("318 passed", "318 项通过"), status: "done" },
      { id: "c", title: t("Run the database migration", "执行数据库迁移"), status: "waiting" },
      { id: "d", title: t("Switch traffic over", "切换流量"), status: "queued" },
    ],
    tests: [
      { id: "a", title: t("Find the failing tests", "找出失败的测试"), detail: t("4 found", "找到 4 个"), status: "done" },
      { id: "b", title: t("Reproduce locally", "在本地复现"), status: "done" },
      { id: "c", title: t("Replace the fixed waits", "替换固定时长的等待"), status: "running" },
      { id: "d", title: t("Run everything twenty times", "全部测试跑二十遍"), status: "queued" },
    ],
    notes: [{ id: "a", title: t("Read the merged changes", "阅读已合并的改动"), status: "done" }, { id: "b", title: t("Draft the notes", "起草说明"), status: "done" }],
    images: [{ id: "a", title: t("Resize 1,284 images", "缩放 1,284 张图片"), detail: t("Ran out of disk space", "磁盘空间不足"), status: "failed" }],
  }

  const planned: PlanStep[] = [
    { id: "1", title: t("Back up the orders table", "备份订单表") },
    { id: "2", title: t("Add the currency column", "新增货币字段"), detail: t("Defaults to EUR", "默认值为 EUR") },
    { id: "3", title: t("Switch traffic over", "切换流量") },
  ]

  return { tasks, requests, runs, planned }
}
const contents = { en: content((en) => en), zh: content((_, cn) => cn) }

function Console({ tasks: own, waiting: asked, steps, failing = false }: { tasks?: ConsoleTask[]; waiting?: ApprovalRequest[]; steps?: RunStep[]; failing?: boolean }) {
  const locale = useLocale()
  const t = (en: string, cn: string) => (locale === "zh" ? cn : en)
  const { tasks: sample, requests, runs, planned } = contents[locale]
  const tasks = own ?? sample
  const waiting = asked ?? requests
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
        title={t("Runs", "运行记录")}
        description={t("What is being worked on, and what needs you.", "正在进行的工作，以及需要你处理的事。")}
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

function Worst() {
  const zh = useLocale() === "zh"
  const long = zh ? "名字长得一行放不下".repeat(5) : "Pneumonoultramicroscopicsilicovolcanoconiosis"
  const url = `curl ${"https://example.com/".repeat(20)}`
  return (
    <Console
      tasks={Array.from({ length: 1000 }, (_, i) => ({ id: `t${i}`, title: i % 2 ? `${long}${long} ${i}` : zh ? `一个名字很长很长、怎么也说不完的任务，第 ${i} 个` : `A task with a very long name that keeps going, number ${i}`, detail: long, tone: "progress" as const, status: i ? (zh ? "进行中" : "Running") : long }))}
      waiting={[{ id: "w", title: `${long}${long}`, command: url, reason: long.repeat(3), risks: [long], scope: long }]}
      steps={Array.from({ length: 200 }, (_, i) => ({ id: `s${i}`, title: `${long} ${i}`, detail: long, status: i < 100 ? "done" : i === 100 ? "running" : "queued" }))}
    />
  )
}

function Empty() {
  return <Console tasks={[]} waiting={[]} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Console />,
  failing: () => <Console failing />,
  worst: () => <Worst />,
  empty: () => <Empty />,
}
