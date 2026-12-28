import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "change-log",
  title: { en: "Change log", zh: "改动记录" },
  summary: {
    en: "Who changed what, and what can be taken back. Point at Undo and the changes that would go with it are struck through first, the ones that cannot go back say why.",
    zh: "谁改了什么，哪些能撤。指着「撤销」，会被一起撤掉的几行先划上线，撤不回的写明原因，看清了再按。",
  },
  group: "arrange",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "An agent or a bulk edit has changed things in other systems, and somebody may want some of them back.", zh: "Agent 或批量修改动了别的系统，之后可能要撤掉其中几项。" },
    { en: "An audit trail where changes are built on each other.", zh: "改动之间有先后依赖的审计记录。" },
  ],
  whenNotToUse: [
    { en: "Changes to one text that are still to be accepted. Use `diff-review`.", zh: "一份文本里还没生效、要逐处决定的修改，用 `diff-review`。" },
    { en: "Rows that people sort and edit. Use `data-grid`.", zh: "要排序、改单元格的数据，用 `data-grid`。" },
  ],
  usage: `import { ChangeLog } from "@/components/holdfast-ui/change-log"

<ChangeLog
  changes={[
    { id: "price", at: "2026-12-24T14:02:00Z", by: "Release agent", what: "Price of the Team plan", from: "$29", to: "$34" },
    { id: "page", at: "2026-12-24T14:09:00Z", by: "Release agent", what: "Price on the pricing page", from: "$29", to: "$34", needs: ["price"] },
    { id: "mail", at: "2026-12-24T14:12:00Z", what: "Sent the price letter", undo: "no", why: "It has arrived", needs: ["price"] },
  ]}
  onUndo={async ([id]) => console.log("undo", id)}
/>`,
  props: [{
    of: "ChangeLog",
    items: [
      { name: "changes", type: "{ id; at; what; by?; where?; from?; to?; undo?; why?; needs? }[]", description: { en: "In any order; the newest is listed first. `undo` is `yes`, `no` or `done`; `why` says why not; `needs` lists the changes this one is built on.", zh: "顺序随意，最新的排最上。`undo` 是 `yes`、`no` 或 `done`；`why` 写为什么撤不回；`needs` 写它建立在哪几条之上。" } },
      { name: "onUndo", type: "(ids: string[]) => unknown", description: { en: "Called once for each change, the newest first, with its id. Return a promise: a rejection stops there, and what was undone stays undone. Without it there are no buttons.", zh: "一条调一次，从最新的开始，参数是它的 id。返回 promise：失败就停在那一条，已撤的保持已撤。不传就只能看。" } },
      { name: "title", type: "ReactNode", default: '"Changes"', description: { en: "Over the list.", zh: "列表上方的标题。" } },
      { name: "maxHeight", type: "number | string", default: "420", description: { en: "The list scrolls inside from this height on.", zh: "超过这个高度在里面滚动。" } },
      { name: "timeZone", type: "string", default: "the reader's", description: { en: "For days and times. Set it when the page is drawn on a server.", zh: "日期和时间用的时区。服务端渲染时要指定。" } },
      { name: "labels", type: "{ title, undo, plan, … }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "To the list and from Undo to Undo. A focused Undo shows what would go with it.", zh: "进列表，逐个到「撤销」；焦点停在上面就先看到会连累哪些。" } },
    { keys: "Enter / Space", does: { en: "Undoes it, and what is built on it.", zh: "撤掉它和依赖它的。" } },
    { keys: "↑ ↓ Page Up Page Down Home End", does: { en: "On the line, after Back to a moment: moves it.", zh: "按过「回到某一刻」后，在横线上移动它。" } },
    { keys: "Escape", does: { en: "Puts the line away. During a drag: back to where it was.", zh: "收起横线；拖动中则回到原处。" } },
  ],
  reducedMotion: { en: "Lines, marks and values change at once, and rows are undone without pauses.", zh: "划线、标记和新旧值都直接变，撤销时各行之间不停顿。" },
  knobs: [],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
