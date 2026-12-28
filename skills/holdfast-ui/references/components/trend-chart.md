# trend-chart

One to three lines over time, and the same days one period earlier. The crosshair holds on to the nearest point, a drag marks a stretch and says how much it changed, and another range is a zoom, not a new picture.

Use it for: How something develops, and what happened on a certain day. This month against the last one, or two or three sources against each other.
Use something else for: Only the latest number matters. Use `stat-tile`. More than three lines, or lines of different units. Put small charts next to each other.

```tsx
import { TrendChart } from "@/components/holdfast-ui/trend-chart"

<TrendChart
  label="Visits"
  dates={days}
  lines={[{ key: "visits", label: "This month", values: visits, before: visitsLastMonth }]}
  beforeLabel="Last month"
  actions={<RangeButtons />}
/>
```

TrendChart: `label` string; `dates` string[]; `lines` { key; label; values; before? }[]; `beforeLabel` string = "before"; `format` (value: number) => string = in the language of the page; `formatTick` (value: number) => string = short, 12K; `steps` boolean = false; `height` number = 220; `flush` boolean = false; `actions` ReactNode; `onStretch` (stretch: { from; to } | null) => void; `loading` boolean = false; `labels` { points, before, date, none, empty, between }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/trend-chart.md
