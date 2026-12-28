# run-timeline

The steps of a long run in a box of fixed height that follows the current one, and stops following as soon as you scroll back.

Use it for: An agent, a deploy or an import that goes through named steps while someone watches.
Use something else for: One wait with no steps. Use `async-button`. Steps that still need a person’s yes. Use `plan-review` first.

```tsx
import { RunTimeline } from "@/components/holdfast-ui/run-timeline"

<RunTimeline steps={run.steps} paused={run.paused} onPause={run.pause} onResume={run.resume} />
```

RunTimeline: `steps` { id, title, detail?, time?, status }[]; `onPause` () => void; `onResume` () => void; `paused` boolean = false; `maxHeight` number | string = 320; `flush` boolean = false; `title` string = "Run"; `headingLevel` 2 | 3 | 4 = 2; `labels` Partial<labels>; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/run-timeline.md
