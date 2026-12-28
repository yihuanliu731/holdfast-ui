import type { Meta } from "../lib/meta"

const base = (group: string, zh: string) => [
  { name: "rows", type: "3 | 5 | 7", default: "5", description: { en: "How many rows can be seen.", zh: "能看见几行。" } },
  { name: "scroll", type: "boolean", default: "true", description: { en: "`false` leaves the mouse wheel to the page: for a picker so large that it would hold the page up.", zh: "写成 `false` 时，鼠标滚轮留给页面用。滚轮做得很大、会挡住页面滚动时用。" } },
  { name: "label", type: "string", description: { en: `What is being picked, for screen readers. It names ${group}. Inside a \`form-row\`, which has a name already, leave it out.`, zh: `读屏念的名字：在选什么。${zh}放在 \`form-row\` 里时不用写，那里已经有名字了。` } },
  { name: "disabled", type: "boolean", default: "false", description: { en: "Cannot be changed.", zh: "不能改。" } },
]

export const meta: Meta = {
  name: "wheel-picker",
  title: { en: "Wheel picker", zh: "滚轮选择" },
  summary: {
    en: "Turning wheels to pick from, side by side. Throw one and it coasts, slows down and drops into a row. For the time there is a ready-made one.",
    zh: "几个滚轮并排，转到哪格就选哪格。甩一下会滑行、减速，最后落进一格里。选时间的已经配好了。",
  },
  group: "control",
  requires: [],
  uses: [],
  npm: ["cn"],
  whenToUse: [
    { en: "A time, a length, a weight on a phone: a value in a known order, picked with one thumb.", zh: "在手机上选时间、长度、重量：顺序大家都知道，一根拇指就能选。" },
    { en: "Two or three parts that only mean something together.", zh: "两三个部分要连在一起看才有意义的值。" },
  ],
  whenNotToUse: [
    { en: "Options nobody can guess the order of. Use `select` or `search-select`.", zh: "猜不出先后顺序的选项，用 `select` 或 `search-select`。" },
    { en: "A day, or a span of days. Use `date-range`.", zh: "选某一天或一段日期，用 `date-range`。" },
  ],
  usage: `import { FormRow } from "@/components/holdfast-ui/form-row"
import { TimeWheel, WheelPicker } from "@/components/holdfast-ui/wheel-picker"

<TimeWheel label="Wake me at" minuteStep={5} value={time} onValueChange={setTime} onValueCommitted={save} />

<WheelPicker
  label="Shoe size"
  columns={[
    { id: "system", label: "System", options: [{ value: "eu", label: "EU" }, { value: "us", label: "US" }] },
    { id: "size", label: "Size", options: sizes },
  ]}
  value={size}
  onValueChange={setSize}
/>

// In a form the row has the name:
<FormRow label="Pick-up time" error={error}>
  {(control) => <TimeWheel {...control} name="time" />}
</FormRow>`,
  props: [
    {
      of: "TimeWheel",
      items: [
        { name: "value", type: "string", description: { en: "`HH:mm`, always in 24 hours, when you keep it yourself. An empty one counts from 00:00.", zh: "自己管理时传，写成 `HH:mm`，总是 24 小时制。空的按 00:00 算。" } },
        { name: "defaultValue", type: "string", default: "\"09:00\"", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始值。" } },
        { name: "onValueChange", type: "(value: string) => void", description: { en: "Each time another row comes to the middle, also while the wheel is still turning.", zh: "每换一格就调用，还在转的时候也算。" } },
        { name: "onValueCommitted", type: "(value: string) => void", description: { en: "Once, when the wheel has found where to stop. Save here.", zh: "滚轮定下停在哪格时调用一次，在这里保存。" } },
        { name: "minuteStep", type: "number", default: "1", description: { en: "Minutes from one row to the next. A value between two steps is still shown as it is.", zh: "相邻两格差几分钟。值不在格子上时也照实显示。" } },
        { name: "hour12", type: "boolean", default: "false", description: { en: "Shows 7:30 PM instead of 19:30. The value stays the same, and passing 12 changes the half of the day.", zh: "显示成下午 7:30，值不变。小时转过 12，上午和下午会跟着换。" } },
        { name: "name", type: "string", description: { en: "Sends the time with a form.", zh: "随表单一起提交时的字段名。" } },
        { name: "labels", type: "{ hour, minute, period, am, pm, hourUnit, minuteUnit }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
        ...base("the group of wheels", "是整组滚轮的名字。"),
      ],
    },
    {
      of: "WheelPicker",
      items: [
        { name: "columns", type: "WheelColumn[]", description: { en: "The wheels: `id`, `label`, `options`, and if you like `loop` (after the last the first again) and `unit` (stands still beside the middle row; a single mark such as `:` stands between two wheels).", zh: "每一列：`id`、`label`、`options`，可选 `loop`（最后一个后面接着第一个）和 `unit`（停在中间那行旁边的单位；只有一个符号时，比如 `:`，放在两列之间）。" } },
        { name: "value", type: "Record<string, string>", description: { en: "The chosen option of every column, by the column's `id`, when you keep it yourself.", zh: "自己管理时传：每一列选了哪个，用列的 `id` 作键。" } },
        { name: "defaultValue", type: "Record<string, string>", default: "the first options", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始值，默认是每列第一个。" } },
        { name: "onValueChange", type: "(value: Record<string, string>) => void", description: { en: "Each time another option comes to the middle, also while the wheel is still turning. When an option goes away, the 31st in February for example, it reports the nearest one that is left.", zh: "每换一格就调用，还在转的时候也算。选中的那项没有了，比如二月没有 31 日，就换成最近的一项并报告。" } },
        { name: "onValueCommitted", type: "(value: Record<string, string>) => void", description: { en: "Once, when the wheel has found where to stop. Save here.", zh: "滚轮定下停在哪格时调用一次，在这里保存。" } },
        { name: "name", type: "string", description: { en: "Sends every wheel with a form, under this name and its own `id`: `date.month`.", zh: "随表单一起提交时的字段名，每一列各交一个，后面带上列的 `id`，比如 `date.month`。" } },
        ...base("the group of wheels", "是整组滚轮的名字。"),
      ],
    },
  ],
  keyboard: [
    { keys: "↑ ↓", does: { en: "To the row above or below.", zh: "到上一格或下一格。" } },
    { keys: "← →", does: { en: "To the wheel beside it.", zh: "到旁边那一列。" } },
    { keys: "0–9, A–Z", does: { en: "To the option that begins like this. When the number is complete, the next wheel is up: 0 7 3 0 sets half past seven.", zh: "跳到以它开头的那一项。数字打全了自动到下一列：连按 0 7 3 0 就是七点半。" } },
    { keys: "Page Up / Page Down, Home / End", does: { en: "Five rows at once, or to the first or last one.", zh: "一次走五格，或到第一个、最后一个。" } },
    { keys: "Escape", does: { en: "During a drag: back to where it was.", zh: "拖动时：回到原来的那格。" } },
  ],
  reducedMotion: { en: "The wheel follows the hand, and stands in its row at once when let go.", zh: "拖动时照样跟手，松手直接停在格子里，不滑行。" },
  knobs: [
    { prop: "minuteStep", kind: "range", min: 1, max: 30, step: 1, default: 5, label: { en: "Minute step", zh: "分钟间隔" } },
    { prop: "hour12", kind: "toggle", default: false, label: { en: "12 hours", zh: "12 小时制" } },
    { prop: "rows", kind: "choice", options: ["3", "5", "7"], default: "5", label: { en: "Rows", zh: "行数" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
