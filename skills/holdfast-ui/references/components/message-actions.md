# message-actions

The row under an answer: copy, write again, rate with a reason, and switch between versions. Point at a version arrow and the words that differ are tinted; switch, and the tint on the new words drains away from left to right.

Use it for: Under each answer in a chat with a model. A model can answer the same question again, and people want to see what changed.
Use something else for: `answer-stream` already brings copy, rewrite and rating. Use this one when you draw the answer yourself or need versions. Comparing two files line by line. Use `diff-review`.

```tsx
import { MessageActions, VersionText } from "@/components/holdfast-ui/message-actions"

<div className="group/message">
  <VersionText versions={versions} version={at} />
  <MessageActions
    versions={versions}
    version={at}
    onVersionChange={setAt}
    onRegenerate={() => chat.again(id)}
    onRate={(rating, reason) => chat.rate(id, rating, reason)}
  />
</div>
```

MessageActions: `text` string = versions[version]; `versions` string[]; `version` number; `defaultVersion` number = newest; `onVersionChange` (version: number) => void; `onRegenerate` () => unknown; `onRate` (rating: "up" | "down" | null, reason?: string) => unknown; `defaultRating` "up" | "down" | null = null; `reasons` string[] = four reasons; `past` boolean = false; `labels` Partial<labels>

VersionText: `versions` string[]; `version` number; `render` (text: string) => ReactNode

MessageAction: `label` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/message-actions.md
