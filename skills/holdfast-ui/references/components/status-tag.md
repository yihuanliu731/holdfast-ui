# status-tag

A small tag that says how something is going with a colour and a shape together, and keeps “went up or down” apart from “good or bad”.

Use it for: The state of a row, a card or a job. A change in a number: `trend` for the direction, `tone` for whether that is good.
Use something else for: Something the user can press or remove. Use a button. Categories and labels with no state. Use shadcn/ui `badge`.

```tsx
import { StatusTag } from "@/components/holdfast-ui/status-tag"

<StatusTag tone="success">Paid</StatusTag>
<StatusTag tone="danger" trend="up">+8% errors</StatusTag>
```

StatusTag: `tone` "success" | "warning" | "danger" | "info" | "progress" | "neutral" = "neutral"; `trend` "up" | "down"; `labels` { up, down }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/status-tag.md
