const t=`import * as React from "react"
import { DatabaseIcon, FileTextIcon, PlusIcon, SearchIcon, TerminalIcon } from "lucide-react"

import { Button } from "@/registry/base-nova/ui/button"
import { AnswerStream, type AnswerStatus } from "@/registry/base-nova/components/holdfast-ui/answer-stream"
import type { ApprovalRequest } from "@/registry/base-nova/components/holdfast-ui/approval-card"
import { ContextPanel } from "@/registry/base-nova/components/holdfast-ui/context-meter"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { PageConsole, type ConsoleTask } from "@/registry/base-nova/components/holdfast-ui/page-console"
import type { PlanDecisions, PlanStep } from "@/registry/base-nova/components/holdfast-ui/plan-review"
import { PromptBox } from "@/registry/base-nova/components/holdfast-ui/prompt-box"
import { QuestionCard, type Question } from "@/registry/base-nova/components/holdfast-ui/question-card"
import type { RunStep } from "@/registry/base-nova/components/holdfast-ui/run-timeline"
import { ToolCalls, type ToolCall } from "@/registry/base-nova/components/holdfast-ui/tool-call"

import { Frame, useMissing } from "../page-shell/demo"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** What waits for approval, and the task it belongs to. */
type Request = ApprovalRequest & { task?: string }

/** The sample data in one language. */
function content(t: (en: string, cn: string) => string) {
  const [mine, going, over] = [t("Waiting for you", "等你处理"), t("Running", "进行中"), t("Finished", "已结束")]
  const tasks: ConsoleTask[] = [
    { id: "deploy", title: t("Ship the new checkout", "上线新版结算页"), detail: t("since 14:02", "14:02 起"), tone: "warning", status: t("Approve", "等批准"), group: mine },
    { id: "help", title: t("Translate the help centre", "翻译帮助中心"), detail: t("since 13:48", "13:48 起"), tone: "warning", status: t("Answer", "等回答"), group: mine },
    { id: "tests", title: t("Fix the flaky tests", "修复不稳定的测试"), detail: t("Step 3 of 4", "第 3 步，共 4 步"), tone: "progress", status: t("Running", "进行中"), group: going },
    { id: "notes", title: t("Write the release notes", "撰写发布说明"), detail: t("12 min ago", "12 分钟前"), tone: "success", status: t("Done", "已完成"), group: over },
    { id: "images", title: t("Shrink the product images", "压缩商品图片"), detail: "11:40", tone: "danger", status: t("Failed", "失败"), group: over },
    { id: "backup", title: t("Try out the backup", "演练一次备份恢复"), detail: t("yesterday", "昨天"), tone: "success", status: t("Done", "已完成"), group: over },
  ]

  const requests: Request[] = [
    { id: "migrate", task: "deploy", title: t("Run the database migration", "执行数据库迁移"), command: "npm run db:migrate -- --env production", reason: t("For the task “Ship the new checkout”: it needs the orders.currency column.", "「上线新版结算页」这个任务要用：新版需要 orders.currency 字段。"), risks: [t("Writes to the production database", "会写入生产数据库")], scope: t("database migrations", "数据库迁移") },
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
    help: [
      { id: "a", title: t("Collect the 42 articles", "收集 42 篇文章"), detail: t("18,300 words", "1.83 万字"), status: "done" },
      { id: "b", title: t("Settle the terms", "定下术语"), status: "waiting" },
      { id: "c", title: t("Translate and check the links", "翻译并检查链接"), status: "queued" },
    ],
    backup: [{ id: "a", title: t("Restore into an empty database", "恢复到空数据库"), detail: t("6 min", "6 分钟"), status: "done" }, { id: "b", title: t("Compare the counts", "核对数量"), detail: t("all the same", "全部一致"), status: "done" }],
    notes: [{ id: "a", title: t("Read the merged changes", "阅读已合并的改动"), status: "done" }, { id: "b", title: t("Draft the notes", "起草说明"), status: "done" }],
    images: [{ id: "a", title: t("Resize 1,284 images", "缩放 1,284 张图片"), detail: t("806 done, then the disk was full", "做完 806 张，磁盘满了"), status: "failed" }],
  }

  const planned: PlanStep[] = [
    { id: "1", title: t("Clear old build files", "清掉旧的构建文件"), detail: t("Frees 6 GB", "腾出 6 GB") },
    { id: "2", title: t("Resize 239 images", "缩放 239 张"), detail: t("First half of the 478 left", "剩下 478 张的前一半") },
    { id: "3", title: t("Resize the other 239", "缩放另外 239 张") },
  ]

  const minute = 60_000
  /** What was asked, what was done about it, and what came out: the story of each task. */
  const stories: Record<string, { ask: string; calls: ToolCall[]; answer: string }> = {
    deploy: {
      ask: t("Put the new checkout online. Run the tests first, and stop before anything touches the orders.", "把新版结算页上线。先跑测试，动到订单数据之前停下来问我。"),
      calls: [
        { id: "1", tool: "read_files", icon: <FileTextIcon aria-hidden />, summary: t("Read 6 files of the checkout", "读了结算页的 6 个文件"), startedAt: 0, endedAt: 1200, state: "done", output: { files: 6 } },
        { id: "2", tool: "run_command", icon: <TerminalIcon aria-hidden />, summary: t("Ran the tests, 318 passed", "跑了测试，318 项通过"), startedAt: 1200, endedAt: 43_000, state: "done", input: { command: "npm test" }, output: { passed: 318, failed: 0 } },
        { id: "3", tool: "query_database", icon: <DatabaseIcon aria-hidden />, summary: t("Looked at the orders table", "看了订单表的结构"), startedAt: 38_000, endedAt: 44_500, state: "done", output: { rows: 13_460, missing: ["currency"] } },
      ],
      answer: t("The build is ready and the tests pass. The new page writes a currency, and \`orders\` has no column for it yet. I prepared a migration that adds it with **EUR** for the 13,460 orders that are there.\\n\\nIt writes to the production database, so it waits for you on the right.", "构建好了，测试也都通过。新页面会写入币种，但 \`orders\` 表还没有这一列。我准备了一次迁移来补上，现有的 13,460 笔订单默认记为 **EUR**。\\n\\n它会写入生产数据库，所以停在这里，等你在右边批准。"),
    },
    help: {
      ask: t("Translate the help centre into German.", "把帮助中心翻译成德语。"),
      calls: [{ id: "1", tool: "search", icon: <SearchIcon aria-hidden />, summary: t("Found 42 articles and 31 terms", "找到 42 篇文章、31 个术语"), startedAt: 0, endedAt: 8400, state: "done", output: { articles: 42, terms: 31 } }],
      answer: t("Two ways of addressing readers are mixed in the old translations. Settle that once, and I use it in all 42 articles.", "旧译文里混用了两种称呼读者的方式。先定下来一种，42 篇都照它来。"),
    },
    tests: {
      ask: t("Four tests fail now and then. Find out why and fix them.", "有四个测试时好时坏，找出原因修好。"),
      calls: [
        { id: "1", tool: "run_command", icon: <TerminalIcon aria-hidden />, summary: t("Ran the tests twenty times", "把测试跑了二十遍"), startedAt: 0, endedAt: 4 * minute, state: "done", output: { flaky: ["cart", "coupon", "address", "receipt"] } },
        { id: "2", tool: "edit_file", icon: <FileTextIcon aria-hidden />, summary: t("Changed cart.test.ts and coupon.test.ts", "改了 cart.test.ts 和 coupon.test.ts"), startedAt: 4 * minute, endedAt: 5 * minute, state: "done", output: { lines: 14 } },
      ],
      answer: t("All four wait a fixed 500 ms for the price. On a busy machine that is too short. Two of them now wait for the price itself; two are left.", "四个测试都固定等 500 毫秒才看价格，机器忙的时候不够。已经有两个改成等价格出现，还剩两个。"),
    },
    notes: { ask: t("Write the release notes for 4.2.", "写 4.2 的发布说明。"), calls: [{ id: "1", tool: "read_changes", icon: <FileTextIcon aria-hidden />, summary: t("Read 23 merged changes", "读了 23 项已合并的改动"), startedAt: 0, endedAt: 5200, state: "done" }], answer: t("The notes are in \`CHANGELOG.md\`: three things people will notice, and nine fixes.", "说明写进了 \`CHANGELOG.md\`：三处大家会注意到的变化，九处修复。") },
    images: { ask: t("Make the product images smaller.", "把商品图片压小。"), calls: [{ id: "1", tool: "run_command", icon: <TerminalIcon aria-hidden />, summary: t("Resized 806 of 1,284 images", "缩放了 1,284 张里的 806 张"), startedAt: 0, endedAt: 2 * minute, state: "failed", error: t("No space left on the build machine.", "构建机器的磁盘满了。") }], answer: t("The disk filled up after 806 images. They are kept. The plan clears some room and does the other 478 in two halves.", "处理到第 806 张时磁盘满了，已完成的都保留着。计划是先腾出空间，剩下 478 张分两批跑。") },
    backup: { ask: t("Check that last night’s backup can be restored.", "看看昨晚的备份能不能恢复。"), calls: [{ id: "1", tool: "run_command", icon: <DatabaseIcon aria-hidden />, summary: t("Restored 13,460 orders in 6 minutes", "6 分钟恢复了 13,460 笔订单"), startedAt: 0, endedAt: 6 * minute, state: "done" }], answer: t("It can. All tables have the same number of rows as the original.", "可以。每张表的行数都和原库一致。") },
  }
  const questions: Question[] = [{ id: "address", ask: t("How should readers be addressed?", "怎么称呼读者？"), options: [
    { value: "du", label: "Du", detail: t("As in 30 of the 42 articles", "42 篇里有 30 篇这样写"), recommended: t("Fits the way you write in English.", "和你们英文的语气一致。") },
    { value: "sie", label: "Sie", detail: t("As on the pages for companies", "企业客户的页面这样写") },
  ], other: true }]
  const said = t("I will do that next, and stop again before it goes online.", "好，接下来就做，上线前会再停下来问你。")

  /** What a task looks like once it goes on, is done, or was turned down. */
  const now = {
    going: { tone: "progress", status: t("Running", "进行中"), group: going },
    done: { tone: "success", status: t("Done", "已完成"), group: over },
    stopped: { tone: "neutral", status: t("Stopped", "已停下"), group: over },
  } satisfies Record<string, Partial<ConsoleTask>>
  const after = {
    done: t("The migration is through: all 13,460 orders have a currency, and the traffic goes to the new checkout.", "迁移跑完了，13,460 笔订单都有了币种，流量已经切到新版结算页。"),
    stopped: t("Then I leave the database as it is. The new checkout is built, and stays offline.", "好，数据库没有动。新版已经构建好，先不上线。"),
  }

  return { tasks, requests, runs, planned, stories, questions, said, now, after }
}
const contents = { en: content((en) => en), zh: content((_, cn) => cn) }

/** What a person wrote. */
const Asked = ({ children }: { children: React.ReactNode }) => <p className="ms-auto max-w-[85%] rounded-2xl rounded-ee-md bg-secondary px-4 py-2.5 text-sm text-pretty wrap-anywhere">{children}</p>

interface Turn { ask: string; answer: string; status: AnswerStatus }

function Console({ tasks: own, waiting: asked, steps, failing = false, layout = "bench" }: { tasks?: ConsoleTask[]; waiting?: Request[]; steps?: RunStep[]; failing?: boolean; layout?: "page" | "bench" }) {
  const locale = useLocale()
  const t = (en: string, cn: string) => (locale === "zh" ? cn : en)
  const { tasks: sample, requests, runs, planned, stories, questions, said, now, after } = contents[locale]
  const tasks = own ?? sample, missing = useMissing()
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
  // How far the deployment is once it was approved: 0 waits, 1 migrates, 2 moves the traffic, 3 is done. -1: turned down.
  const [stage, setStage] = React.useState(0), [settled, setSettled] = React.useState<string[]>([])
  const [answered, setAnswered] = React.useState(false)
  const [turns, setTurns] = React.useState<Record<string, Turn[]>>({})
  const [parts, setParts] = React.useState([
    { id: "files", label: t("Files", "文件"), tokens: 58_000 },
    { id: "talk", label: t("This conversation", "这次对话"), tokens: 24_000, compacts: true },
    { id: "tools", label: t("Tool results", "工具结果"), tokens: 31_000, compacts: true },
    { id: "rules", label: t("Instructions", "说明"), tokens: 6_000, fixed: true },
  ])
  const talk = turns[selected] ?? [], last = talk.at(-1), writing = last?.status === "thinking" || last?.status === "writing"
  const change = (id: string, turn: Partial<Turn>) => setTurns((all) => ({ ...all, [id]: (all[id] ?? []).map((one, i, list) => (i === list.length - 1 ? { ...one, ...turn } : one)) }))
  // The answer is written a few letters at a time, like one that comes over the line.
  React.useEffect(() => {
    if (!last || !writing) return
    const timer = setTimeout(() => {
      const answer = said.slice(0, last.answer.length + 3)
      change(selected, { answer, status: answer === said ? "done" : "writing" })
    }, last.status === "thinking" ? 700 : 30)
    return () => clearTimeout(timer)
  })
  const running = approved.length > 0 && ran < approved.length

  React.useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setRan((n) => n + 1), 500)
    return () => clearTimeout(timer)
  }, [running, ran])

  React.useEffect(() => {
    if (stage < 1 || stage > 2) return
    const timer = setTimeout(() => setStage(stage + 1), 1600)
    return () => clearTimeout(timer)
  }, [stage])

  // One place decides how a task is doing. Its tag, its row, the groups and the number in the sidebar follow.
  const doing = (task: ConsoleTask): ConsoleTask => {
    if (own) return task
    if (task.id === "deploy" && stage) return { ...task, ...now[stage < 0 ? "stopped" : stage > 2 ? "done" : "going"], detail: stage < 0 ? t("you said no", "你没批准") : stage > 2 ? t("just now", "刚刚") : t(\`Step \${stage + 2} of 4\`, \`第 \${stage + 2} 步，共 4 步\`) }
    if (task.id === "help" && answered) return { ...task, ...now.going, detail: t("Step 3 of 3", "第 3 步，共 3 步") }
    if (task.id === "images" && approved.length) return { ...task, ...now[running ? "going" : "done"], detail: running ? t(\`Step \${ran + 1} of \${approved.length}\`, \`第 \${ran + 1} 步，共 \${approved.length} 步\`) : t("just now", "刚刚") }
    return task
  }
  const doneOf = (id: string): RunStep[] => {
    const list = steps ?? runs[id] ?? [], set = (states: RunStep["status"][]) => list.map((step, i) => ({ ...step, status: states[i] ?? step.status }))
    if (id === "deploy" && stage) return set(stage < 0 ? ["done", "done", "skipped", "skipped"] : ["done", "done", stage > 1 ? "done" : "running", stage > 2 ? "done" : stage > 1 ? "running" : "queued"])
    if (id === "help" && answered) return set(["done", "done", "running"])
    if (id === "images" && approved.length) return [...list, ...planned.filter((step) => approved.includes(step.id)).map((step): RunStep => { const at = approved.indexOf(step.id); return { id: \`p\${step.id}\`, title: step.title, status: at < ran ? "done" : at === ran ? "running" : "queued" } })]
    return list
  }
  const order = [...new Set(tasks.map((task) => task.group))]
  const list = request.data?.map(doing).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group))
  const current = list?.find((task) => task.id === selected), open = list?.filter((task) => task.tone === "warning").length
  // Only what belongs to the task that is looked at. An answer stays in sight until somebody goes on to another one.
  const waiting = (asked ?? requests).filter((one) => (!one.task || one.task === selected) && !settled.includes(one.id))

  return (
    <Frame at="#/runs" waiting={own ? undefined : open} width={layout === "bench" ? "bleed" : "list"} trail={layout === "bench" && current ? [{ label: t("Runs", "运行记录") }, { label: current.title }] : undefined}>
      <PageConsole
        layout={layout}
        {...(layout === "bench" && {
          actions: <Button variant="outline" size="sm" className="pointer-coarse:min-h-11" onClick={missing}><PlusIcon aria-hidden />{t("New task", "新任务")}</Button>,
          questions: current?.id === "help" && !answered ? <QuestionCard key="help" questions={questions} onAnswer={async () => { await wait(300); setAnswered(true) }} /> : undefined,
          aside: tasks.length ? <ContextPanel total={200_000} compactAt={160_000} parts={parts} onRemove={(id) => setParts((all) => all.filter((part) => part.id !== id))} /> : undefined,
          prompt: tasks.length ? (
            <PromptBox
              label={t("Message to the agent", "给 agent 的话")}
              placeholder={t("Add something, or change course", "补充一句，或者换个方向")}
              files={false}
              busy={writing}
              onStop={() => change(selected, { status: "stopped" })}
              onSend={({ text }) => setTurns((all) => ({ ...all, [selected]: [...(all[selected] ?? []), { ask: text, answer: "", status: "thinking" }] }))}
              mentions={[{ value: "checkout", hint: t("Page", "页面") }, { value: "orders", hint: t("Table", "数据表") }]}
            />
          ) : undefined,
        })}
        title={t("Runs", "运行记录")}
        description={layout === "page" ? t("What is being worked on, and what needs you.", "正在进行的工作，以及需要你处理的事。") : undefined}
        tasks={{ ...request, data: list }}
        selected={selected}
        onSelect={(id) => {
          setSelected(id)
          setSettled(answers.map((one) => one.split(":")[0]!))
        }}
        approvals={layout === "page" && !waiting.length ? undefined : {
          requests: waiting,
          // Others may still wait, in their own tasks.
          labels: { nothing: t("Nothing else to approve in this task.", "这个任务没有别的要批了。") },
          onDecide: async (id, decision) => {
            await wait(200)
            setAnswers((all) => [...all, \`\${id}:\${decision}\`])
            if (id === "migrate") setStage(decision === "deny" ? -1 : 1)
          },
        }}
        plan={
          current?.id === "images"
            ? {
                title: t("Plan for the rest", "剩下的怎么做"),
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
        timeline={current ? { title: current.title, steps: doneOf(current.id), paused, onPause: () => setPaused(true), onResume: () => setPaused(false), ...(layout === "bench" && { title: t("Progress", "进度"), maxHeight: 260 }) } : undefined}
      >
        {layout === "bench" && current && stories[current.id] && (
          <React.Fragment key={current.id}>
            <Asked>{stories[current.id]!.ask}</Asked>
            <ToolCalls calls={stories[current.id]!.calls} defaultOpen />
            <AnswerStream text={stories[current.id]!.answer} status="done" />
            {current.id === "deploy" && (stage < 0 || stage > 2) && <AnswerStream text={after[stage < 0 ? "stopped" : "done"]} status="done" />}
            {talk.map((turn, i) => <React.Fragment key={i}><Asked>{turn.ask}</Asked><AnswerStream text={turn.answer} status={turn.status} /></React.Fragment>)}
          </React.Fragment>
        )}
      </PageConsole>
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
  const url = \`curl \${"https://example.com/".repeat(20)}\`
  return (
    <Console
      tasks={Array.from({ length: 1000 }, (_, i) => ({ id: \`t\${i}\`, title: i % 2 ? \`\${long}\${long} \${i}\` : zh ? \`一个名字很长很长、怎么也说不完的任务，第 \${i} 个\` : \`A task with a very long name that keeps going, number \${i}\`, detail: long, tone: "progress" as const, status: i ? (zh ? "进行中" : "Running") : long }))}
      waiting={[{ id: "w", title: \`\${long}\${long}\`, command: url, reason: long.repeat(3), risks: [long], scope: long }]}
      steps={Array.from({ length: 200 }, (_, i) => ({ id: \`s\${i}\`, title: \`\${long} \${i}\`, detail: long, status: i < 100 ? "done" : i === 100 ? "running" : "queued" }))}
    />
  )
}

function Empty() {
  return <Console tasks={[]} waiting={[]} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Console />,
  page: () => <Console layout="page" />,
  failing: () => <Console failing />,
  worst: () => <Worst />,
  empty: () => <Empty />,
}
`;export{t as default};
