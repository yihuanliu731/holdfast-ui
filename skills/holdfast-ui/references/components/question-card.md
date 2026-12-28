# question-card

A card for an agent that stops to let you choose. Number keys answer, each answered question slides up into a one-line record that can be reopened, and there is room for an answer of your own.

Use it for: An agent cannot go on until a person picks between a few ways. Two to five related questions that are quicker to answer one after the other than to type out.
Use something else for: Yes or no to a command or a change. Use `approval-card`. A setting the person opened themselves. Use `segmented` or a form.

```tsx
import { QuestionCard } from "@/components/holdfast-ui/question-card"

<QuestionCard
  questions={[{ id: "db", ask: "Which database?", other: true, options: [
    { value: "pg", label: "Postgres", recommended: "the project already runs it." },
    { value: "sqlite", label: "SQLite", detail: "One file, no server." },
  ] }]}
  onAnswer={(answers) => agent.reply(answers)}
  onLater={() => agent.park()}
/>
```

QuestionCard: `questions` { id, ask, why?, options: { value, label, detail?, recommended? }[], many?, other? }[]; `onAnswer` (answers: Record<id, { values, other? }>) => unknown; `onLater` () => void; `labels` Partial<labels>

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/question-card.md
