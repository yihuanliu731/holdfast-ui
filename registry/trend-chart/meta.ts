import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "trend-chart",
  title: { en: "Trend chart", zh: "趋势图" },
  summary: {
    en: "One to three lines over time, and the same days one period earlier. The crosshair holds on to the nearest point, a drag marks a stretch and says how much it changed, and another range is a zoom, not a new picture.",
    zh: "一到三条随时间变化的线，还能和上一段时间对比。十字线吸着最近的数据点滑，按住拖出一段就写出涨跌；切换时间范围时曲线是放大缩小过去的，不是换一张图。",
  },
  group: "show",
  requires: ["button"],
  uses: [],
  npm: ["cn"],
  whenToUse: [
    { en: "How something develops, and what happened on a certain day.", zh: "看一件事怎么发展，以及某一天发生了什么。" },
    { en: "This month against the last one, or two or three sources against each other.", zh: "这个月和上个月比，或者两三个来源互相比。" },
  ],
  whenNotToUse: [
    { en: "Only the latest number matters. Use `stat-tile`.", zh: "只关心最新的数，用 `stat-tile`。" },
    { en: "More than three lines, or lines of different units. Put small charts next to each other.", zh: "超过三条线，或者单位不同：拆成几张小图并排放。" },
  ],
  usage: `import { TrendChart } from "@/components/holdfast-ui/trend-chart"

<TrendChart
  label="Visits"
  dates={days}
  lines={[{ key: "visits", label: "This month", values: visits, before: visitsLastMonth }]}
  beforeLabel="Last month"
  actions={<RangeButtons />}
/>`,
  props: [{
    of: "TrendChart",
    items: [
      { name: "label", type: "string", description: { en: "The title, and the name for screen readers.", zh: "标题，也是读屏软件念的名字。" } },
      { name: "dates", type: "string[]", description: { en: "`2026-12-24`, or any short text. Oldest first, evenly spaced. Days shared by two ranges are what the zoom goes by.", zh: "`2026-12-24` 这样的日期，或任意短文字；从旧到新，间隔相等。两个时间范围里共有的日期，就是缩放时对齐的依据。" } },
      { name: "lines", type: "{ key; label; values; before? }[]", description: { en: "One to three. `null` in `values` breaks the line; `before` is drawn dashed. Each keeps its colour, also when others are switched off.", zh: "一到三条。`values` 里的 `null` 会让线断开，`before` 画成虚线。关掉别的线，颜色也不会变。" } },
      { name: "beforeLabel", type: "string", default: '"before"', description: { en: "What the dashed line is.", zh: "虚线代表哪段时间。" } },
      { name: "format", type: "(value: number) => string", default: "in the language of the page", description: { en: "Writes a value.", zh: "数值怎么写。" } },
      { name: "formatTick", type: "(value: number) => string", default: "short, 12K", description: { en: "Writes the few numbers beside the chart.", zh: "图旁边那几个刻度怎么写。" } },
      { name: "steps", type: "boolean", default: "false", description: { en: "Each value holds until the next. For running totals, stock and prices, where a slope would be made up.", zh: "每个值一直保持到下一个值为止。累计、库存、价格用它：斜线会让人以为中间在慢慢涨。" } },
      { name: "height", type: "number", default: "220", description: { en: "Of the drawing area, in px.", zh: "画图区域的高度，单位 px。" } },
      { name: "flush", type: "boolean", default: "false", description: { en: "For a panel that has an edge of its own: no tray, no edge, no shadow.", zh: "放进本来就有边的面板里时用：去掉托盘、边线和阴影。" } },
      { name: "actions", type: "ReactNode", description: { en: "Stands at the top right, for example the choice of a time range.", zh: "放在右上角，比如切换时间范围。" } },
      { name: "onStretch", type: "(stretch: { from; to } | null) => void", description: { en: "A stretch was marked, or let go.", zh: "圈出一段，或取消时调用。" } },
      { name: "loading", type: "boolean", default: "false", description: { en: "Dims what is there while something new is fetched.", zh: "重新获取时把现有的图变淡，不清空。" } },
      { name: "labels", type: "{ points, before, date, none, empty, between }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "← →", does: { en: "From point to point. Every value is read out.", zh: "逐个数据点移动，每个值都会念出来。" } },
    { keys: "Shift + ← →", does: { en: "Marks a stretch from here.", zh: "从这里开始圈出一段。" } },
    { keys: "Home / End", does: { en: "The first or the last point.", zh: "最早或最近的一点。" } },
    { keys: "Escape", does: { en: "Lets the stretch go; during a drag, brings back the one before.", zh: "取消圈出的一段；拖动途中按下则恢复原来的。" } },
  ],
  reducedMotion: { en: "A new range is simply there, and the crosshair changes place without gliding.", zh: "新的时间范围直接显示，十字线直接到位，不滑行。" },
  knobs: [
    { prop: "lines", kind: "range", min: 1, max: 3, step: 1, default: 1, label: { en: "Lines", zh: "几条线" } },
    { prop: "compare", kind: "toggle", default: true, label: { en: "Compare", zh: "和之前比" } },
    { prop: "steps", kind: "toggle", default: false, label: { en: "Steps", zh: "台阶" } },
    { prop: "height", kind: "range", min: 140, max: 320, step: 20, unit: "px", default: 220, label: { en: "Height", zh: "高度" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
