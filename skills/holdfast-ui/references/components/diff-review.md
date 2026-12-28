# diff-review

Shows what changed between two texts and lets a person accept or reject it change by change. The bar beside a change becomes a tick or a cross, and the next one slides into view.

Use it for: Edits by an agent that a person should look through before they count. Two versions of a text, a setting or a contract that have to become one.
Use something else for: One yes or no for the whole thing. Use `approval-card`. Looking at two pictures. Use `compare-slider`.

```tsx
import { DiffReview } from "@/components/holdfast-ui/diff-review"

<DiffReview
  title="send-reminders.ts"
  before={file.text}
  after={edit.text}
  onFinish={({ text }) => save(file.path, text)}
/>
```

DiffReview: `before` string; `after` string; `pieces` DiffPiece[]; `title` ReactNode = Changes; `onDecide` (change: DiffChange, decision?: "accepted" | "rejected") => void; `onFinish` (result: DiffResult) => void; `view` "unified" | "split"; `defaultView` "unified" | "split" = unified; `onViewChange` (view) => void; `context` number = 3; `wrap` boolean = true; `renderLine` (part: string, line: DiffLine) => ReactNode; `shortcuts` boolean = true; `maxHeight` number | string = 420; `labels` Partial<typeof diffReviewLabels.en>

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/diff-review.md
