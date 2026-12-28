import type { Meta } from "../lib/meta"

const shared: Meta["props"][number]["items"] = [
  { name: "label", type: "string", description: { en: "Says what the dates are for. Not drawn, but read out before them.", zh: "说明这段日期是做什么用的。不画出来，读屏念的名字。" } },
  { name: "mode", type: '"range" | "single"', default: '"range"', description: { en: "`single` picks one day: `from` and `to` are the same.", zh: "`single` 只选一天，`from` 和 `to` 相同。" } },
  { name: "value", type: "{ from: string; to: string } | null", description: { en: "The range, when you keep it yourself. Both days belong to it, written as `2026-12-24`. A time behind it is left out, and what is no date counts as `null`.", zh: "自己管理区间时传。两头的日子都算在内，写成 `2026-12-24`。后面带的时间会忽略，不是日期的当作 `null`。" } },
  { name: "defaultValue", type: "{ from: string; to: string } | null", default: "null", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始区间。" } },
  { name: "onValueChange", type: "(value) => void", description: { en: "On every change, also in the middle of a drag.", zh: "每次变化都调用，拖动途中也算。" } },
  { name: "onValueCommitted", type: "(value) => void", description: { en: "Once, when both ends are placed, with what `value` has become by then. Load or save here.", zh: "两头都定下来时调用一次，给的是那时的 `value`。在这里加载或保存。" } },
  { name: "today", type: "string", default: "the visitor's own day", description: { en: "The day that is marked, and that the common ranges count from.", zh: "被标记的今天，常用区间也从它算起。" } },
  { name: "min", type: "string", description: { en: "The first day that can be picked.", zh: "最早能选哪天。" } },
  { name: "max", type: "string", description: { en: "The last day that can be picked.", zh: "最晚能选哪天。" } },
  { name: "isDisabled", type: "(day: string) => boolean", description: { en: "Days that cannot be an end. A range may still reach across them.", zh: "不能当两头的日子；区间仍然可以跨过它们。" } },
  { name: "weekStartsOn", type: "0 | 1", default: "1", description: { en: "0 is Sunday, 1 is Monday.", zh: "0 从周日开始，1 从周一开始。" } },
  { name: "presets", type: "{ label: string; range: (today) => value }[]", description: { en: "Replaces the common ranges. `[]` leaves them out.", zh: "换掉常用区间，传 `[]` 就不显示。" } },
  { name: "months", type: "1 | 2", description: { en: "How many months side by side. Left out, it follows the room there is.", zh: "并排几个月。不传就看地方有多宽。" } },
  { name: "name", type: "string", description: { en: "Sends both days with a form under this one name, the first one first: `data.getAll(name)`. With `single` it is one.", zh: "随表单提交：两天都用这个字段名，先开始后结束，用 `data.getAll(name)` 取。`single` 时只有一个。" } },
  { name: "labels", type: "Partial<typeof dateRangeLabels.en>", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
  { name: "className", type: "string", description: { en: "For the outer element.", zh: "加在最外层。" } },
]

export const meta: Meta = {
  name: "date-range",
  title: { en: "Date range", zh: "日期区间" },
  summary: {
    en: "A calendar in which the range is one ribbon running through the weeks. Click twice, drag across the days, take hold of an end, pick a common range, or type the dates.",
    zh: "选中的区间是一条连着跑过各周的带子。点两下、直接拖、抓住一头改、点常用区间，或者打字，都能选。",
  },
  group: "enter",
  requires: ["button", "input", "popover"],
  uses: ["adaptive-dialog"],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Filtering a report or a list by time.", zh: "按时间筛选报表或列表。" },
    { en: "Bookings and time off, where some days cannot be chosen.", zh: "预订、请假，有些日子不能选。" },
    { en: "`DateRangeCalendar` puts the same calendar into the page, without a popup.", zh: "想让日历直接摆在页面里，用 `DateRangeCalendar`。" },
  ],
  whenNotToUse: [
    { en: "A date everybody knows by heart, such as a birthday. Three plain fields are quicker.", zh: "生日这种背得出来的日期，直接用输入框更快。" },
    { en: "Only a handful of fixed periods and nothing in between. Use `segmented`.", zh: "只有几个固定时段、不需要自选，用 `segmented`。" },
  ],
  usage: `import { DateRange } from "@/components/holdfast-ui/date-range"

<DateRange label="Orders from" defaultValue={{ from: "2026-12-01", to: "2026-12-24" }} onValueCommitted={load} />`,
  props: [
    { of: "DateRange", items: [
      ...shared,
      { name: "disabled", type: "boolean", default: "false", description: { en: "Cannot be opened or typed into, and is not sent with a form.", zh: "不能打开，不能打字，也不随表单提交。" } },
      { name: "id", type: "string", description: { en: "For the first date, so that a label can point to it. `form-row` sets it.", zh: "加在第一个日期上，给外面的标签用，`form-row` 会自动传。" } },
      { name: "aria-label", type: "string", description: { en: "The same as `label`.", zh: "和 `label` 一样。" } },
      { name: "aria-describedby", type: "string", description: { en: "The id of a hint or an error. `form-row` sets it.", zh: "说明或报错的元素 id，`form-row` 会自动传。" } },
      { name: "aria-invalid", type: "boolean", description: { en: "Marks the dates as wrong. `form-row` sets it.", zh: "标记日期有错，`form-row` 会自动传。" } },
      { name: "aria-required", type: "boolean", description: { en: "Says that the dates are needed. `form-row` sets it.", zh: "说明必填，`form-row` 会自动传。" } },
    ] },
    { of: "DateRangeCalendar", items: shared },
  ],
  keyboard: [
    { keys: "← → ↑ ↓", does: { en: "One day, or one week. In a date field, ↑ ↓ move it by a day, and the other date along with it when it is in the way.", zh: "移动一天或一周。在日期框里，↑ ↓ 改一天，碰到另一头就推着它走。" } },
    { keys: "Home / End", does: { en: "To the start or the end of the week.", zh: "到这一周的开头或末尾。" } },
    { keys: "Page Up / Page Down", does: { en: "One month. With Shift, one year.", zh: "翻一个月，按住 Shift 翻一年。" } },
    { keys: "Enter / Space", does: { en: "Places one end, then the other.", zh: "先定一头，再定另一头。" } },
    { keys: "Escape", does: { en: "During a drag, or with one end placed: back to the range before.", zh: "拖动中或只定了一头时：回到原来的区间。" } },
  ],
  reducedMotion: { en: "The ribbon, the months and the digits change at once.", zh: "带子、月份和数字直接变，不滑动。" },
  knobs: [
    { prop: "mode", kind: "choice", options: ["range", "single"], default: "range", label: { en: "Mode", zh: "选几天" } },
    { prop: "weekStartsOn", kind: "choice", options: ["1", "0"], default: "1", label: { en: "Week starts on (0 is Sunday)", zh: "一周从哪天开始（0 是周日）" } },
    { prop: "presets", kind: "toggle", default: true, label: { en: "Common ranges", zh: "常用区间" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
