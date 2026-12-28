import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "page-dashboard",
  title: { en: "Dashboard page", zh: "仪表盘页" },
  summary: {
    en: "How is it going, and what needs me: a row of numbers read together, one large chart to mark a stretch in, a short list of what cannot wait, and the rows behind it all. One date range moves everything.",
    zh: "生意怎么样，哪里要我管：一排一起读的数字，一张能圈一段看合计的大图，一列等不了的事，和数字背后的每一行。换一次时间，整页一起变。",
  },
  group: "page",
  requires: ["button", "label", "skeleton", "switch"],
  uses: ["async-button", "data-grid", "data-view", "date-range", "page-shell", "segmented", "stat-tile", "status-tag", "trend-chart"],
  npm: ["cn", "lucide-react"],
  whenToUse: [{ en: "The page somebody opens every morning to see how things stand and what to do first.", zh: "每天早上打开、看一眼情况、决定先做什么的那一页。" }],
  whenNotToUse: [
    { en: "There is nothing to decide from it: a list does more. Use `page-list`.", zh: "看完没有什么要决定的：不如直接给列表，用 `page-list`。" },
    { en: "Work that is running and stops to ask: use `page-console`.", zh: "盯着正在跑、会停下来问你的事：用 `page-console`。" },
  ],
  usage: `import { useAsyncData } from "@/components/holdfast-ui/data-view"
import { PageDashboard, type DashboardFigures, type DashboardShare, type DashboardTask } from "@/components/holdfast-ui/page-dashboard"

interface Order { id: string; customer: string; amount: number }

const [range, setRange] = useState({ from: "2026-12-22", to: "2026-12-28" })
// Each part is a request of its own: one that fails leaves the others alone.
const figures = useAsyncData<DashboardFigures>((signal) => api.figures(range, signal), [range])
const tasks = useAsyncData<DashboardTask[]>((signal) => api.tasks(signal), [])
const shares = useAsyncData<DashboardShare[]>((signal) => api.shares(range, signal), [range])
const orders = useAsyncData<Order[]>((signal) => api.orders(range, signal), [range])

<PageDashboard<Order>
  title="Overview"
  range={range}
  onRangeChange={setRange}
  beforeLabel="the 7 days before"
  metrics={[{ key: "revenue", label: "Revenue", goodWhen: "up" }, { key: "orders", label: "Orders", goodWhen: "up" }]}
  figures={figures}
  tasks={tasks}
  shares={shares}
  sharesTitle="Where it comes from"
  table={{
    title: "Orders",
    rows: orders,
    rowKey: (order) => order.id,
    columns: [{ accessor: "customer", header: "Customer" }, { accessor: "amount", header: "Amount" }],
  }}
/>`,
  props: [
    {
      of: "PageDashboard",
      items: [
        { name: "title", type: "ReactNode", description: { en: "Page title.", zh: "页面标题。" } },
        { name: "description", type: "ReactNode", description: { en: "The answer in one sentence, with what it is compared with.", zh: "一句话的答案，写明跟什么比。" } },
        { name: "actions", type: "ReactNode", description: { en: "At the end of the title row.", zh: "标题行的末尾。" } },
        { name: "range", type: "{ from, to }", description: { en: "The days shown, `2026-12-22`.", zh: "看哪几天，`2026-12-22` 这样写。" } },
        { name: "onRangeChange", type: "(range) => void", description: { en: "Other days were picked. Load all parts again.", zh: "换了时间，把每一块都重新取一遍。" } },
        { name: "rangeOptions", type: "{ today?, min?, max?, presets? }", description: { en: "Passed to `date-range`.", zh: "传给 `date-range`。" } },
        { name: "beforeLabel", type: "string", description: { en: "What the days before are called. Without it nothing is compared.", zh: "上一段叫什么。不写就不对比。" } },
        { name: "compare", type: "boolean", default: "true", description: { en: "Whether the time before is shown.", zh: "是否显示上一段。" } },
        { name: "onCompareChange", type: "(compare) => void", description: { en: "Shows the switch for it.", zh: "传了就有对比开关。" } },
        { name: "metrics", type: "{ key, label, goodWhen?, format?, total? }[]", description: { en: "Two to four numbers. `total` says what several days make together when it is not their sum.", zh: "两到四个数。几天合起来不是相加时，用 `total` 写怎么算。" } },
        { name: "figures", type: "DashboardPart<{ dates, values, before? }>", description: { en: "The request for the numbers: a value for each metric and day.", zh: "数字的请求状态：每个数每天一个值。" } },
        { name: "onStretch", type: "(stretch | null) => void", description: { en: "Days were marked in the chart. Narrow the rows down to them.", zh: "图上圈了几天。把表格收窄到这几天。" } },
        { name: "tasks", type: "DashboardPart<DashboardTask[]>", description: { en: "What needs somebody, the most urgent first: `{ id, title, detail?, tone?, action?, link? }`.", zh: "要处理的事，最急的在前：`{ id, title, detail?, tone?, action?, link? }`。" } },
        { name: "shares", type: "DashboardPart<DashboardShare[]>", description: { en: "What the total is made of, split one way or several.", zh: "总数由什么组成，可以有几种分法。" } },
        { name: "sharesTitle", type: "string", description: { en: "Heading of the split.", zh: "分布的标题。" } },
        { name: "sharesFormat", type: "(value) => string", description: { en: "Writes its numbers.", zh: "怎么写里面的数。" } },
        { name: "picked", type: "string | null", description: { en: "The item the rows are narrowed down to, `share key:item key`.", zh: "表格现在只看哪一项，`分法:项`。" } },
        { name: "onPick", type: "(picked) => void", description: { en: "Makes the items pressable.", zh: "传了，每一项就能点。" } },
        { name: "table", type: "{ title, note?, toolbar?, rows, columns, rowKey, … }", description: { en: "The rows behind the numbers. Everything else goes to `data-grid`.", zh: "数字背后的每一行。其余参数传给 `data-grid`。" } },
        { name: "empty", type: "ReactNode", description: { en: "In the chart’s place for a new account.", zh: "新账号还没有数据时，放在图的位置。" } },
        { name: "labels", type: "{ tasks, clear, hint, … }", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
        { name: "className", type: "string", description: { en: "Added to the outer element.", zh: "加在最外层。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "← →", does: { en: "In a number or the chart, reads day by day. All numbers follow.", zh: "在数字或图上逐天看，一排数字一起走。" } },
    { keys: "Shift + ← →", does: { en: "In the chart, marks days and adds them up. Escape lets go.", zh: "在图上圈几天看合计，按 Esc 放开。" } },
    { keys: "Enter", does: { en: "On a task, does it. The keyboard moves on to the next one.", zh: "在一件事上按它就办掉，焦点到下一件。" } },
  ],
  reducedMotion: { en: "Lines, digits and finished tasks change at once.", zh: "线、数字和办完的事都直接到位。" },
  knobs: [
    { prop: "rows", kind: "choice", options: ["ready", "failed"], default: "ready", label: { en: "Table", zh: "表格" } },
    { prop: "delay", kind: "range", min: 0, max: 4000, step: 200, unit: "ms", default: 260, label: { en: "Loading takes", zh: "加载耗时" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
