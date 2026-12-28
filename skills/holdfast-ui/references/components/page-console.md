# page-console

A workbench for work that is running: the tasks on the left with those waiting for you first, what is being done in the middle with a box to write into, and what needs your answer on the right. Two columns and one on smaller screens.

Use it for: Agents, builds, imports: several long jobs that sometimes stop to ask.
Use something else for: A history of finished jobs: use `page-list`. One job inside another page: put a `run-timeline` there.

```tsx
import { PageConsole } from "@/components/holdfast-ui/page-console"
import { PromptBox } from "@/components/holdfast-ui/prompt-box"
import { ToolCalls } from "@/components/holdfast-ui/tool-call"

// Inside a PageShell with width="bleed".
<PageConsole
  layout="bench"
  title="Runs"
  tasks={tasks}
  selected={id}
  onSelect={setId}
  approvals={{ requests, onDecide: (request, decision, note) => api.decide(request, decision, note) }}
  timeline={{ steps }}
  prompt={<PromptBox onSend={(message) => api.send(id, message)} />}
>
  <ToolCalls calls={calls} />
</PageConsole>
```

PageConsole: `title` ReactNode; `description` ReactNode; `actions` ReactNode; `layout` "page" | "bench" = "page"; `tasks` { status, data, error?, attempt?, failedAt?, refreshing?, onRetry? }; `selected` string; `onSelect` (id) => void; `approvals` ApprovalListProps; `plan` PlanReviewProps; `questions` ReactNode; `timeline` RunTimelineProps; `children` ReactNode; `prompt` ReactNode; `aside` ReactNode; `empty` ReactNode; `labels` { tasks }; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/page-console.md
