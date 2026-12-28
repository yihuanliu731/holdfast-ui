import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "selection-bar",
  title: { en: "Selection bar", zh: "批量操作条" },
  summary: {
    en: "Comes up when something in a list is selected, with the count and what can be done. Delete asks, works and reports in the same bar, which grows and shrinks with what it says.",
    zh: "列表里一勾选就从底部浮出来，写着选了几项、能做什么。点删除，整条原地变成确认、处理中、完成，宽度跟着内容伸缩。",
  },
  group: "arrange",
  requires: ["button", "dropdown-menu"],
  uses: [],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "Lists and tables in which several items can be ticked, and the same thing done to all of them.", zh: "能勾选多项、对它们做同一件事的列表和表格。" },
  ],
  whenNotToUse: [
    { en: "Below a `data-grid`. Give that `bulkActions`, and it brings this bar along.", zh: "用了 `data-grid`：给它传 `bulkActions`，这条会自动带上。" },
    { en: "Actions for a single row. Put them in the row.", zh: "只针对一行的操作，放在那一行里。" },
    { en: "Something large that is lost for good. Use `confirm`, which lists what goes.", zh: "会永久丢掉一大批东西的，用 `confirm`，它会逐条写明失去什么。" },
  ],
  usage: `import { SelectionBar } from "@/components/holdfast-ui/selection-bar"

<div className="h-96 overflow-y-auto">
  <ul>…</ul>
  {/* Right after the list, in the box that scrolls: it makes its own room, and the last row stays free. */}
  <SelectionBar
    placement="list"
    count={selected.length}
    onClear={() => setSelected([])}
    actions={[
      { id: "move", label: "Move", icon: <FolderInputIcon />, onSelect: openMoveDialog },
      { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, confirm: true, done: "Deleted", onSelect: () => api.delete(selected) },
    ]}
  />
</div>

// At the bottom of the window, give the list room below while something is selected:
<ul className={selected.length ? "pb-20" : undefined}>…</ul>
<SelectionBar count={selected.length} onClear={clear} actions={actions} />`,
  props: [
    {
      of: "SelectionBar",
      items: [
        { name: "count", type: "number", description: { en: "How many are selected. The bar comes up with the first, and drops after the last.", zh: "选了几项。选中第一项时浮出，清空后落下。" } },
        { name: "actions", type: "SelectionAction[]", description: { en: "What can be done with them, the most useful first. What does not fit goes into a menu. Each has `id`, `label`, `onSelect`, and if you like `icon`, `confirm`, `danger`, `tucked`, `keep`, `doing`, `done`, `failed`. When `onSelect` returns a promise, the bar shows the work and its end.", zh: "能做的操作，常用的放前面，放不下的进「更多」。每项有 `id`、`label`、`onSelect`，可选 `icon`、`confirm`（先在条里问一句）、`danger`（标红）、`tucked`（总在菜单里）、`keep`（做完保留选择）、`doing`、`done`（处理中、完成时的文字）、`failed`（按错误写出失败原因）。`onSelect` 返回 promise 时，处理过程和结果都显示在条里。" } },
        { name: "onClear", type: "() => void", description: { en: "Clear your selection. Called by the button, by Escape, and the moment an action is done. When more was selected while it ran, the selection stays: take out what your action has dealt with.", zh: "清空选择。点清除、按 Escape、操作一完成就会调用。处理期间又勾了别的，就不会清空，由你的操作自己去掉处理过的那几项。" } },
        { name: "placement", type: '"window" | "list" | "tray"', default: '"window"', description: { en: "`window`: at the bottom of the screen. `list`: put it right after the list, in the box that scrolls. It then makes its own room, and never lies on the last row. `tray`: it is the line below the list and does not float, as in `data-grid`.", zh: "`window`：在屏幕底部。`list`：紧跟在列表后面、放在同一个滚动框里，它会自己占出位置，不会压住最后一行。`tray`：它就是列表下面那一条，不浮起来，`data-grid` 用的就是这种。" } },
        { name: "everything", type: "{ page, total, on, onChange }", description: { en: "Give it once everything that is loaded is selected and there is more. The bar then asks: the `page` ones, or all `total`? `on` says which, and `count` follows.", zh: "已加载的全勾上了、后面还有更多时传。操作条会问一句：只选这一页的 `page` 条，还是全部 `total` 条。`on` 是当前的回答，`count` 要跟着变。" } },
        { name: "labels", type: "{ bar, selected, reach, more, clear, ask, cancel, doing, done, failed, retry, which, page, all }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "F6", does: { en: "From anywhere into the bar, on to the notifications if there are any, and back to where you were.", zh: "从任何地方跳进操作条；有通知时再按一次到通知，最后回到原处。" } },
    { keys: "← →", does: { en: "From one action to the next.", zh: "在操作之间移动。" } },
    { keys: "Escape", does: { en: "Takes a question back. Otherwise clears the selection.", zh: "正在确认时取消确认，否则清除选择。" } },
  ],
  reducedMotion: { en: "The bar is there and gone at once, and changes its width without gliding.", zh: "操作条直接出现和消失，宽度直接到位。" },
  knobs: [
    { prop: "most", kind: "range", min: 1, max: 7, step: 1, default: 7, label: { en: "Actions", zh: "操作数量" } },
  ],
  credits: [],
  changelog: [
    { version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } },
  ],
}
