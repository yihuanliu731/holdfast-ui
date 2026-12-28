import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "message-actions",
  title: { en: "Message actions", zh: "回答操作栏" },
  summary: {
    en: "The row under an answer: copy, write again, rate with a reason, and switch between versions. Point at a version arrow and the words that differ are tinted; switch, and the tint on the new words drains away from left to right.",
    zh: "回答下面那一排：复制、重写、带原因的好评差评、前后版本切换。指着切换箭头，不一样的词会先铺上底色；切过去以后，新词的底色像退潮一样从左到右退掉。",
  },
  group: "agent",
  requires: ["button", "input", "tooltip"],
  uses: [],
  npm: ["cn", "lucide-react", "@base-ui/react"],
  whenToUse: [
    { en: "Under each answer in a chat with a model.", zh: "对话里模型的每条回答下面。" },
    { en: "A model can answer the same question again, and people want to see what changed.", zh: "同一个问题可以重新回答，而且人想知道改了哪里。" },
  ],
  whenNotToUse: [
    { en: "`answer-stream` already brings copy, rewrite and rating. Use this one when you draw the answer yourself or need versions.", zh: "`answer-stream` 自带复制、重写和评价。回答由你自己画、或者要多版本时才用这个。" },
    { en: "Comparing two files line by line. Use `diff-review`.", zh: "逐行对比两份文件，用 `diff-review`。" },
  ],
  usage: `import { MessageActions, VersionText } from "@/components/holdfast-ui/message-actions"

<div className="group/message">
  <VersionText versions={versions} version={at} />
  <MessageActions
    versions={versions}
    version={at}
    onVersionChange={setAt}
    onRegenerate={() => chat.again(id)}
    onRate={(rating, reason) => chat.rate(id, rating, reason)}
  />
</div>`,
  props: [
    {
      of: "MessageActions",
      items: [
        { name: "text", type: "string", default: "versions[version]", description: { en: "What the copy button copies.", zh: "复制键复制的内容。" } },
        { name: "versions", type: "string[]", description: { en: "Every version of the answer, oldest first. From two on there is a switcher. Give `VersionText` the same list.", zh: "这条回答的所有版本，旧的在前。两版起出现切换器。把同一份列表也交给 `VersionText`。" } },
        { name: "version", type: "number", description: { en: "The version shown, counted from 0, when you keep it yourself.", zh: "自己管理时传当前第几版，从 0 数。" } },
        { name: "defaultVersion", type: "number", default: "newest", description: { en: "Where an uncontrolled switcher starts.", zh: "不自己管理时从哪一版开始。" } },
        { name: "onVersionChange", type: "(version: number) => void", description: { en: "Called when an arrow is pressed.", zh: "按了切换箭头时调用。" } },
        { name: "onRegenerate", type: "() => unknown", description: { en: "Shows the button. Return a promise to show that a new answer is being written; a second press is ignored until it settles.", zh: "传了才有重写键。返回 promise 会显示正在重写，结束前再按不算。" } },
        { name: "onRate", type: '(rating: "up" | "down" | null, reason?: string) => unknown', description: { en: "Shows the thumbs. Called with the vote first, then again with the reason. `null` takes the vote back.", zh: "传了才有好评差评。先回调投票，选了原因再回调一次；`null` 是撤回。" } },
        { name: "defaultRating", type: '"up" | "down" | null', default: "null", description: { en: "The vote that is already there.", zh: "已经投过的票。" } },
        { name: "reasons", type: "string[]", default: "four reasons", description: { en: "What can be wrong with an answer. A field for other words follows them.", zh: "差评可选的原因，后面总跟着一个自己打字的框。" } },
        { name: "past", type: "boolean", default: "false", description: { en: "For an older message: the bar steps back until the message is pointed at or focused. Put `group/message` on the message. It never fades on touch screens.", zh: "给旧消息用：操作栏退淡，指到或聚焦这条消息时回来。消息外层要加 `group/message`。触屏上不变淡。" } },
        { name: "labels", type: "Partial<labels>", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      ],
    },
    {
      of: "VersionText",
      items: [
        { name: "versions", type: "string[]", description: { en: "The same list the bar has.", zh: "和操作栏同一份列表。" } },
        { name: "version", type: "number", description: { en: "Which one to show.", zh: "显示第几版。" } },
        { name: "render", type: "(text: string) => ReactNode", description: { en: "Turns the words into what is shown, for example Markdown. The tint is laid behind whatever it draws.", zh: "把文字变成要显示的内容，比如渲染 Markdown。底色铺在画出来的内容后面。" } },
      ],
    },
    {
      of: "MessageAction",
      items: [{ name: "label", type: "string", description: { en: "The name of a button of your own, also shown when it is pointed at. Pass these as children of `MessageActions`.", zh: "自己加的按钮的名字，指着时也显示。作为 `MessageActions` 的子元素传入。" } }],
    },
  ],
  keyboard: [
    { keys: "Tab", does: { en: "One stop for the whole bar.", zh: "整排只占一个 Tab 位。" } },
    { keys: "← →", does: { en: "Along the bar. On a version arrow the differing words are tinted.", zh: "在栏里移动。停在切换箭头上时，不同的词会铺上底色。" } },
    { keys: "Enter / Space", does: { en: "Presses a button. “Bad answer” moves on to the reasons.", zh: "按下按钮。按「回答得不好」会走到原因上。" } },
    { keys: "Escape", does: { en: "Closes the reasons and goes back to the thumb.", zh: "收起原因，回到差评键。" } },
  ],
  reducedMotion: { en: "The tint on new words stands for a moment and is gone. Nothing unrolls or slides.", zh: "新词的底色停一下就直接消失，不展开也不滑动。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "delay", kind: "range", min: 0, max: 4000, step: 200, unit: "ms", default: 900, label: { en: "Takes", zh: "耗时" } },
    { prop: "regenerate", kind: "toggle", default: true, label: { en: "Offer “write it again”", zh: "提供「重写」" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
