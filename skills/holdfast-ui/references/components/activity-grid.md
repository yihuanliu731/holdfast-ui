# activity-grid

A year in small squares, one per day, in five shades. The day under the mouse gets up and says what it is; two clicks or one drag choose a stretch and add it up.

Use it for: Habits: when somebody works, trains, writes or deploys, and when not. Choosing the busy or the quiet weeks to look at them more closely.
Use something else for: Exact numbers over time. Use `trend-chart`. Choosing a date in a form. Use `date-range`.

```tsx
import { ActivityGrid } from "@/components/holdfast-ui/activity-grid"

<ActivityGrid label="Deploys" data={[{ date: "2026-12-24", count: 3 }]} today="2026-12-24" value={span} onValueChange={setSpan} onValueCommitted={load} />
```

ActivityGrid: `label` string; `data` { date: string; count: number }[]; `today` string; `weeks` number = 53; `weekStart` 0 | 1 = by language; `levels` [number, number, number, number] = by rank; `value` [from, to] | null; `defaultValue` [from, to] | null = null; `onValueChange` (value: [from, to] | null) => void; `onValueCommitted` (value: [from, to] | null) => void; `disabled` boolean = false; `labels` { count, none, total, days, less, more, hint }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/activity-grid.md
