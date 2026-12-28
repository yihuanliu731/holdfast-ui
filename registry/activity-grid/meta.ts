import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "activity-grid",
  title: { en: "Activity grid", zh: "活跃热力图" },
  summary: {
    en: "A year in small squares, one per day, in five shades. The day under the mouse gets up and says what it is; two clicks or one drag choose a stretch and add it up.",
    zh: "一年铺成小格子，一天一格，深浅分五级。鼠标指到哪天，哪天轻轻抬起并说出当天的数；点两下或拖过去就选中一段，并算出合计。",
  },
  group: "show",
  requires: [],
  uses: [],
  npm: ["cn"],
  whenToUse: [
    { en: "Habits: when somebody works, trains, writes or deploys, and when not.", zh: "看习惯：什么时候在工作、锻炼、写作、上线，什么时候没有。" },
    { en: "Choosing the busy or the quiet weeks to look at them more closely.", zh: "想挑出忙的或闲的几周再细看。" },
  ],
  whenNotToUse: [
    { en: "Exact numbers over time. Use `trend-chart`.", zh: "要看准数字怎么变化，用 `trend-chart`。" },
    { en: "Choosing a date in a form. Use `date-range`.", zh: "在表单里选日期，用 `date-range`。" },
  ],
  usage: `import { ActivityGrid } from "@/components/holdfast-ui/activity-grid"

<ActivityGrid label="Deploys" data={[{ date: "2026-12-24", count: 3 }]} today="2026-12-24" value={span} onValueChange={setSpan} onValueCommitted={load} />`,
  props: [{
    of: "ActivityGrid",
    items: [
      { name: "label", type: "string", description: { en: "What is counted. Drawn inside, and also the name for screen readers.", zh: "数的是什么。画在里面，也是读屏的名字。" } },
      { name: "data", type: "{ date: string; count: number }[]", description: { en: "Days that are missing count as 0. The order does not matter.", zh: "没有的日子按 0 算，顺序无所谓。" } },
      { name: "today", type: "string", description: { en: "The last day that is drawn, `2026-12-24`. The grid never asks the clock, so server and browser agree.", zh: "画到哪一天，写成 `2026-12-24`。组件自己不看时钟，所以服务器和浏览器画得一样。" } },
      { name: "weeks", type: "number", default: "53", description: { en: "How many weeks back.", zh: "往回画几周。" } },
      { name: "weekStart", type: "0 | 1", default: "by language", description: { en: "0 is Sunday, 1 is Monday.", zh: "一周从哪天开始：0 是周日，1 是周一。" } },
      { name: "levels", type: "[number, number, number, number]", default: "by rank", description: { en: "From how many on a day gets each of the four shades. Set it when two grids are to be compared.", zh: "达到多少次算哪一级深浅。要拿两张图互相比时，请自己设。" } },
      { name: "value", type: "[from, to] | null", description: { en: "The chosen stretch, when you keep it yourself.", zh: "自己管理选中的日期时传。" } },
      { name: "defaultValue", type: "[from, to] | null", default: "null", description: { en: "What is chosen at the start otherwise.", zh: "不自己管理时一开始选中的日期。" } },
      { name: "onValueChange", type: "(value: [from, to] | null) => void", description: { en: "After every click, and while dragging.", zh: "每次点击后调用，拖动途中也会。" } },
      { name: "onValueCommitted", type: "(value: [from, to] | null) => void", description: { en: "Once, after a click, when the hand lets go of a drag, or when a key has done its work. Load or save here.", zh: "点击后、拖完松手时、按键结束时调用一次，在这里加载或保存。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "The days can still be read, but not chosen.", zh: "每天的数还能看，但不能选。" } },
      { name: "labels", type: "{ count, none, total, days, less, more, hint }", description: { en: "Replace the built-in text, for example “3 deploys” instead of “3 times”.", zh: "换掉自带的文字，比如把「3 次」换成「上线 3 次」。" } },
    ],
  }],
  keyboard: [
    { keys: "← →", does: { en: "The same day one week earlier or later.", zh: "前一周、后一周的同一天。" } },
    { keys: "↑ ↓", does: { en: "The day before, the day after.", zh: "前一天、后一天。" } },
    { keys: "Page Up / Page Down", does: { en: "Four weeks.", zh: "跳四周。" } },
    { keys: "Home / End", does: { en: "The first day, or today.", zh: "最早一天，或今天。" } },
    { keys: "Enter / Space", does: { en: "Chooses the day. On a second day: everything between the two.", zh: "选中这一天；再选另一天，就选中中间整段。" } },
    { keys: "Shift + arrows", does: { en: "Stretches the choice.", zh: "把选中的范围拉长或缩短。" } },
    { keys: "Escape", does: { en: "Lets the choice go; during a drag, brings back the one before.", zh: "取消选择；拖动途中按下则恢复原来的。" } },
  ],
  reducedMotion: { en: "Days are marked without getting up slowly, and the label changes place at once.", zh: "格子和提示牌直接到位，不滑动。" },
  knobs: [
    { prop: "weeks", kind: "range", min: 12, max: 53, step: 1, default: 53, label: { en: "Weeks", zh: "周数" } },
    { prop: "weekStart", kind: "choice", options: ["0", "1"], default: "1", label: { en: "Week starts on", zh: "一周从周几开始" } },
  ],
  credits: [{ name: "GitHub contribution graph", url: "https://docs.github.com/en/account-and-profile/concepts/contributions-on-your-profile", note: { en: "The form: weeks as columns, days as squares.", zh: "这种画法：一列一周，一格一天。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
