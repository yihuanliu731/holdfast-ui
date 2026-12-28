import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "tag-input",
  title: { en: "Tag input", zh: "标签输入" },
  summary: {
    en: "Type, press Enter, and the words set into a tag where they stand. Paste a whole list at once, change a tag in place, and see at once which ones are not right.",
    zh: "打完字按回车，字就在原地变成一枚标签。粘贴一整串会一次变多个，标签可以原地改，写错的会标出来。",
  },
  group: "enter",
  requires: ["button", "combobox", "input"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Recipients, labels, keywords: several short things in one field, many of them new.", zh: "收件人、标签、关键词：一个框里填好几个短的东西，而且常有新的。" },
    { en: "Lists people already have somewhere else and only want to paste.", zh: "别处已经有一份名单，只想粘贴过来。" },
  ],
  whenNotToUse: [
    { en: "Choosing several from a short fixed list. Checkboxes show all of it at once.", zh: "从一小串固定选项里选几个，用复选框，一眼看全。" },
    { en: "Choosing exactly one from a long list. Use `search-select`.", zh: "从很长的列表里只选一个，用 `search-select`。" },
  ],
  usage: `import { TagInput } from "@/components/holdfast-ui/tag-input"

<TagInput
  label="To"
  value={to}
  onValueChange={(tags, invalid) => { setTo(tags); setReady(!invalid.length) }}
  validate={(tag) => (tag.includes("@") ? undefined : "not an address")}
  suggestions={contacts}
/>`,
  props: [{
    of: "TagInput",
    items: [
      { name: "label", type: "string", description: { en: "The name of the field for screen readers. Not drawn, and not needed where a label points to it.", zh: "读屏念的名字，不画出来。外面有标签指向它时不用传。" } },
      { name: "value", type: "string[]", description: { en: "The tags, when you keep them yourself.", zh: "自己管理标签时传。" } },
      { name: "defaultValue", type: "string[]", default: "[]", description: { en: "The tags it starts with otherwise.", zh: "不自己管理时，一开始有哪些。" } },
      { name: "onValueChange", type: "(tags: string[], invalid: string[]) => void", description: { en: "All tags, and those among them that `validate` has something against.", zh: "全部标签，以及其中没通过 `validate` 的那些。" } },
      { name: "validate", type: "(tag: string) => string | undefined", description: { en: "Says what is wrong with a tag, in a few words. It stays, marked, and can be put right in place.", zh: "用几个字说明哪里不对。标签会留下并标出来，点开就能改。" } },
      { name: "suggestions", type: "(string | { value: string; detail?: string })[]", description: { en: "Offered in a list while typing. Anything else can be typed as well.", zh: "打字时给出的建议，不在里面的也能直接填。" } },
      { name: "collapse", type: "number", default: "12", description: { en: "How many tags are shown while nobody is in the field. 0 shows all of them.", zh: "没人在填的时候显示几个，其余收成「还有几个」。传 0 就全部显示。" } },
      { name: "placeholder", type: "string", description: { en: "The words in the empty field.", zh: "空着时的提示。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Cannot be changed, and is not sent with a form.", zh: "不能改，也不随表单提交。" } },
      { name: "name", type: "string", description: { en: "Sends every tag with a form, each under this name.", zh: "随表单提交，每个标签都用这个字段名。" } },
      { name: "id", type: "string", description: { en: "For the field itself, so that a label can point to it.", zh: "加在输入框上，给 label 用。" } },
      { name: "aria-label", type: "string", description: { en: "The same as `label`.", zh: "和 `label` 一样。" } },
      { name: "aria-labelledby", type: "string", description: { en: "The id of the element that names it.", zh: "给它命名的元素 id。" } },
      { name: "aria-describedby", type: "string", description: { en: "The id of a hint or an error. `form-row` sets it.", zh: "说明或报错的元素 id，`form-row` 会自动传。" } },
      { name: "aria-invalid", type: "boolean", description: { en: "Marks the whole field as wrong. `form-row` sets it.", zh: "标记整个框有错，`form-row` 会自动传。" } },
      { name: "aria-required", type: "boolean", description: { en: "Says that it has to be filled in. `form-row` sets it.", zh: "说明必填，`form-row` 会自动传。" } },
      { name: "labels", type: "Partial<typeof tagInputLabels.en>", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "className", type: "string", description: { en: "For the outer element.", zh: "加在最外层。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter / ,", does: { en: "Turns what was typed into a tag. On a chosen tag, Enter opens it.", zh: "把打的字变成标签；选中标签时，回车是修改。" } },
    { keys: "Backspace", does: { en: "In an empty field: chooses the last tag. Once more: removes it.", zh: "框里没字时先选中最后一个，再按一次才去掉。" } },
    { keys: "← →", does: { en: "From tag to tag, and back into the field.", zh: "在标签之间移动，走到头回到输入框。" } },
    { keys: "Home / End", does: { en: "To the first tag, or into the field.", zh: "到第一个标签，或回到输入框。" } },
    { keys: "Escape", does: { en: "While a tag is being changed: leaves it as it was.", zh: "修改标签时：放弃修改。" } },
  ],
  reducedMotion: { en: "Tags appear, close up and fold away at once.", zh: "标签直接出现、补位和收起。" },
  knobs: [
    { prop: "suggest", kind: "toggle", default: true, label: { en: "Suggestions", zh: "建议列表" } },
    { prop: "collapse", kind: "range", min: 0, max: 16, step: 1, default: 12, label: { en: "Shown at rest", zh: "平时显示几个" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
