import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "plan-review",
  title: { en: "Plan review", zh: "计划审批" },
  summary: {
    en: "A plan you approve or skip step by step before it runs. The run button says why it is unavailable, and while it runs the total stays at the number you approved.",
    zh: "计划先逐条批准或跳过，再运行。运行按钮点不了的时候写明为什么；运行中总数固定是你批准的那几步。",
  },
  group: "agent",
  requires: ["badge", "button", "card"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "An agent proposes several steps and a person should choose which of them run.", zh: "agent 提出好几步，要人挑哪些能跑。" },
  ],
  whenNotToUse: [
    { en: "One action. Use `approval-card`.", zh: "只有一个动作，用 `approval-card`。" },
    { en: "Nothing to decide, only to watch. Use `run-timeline`.", zh: "没什么要决定、只看进度，用 `run-timeline`。" },
  ],
  usage: `import { PlanReview } from "@/components/holdfast-ui/plan-review"

<PlanReview steps={plan.steps} running={plan.running} onRun={(ids) => agent.run(ids)} />`,
  props: [{
    of: "PlanReview",
    items: [
      { name: "steps", type: "{ id, title, detail?, status? }[]", description: { en: "`status` is queued, running, done or failed, read while it runs.", zh: "`status` 有 queued、running、done、failed，运行时读它。" } },
      { name: "decisions", type: 'Record<string, "approved" | "skipped">', description: { en: "Set this to hold the decisions yourself. A missing id is undecided.", zh: "自己保存决定时传。里面没有的就是没表态。" } },
      { name: "defaultDecisions", type: "PlanDecisions", default: "{}", description: { en: "Starting decisions when you do not hold them.", zh: "不自己保存时的初始决定。" } },
      { name: "onDecisionsChange", type: "(decisions) => void", description: { en: "Called on every change.", zh: "每改一次调用一次。" } },
      { name: "running", type: "boolean", default: "false", description: { en: "The approved steps are being carried out.", zh: "批准的步骤正在执行。" } },
      { name: "onRun", type: "(approvedIds: string[]) => unknown", description: { en: "Set `running` here. If it returns a promise, further presses wait for it, and a rejection is shown with its message.", zh: "在这里把 `running` 设上。返回 promise 时，它结束前再按无效；如果失败，会显示原因。" } },
      { name: "title", type: "string", default: '"Plan"', description: { en: "Heading of the card.", zh: "卡片标题。" } },
      { name: "labels", type: "Partial<labels>", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "className", type: "string", description: { en: "Classes for the card.", zh: "给卡片加类名。" } },
    ],
  }],
  keyboard: [
    { keys: "↑ ↓", does: { en: "Same button on the previous or next step.", zh: "跳到上一步、下一步的同一个按钮。" } },
    { keys: "Tab", does: { en: "Through every button. There are no single-letter shortcuts.", zh: "依次到每个按钮。没有单字母快捷键。" } },
    { keys: "Enter / Space", does: { en: "Decides; press the same choice again to take it back.", zh: "表态；同一个选项再按一次就撤回。" } },
  ],
  reducedMotion: { en: "Choices, ticks and the bar change at once.", zh: "选择、勾和进度条直接到位。" },
  knobs: [{ prop: "speed", kind: "range", min: 300, max: 3000, step: 300, unit: "ms", default: 900, label: { en: "Time per step", zh: "每步耗时" } }],
  credits: [{ name: "Inspora: agent plan", url: "https://www.inspora.design", note: { en: "Approve or skip each step, then run.", zh: "逐步批准或跳过，再运行。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "The choice slides under your finger, a skipped step is struck out, and approving the rest runs down the list.", zh: "选中的底块跟着手滑，跳过的划一条线，「其余全部批准」顺着列表一路打勾。" } }, { version: "0.2.0", date: "2026-12-23", note: {en: "New look: approve and skip are one switch. A fast second press can no longer start a plan twice.", zh: "新外观：批准和跳过合成一个开关。 手快多点一下，不会再启动两次。"} }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
