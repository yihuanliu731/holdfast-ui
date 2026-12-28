import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "diff-review",
  title: { en: "Diff review", zh: "代码改动审阅" },
  summary: {
    en: "Shows what changed between two texts and lets a person accept or reject it change by change. The bar beside a change becomes a tick or a cross, and the next one slides into view.",
    zh: "列出两份文字之间改了什么，一处一处接受或拒绝。旁边的竖条会画成勾或叉，然后自动滑到下一处。",
  },
  group: "agent",
  requires: ["button", "kbd"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Edits by an agent that a person should look through before they count.", zh: "Agent 改了代码或文件，要人看过才算数。" },
    { en: "Two versions of a text, a setting or a contract that have to become one.", zh: "一段文字、一份配置或合同有两个版本，要合成一个。" },
  ],
  whenNotToUse: [
    { en: "One yes or no for the whole thing. Use `approval-card`.", zh: "整件事只要一个「行」或「不行」，用 `approval-card`。" },
    { en: "Looking at two pictures. Use `compare-slider`.", zh: "比两张图片，用 `compare-slider`。" },
  ],
  usage: `import { DiffReview } from "@/components/holdfast-ui/diff-review"

<DiffReview
  title="send-reminders.ts"
  before={file.text}
  after={edit.text}
  onFinish={({ text }) => save(file.path, text)}
/>`,
  props: [{
    of: "DiffReview",
    items: [
      { name: "before", type: "string", description: { en: "The text as it is.", zh: "改之前的文字。" } },
      { name: "after", type: "string", description: { en: "The text as it is meant to become.", zh: "想改成的文字。" } },
      { name: "pieces", type: "DiffPiece[]", description: { en: "Changes that were worked out elsewhere, instead of `before` and `after`: `{ same }` or `{ removed, added }`, each a list of lines.", zh: "已经算好的改动块，代替 `before` 和 `after`：`{ same }` 或 `{ removed, added }`，都是一行一行的数组。" } },
      { name: "title", type: "ReactNode", default: "Changes", description: { en: "What is being reviewed, a file name for example.", zh: "正在看的是什么，比如文件名。" } },
      { name: "onDecide", type: "(change: DiffChange, decision?: \"accepted\" | \"rejected\") => void", description: { en: "After every decision. `undefined` after an undo.", zh: "每次决定后调用，撤销时是 `undefined`。" } },
      { name: "onFinish", type: "(result: DiffResult) => void", description: { en: "Every change is decided and the review was finished. `result.text` is the merged text.", zh: "全部决定并点了完成后调用，`result.text` 是合并好的文字。" } },
      { name: "view", type: "\"unified\" | \"split\"", description: { en: "One column or side by side, when you keep it yourself.", zh: "合在一栏还是左右并排，自己管理时传。" } },
      { name: "defaultView", type: "\"unified\" | \"split\"", default: "unified", description: { en: "Side by side needs 640 px. On less it is one column.", zh: "左右并排要 640 像素宽，不够时自动合成一栏。" } },
      { name: "onViewChange", type: "(view) => void", description: { en: "Somebody switched the view.", zh: "切换了看法时调用。" } },
      { name: "context", type: "number", default: "3", description: { en: "How many unchanged lines stay visible around a change.", zh: "改动前后各留几行没变的。" } },
      { name: "wrap", type: "boolean", default: "true", description: { en: "`false` lets long lines run on and scroll sideways. Side by side always wraps.", zh: "传 `false` 时长行不折行，横着滚动。左右并排时总是折行。" } },
      { name: "renderLine", type: "(part: string, line: DiffLine) => ReactNode", description: { en: "Draws the text of a line, for syntax colours. Called for every part of it that is marked differently; `line.text` has the whole line and `line.from` where the part begins.", zh: "自己画一行的文字，比如加语法颜色。一行里标记不同的每一段各调用一次，`line.text` 是整行，`line.from` 是这段从第几个字开始。" } },
      { name: "shortcuts", type: "boolean", default: "true", description: { en: "The keys J, K, A, R and U. They only work while the focus is in here, and never in a field.", zh: "J、K、A、R、U 这几个单键。只在焦点落在组件里时有效，在输入框里打字时不会触发。" } },
      { name: "maxHeight", type: "number | string", default: "420", description: { en: "Height at which it starts to scroll.", zh: "超过这个高度就在里面滚动。" } },
      { name: "labels", type: "Partial<typeof diffReviewLabels.en>", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "J / ↓", does: { en: "To the next change.", zh: "到下一处。" } },
    { keys: "K / ↑", does: { en: "To the previous change.", zh: "到上一处。" } },
    { keys: "A", does: { en: "Accepts the change and goes on to the next open one.", zh: "接受这一处，接着到下一处未定的。" } },
    { keys: "R", does: { en: "Rejects it and goes on.", zh: "拒绝这一处，接着往下。" } },
    { keys: "U", does: { en: "Takes the last decision back and returns to it.", zh: "撤销上一个决定，并回到那里。" } },
  ],
  reducedMotion: { en: "Lines open and close at once, marks are simply there, and the next change is in place without sliding.", zh: "行直接收起或展开，勾和叉直接出现，下一处直接到位。" },
  knobs: [
    { prop: "view", kind: "choice", options: ["unified", "split"], default: "unified", label: { en: "View", zh: "看法" } },
    { prop: "context", kind: "range", min: 0, max: 8, step: 1, default: 3, label: { en: "Lines around", zh: "前后留几行" } },
    { prop: "colours", kind: "toggle", default: false, label: { en: "Own colours", zh: "自带颜色" } },
    { prop: "shortcuts", kind: "toggle", default: true, label: { en: "Single keys", zh: "单键快捷键" } },
  ],
  credits: [{ name: "An O(ND) Difference Algorithm and Its Variations", url: "https://doi.org/10.1007/BF01840446", note: { en: "The comparison follows this paper by Eugene W. Myers (1986).", zh: "逐行对比的算法来自 Eugene W. Myers 1986 年的这篇论文。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
