import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "page-console",
  title: { en: "Console page", zh: "控制台页" },
  summary: {
    en: "A page for watching work that is running: questions waiting for you on top, the tasks on the left, and the plan and run of the selected one. One column on phones.",
    zh: "盯着正在跑的事：等你回答的放最上面，左边一列任务，右边是选中任务的计划和运行记录。手机上排成一列。",
  },
  group: "page",
  requires: ["button", "card"],
  uses: ["approval-card", "data-view", "page-shell", "plan-review", "run-timeline", "status-tag"],
  npm: ["cn"],
  whenToUse: [{ en: "Agents, builds, imports: several long jobs that sometimes stop to ask.", zh: "agent、构建、导入：好几件耗时的事，中途会停下来问你。" }],
  whenNotToUse: [
    { en: "A history of finished jobs: use `page-list`.", zh: "看做完的历史记录：用 `page-list`。" },
    { en: "One job inside another page: put a `run-timeline` there.", zh: "别的页面里的一件事：直接放一个 `run-timeline`。" },
  ],
  usage: `import { PageConsole } from "@/components/holdfast-ui/page-console"

<PageConsole
  title="Runs"
  tasks={tasks}
  selected={id}
  onSelect={setId}
  approvals={{ requests, onDecide: (request, decision, note) => api.decide(request, decision, note) }}
  timeline={{ steps }}
/>`,
  props: [{
    of: "PageConsole",
    items: [
      { name: "title", type: "ReactNode", description: { en: "Page title.", zh: "页面标题。" } },
      { name: "description", type: "ReactNode", description: { en: "One line under it.", zh: "标题下面一句话。" } },
      { name: "actions", type: "ReactNode", description: { en: "The page’s buttons.", zh: "页面按钮。" } },
      { name: "tasks", type: "{ status, data, error?, attempt?, failedAt?, refreshing?, onRetry? }", description: { en: "The request for the tasks. Each is `{ id, title, detail?, tone, status }`.", zh: "任务列表的请求状态。每条是 `{ id, title, detail?, tone, status }`。" } },
      { name: "selected", type: "string", description: { en: "The id being looked at.", zh: "正在看的任务 id。" } },
      { name: "onSelect", type: "(id) => void", description: { en: "A task was picked.", zh: "点了某个任务。" } },
      { name: "approvals", type: "ApprovalListProps", description: { en: "Questions from every task.", zh: "所有任务里等批准的事。" } },
      { name: "plan", type: "PlanReviewProps", description: { en: "Plan of the selected task.", zh: "选中任务的计划。" } },
      { name: "timeline", type: "RunTimelineProps", description: { en: "Run of the selected task.", zh: "选中任务的运行记录。" } },
      { name: "empty", type: "ReactNode", description: { en: "Shown when there are no tasks.", zh: "没有任务时显示什么。" } },
      { name: "labels", type: "{ tasks }", description: { en: "Replace the list heading.", zh: "换掉列表标题。" } },
      { name: "className", type: "string", description: { en: "Added to the outer element.", zh: "加在最外层。" } },
    ],
  }],
  keyboard: [{ keys: "Tab, Enter", does: { en: "Moves through the questions, then the tasks, then the selected run.", zh: "依次走过待批准的事、任务列表、选中任务的内容。" } }],
  reducedMotion: { en: "Spinners stand still.", zh: "转圈图标停住不转。" },
  knobs: [],
  credits: [],
  changelog: [{ version: "0.2.0", date: "2026-12-23", note: { en: "New look: state and detail of a task share a line.", zh: "新外观：任务的状态和说明放在一行。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
