# data-view

A region that shows fetched data through loading, refreshing, failing and being empty, and never clears what you were reading because a later request failed.

Use it for: Lists, tables and panels that wait on a server. Screens that refresh or poll while someone is reading them.
Use something else for: One click that saves or sends. Use `async-button`. Data that is already on the page. Render it directly.

```tsx
import { DataView, useAsyncData } from "@/components/holdfast-ui/data-view"

const members = useAsyncData((signal) => api.members(query, { signal }), [query])

<DataView {...members} filtered={query !== ""} onClearFilters={() => setQuery("")}>
  {(list) => <MemberList list={list} />}
</DataView>

// Polling shows no sign of itself:
useEffect(() => {
  const timer = setInterval(() => void members.reload({ background: true }), 30_000)
  return () => clearInterval(timer)
}, [members.reload])

// With TanStack Query:
// it has no "failures in a row", so count them where the request is made.
const failures = useRef(0)
const q = useQuery({
  queryKey: ["members", query],
  queryFn: async ({ signal }) => {
    try {
      const list = await api.members(query, { signal })
      failures.current = 0
      return list
    } catch (error) {
      failures.current += 1
      throw error
    }
  },
  placeholderData: keepPreviousData,
  retry: false,
})

<DataView
  status={q.isPending ? "loading" : q.isError ? "error" : "ready"}
  data={q.data}
  // If you also set refetchInterval, leave those fetches out of this flag.
  refreshing={q.isFetching}
  error={q.error}
  attempt={failures.current}
  failedAt={q.errorUpdatedAt}
  onRetry={() => void q.refetch()}
>
  {(list) => <MemberList list={list} />}
</DataView>
```

DataView: `status` "loading" | "ready" | "error"; `data` T | undefined; `children` (data: T) => ReactNode; `isEmpty` boolean | (data: T) => boolean; `filtered` boolean = false; `onClearFilters` () => void; `refreshing` boolean = false; `error` unknown; `attempt` number = 0; `failedAt` number; `onRetry` () => void; `skeleton` ReactNode; `empty` ReactNode; `labels` Partial<typeof dataViewLabels.en>; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/data-view.md
