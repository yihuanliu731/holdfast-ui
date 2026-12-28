# approval-card

A card for an agent that stops to ask: the exact command, the reason and the risks, then approve once, always allow a stated scope, or deny with a reason. A stray press does not approve anything.

Use it for: An agent or automation waits for a person before it runs a command, writes a file or calls a service. Several requests can pile up: use `ApprovalList`, which moves focus on to the next one.
Use something else for: A person asked for the action themselves. Use `confirm`. Approving a whole list of planned steps. Use `plan-review`.

```tsx
import { ApprovalList } from "@/components/holdfast-ui/approval-card"

<ApprovalList
  requests={requests}
  onDecide={(id, decision, note) => agent.answer(id, decision, note)}
/>
```

ApprovalCard: `request` { id, title, command, reason?, risks?, scope? }; `onDecide` (decision: "once" | "always" | "deny", note: string) => unknown; `labels` Partial<labels>; `className` string

ApprovalList: `requests` ApprovalRequest[]; `onDecide` (id, decision, note) => unknown; `labels` Partial<labels>; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/approval-card.md
