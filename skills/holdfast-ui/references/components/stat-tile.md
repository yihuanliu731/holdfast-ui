# stat-tile

One number, what it is compared with, and the days behind it. Slide along the line and the number, the date and the comparison turn to that day; in a row, every tile goes there together.

Use it for: The two to six numbers people look at first, at the top of a page. When “which day was that?” is the next question.
Use something else for: Comparing lines with each other, or reading exact heights. Use `trend-chart`. How much of a limit is used up. Use `usage-meter`.

```tsx
import { StatRow, StatTile } from "@/components/holdfast-ui/stat-tile"

<StatRow>
  <StatTile label="Orders" points={orders} before={342} beforeLabel="last month" goodWhen="up" />
  <StatTile label="Returned" points={returns} before={2.6} beforeLabel="last month" goodWhen="down" format={(n) => `${n}%`} />
</StatRow>
```

StatTile: `label` string; `points` { date: string; value: number | null }[]; `steps` boolean = false; `before` number; `beforeLabel` string; `goodWhen` "up" | "down"; `format` (value: number) => string = in the language of the page; `formatChange` (now: number, before: number) => string = percent; `loading` boolean = false; `labels` { better, worse, against, same, up, down, empty, gap, days, loading }

StatRow: `linked` boolean = true; `children` ReactNode

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/stat-tile.md
