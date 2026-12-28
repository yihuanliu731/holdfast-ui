# page-dashboard

How is it going, and what needs me: a row of numbers read together, one large chart to mark a stretch in, a short list of what cannot wait, and the rows behind it all. One date range moves everything.

Use it for: The page somebody opens every morning to see how things stand and what to do first.
Use something else for: There is nothing to decide from it: a list does more. Use `page-list`. Work that is running and stops to ask: use `page-console`.

```tsx
import { useAsyncData } from "@/components/holdfast-ui/data-view"
import { PageDashboard, type DashboardFigures, type DashboardShare, type DashboardTask } from "@/components/holdfast-ui/page-dashboard"

interface Order { id: string; customer: string; amount: number }

const [range, setRange] = useState({ from: "2026-12-22", to: "2026-12-28" })
// Each part is a request of its own: one that fails leaves the others alone.
const figures = useAsyncData<DashboardFigures>((signal) => api.figures(range, signal), [range])
const tasks = useAsyncData<DashboardTask[]>((signal) => api.tasks(signal), [])
const shares = useAsyncData<DashboardShare[]>((signal) => api.shares(range, signal), [range])
const orders = useAsyncData<Order[]>((signal) => api.orders(range, signal), [range])

<PageDashboard<Order>
  title="Overview"
  range={range}
  onRangeChange={setRange}
  beforeLabel="the 7 days before"
  metrics={[{ key: "revenue", label: "Revenue", goodWhen: "up" }, { key: "orders", label: "Orders", goodWhen: "up" }]}
  figures={figures}
  tasks={tasks}
  shares={shares}
  sharesTitle="Where it comes from"
  table={{
    title: "Orders",
    rows: orders,
    rowKey: (order) => order.id,
    columns: [{ accessor: "customer", header: "Customer" }, { accessor: "amount", header: "Amount" }],
  }}
/>
```

PageDashboard: `title` ReactNode; `description` ReactNode; `actions` ReactNode; `range` { from, to }; `onRangeChange` (range) => void; `rangeOptions` { today?, min?, max?, presets? }; `beforeLabel` string; `compare` boolean = true; `onCompareChange` (compare) => void; `metrics` { key, label, goodWhen?, format?, total? }[]; `figures` DashboardPart<{ dates, values, before? }>; `onStretch` (stretch | null) => void; `tasks` DashboardPart<DashboardTask[]>; `shares` DashboardPart<DashboardShare[]>; `sharesTitle` string; `sharesFormat` (value) => string; `picked` string | null; `onPick` (picked) => void; `table` { title, note?, toolbar?, rows, columns, rowKey, … }; `empty` ReactNode; `labels` { tasks, clear, hint, … }; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/page-dashboard.md
