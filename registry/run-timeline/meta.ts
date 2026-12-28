import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "run-timeline",
  title: { en: "Run timeline", zh: "运行时间线" },
  summary: {
    en: "The steps of a long run in a box of fixed height that follows the current one, and stops following as soon as you scroll back.",
    zh: "长任务的步骤放在限高的框里，自动跟着当前这一步；你往回翻，它就不跟了。",
  },
  group: "agent",
  requires: ["badge", "button", "card"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "An agent, a deploy or an import that goes through named steps while someone watches.", zh: "agent、部署、导入这类有步骤、有人盯着看的任务。" },
  ],
  whenNotToUse: [
    { en: "One wait with no steps. Use `async-button`.", zh: "只是等一下、没有步骤的事，用 `async-button`。" },
    { en: "Steps that still need a person’s yes. Use `plan-review` first.", zh: "步骤还要人逐条点头的，先用 `plan-review`。" },
  ],
  usage: `import { RunTimeline } from "@/components/holdfast-ui/run-timeline"

<RunTimeline steps={run.steps} paused={run.paused} onPause={run.pause} onResume={run.resume} />`,
  props: [{
    of: "RunTimeline",
    items: [
      { name: "steps", type: "{ id, title, detail?, time?, status }[]", description: { en: "`status` is queued, running, waiting, done, failed or skipped. List the steps to come as queued so their place is held.", zh: "`status` 有 queued、running、waiting、done、failed、skipped。还没走到的也先传进来占位。" } },
      { name: "onPause", type: "() => void", description: { en: "Shows a pause button while the run is unfinished.", zh: "没跑完时显示暂停按钮。" } },
      { name: "onResume", type: "() => void", description: { en: "Shows a resume button when `paused`.", zh: "`paused` 时显示继续按钮。" } },
      { name: "paused", type: "boolean", default: "false", description: { en: "Whether the run is paused.", zh: "现在是不是暂停着。" } },
      { name: "maxHeight", type: "number | string", default: "320", description: { en: "Height of the scrolling list.", zh: "步骤列表最高多少。" } },
      { name: "flush", type: "boolean", default: "false", description: { en: "For a panel that has an edge of its own: no tray, no edge, no shadow.", zh: "放进本来就有边的面板里时用：去掉托盘、边线和阴影。" } },
      { name: "title", type: "string", default: '"Run"', description: { en: "Heading of the card.", zh: "卡片标题。" } },
      { name: "headingLevel", type: "2 | 3 | 4", default: "2", description: { en: "Where the title stands in the order of headings on the page.", zh: "标题在页面里是第几级。" } },
      { name: "labels", type: "Partial<labels>", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "className", type: "string", description: { en: "Classes for the card.", zh: "给卡片加类名。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "To the list, then the buttons.", zh: "到步骤列表，再到按钮。" } },
    { keys: "↑ ↓ PageUp PageDown Home End", does: { en: "Scroll the list. Scrolling back stops the following.", zh: "滚动列表。往回翻就停止跟随。" } },
    { keys: "Enter / Space", does: { en: "On “Back to current step”, follows again.", zh: "按「回到当前」重新跟随。" } },
  ],
  reducedMotion: { en: "Nothing slides or turns. Words, colours and ticks still change.", zh: "不滑也不转，文字、颜色和勾照样变。" },
  knobs: [
    { prop: "speed", kind: "range", min: 400, max: 4000, step: 200, unit: "ms", default: 1500, label: { en: "Time per step", zh: "每步耗时" } },
    { prop: "maxHeight", kind: "range", min: 160, max: 520, step: 40, unit: "px", default: 320, label: { en: "Height", zh: "高度" } },
  ],
  credits: [{ name: "Inspora: rollback timeline", url: "https://www.inspora.design", note: { en: "The idea of a list that follows the running step.", zh: "列表跟着正在跑的那一步走，这个想法来自它。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "The highlight slides on to the next step, the line grows with it, and each step done draws its tick.", zh: "高亮滑到下一步，线跟着往下长，每做完一步画一个勾。" } }, { version: "0.2.0", date: "2026-12-23", note: {en: "New look: steps on a rail, a bar for the whole run, `time` for each step. Pause is an icon in the title line.", zh: "新外观：步骤连成一条线，顶上一条总进度，每步可以传 `time`。暂停改成标题行里的图标。"} }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
