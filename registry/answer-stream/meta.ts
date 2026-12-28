import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "answer-stream",
  title: { en: "Answer stream", zh: "边写边出的回答" },
  summary: {
    en: "Shows a text that is still being written. It arrives in gusts and is read out of a small reserve, so it flows evenly; half-written Markdown never shows, and numbers in the text open their source.",
    zh: "显示一段还在写的回答。模型一阵一阵地吐字，画面上匀速流出来；没写完的 Markdown 不会露出符号，文中的角标能看来源。",
  },
  group: "agent",
  requires: ["button"],
  uses: [],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "Answers of a model, while they are written and afterwards.", zh: "模型的回答，正在写的和写完的都能用。" },
    { en: "Texts that have to say where their claims come from.", zh: "要说明出处的文字。" },
  ],
  whenNotToUse: [
    { en: "The steps an agent works through. Use `run-timeline`.", zh: "Agent 一步步在做什么，用 `run-timeline`。" },
    { en: "A finished article with pictures and its own layout.", zh: "带图片、有自己版式的成稿文章。" },
  ],
  usage: `import { AnswerStream } from "@/components/holdfast-ui/answer-stream"

<AnswerStream
  text={message.text}
  status={message.status}
  thinking={message.thinking}
  sources={message.sources}
  onStop={stop}
  onResume={() => ask({ continueFrom: message.id })}
/>`,
  props: [{
    of: "AnswerStream",
    items: [
      { name: "text", type: "string", description: { en: "Everything written so far. Hand over the whole text each time it grows.", zh: "到现在为止写的全部文字，每次变长都把整段传进来。" } },
      { name: "status", type: "\"thinking\" | \"writing\" | \"done\" | \"stopped\" | \"failed\"", description: { en: "Where the answer stands.", zh: "回答进行到哪一步。" } },
      { name: "sources", type: "AnswerSource[]", description: { en: "`{ title, url, quote }`. `[1]` in the text points to the first of them. A number and its sentence light up together, and a source lights every sentence that leans on it. What `quote` shares with the sentence stands out in the card.", zh: "`{ title, url, quote }`。文中的 `[1]` 指第一条。指着角标，它撑着的那句话会亮起来；指着来源，引用它的每一句都亮。`quote` 里和那句话相同的词和数字会在卡片里加重。" } },
      { name: "thinking", type: "string", description: { en: "The thoughts so far. Their last line is shown while they are going on, all of them when opened.", zh: "思考过程。进行中显示最后一行，点开看全部。" } },
      { name: "thoughtFor", type: "number", default: "measured", description: { en: "Seconds. Otherwise the time from \"thinking\" to \"writing\" is measured.", zh: "想了几秒。不传就自己计时。" } },
      { name: "error", type: "string", description: { en: "Why it failed, in words for the reader.", zh: "失败的原因，写给看的人。" } },
      { name: "onStop", type: "() => void", description: { en: "Shows a stop button while it is going on.", zh: "传了就在进行中显示停止按钮。" } },
      { name: "onResume", type: "() => void", description: { en: "Goes on after a stop or a failure. What is written stays; add to `text`.", zh: "停止或失败后接着写。已写的留着，继续往 `text` 后面加。" } },
      { name: "onRewrite", type: "() => void", description: { en: "Shows a button that asks for another answer.", zh: "传了就显示重写按钮。" } },
      { name: "onRate", type: "(rating: \"good\" | \"bad\" | null) => void", description: { en: "Shows two buttons to rate the answer. `null` when a rating is taken back.", zh: "传了就显示好和不好两个按钮。取消评价时是 `null`。" } },
      { name: "maxHeight", type: "number | string", description: { en: "Scrolls inside itself from this height on. Without it, it follows in whatever it stands in.", zh: "超过这个高度就在自己里面滚动。不传就跟着外层滚动。" } },
      { name: "labels", type: "Partial<typeof answerStreamLabels.en>", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Tab", does: { en: "To a number in the text: its source opens beside it and its sentence lights up. The sources below are one stop.", zh: "走到文中的角标时，旁边打开来源小卡，那句话同时亮起。下面的来源条只占一站。" } },
    { keys: "← →", does: { en: "In the sources: to the next or previous one. Home and End go to the first and the last.", zh: "在来源条里：上一个、下一个。Home 和 End 到头尾。" } },
    { keys: "Enter", does: { en: "Opens the source, or the thoughts.", zh: "打开来源，或展开思考过程。" } },
    { keys: "Escape", does: { en: "Closes the source card. The focus is on its number again.", zh: "关掉来源小卡，焦点回到角标。" } },
  ],
  reducedMotion: { en: "Text appears as it arrives, without fading and without the point of light travelling. Sentences light up and go out at once.", zh: "文字到了就显示，不淡入，光点也不滑动。句子直接亮、直接退。" },
  knobs: [
    { prop: "gust", kind: "range", min: 10, max: 120, step: 5, default: 34, label: { en: "Size of the gusts", zh: "一次吐多少字" } },
    { prop: "outcome", kind: "choice", options: ["done", "failed"], default: "done", label: { en: "Outcome", zh: "结果" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
