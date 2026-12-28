import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "fine-slider",
  title: { en: "Fine slider", zh: "刻度滑杆" },
  summary: {
    en: "A slider with its name and value inside the bar. The ruler rises around your hand, it gives a little at the ends, and the number can be typed.",
    zh: "名字和数值都在滑杆里面。拖动时手边的刻度会像水一样抬起来，拉过头会轻轻回弹，数值也能直接打字改。",
  },
  group: "control",
  requires: ["input"],
  uses: [],
  npm: ["cn"],
  whenToUse: [
    { en: "Settings people try out while they look at the result: size, opacity, speed.", zh: "一边看效果一边调的设置：大小、透明度、速度。" },
    { en: "Several values below each other. Each one takes a single line.", zh: "好几个数值排在一起，每个只占一行。" },
  ],
  whenNotToUse: [
    { en: "A number people know by heart, such as an amount or an age. Use `number-scrub`.", zh: "心里已经有数的，比如金额、年龄，用 `number-scrub`。" },
    { en: "Three or four choices. Use `segmented`.", zh: "只有三四个选项时，用 `segmented`。" },
  ],
  usage: `import { FineSlider } from "@/components/holdfast-ui/fine-slider"
import { FormRow } from "@/components/holdfast-ui/form-row"

<FineSlider label="Corners" unit="px" max={64} home={24} value={radius} onValueChange={setRadius} onValueCommitted={save} />

// In a form the row has the name:
<FormRow label="Volume" error={error}>
  {(control) => <FineSlider {...control} name="volume" unit="%" />}
</FormRow>`,
  props: [{
    of: "FineSlider",
    items: [
      { name: "label", type: "string", description: { en: "Stands inside the bar, and is its name for screen readers. Inside a `form-row`, which has a name already, leave it out.", zh: "画在里面，也是读屏的名字。放在 `form-row` 里时不用写，那里已经有名字了。" } },
      { name: "value", type: "number", description: { en: "The value, when you keep it yourself.", zh: "自己管理数值时传。" } },
      { name: "defaultValue", type: "number", default: "home, else min", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始值。" } },
      { name: "onValueChange", type: "(value: number) => void", description: { en: "On every change, also in the middle of a drag.", zh: "每次变化都调用，拖动途中也算。" } },
      { name: "onValueCommitted", type: "(value: number) => void", description: { en: "Once, when the hand lets go or a key has done its work. Save here.", zh: "松手或按键结束时调用一次，在这里保存。" } },
      { name: "min", type: "number", default: "0", description: { en: "Smallest value.", zh: "最小值。" } },
      { name: "max", type: "number", default: "100", description: { en: "Largest value.", zh: "最大值。" } },
      { name: "step", type: "number", default: "1", description: { en: "Distance between two values. Sets how many decimals are shown.", zh: "相邻两个值的间隔，也决定显示几位小数。" } },
      { name: "from", type: "number", default: "min", description: { en: "Where the filled part begins. For −50 to 50, use 0.", zh: "填充从哪里开始。范围是 −50 到 50 时传 0。" } },
      { name: "home", type: "number", description: { en: "The recommended value. The bar holds on to it lightly, and a double click goes back to it.", zh: "推荐值。拖到附近会轻轻吸住，双击回到它。" } },
      { name: "unit", type: "string", description: { en: "Written after the number, for example `px`.", zh: "跟在数字后面，比如 `px`。" } },
      { name: "ticks", type: "number", default: "41", description: { en: "How many lines the ruler has. 0 leaves it out.", zh: "刻度线有几条，传 0 就不画。" } },
      { name: "name", type: "string", description: { en: "Sends the value with a form.", zh: "随表单一起提交时的字段名。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Cannot be changed.", zh: "不能改。" } },
      { name: "labels", type: "{ type }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "← → ↑ ↓", does: { en: "One step.", zh: "走一步。" } },
    { keys: "Page Up / Page Down", does: { en: "A bigger step.", zh: "走一大步。" } },
    { keys: "Home / End", does: { en: "To the smallest or largest value.", zh: "到最小或最大。" } },
    { keys: "Escape", does: { en: "During a drag: back to where it was. While typing: forgets what was typed.", zh: "拖动时：回到原来的值。打字时：放弃刚才输入的。" } },
  ],
  reducedMotion: { en: "The bar and the ruler change at once, without gliding or springing back.", zh: "滑杆和刻度直接到位，不滑动也不回弹。" },
  knobs: [
    { prop: "step", kind: "range", min: 1, max: 8, step: 1, default: 1, label: { en: "Step", zh: "步长" } },
    { prop: "ticks", kind: "range", min: 0, max: 61, step: 1, default: 41, label: { en: "Lines", zh: "刻度数" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
