import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "compare-slider",
  title: { en: "Compare slider", zh: "前后对比" },
  summary: {
    en: "Two pictures on top of each other, and a seam to drag between them. The seam bends like a string when you pull it fast, and swings straight when you let go.",
    zh: "两张图叠在一起，拖中间的缝看差别。拖得快时，缝会像弦一样弯过去，松手再弹直。",
  },
  group: "show",
  requires: [],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "The same thing twice, in the same frame: a retouched photo, a map in two years, a page before and after a redesign.", zh: "同一个画面的两个版本：修图前后、两个年份的地图、改版前后的页面。" },
    { en: "The difference is in the details, and people want to look at the same spot in both.", zh: "差别在细处，想盯着同一个位置来回看。" },
  ],
  whenNotToUse: [
    { en: "Pictures that do not line up. Put them next to each other, or use `image-viewer`.", zh: "两张图对不上位置时，并排放，或用 `image-viewer`。" },
    { en: "Changes in text or code. Use `diff-review`.", zh: "看文字或代码改了哪里，用 `diff-review`。" },
  ],
  usage: `import { CompareSlider } from "@/components/holdfast-ui/compare-slider"

<CompareSlider label="The harbour, 1990 and today" before={<img src="/1990.jpg" alt="…" />} after={<img src="/today.jpg" alt="…" />} />`,
  props: [{
    of: "CompareSlider",
    items: [
      { name: "label", type: "string", description: { en: "What is compared. The name of the slider for screen readers.", zh: "比的是什么，也是读屏软件念的名字。" } },
      { name: "before", type: "ReactNode", description: { en: "On the left, or on top. A picture, or anything else.", zh: "左边（竖向时在上面）的内容，图片或别的都行。" } },
      { name: "after", type: "ReactNode", description: { en: "On the right, or below.", zh: "右边（竖向时在下面）的内容。" } },
      { name: "value", type: "number", description: { en: "How much of `before` is shown, from 0 to 100, when you keep it yourself.", zh: "露出多少「之前」，0 到 100，自己管理时传。" } },
      { name: "defaultValue", type: "number", default: "50", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始值。" } },
      { name: "onValueChange", type: "(value: number) => void", description: { en: "On every change, also in the middle of a drag.", zh: "每次变化都调用，拖动途中也算。" } },
      { name: "onValueCommitted", type: "(value: number) => void", description: { en: "Once, when the hand lets go or a key has done its work.", zh: "松手或按键结束时调用一次。" } },
      { name: "orientation", type: `"horizontal" | "vertical"`, default: `"horizontal"`, description: { en: "Which way the seam travels.", zh: "缝往哪个方向走。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "The seam stays where it is.", zh: "缝不能动。" } },
      { name: "labels", type: "{ before, after, shares }", description: { en: "Replace the built-in texts, for example with “1990” and “Today”.", zh: "换掉自带的文字，比如换成「1990 年」和「现在」。" } },
    ],
  }],
  keyboard: [
    { keys: "← → ↑ ↓", does: { en: "Moves the seam by 1%.", zh: "缝移动 1%。" } },
    { keys: "Page Up / Page Down", does: { en: "A bigger step.", zh: "走一大步。" } },
    { keys: "Home / End", does: { en: "Shows only one of the two.", zh: "只看其中一张。" } },
    { keys: "Escape", does: { en: "During a drag: back to where it was.", zh: "拖动时：回到原来的位置。" } },
  ],
  reducedMotion: { en: "The seam follows the hand and stays straight.", zh: "缝照样跟手，但不弯也不弹。" },
  knobs: [
    { prop: "orientation", kind: "choice", options: ["horizontal", "vertical"], default: "horizontal", label: { en: "Direction", zh: "方向" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
