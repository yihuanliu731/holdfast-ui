import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "segmented",
  title: { en: "Segmented control", zh: "分段切换" },
  summary: {
    en: "One of a few options, on a sheet you can take hold of. It flattens a little under the hand, darkens the words it passes, and springs into the nearest place when you let go.",
    zh: "几个选项里选一个，底下的白板可以直接抓着拖。拖的时候稍微压扁，经过谁谁的字就变深，松手弹进最近的一格。",
  },
  group: "control",
  requires: [],
  uses: [],
  npm: ["cn"],
  whenToUse: [
    { en: "Two to five short options that people switch between often: day, week, month.", zh: "两到五个简短的选项，而且会来回切换：日、周、月。" },
    { en: "The same data shown in another way: list or board.", zh: "同一份数据换一种看法：列表或看板。" },
  ],
  whenNotToUse: [
    { en: "Parts of a page with a heading each. Use shadcn/ui `tabs`.", zh: "每一项是页面的一块内容、有自己的标题时，用 shadcn/ui 的 `tabs`。" },
    { en: "More than about seven options, or long ones. Use `search-select`.", zh: "超过七项左右，或者选项很长，用 `search-select`。" },
    { en: "A value on a scale. Use `fine-slider`.", zh: "有大小顺序的数值，用 `fine-slider`。" },
  ],
  usage: `import { FormRow } from "@/components/holdfast-ui/form-row"
import { Segmented } from "@/components/holdfast-ui/segmented"

<Segmented
  label="Period"
  value={range}
  onValueChange={setRange}
  options={[
    { value: "day", label: "Day" },
    { value: "week", label: "Week", count: 12 },
    { value: "month", label: "Month" },
  ]}
/>

// In a form the row has the name:
<FormRow label="Paper size" error={error}>
  {(control) => <Segmented {...control} name="paper" options={sizes} />}
</FormRow>`,
  props: [{
    of: "Segmented",
    items: [
      { name: "label", type: "string", description: { en: "What is being chosen. Read out by screen readers, not shown. Inside a `form-row`, which has a name already, leave it out.", zh: "读屏念的名字，界面上不显示。放在 `form-row` 里时不用写，那里已经有名字了。" } },
      { name: "options", type: "{ value, label, icon?, count?, disabled? }[]", description: { en: "The options, in order.", zh: "选项，按顺序排。" } },
      { name: "value", type: "string", description: { en: "The chosen value, when you keep it yourself.", zh: "自己管理选中的值时传。" } },
      { name: "defaultValue", type: "string", default: "the first option", description: { en: "Where it starts otherwise. One option is always chosen.", zh: "不自己管理时的初始值。任何时候都有一项是选中的。" } },
      { name: "onValueChange", type: "(value) => void", description: { en: "Once per choice. A drag reports when the hand lets go.", zh: "每选一次调用一次，拖动时松手才算。" } },
      { name: "equal", type: "boolean", default: "false", description: { en: "All options as wide as the widest one. With `className=\"w-full\"` they share the line.", zh: "每一项都和最宽的一样宽。加上 `className=\"w-full\"` 就平分整行。" } },
      { name: "iconOnly", type: "boolean", default: "false", description: { en: "Shows the icons alone. The labels stay as names.", zh: "只显示图标，文字留给读屏软件和鼠标提示。" } },
      { name: "size", type: "\"sm\" | \"default\"", default: "\"default\"", description: { en: "`sm` is as high as a normal button.", zh: "`sm` 和普通按钮一样高。" } },
      { name: "name", type: "string", description: { en: "Sends the value with a form.", zh: "随表单一起提交时的字段名。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Nothing can be chosen.", zh: "全部不能选。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "To the chosen option, then on to what follows.", zh: "到选中的那一项，再按离开。" } },
    { keys: "← → ↑ ↓", does: { en: "Chooses the next option, past the ones that cannot be chosen.", zh: "选下一项，跳过不能选的。" } },
    { keys: "Escape", does: { en: "During a drag: back to where it was.", zh: "拖动时：回到原来那一项。" } },
  ],
  reducedMotion: { en: "The sheet is at its new place at once. It still follows a drag.", zh: "白板直接出现在新位置，拖动时仍然跟手。" },
  knobs: [
    { prop: "equal", kind: "toggle", default: false, label: { en: "Equal widths", zh: "等宽" } },
    { prop: "iconOnly", kind: "toggle", default: false, label: { en: "Icons only", zh: "只有图标" } },
    { prop: "size", kind: "choice", options: ["sm", "default"], default: "default", label: { en: "Size", zh: "大小" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
