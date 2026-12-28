# answer-stream

Shows a text that is still being written. It arrives in gusts and is read out of a small reserve, so it flows evenly; half-written Markdown never shows, and numbers in the text open their source.

Use it for: Answers of a model, while they are written and afterwards. Texts that have to say where their claims come from.
Use something else for: The steps an agent works through. Use `run-timeline`. A finished article with pictures and its own layout.

```tsx
import { AnswerStream } from "@/components/holdfast-ui/answer-stream"

<AnswerStream
  text={message.text}
  status={message.status}
  thinking={message.thinking}
  sources={message.sources}
  onStop={stop}
  onResume={() => ask({ continueFrom: message.id })}
/>
```

AnswerStream: `text` string; `status` "thinking" | "writing" | "done" | "stopped" | "failed"; `sources` AnswerSource[]; `thinking` string; `thoughtFor` number = measured; `error` string; `onStop` () => void; `onResume` () => void; `onRewrite` () => void; `onRate` (rating: "good" | "bad" | null) => void; `maxHeight` number | string; `labels` Partial<typeof answerStreamLabels.en>

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/answer-stream.md
