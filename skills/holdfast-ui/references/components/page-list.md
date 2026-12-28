# page-list

A page of many things: ready views, search and filters, a table that becomes cards on phones, boxes to do something with several at once, and a row that opens beside the list instead of on a page of its own.

Use it for: Projects, orders, members: things people search, open and remove one at a time.
Use something else for: Editing many cells at once: use a data grid. Fewer than about five fixed entries: put them in `page-settings`.

```tsx
import { useAsyncData } from "@/components/holdfast-ui/data-view"
import { MainAction } from "@/components/holdfast-ui/main-action"
import { PageList } from "@/components/holdfast-ui/page-list"

const projects = useAsyncData((signal) => api.projects({ page, signal }), [page])

// On a phone the button floats: the box that scrolls needs the class mainActionSpace.
<PageList
  title="Projects"
  action={<MainAction label="New project" icon={<PlusIcon />} onSelect={create} />}
  list={{ ...projects, data: projects.data?.rows }}
  onRefresh={() => void projects.reload()}
  columns={[{ id: "name", header: "Name", cell: (p) => p.name }]}
  rowKey={(p) => p.id}
  rowName={(p) => p.name}
  detail={(p) => <ProjectSummary project={p} />}
  bulkActions={(rows) => [{ id: "deploy", label: "Deploy", onSelect: () => api.deploy(rows === "all" ? { page: "all" } : rows.map((p) => p.id)) }]}
  remove={{
    label: "Delete project",
    ask: (p) => ({ title: `Delete ${p.name}?`, confirmText: "Delete project" }),
    run: async (p) => { await api.remove(p.id); await projects.reload() },
  }}
/>
```

PageList: `title` ReactNode; `description` ReactNode; `action` ReactNode; `list` { status, data, error?, attempt?, failedAt?, refreshing?, onRetry? }; `columns` { id, header, cell(row), align?, priority?, sortable?, width? }[]; `rowKey` (row) => string; `rowName` (row) => string; `rowActions` { label, icon?, onSelect(row) }[]; `remove` { label, ask(row), run(row) }; `filter` FilterBarProps; `pager` PagerProps; `views` { value, label, count? }[]; `view` string; `onViewChange` (view) => void; `table` "plain" | "grid" = "plain"; `bulkActions` (rows: Row[] | "all") => DataGridBulkAction[]; `sort` { column, down } | null; `onSortChange` (sort) => void; `detail` (row) => ReactNode; `onRefresh` () => void; `empty` ReactNode; `labels` { refresh, actions, views, … }; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/page-list.md
