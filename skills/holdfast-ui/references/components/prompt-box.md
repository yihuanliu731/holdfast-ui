# prompt-box

A message box for AI products. What you wrote leaves upwards, the arrow turns into a stop button, and a message that fails comes back exactly as it was.

Use it for: Conversations with a model: questions, instructions, files to look at. Any message with commands or mentions in it.
Use something else for: One field of a form. Use `form-row` with a textarea. Only uploading files. Use `file-drop`.

```tsx
import { PromptBox } from "@/components/holdfast-ui/prompt-box"

<PromptBox
  busy={answering}
  onUpload={(file) => api.upload(file)}
  onSend={({ text, attachments }) => api.send(text, attachments.map((one) => one.result?.id))}
  onStop={() => api.stop()}
  commands={[{ value: "summarize", hint: "The main points" }]}
  mentions={files.map((file) => ({ value: file.name }))}
/>
```

PromptBox: `label` string = "Message"; `onSend` (message: PromptMessage) => unknown; `busy` boolean = false; `onStop` () => void; `queue` boolean = false; `value` string; `defaultValue` string; `onValueChange` (value: string) => void; `commands` PromptWord[]; `mentions` PromptWord[]; `models` PromptModel[]; `model` string; `onModelChange` (model: string) => void; `files` boolean = true; `accept` string; `defaultAttachments` PromptAttachment[]; `onUpload` (file, report, signal) => Promise<Result>; `longPaste` number = 1000; `history` string[]; `maxRows` number = 8; `placeholder` string; `disabled` boolean = false; `labels` Partial<typeof promptBoxLabels.en>

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/prompt-box.md
