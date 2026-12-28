import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "range-histogram",
  title: { en: "Range histogram", zh: "区间直方图" },
  summary: {
    en: "A filter for a price or a length that shows what is there. Pull an end and the bars get up or lie down one by one, while the range and the number of items are written above. Both ends can also be typed.",
    zh: "按价格、时长这类区间来筛选，同时看得见东西都集中在哪。拖动一头，柱子一根根亮起或沉下，上方实时写着范围和件数；两头也能直接打字。",
  },
  group: "show",
  requires: ["button", "input"],
  uses: [],
  npm: ["cn"],
  whenToUse: [
    { en: "Filtering by a number when people do not know what is usual: prices, sizes, travel times.", zh: "按数字筛选，而大家心里没有行情的时候：价格、面积、路上的时间。" },
    { en: "When an empty result should be seen before it happens.", zh: "想让人在筛空之前就看出来会筛空。" },
  ],
  whenNotToUse: [
    { en: "One single value. Use `fine-slider`.", zh: "只选一个数时，用 `fine-slider`。" },
    { en: "A stretch of days. Use `date-range`.", zh: "选一段日期，用 `date-range`。" },
    { en: "Millions of items: it needs the number of every one in the browser. Hand over a fair sample, and write the real count yourself.", zh: "上百万条数据：它要在浏览器里拿到每一条的数值。这时传一份有代表性的抽样，件数自己写。" },
  ],
  usage: `import { RangeHistogram } from "@/components/holdfast-ui/range-histogram"

<RangeHistogram label="Price" values={items.map((item) => item.price)} step={10} value={range} onValueChange={setRange} onValueCommitted={reload} format={(n) => \`$\${n}\`} />`,
  props: [{
    of: "RangeHistogram",
    items: [
      { name: "label", type: "string", description: { en: "What is filtered by. Drawn inside, and also the name for screen readers. Inside a `FormRow`, leave it out: the label of the row is taken.", zh: "按什么筛选。画在里面，也是读屏的名字。放进 `FormRow` 时不用传，会用那一行的标签。" } },
      { name: "values", type: "number[]", description: { en: "The number of every single item. The bars and the count come from it.", zh: "每一件的数值。柱子和件数都从这里算。" } },
      { name: "value", type: "[from, to]", description: { en: "The range, when you keep it yourself.", zh: "自己管理区间时传。" } },
      { name: "defaultValue", type: "[from, to]", default: "everything", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始区间。" } },
      { name: "onValueChange", type: "(value: [from, to]) => void", description: { en: "On every change, also in the middle of a drag.", zh: "每次变化都调用，拖动途中也算。" } },
      { name: "onValueCommitted", type: "(value: [from, to]) => void", description: { en: "Once, when the hand lets go, a key has done its work or a number has been typed. Filter the list here.", zh: "松手、按键结束或打字确认时调用一次，在这里去筛列表。" } },
      { name: "min", type: "number", default: "the smallest value", description: { en: "Left end of the scale.", zh: "刻度的左端。" } },
      { name: "max", type: "number", default: "the largest value", description: { en: "Right end of the scale.", zh: "刻度的右端。" } },
      { name: "step", type: "number", default: "1", description: { en: "Distance between two values.", zh: "相邻两个值的间隔。" } },
      { name: "bars", type: "number", default: "40", description: { en: "How many bars.", zh: "画几根柱子。" } },
      { name: "format", type: "(value: number) => string", default: "in the language of the page", description: { en: "Writes a number, for example with its currency.", zh: "数字怎么写，比如带上货币。" } },
      { name: "name", type: "string", description: { en: "Sends both ends with a form, lower one first, under the same name: `form.getAll(\"price\")`.", zh: "随表单提交两头的数，下限在前，用同一个名字：`form.getAll(\"price\")`。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "The range can be seen but not changed, and is not sent with a form.", zh: "看得见区间但改不了，也不随表单提交。" } },
      { name: "labels", type: "{ from, to, items, all, empty }", description: { en: "Replace the built-in text, for example “flights” instead of “items”.", zh: "换掉自带的文字，比如把「件」换成「个航班」。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "To the lower end, the upper end, then the two fields.", zh: "依次到下限、上限，再到两个输入框。" } },
    { keys: "← → ↑ ↓", does: { en: "Moves this end by one step. It stops at the other end.", zh: "把这一头挪一步，碰到另一头就停。" } },
    { keys: "Page Up / Page Down, Home / End", does: { en: "A bigger step, or all the way.", zh: "走一大步，或一直到头。" } },
    { keys: "Enter", does: { en: "In a field: takes the number, and goes back to that end.", zh: "在输入框里：确认数字，并回到对应的那一头。" } },
    { keys: "Escape", does: { en: "During a drag: back to where it was. In a field: forgets what was typed.", zh: "拖动时：回到原来的区间。在输入框里：放弃刚才输入的。" } },
  ],
  reducedMotion: { en: "Bars light up and go out at once, and the sheet does not glide.", zh: "柱子直接亮灭，白板直接到位，不滑动。" },
  knobs: [
    { prop: "bars", kind: "range", min: 12, max: 60, step: 4, default: 40, label: { en: "Bars", zh: "柱子数" } },
    { prop: "step", kind: "range", min: 5, max: 50, step: 5, default: 10, label: { en: "Step", zh: "步长" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
