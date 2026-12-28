# tool-call

The tools an agent has used, one row each, with their durations drawn on one shared time scale. Failures open with a retry; a finished run folds into one line.

Use it for: An agent calls several tools while it answers, some at the same time, and people want to see what took how long. A call can fail and be tried again without starting the whole run over.
Use something else for: A plan of steps known in advance. Use `run-timeline`. The output of one shell command. Use `Terminal` from `code-block`.

```tsx
import { ToolCalls, type ToolCall } from "@/components/holdfast-ui/tool-call"

const calls: ToolCall[] = [
  { id: "1", tool: "web_search", summary: "Searched the web for courier rates", startedAt: 0, endedAt: 1600, state: "done", input: { query: "parcel rates" } },
  { id: "2", tool: "sheet.read", summary: "Could not open the price sheet", startedAt: 300, endedAt: 1200, state: "failed", error: "The file is locked." },
]

function Ledger({ retry }: { retry: (id: string) => Promise<void> }) {
  return <ToolCalls calls={calls} onRetry={retry} />
}
```

ToolCalls: `calls` ToolCall[]; `onRetry` (id: string) => unknown; `open` boolean; `defaultOpen` boolean; `onOpenChange` (open: boolean) => void; `maxHeight` number = 480; `labels` object

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/tool-call.md
