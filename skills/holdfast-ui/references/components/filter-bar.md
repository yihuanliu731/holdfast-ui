# filter-bar

Search and filters above a list. On wide screens each condition is a dropdown that applies at once; on phones they fold into one button and apply when you say so.

Use it for: A list or table that people narrow down by a few known conditions. The same screen has to work on a phone.
Use something else for: One condition with two or three values. Use `segmented`. Building queries with and/or. Write a query builder. A form that saves something. Use `form-row`.

```tsx
import { FilterBar, type FilterDefinition } from "@/components/holdfast-ui/filter-bar"

type Filters = { status: "open" | "closed"; tags: string[] }

const filters: FilterDefinition<Filters>[] = [
  { type: "select", id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }] },
  { type: "select", id: "tags", label: "Tags", multiple: true, options: tagOptions },
]

const [value, setValue] = useState<Partial<Filters>>({})

<FilterBar filters={filters} value={value} onChange={setValue} resultCount={rows.length} />
```

FilterBar: `filters` FilterDefinition<Values>[]; `value` Partial<Values>; `onChange` (value) => void; `search` { value, onChange, placeholder?, debounce? }; `resultCount` number | (value) => number | undefined; `onReset` () => void; `labels` object; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/filter-bar.md
