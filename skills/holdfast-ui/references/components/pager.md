# pager

Page numbers or “load more”, with busy, failure and retry built in, and keyboard focus that stays put after the page turns.

Use it for: Page numbers when people jump around or come back to a spot. “Load more” for feeds that are read from the top.
Use something else for: A list short enough to show at once. `auto` on a page with a footer people need to reach. Leave it off.

```tsx
import { Pager } from "@/components/holdfast-ui/pager"

<Pager page={page} total={total} pageSize={20} onPageChange={setPage} busy={isFetching} />

<Pager hasMore={hasMore} loaded={items.length} onLoadMore={loadMore} busy={isFetching} error={error} auto />

// Two pagers on one page need different names:
<Pager labels={{ region: "Pages of comments" }} page={page} pageCount={8} onPageChange={setPage} />
```

Pager: `page` number; `pageCount` number; `total` number; `pageSize` number; `onPageChange` (page: number) => void; `pageSizeOptions` number[]; `onPageSizeChange` (pageSize: number) => void; `hasMore` boolean; `onLoadMore` () => void; `loaded` number; `auto` boolean = false; `busy` boolean = false; `error` unknown; `onRetry` () => void; `labels` Partial<typeof pagerLabels.en>; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/pager.md
