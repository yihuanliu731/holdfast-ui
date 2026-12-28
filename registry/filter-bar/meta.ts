import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "filter-bar",
  title: { en: "Filter bar", zh: "筛选条" },
  summary: {
    en: "Search and filters above a list. On wide screens each condition is a dropdown that applies at once; on phones they fold into one button and apply when you say so.",
    zh: "列表上方的搜索和筛选。电脑上每个条件一个下拉，选了就生效；手机上收成一个按钮，改好了点确认才生效。",
  },
  group: "finish",
  requires: ["button", "checkbox", "dropdown-menu", "input-group", "popover", "radio-group"],
  uses: ["adaptive-dialog"],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "A list or table that people narrow down by a few known conditions.", zh: "按几个固定条件缩小列表或表格。" },
    { en: "The same screen has to work on a phone.", zh: "同一个页面手机上也要能用。" },
  ],
  whenNotToUse: [
    { en: "One condition with two or three values. Use `segmented`.", zh: "只有一个条件、两三个值，用 `segmented`。" },
    { en: "Building queries with and/or. Write a query builder.", zh: "要拼「并且、或者」这类复杂查询，单独做查询编辑器。" },
    { en: "A form that saves something. Use `form-row`.", zh: "填了要保存的表单，用 `form-row`。" },
  ],
  usage: `import { FilterBar, type FilterDefinition } from "@/components/holdfast-ui/filter-bar"

type Filters = { status: "open" | "closed"; tags: string[] }

const filters: FilterDefinition<Filters>[] = [
  { type: "select", id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }] },
  { type: "select", id: "tags", label: "Tags", multiple: true, options: tagOptions },
]

const [value, setValue] = useState<Partial<Filters>>({})

<FilterBar filters={filters} value={value} onChange={setValue} resultCount={rows.length} />`,
  props: [{
    of: "FilterBar",
    items: [
      { name: "filters", type: "FilterDefinition<Values>[]", description: { en: "`select` (single or `multiple`) or `custom` with `render(draft, setDraft)` and `summary(value)`. `id` and options are checked against your value type.", zh: "`select`（单选或 `multiple` 多选）或 `custom`（自己写 `render(draft, setDraft)` 和 `summary(value)`）。`id` 和选项会按你的值类型检查。" } },
      { name: "value", type: "Partial<Values>", description: { en: "The conditions in force. A missing key means not filtered.", zh: "已生效的条件。没有这个键就是不限。" } },
      { name: "onChange", type: "(value) => void", description: { en: "Called with the whole new value.", zh: "条件变化时给出完整的新值。" } },
      { name: "search", type: "{ value, onChange, placeholder?, debounce? }", description: { en: "Adds a search box. Reports after 250 ms, not while an input method is composing.", zh: "带一个搜索框。停 250 毫秒后上报，输入法组字时不报。" } },
      { name: "resultCount", type: "number | (value) => number | undefined", description: { en: "Shown beside the bar. As a function it also counts the draft on the phone button; as a number that button only shows a count while the draft is unchanged.", zh: "显示匹配条数。传函数时手机上的按钮能按草稿算条数；只传数字时，草稿改过之后按钮不显示条数。" } },
      { name: "onReset", type: "() => void", description: { en: "Takes over “Clear all” in the bar. Without it, `onChange({})`.", zh: "接管条上的「全部清除」。不传就是 `onChange({})`。" } },
      { name: "labels", type: "object", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "className", type: "string", description: { en: "Goes on the outer box.", zh: "加在最外层。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "Moves between the search box, the filters and the chips.", zh: "在搜索框、各个条件和已选标签之间移动。" } },
    { keys: "Enter / ↓ ↑", does: { en: "Opens a filter and moves through it. Moving does not choose; Enter does.", zh: "打开条件并上下移动。只移动不会选中，按 Enter 才选。" } },
    { keys: "Enter on a chip", does: { en: "Removes that condition and moves to the next one.", zh: "去掉这个条件，焦点到下一个。" } },
    { keys: "Escape", does: { en: "Closes the dropdown, or the phone dialog without applying.", zh: "收起下拉；手机对话框里是放弃修改并关闭。" } },
  ],
  reducedMotion: { en: "Conditions come and go at once.", zh: "条件直接出现和消失。" },
  knobs: [
    { prop: "withSearch", kind: "toggle", default: true, label: { en: "Search box", zh: "搜索框" } },
    { prop: "withCount", kind: "toggle", default: true, label: { en: "Result count", zh: "结果条数" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "Conditions pop in, shrink away, and the rest close the gap. The count rolls.", zh: "条件弹进来、缩回去，其余的补位，条数滚动着变。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
