import type { Meta } from "../lib/meta"

const shared = [
  { name: "label", type: "string", description: { en: "What the colour is for, for screen readers. Inside a `form-row`, which has a name already, leave it out.", zh: "读屏念的名字：这个颜色用在哪里。放在 `form-row` 里时不用写，那里已经有名字了。" } },
  { name: "value", type: "string", description: { en: "`#rrggbb`, or `#rrggbbaa` with `alpha`, when you keep it yourself.", zh: "自己管理时传，写成 `#rrggbb`；开了 `alpha` 是 `#rrggbbaa`。" } },
  { name: "defaultValue", type: "string", default: "\"#2b7fff\"", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始值。" } },
  { name: "onValueChange", type: "(value: string) => void", description: { en: "On every change, also in the middle of a drag.", zh: "每次变化都调用，拖动途中也算。" } },
  { name: "onValueCommitted", type: "(value: string) => void", description: { en: "Once, when the hand lets go, a key has done its work, or a preset was pressed. Save here.", zh: "松手、按键结束或点了预设色时调用一次，在这里保存。" } },
  { name: "alpha", type: "boolean", default: "false", description: { en: "Adds a bar for the opacity.", zh: "多一条调透明度的。" } },
  { name: "presets", type: "{ value: string; label: string }[]", default: "[]", description: { en: "Colours to start from, usually those of your brand. The label is the name for screen readers.", zh: "一排现成的颜色，一般放品牌色。`label` 是读屏软件念的名字。" } },
  { name: "contrast", type: "boolean", default: "true", description: { en: "Says whether white or black text reads better on the colour, and whether it passes WCAG. See-through colours are judged on white.", zh: "写出这个颜色上放白字还是黑字更清楚、是否达到 WCAG。半透明的颜色按衬在白底上算。" } },
  { name: "name", type: "string", description: { en: "Sends the colour with a form.", zh: "随表单一起提交时的字段名。" } },
  { name: "disabled", type: "boolean", default: "false", description: { en: "Cannot be changed.", zh: "不能改。" } },
  { name: "labels", type: "{ saturation, brightness, hue, opacity, hex, pick, white, black, clearer, low, large, unclear, choose }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
]

export const meta: Meta = {
  name: "color-picker",
  title: { en: "Color picker", zh: "调色板" },
  summary: {
    en: "Pick a colour with a drop that holds it. While you drag, the picker says whether white or black text reads better on it, with the contrast ratio.",
    zh: "拖着一颗装着颜色的水滴来调色。拖的同时写出上面放白字还是黑字更清楚、对比度是多少。",
  },
  group: "control",
  requires: ["button", "input", "popover"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "People choose a colour of their own: a brand, a label, a chart.", zh: "让人自己定颜色：品牌色、标签色、图表色。" },
    { en: "Text will stand on that colour, so it has to stay readable.", zh: "颜色上面还要放字，得保证看得清。" },
  ],
  whenNotToUse: [
    { en: "A handful of fixed colours is enough. Use `radio-group` with swatches.", zh: "几个固定颜色就够用时，用 `radio-group` 配色块。" },
    { en: "Light or dark, one of two or three looks. Use `segmented`.", zh: "浅色深色这种两三选一，用 `segmented`。" },
  ],
  usage: `import { ColorField, ColorPicker } from "@/components/holdfast-ui/color-picker"
import { FormRow } from "@/components/holdfast-ui/form-row"

<ColorPicker
  label="Accent"
  value={accent}
  onValueChange={setAccent}
  onValueCommitted={save}
  presets={[{ value: "#0e9f6e", label: "Moss" }, { value: "#ef5b3c", label: "Persimmon" }]}
/>

// As one field among others, with the picker in a popover:
<ColorField label="Accent" name="accent" value={accent} onValueChange={setAccent} />

// In a form the row has the name:
<FormRow label="Accent" error={error}>
  {(control) => <ColorField {...control} name="accent" />}
</FormRow>`,
  props: [
    { of: "ColorPicker", items: shared },
    {
      of: "ColorField",
      items: [
        ...shared,
        { name: "id", type: "string", description: { en: "The id of the field. A `form-row` hands it over.", zh: "这个字段的 id，`form-row` 会传过来。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "← →", does: { en: "Saturation, one per cent. With Shift, ten.", zh: "饱和度走 1%，按住 Shift 走 10%。" } },
    { keys: "↑ ↓", does: { en: "Brightness, one per cent. With Shift, ten.", zh: "明度走 1%，按住 Shift 走 10%。" } },
    { keys: "Enter", does: { en: "In the field: takes `#abc`, `#aabbcc` or `rgb(…)`.", zh: "在输入框里：认 `#abc`、`#aabbcc`、`rgb(…)`。" } },
    { keys: "Enter / Space / ↓", does: { en: "On the field: opens the picker.", zh: "在字段上：打开调色板。" } },
    { keys: "Escape", does: { en: "During a drag: back to the old colour. While typing: forgets what was typed. Otherwise it closes the popover.", zh: "拖动时：回到原来的颜色。打字时：放弃刚才输入的。其他时候：关掉弹出层。" } },
  ],
  reducedMotion: { en: "The drop stays round and is at its new place at once.", zh: "水滴保持圆形，直接到新位置。" },
  knobs: [
    { prop: "alpha", kind: "toggle", default: false, label: { en: "Opacity", zh: "透明度" } },
    { prop: "contrast", kind: "toggle", default: true, label: { en: "Contrast", zh: "对比度" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [{ name: "WCAG 2.2", url: "https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio", note: { en: "The formula for the contrast ratio.", zh: "对比度的算法。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
