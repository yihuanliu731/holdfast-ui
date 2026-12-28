import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "ghost-text",
  title: { en: "Ghost text", zh: "灰字续写" },
  summary: {
    en: "A text field that offers the rest of the sentence in grey when the hand rests. Tab takes it, and the grey turns solid from left to right.",
    zh: "写着写着停下来，后面出现灰色的续句。按 Tab 收下，灰字从左到右变实。",
  },
  group: "enter",
  requires: ["button", "kbd", "textarea"],
  uses: [],
  npm: ["cn"],
  whenToUse: [
    { en: "Replies, notes and descriptions where many sentences end in a way that can be guessed.", zh: "回复、备注、描述这类很多句子猜得到结尾的地方。" },
    { en: "You have something that can continue a text: a model, or your own list of stock phrases.", zh: "手上有能续写的东西：模型，或者自己的常用语列表。" },
  ],
  whenNotToUse: [
    { en: "A choice from a fixed list. Use `search-select`.", zh: "从固定的几项里选，用 `search-select`。" },
    { en: "A chat box with attachments and commands. Use `prompt-box`.", zh: "带附件和指令的对话框，用 `prompt-box`。" },
  ],
  usage: `import { GhostText } from "@/components/holdfast-ui/ghost-text"
import { FormRow } from "@/components/holdfast-ui/form-row"

const [text, setText] = useState("")

<FormRow label="Reply">
  {(control) => (
    <GhostText
      {...control}
      value={text}
      onValueChange={setText}
      // Answer with the new part only, or null.
      suggest={async (text, { signal }) => {
        const res = await fetch("/api/continue", { method: "POST", body: text, signal })
        return res.ok ? res.text() : null
      }}
    />
  )}
</FormRow>`,
  props: [{
    of: "GhostText",
    items: [
      { name: "suggest", type: "(text: string, { signal }) => Promise<string | null>", description: { en: "What could follow `text`: only the new part. `null` when there is nothing to offer. A rejection is ignored.", zh: "接在 `text` 后面的内容，只返回新增部分；没有可给的返回 `null`。失败就当没有。" } },
      { name: "value", type: "string", description: { en: "The text, when you keep it yourself.", zh: "自己管理文字时传。" } },
      { name: "defaultValue", type: "string", default: "\"\"", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始文字。" } },
      { name: "onValueChange", type: "(value: string) => void", description: { en: "On every change, also when a suggestion is taken.", zh: "每次变化都调用，收下建议时也算。" } },
      { name: "delay", type: "number", default: "350", description: { en: "How long the hand has to rest before `suggest` is asked, in ms.", zh: "停手多久才去问 `suggest`，毫秒。" } },
      { name: "label", type: "string", description: { en: "The name of the field for screen readers. Inside a `form-row`, which has a name already, leave it out.", zh: "读屏念的名字。放在 `form-row` 里时不用写。" } },
      { name: "rows", type: "number", default: "3", description: { en: "Lines at rest. With 1 it is as high as an input, and grows from there.", zh: "静止时几行。传 1 就和单行输入框一样高，写多了再长。" } },
      { name: "maxRows", type: "number", default: "8", description: { en: "From this many lines on it scrolls.", zh: "超过这么多行就滚动。" } },
      { name: "labels", type: "{ offer, accept, tap }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "Takes the suggestion. With no suggestion it moves on, as usual.", zh: "收下整句。没有灰字时照常换焦点。" } },
    { keys: "Ctrl / ⌘ + →", does: { en: "Takes the next word. In right-to-left text it is the left arrow.", zh: "只收下一个词。从右到左的文字里用左方向键。" } },
    { keys: "Escape", does: { en: "Puts the suggestion away until you write on.", zh: "收起灰字，继续打字前不再出现。" } },
  ],
  reducedMotion: { en: "Taken words are solid at once, and the key does not move.", zh: "收下的字直接变实，键帽不动。" },
  knobs: [
    { prop: "delay", kind: "range", min: 100, max: 1200, step: 50, default: 350, unit: "ms", label: { en: "Delay", zh: "停顿" } },
    { prop: "rows", kind: "range", min: 1, max: 8, step: 1, default: 3, label: { en: "Lines", zh: "行数" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
