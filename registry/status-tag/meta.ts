import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "status-tag",
  title: { en: "Status tag", zh: "状态标记" },
  summary: {
    en: "A small tag that says how something is going with a colour and a shape together, and keeps “went up or down” apart from “good or bad”.",
    zh: "用颜色加形状说明事情进展如何的小标记，涨跌和好坏分开表示。",
  },
  group: "finish",
  requires: ["badge"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "The state of a row, a card or a job.", zh: "一行、一张卡片或一个任务的状态。" },
    { en: "A change in a number: `trend` for the direction, `tone` for whether that is good.", zh: "数字的变化：`trend` 表示方向，`tone` 表示是好是坏。" },
  ],
  whenNotToUse: [
    { en: "Something the user can press or remove. Use a button.", zh: "能点、能删的东西。用按钮。" },
    { en: "Categories and labels with no state. Use shadcn/ui `badge`.", zh: "没有状态含义的分类和标签。用 shadcn/ui 的 `badge`。" },
  ],
  usage: `import { StatusTag } from "@/components/holdfast-ui/status-tag"

<StatusTag tone="success">Paid</StatusTag>
<StatusTag tone="danger" trend="up">+8% errors</StatusTag>`,
  props: [{
    of: "StatusTag",
    items: [
      { name: "tone", type: '"success" | "warning" | "danger" | "info" | "progress" | "neutral"', default: '"neutral"', description: { en: "Whether it is good or bad. Sets colour and icon.", zh: "是好是坏，决定颜色和图标。" } },
      { name: "trend", type: '"up" | "down"', description: { en: "Adds an arrow, read aloud as “up” or “down”. A neutral tag then shows only the arrow.", zh: "加一个箭头，读屏念「上升」或「下降」。中性标记此时只显示箭头。" } },
      { name: "labels", type: "{ up, down }", description: { en: "Replace the words read for the arrows.", zh: "换掉箭头读出来的词。" } },
    ],
  }],
  keyboard: [],
  reducedMotion: { en: "The progress icon stands still, and changes are there at once.", zh: "进度图标停住不转，变化直接到位。" },
  knobs: [
    { prop: "tone", kind: "choice", options: ["success", "warning", "danger", "info", "progress", "neutral"], default: "success", label: { en: "Tone", zh: "状态" } },
    { prop: "trend", kind: "choice", options: ["none", "up", "down"], default: "none", label: { en: "Trend", zh: "涨跌" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "A change of state brings its icon in, draws its tick and rolls its number.", zh: "状态一变，图标弹进来，勾画出来，数字滚过去。" } }, { version: "0.2.0", date: "2026-12-23", note: {en: "New look: clearer tints, one edge.", zh: "新外观：底色更清楚，只有一道边。"} }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
