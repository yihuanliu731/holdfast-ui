import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "stat-tile",
  title: { en: "Stat tile", zh: "指标卡" },
  summary: {
    en: "One number, what it is compared with, and the days behind it. Slide along the line and the number, the date and the comparison turn to that day; in a row, every tile goes there together.",
    zh: "一个数、跟什么比、背后每天的走势。在线上滑动，数字、日期和涨跌都滚到那一天；几张排成一排时，会一起去到同一天。",
  },
  group: "show",
  requires: ["skeleton"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "The two to six numbers people look at first, at the top of a page.", zh: "页面最上方，大家第一眼要看的两到六个数。" },
    { en: "When “which day was that?” is the next question.", zh: "看到数字后，紧接着会问「这是哪天的事」的时候。" },
  ],
  whenNotToUse: [
    { en: "Comparing lines with each other, or reading exact heights. Use `trend-chart`.", zh: "要比较几条线、要看准高低时，用 `trend-chart`。" },
    { en: "How much of a limit is used up. Use `usage-meter`.", zh: "看额度用了多少，用 `usage-meter`。" },
  ],
  usage: `import { StatRow, StatTile } from "@/components/holdfast-ui/stat-tile"

<StatRow>
  <StatTile label="Orders" points={orders} before={342} beforeLabel="last month" goodWhen="up" />
  <StatTile label="Returned" points={returns} before={2.6} beforeLabel="last month" goodWhen="down" format={(n) => \`\${n}%\`} />
</StatRow>`,
  props: [
    {
      of: "StatTile",
      items: [
        { name: "label", type: "string", description: { en: "What is measured.", zh: "量的是什么。" } },
        { name: "points", type: "{ date: string; value: number | null }[]", description: { en: "Oldest first, evenly spaced. The last one with a value is the big number. `null` breaks the line. For a total, pass the running total, with `steps`.", zh: "从旧到新，间隔相等。最后一个有值的就是大数字，`null` 会让线断开。要显示累计值，就传累计后的数，并加上 `steps`。" } },
        { name: "steps", type: "boolean", default: "false", description: { en: "Each value holds until the next. For running totals, stock and prices, where a slope would be made up.", zh: "每个值一直保持到下一个值为止。累计、库存、价格用它：斜线会让人以为中间在慢慢涨。" } },
        { name: "before", type: "number", description: { en: "The number it is compared with. Also drawn as a dashed line.", zh: "跟哪个数比，图上也会画成一条虚线。" } },
        { name: "beforeLabel", type: "string", description: { en: "What `before` is, in words, for example `last month`.", zh: "`before` 是什么，用文字写，比如「上月同日」。" } },
        { name: "goodWhen", type: '"up" | "down"', description: { en: "Which way is good news. Left out, nothing is judged and the change stays grey.", zh: "往哪边走是好事。不传就不评判好坏，涨跌保持灰色。" } },
        { name: "format", type: "(value: number) => string", default: "in the language of the page", description: { en: "Writes a number, for example with its currency.", zh: "数字怎么写，比如带上货币。" } },
        { name: "formatChange", type: "(now: number, before: number) => string", default: "percent", description: { en: "How far apart two numbers are, without a sign. For rates, percentage points read better.", zh: "两个数差多少，不带正负号。比率类的指标用百分点更清楚。" } },
        { name: "loading", type: "boolean", default: "false", description: { en: "Holds the place while there is nothing yet, and dims what is there while it is fetched again.", zh: "没有数据时先占好位置；重新获取时，已有的数字变淡但不消失。" } },
        { name: "labels", type: "{ better, worse, against, same, up, down, empty, gap, days, loading }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
      ],
    },
    {
      of: "StatRow",
      items: [
        { name: "linked", type: "boolean", default: "true", description: { en: "Point at a day in one tile, and all of them go to that day.", zh: "在一张卡上指到某天，整排都去到那天。" } },
        { name: "children", type: "ReactNode", description: { en: "Two to six tiles. They share their lines, however long a name is.", zh: "两到六张卡。名字再长，各行也对得齐。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "← →", does: { en: "The day before, the day after.", zh: "前一天、后一天。" } },
    { keys: "Home / End", does: { en: "The first or the last day.", zh: "最早或最近的一天。" } },
    { keys: "Escape", does: { en: "Back to the latest number.", zh: "回到最新的数。" } },
  ],
  reducedMotion: { en: "Digits and the dot change place at once, without turning or gliding.", zh: "数字直接换掉，圆点直接到位，不滚动也不滑行。" },
  knobs: [
    { prop: "goodWhen", kind: "choice", options: ["up", "down"], default: "up", label: { en: "Sales are good when", zh: "销售额怎样算好" } },
    { prop: "linked", kind: "toggle", default: true, label: { en: "Move together", zh: "整排联动" } },
    { prop: "loading", kind: "toggle", default: false, label: { en: "Loading", zh: "加载中" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
