import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "tip-group",
  title: { en: "Tip group", zh: "会移动的提示" },
  summary: {
    en: "One tip for a row of buttons. From one button to the next it glides over, stretches to the new width, and its words change in the direction of the hand.",
    zh: "一排按钮共用一个提示。从一个移到下一个时，提示滑过去，同时变宽变窄，里面的字顺着手的方向换。",
  },
  group: "arrange",
  requires: ["kbd"],
  uses: [],
  npm: ["@base-ui/react", "cn"],
  whenToUse: [
    { en: "Toolbars made of icons, where people look for the right one by going along the row.", zh: "全是图标的工具栏，大家会一个个扫过去找。" },
    { en: "To teach shortcuts: name and keys stand next to each other.", zh: "顺便教快捷键：名字和按键写在一起。" },
  ],
  whenNotToUse: [
    { en: "Anything people have to read, or press. A tip is not there on touch screens. Use `popover`.", zh: "必须看到或要点的内容。触屏上没有提示，改用 `popover`。" },
    { en: "A single button. The plain `tooltip` is enough.", zh: "只有一个按钮时，用普通的 `tooltip` 就够了。" },
  ],
  usage: `import { Button } from "@/components/ui/button"
import { Tip, TipGroup } from "@/components/holdfast-ui/tip-group"

<TipGroup>
  <Tip content="Bold" keys="⌘B"><Button size="icon" aria-label="Bold"><BoldIcon /></Button></Tip>
  <Tip content="Link" keys="⌘K" description="Paste an address onto selected words.">
    <Button size="icon" aria-label="Link"><LinkIcon /></Button>
  </Tip>
</TipGroup>`,
  props: [
    {
      of: "TipGroup",
      items: [
        { name: "side", type: '"top" | "bottom" | "left" | "right"', default: '"top"', description: { en: "Which side of the buttons it stands on. Without room there, it changes over by itself.", zh: "提示在按钮的哪一边。那边放不下时会自己换边。" } },
        { name: "delay", type: "number", default: "450", description: { en: "Wait before the first one, in ms. After that it follows at once, until the hand has been away for a moment.", zh: "第一次出现前等多少毫秒。之后立刻跟上，直到鼠标离开了一会儿。" } },
        { name: "container", type: "RefObject<HTMLElement | null>", description: { en: "Where the tip is drawn, instead of at the end of the page.", zh: "提示画在哪个元素里，默认在页面末尾。" } },
      ],
    },
    {
      of: "Tip",
      items: [
        { name: "content", type: "ReactNode", description: { en: "What the button does, in a word or two.", zh: "这个按钮做什么，一两个词。" } },
        { name: "keys", type: "string", description: { en: "The shortcut: `⌘B`, or `G I` for one key after the other. Screen readers get it with the button.", zh: "快捷键，比如 `⌘B`；先后按的写成 `G I`。读屏会跟着按钮一起念。" } },
        { name: "description", type: "ReactNode", description: { en: "One or two more lines, for what the name cannot say.", zh: "名字说不清时，再加一两行说明。" } },
        { name: "figure", type: "ReactNode", description: { en: "A small picture above the words.", zh: "放在文字上方的小图。" } },
        { name: "disabled", type: "boolean", default: "false", description: { en: "For a button whose words are there to read: no tip then.", zh: "按钮上已经写着字时用：不再弹提示。" } },
        { name: "children", type: "ReactElement", description: { en: "The button itself. An icon alone still needs its own `aria-label`.", zh: "按钮本身。只有图标的按钮，仍要自己写 `aria-label`。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", does: { en: "The tip follows the focus, without waiting.", zh: "提示立刻跟着焦点走。" } },
    { keys: "Escape", does: { en: "Puts the tip away. The focus stays on the button.", zh: "收起提示，焦点留在按钮上。" } },
  ],
  reducedMotion: { en: "The tip stands at the next button at once, without gliding.", zh: "提示直接出现在下一个按钮旁，不滑动。" },
  knobs: [
    { prop: "side", kind: "choice", options: ["top", "bottom"], default: "top", label: { en: "Side", zh: "位置" } },
    { prop: "delay", kind: "range", min: 0, max: 1000, step: 50, unit: " ms", default: 450, label: { en: "Delay", zh: "延迟" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
