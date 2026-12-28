# plan-review

A plan you approve or skip step by step before it runs. The run button says why it is unavailable, and while it runs the total stays at the number you approved.

Use it for: An agent proposes several steps and a person should choose which of them run.
Use something else for: One action. Use `approval-card`. Nothing to decide, only to watch. Use `run-timeline`.

```tsx
import { PlanReview } from "@/components/holdfast-ui/plan-review"

<PlanReview steps={plan.steps} running={plan.running} onRun={(ids) => agent.run(ids)} />
```

PlanReview: `steps` { id, title, detail?, status? }[]; `decisions` Record<string, "approved" | "skipped">; `defaultDecisions` PlanDecisions = {}; `onDecisionsChange` (decisions) => void; `running` boolean = false; `onRun` (approvedIds: string[]) => unknown; `title` string = "Plan"; `labels` Partial<labels>; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/plan-review.md
