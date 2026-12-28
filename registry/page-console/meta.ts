import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "page-console",
  title: { en: "Console page", zh: "控制台页" },
  summary: {
    en: "A workbench for work that is running: the tasks on the left with those waiting for you first, what is being done in the middle with a box to write into, and what needs your answer on the right. Two columns and one on smaller screens.",
    zh: "盯着正在跑的事：左边一列任务，等你的排最前；中间是正在做的过程，底下能插话；右边是等你批的。屏幕小时并成两栏、一栏。",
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
import { PromptBox } from "@/components/holdfast-ui/prompt-box"
import { ToolCalls } from "@/components/holdfast-ui/tool-call"

// Inside a PageShell with width="bleed".
<PageConsole
  layout="bench"
  title="Runs"
  tasks={tasks}
  selected={id}
  onSelect={setId}
  approvals={{ requests, onDecide: (request, decision, note) => api.decide(request, decision, note) }}
  timeline={{ steps }}
  prompt={<PromptBox onSend={(message) => api.send(id, message)} />}
>
  <ToolCalls calls={calls} />
</PageConsole>`,
  props: [{
    of: "PageConsole",
    items: [
      { name: "title", type: "ReactNode", description: { en: "Page title.", zh: "页面标题。" } },
      { name: "description", type: "ReactNode", description: { en: "One line under it.", zh: "标题下面一句话。" } },
      { name: "actions", type: "ReactNode", description: { en: "The page’s buttons.", zh: "页面按钮。" } },
      { name: "layout", type: '"page" | "bench"', default: '"page"', description: { en: "`page` is one column that scrolls. `bench` fills the window, and every column scrolls by itself: use it in a `page-shell` with `width=\"bleed\"`.", zh: "`page` 是一页往下滚。`bench` 占满窗口，每一栏自己滚：放在 `width=\"bleed\"` 的 `page-shell` 里用。" } },
      { name: "tasks", type: "{ status, data, error?, attempt?, failedAt?, refreshing?, onRetry? }", description: { en: "The request for the tasks. Each is `{ id, title, detail?, tone, status, group? }`; the same `group` stands under one heading.", zh: "任务列表的请求状态。每条是 `{ id, title, detail?, tone, status, group? }`，`group` 相同的归在一个小标题下。" } },
      { name: "selected", type: "string", description: { en: "The id being looked at.", zh: "正在看的任务 id。" } },
      { name: "onSelect", type: "(id) => void", description: { en: "A task was picked.", zh: "点了某个任务。" } },
      { name: "approvals", type: "ApprovalListProps", description: { en: "What waits for approval: that of the selected task, or that of every task if each says which one it belongs to.", zh: "等批准的事：选中那个任务的，或所有任务的（这时每条要写明是哪个任务的）。" } },
      { name: "plan", type: "PlanReviewProps", description: { en: "Plan of the selected task.", zh: "选中任务的计划。" } },
      { name: "questions", type: "ReactNode", description: { en: "More that waits for an answer, for example a `question-card`.", zh: "别的等你回答的，比如 `question-card`。" } },
      { name: "timeline", type: "RunTimelineProps", description: { en: "Run of the selected task.", zh: "选中任务的运行记录。" } },
      { name: "children", type: "ReactNode", description: { en: "The work itself: messages, `tool-call`, `answer-stream`.", zh: "过程本身：消息、`tool-call`、`answer-stream`。" } },
      { name: "prompt", type: "ReactNode", description: { en: "Stays at the bottom of the work: a `prompt-box`.", zh: "一直停在过程底下：放 `prompt-box`。" } },
      { name: "aside", type: "ReactNode", description: { en: "Below the questions, for example how full the context is. Only where there are three columns.", zh: "等你批的下面，比如上下文用量。只有三栏时才显示。" } },
      { name: "empty", type: "ReactNode", description: { en: "Shown when there are no tasks.", zh: "没有任务时显示什么。" } },
      { name: "labels", type: "{ tasks }", description: { en: "Replace the list heading.", zh: "换掉列表标题。" } },
      { name: "className", type: "string", description: { en: "Added to the outer element.", zh: "加在最外层。" } },
    ],
  }],
  keyboard: [{ keys: "Tab, Enter", does: { en: "Moves through the questions, then the tasks, then the selected run.", zh: "依次走过待批准的事、任务列表、选中任务的内容。" } }],
  reducedMotion: { en: "Spinners stand still.", zh: "转圈图标停住不转。" },
  knobs: [],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "`layout=\"bench\"`: three columns that fill the window, with room for the story of a task, a box to write into and questions. Tasks can be grouped. The page from before stays the default.", zh: "加了 `layout=\"bench\"`：三栏占满窗口，能放任务的过程、输入框和要回答的问题。任务可以分组。原来的样子还是默认。" } }, { version: "0.2.0", date: "2026-12-23", note: { en: "New look: state and detail of a task share a line.", zh: "新外观：任务的状态和说明放在一行。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
