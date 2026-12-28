import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "number-scrub",
  title: { en: "Number scrub", zh: "数字输入" },
  summary: {
    en: "A number field you change by dragging its name sideways. The digits turn like an odometer, a tape below shows how far you have gone, and it works out sums such as 12*3 or +10%.",
    zh: "在名字上左右拖就能改数的数字框。数字像里程表一样一位一位滚，下面拉出一截刻度尺说明走了多远；打字时还认 12*3、+10% 这样的算式。",
  },
  group: "control",
  requires: ["button", "input"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Numbers people know, and still want to nudge: a width, an amount, a quantity.", zh: "心里有数、又想微调的数字：宽度、金额、数量。" },
    { en: "A wide range with small steps, where a slider would be too coarse.", zh: "范围很大、步子很小，滑杆拖不准的时候。" },
  ],
  whenNotToUse: [
    { en: "Trying out a value by eye, such as opacity. Use `fine-slider`.", zh: "看着效果慢慢调的，比如透明度，用 `fine-slider`。" },
    { en: "Digits that are not a quantity: phone numbers, card numbers, codes. Use `input` or `code-input`.", zh: "不表示多少的一串数字，比如电话、卡号、验证码，用 `input` 或 `code-input`。" },
  ],
  usage: `import { FormRow } from "@/components/holdfast-ui/form-row"
import { NumberScrub } from "@/components/holdfast-ui/number-scrub"

const [price, setPrice] = useState<number | null>(1280)

<NumberScrub label="Price" min={0} step={0.5} format={{ style: "currency", currency: "USD" }}
  value={price} onValueChange={setPrice} onValueCommitted={save} />

// In a form the row has the name:
<FormRow label="Amount" error={error}>
  {(control) => <NumberScrub {...control} name="amount" min={0} />}
</FormRow>`,
  props: [{
    of: "NumberScrub",
    items: [
      { name: "label", type: "string", description: { en: "Stands in front, is what one drags, and is the name for screen readers. Inside a `form-row`, which has a name already, leave it out.", zh: "写在前面，拖的就是它，也是读屏软件念的名字。放在 `form-row` 里时不用写，那里已经有名字了。" } },
      { name: "icon", type: "ReactNode", description: { en: "Stands in front of the name, or in its place.", zh: "放在名字前面，或者代替名字。" } },
      { name: "value", type: "number | null", description: { en: "The value, when you keep it yourself. `null` means nothing has been filled in yet.", zh: "自己管理数值时传。`null` 表示还没填。" } },
      { name: "defaultValue", type: "number | null", default: "null", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始值。" } },
      { name: "onValueChange", type: "(value: number | null) => void", description: { en: "On every change, also in the middle of a drag.", zh: "每次变化都调用，拖动途中也算。" } },
      { name: "onValueCommitted", type: "(value: number | null) => void", description: { en: "Once, when the hand lets go, a key has done its work, or typing is over. Save here.", zh: "松手、按键结束或打完字时调用一次，在这里保存。" } },
      { name: "min", type: "number", default: "none", description: { en: "Smallest value.", zh: "最小值。" } },
      { name: "max", type: "number", default: "none", description: { en: "Largest value.", zh: "最大值。" } },
      { name: "step", type: "number", default: "1", description: { en: "Distance between two values. Sets how many decimals are shown.", zh: "相邻两个值的间隔，也决定显示几位小数。" } },
      { name: "unit", type: "string", description: { en: "Written after the number, for example `px`.", zh: "跟在数字后面，比如 `px`。" } },
      { name: "format", type: "Intl.NumberFormatOptions", description: { en: "How the number is written: currency, percent, decimals.", zh: "数字怎么写：货币、百分比、几位小数。" } },
      { name: "locale", type: "string", default: "from the built-in texts", description: { en: "Language of the number, such as `de-DE`. What is typed is read the same way: there `1,5` is one and a half, and `1.5` is sent back with a message.", zh: "按哪种语言写数字，比如 `de-DE`。输入也按它来认：德语里 `1,5` 是一点五，`1.5` 认不准，会提示而不会当成 15。" } },
      { name: "travel", type: "number", default: "6", description: { en: "How many px the hand moves for one step, from 4 up. With Shift every step counts ten.", zh: "手移动多少像素算一步，最少 4。按住 Shift 一步顶十步。" } },
      { name: "placeholder", type: "string", description: { en: "Shown while it is empty.", zh: "还没填时显示的文字。" } },
      { name: "size", type: "\"default\" | \"lg\"", default: "\"default\"", description: { en: "`lg` is for the one number a page is about.", zh: "`lg` 留给一页里最要紧的那个数。" } },
      { name: "name", type: "string", description: { en: "Sends the plain number with a form.", zh: "随表单一起提交时的字段名，提交的是不带格式的数。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Cannot be changed.", zh: "不能改。" } },
      { name: "labels", type: "{ less, more, unclear }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "↑ ↓", does: { en: "One step. With Shift, ten.", zh: "走一步，按住 Shift 走十步。" } },
    { keys: "Page Up / Page Down", does: { en: "Ten steps.", zh: "走十步。" } },
    { keys: "Enter", does: { en: "Works out what was typed: `12*3`, `(8+4)/2`, `+10%`. Pressed again, it sends the form.", zh: "算出刚打的内容：`12*3`、`(8+4)/2`、`+10%`。再按一次才提交表单。" } },
    { keys: "Escape", does: { en: "During a drag: back to where it was. While typing: forgets what was typed.", zh: "拖动时：回到原来的数。打字时：放弃刚才输入的。" } },
  ],
  reducedMotion: { en: "Digits change at once and the tape appears without sliding out.", zh: "数字直接换掉，刻度尺直接出现，不滚也不滑。" },
  knobs: [
    { prop: "step", kind: "range", min: 1, max: 20, step: 1, default: 1, label: { en: "Step", zh: "步长" } },
    { prop: "travel", kind: "range", min: 4, max: 16, step: 1, unit: "px", default: 6, label: { en: "Travel per step", zh: "每步移动" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
