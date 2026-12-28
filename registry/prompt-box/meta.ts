import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "prompt-box",
  title: { en: "Prompt box", zh: "对话输入框" },
  summary: {
    en: "A message box for AI products. What you wrote leaves upwards, the arrow turns into a stop button, and a message that fails comes back exactly as it was.",
    zh: "给 AI 产品用的输入框。发送时文字往上送出去，箭头变成停止键；没发成的内容会原样放回来。",
  },
  group: "agent",
  requires: ["button", "dropdown-menu", "textarea"],
  uses: [],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "Conversations with a model: questions, instructions, files to look at.", zh: "跟模型对话：提问、下指令、给它看文件。" },
    { en: "Any message with commands or mentions in it.", zh: "消息里要用命令或引用的地方。" },
  ],
  whenNotToUse: [
    { en: "One field of a form. Use `form-row` with a textarea.", zh: "表单里的一栏，用 `form-row` 加多行输入框。" },
    { en: "Only uploading files. Use `file-drop`.", zh: "只是上传文件，用 `file-drop`。" },
  ],
  usage: `import { PromptBox } from "@/components/holdfast-ui/prompt-box"

<PromptBox
  busy={answering}
  onUpload={(file) => api.upload(file)}
  onSend={({ text, attachments }) => api.send(text, attachments.map((one) => one.result?.id))}
  onStop={() => api.stop()}
  commands={[{ value: "summarize", hint: "The main points" }]}
  mentions={files.map((file) => ({ value: file.name }))}
/>`,
  props: [{
    of: "PromptBox",
    items: [
      { name: "label", type: "string", default: '"Message"', description: { en: "The name of the field for screen readers.", zh: "读屏念的名字。" } },
      { name: "onSend", type: "(message: PromptMessage) => unknown", description: { en: "`{ text, attachments, commands, mentions, model }`. Return a promise that settles when the message has arrived. Reject it and the message goes back into the box, with the error's own words.", zh: "`{ text, attachments, commands, mentions, model }`。返回一个 promise，消息送到时完成。失败时内容会放回输入框，并显示错误里写的原因。" } },
      { name: "busy", type: "boolean", default: "false", description: { en: "An answer is being written: the button stops it.", zh: "正在回答，这时按钮用来停止。" } },
      { name: "onStop", type: "() => void", description: { en: "The stop button was pressed.", zh: "按了停止。" } },
      { name: "queue", type: "boolean", default: "false", description: { en: "Messages written during an answer wait, and are sent after it.", zh: "回答途中写的消息先排队，答完再发。" } },
      { name: "value", type: "string", description: { en: "The text, when you keep it yourself.", zh: "自己管理文字时传。" } },
      { name: "defaultValue", type: "string", description: { en: "The text it starts with otherwise.", zh: "不自己管理时的初始文字。" } },
      { name: "onValueChange", type: "(value: string) => void", description: { en: "On every change of the text.", zh: "文字每次变化时调用。" } },
      { name: "commands", type: "PromptWord[]", description: { en: "Offered after a `/`.", zh: "输入 `/` 时列出来。" } },
      { name: "mentions", type: "PromptWord[]", description: { en: "Offered after an `@`.", zh: "输入 `@` 时列出来。" } },
      { name: "models", type: "PromptModel[]", description: { en: "Models or modes to choose from. Without them there is no picker.", zh: "可选的模型或模式，不传就没有这个选择。" } },
      { name: "model", type: "string", description: { en: "The chosen one, when you keep it yourself.", zh: "自己管理选中哪个时传。" } },
      { name: "onModelChange", type: "(model: string) => void", description: { en: "Another one was chosen.", zh: "换了模型时调用。" } },
      { name: "files", type: "boolean", default: "true", description: { en: "`false` takes no files.", zh: "传 `false` 就不收文件。" } },
      { name: "accept", type: "string", description: { en: "File types to pick from, as in `<input accept>`.", zh: "能选哪些文件类型，写法和 `<input accept>` 一样。" } },
      { name: "defaultAttachments", type: "PromptAttachment[]", description: { en: "What is already attached, from a saved draft for example. The address of a picture stays yours: it is never revoked in here.", zh: "一开始就带着的附件，比如来自存好的草稿。图片地址归你管，这里不会吊销它。" } },
      { name: "onUpload", type: "(file, report, signal) => Promise<Result>", description: { en: "Uploads a file as soon as it is added. Call `report` with a share from 0 to 1. What it resolves with comes back in the message as `attachment.result`; put it before `onSend`, and its type is known there. Without it files are handed over with the message.", zh: "文件一加进来就上传，用 `report` 报告 0 到 1 的进度。返回的东西随消息回来，在 `attachment.result` 里；写在 `onSend` 前面，类型会自动带过去。不传的话，文件随消息一起交给你。" } },
      { name: "longPaste", type: "number", default: "1000", description: { en: "A pasted text from this length on becomes an attachment.", zh: "粘贴的文字到这个长度就变成附件。" } },
      { name: "history", type: "string[]", description: { en: "Earlier messages, oldest first. Without it the box remembers its own.", zh: "以前发过的消息，从早到晚。不传的话它自己记。" } },
      { name: "maxRows", type: "number", default: "8", description: { en: "How many rows it grows to before it scrolls.", zh: "最多长到几行，再多就在里面滚动。" } },
      { name: "placeholder", type: "string", description: { en: "Shown while it is empty.", zh: "没写字时显示的提示。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Nothing can be written, attached or removed.", zh: "不能写，也不能加减附件。" } },
      { name: "labels", type: "Partial<typeof promptBoxLabels.en>", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter", does: { en: "Sends. In an input method it only ends the word.", zh: "发送。输入法组字时只用来选字。" } },
    { keys: "Shift + Enter", does: { en: "A new line.", zh: "换行。" } },
    { keys: "/ @", does: { en: "Offers commands and mentions. Arrow keys choose, Enter or Tab inserts, Escape closes.", zh: "出命令和引用。上下键选，回车或 Tab 插入，Escape 关掉。" } },
    { keys: "↑ ↓", does: { en: "With the caret at the very beginning: earlier messages, and back.", zh: "光标在最开头时：翻以前发过的消息，再翻回来。" } },
    { keys: "Backspace", does: { en: "Behind a command or a mention: removes all of it.", zh: "在命令或引用后面按：整个删掉。" } },
  ],
  reducedMotion: { en: "The text is gone at once, the box closes without gliding, and the arc stands still.", zh: "文字直接清空，框直接变矮，外圈的弧不转。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Outcome", zh: "发送结果" } },
    { prop: "queue", kind: "toggle", default: true, label: { en: "Queue", zh: "可以排队" } },
    { prop: "maxRows", kind: "range", min: 2, max: 12, step: 1, default: 8, label: { en: "Rows", zh: "最多几行" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
