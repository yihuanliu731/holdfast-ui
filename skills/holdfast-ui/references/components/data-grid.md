# data-grid

A table for work: give it columns and rows. Pull a column and a line follows your hand through every row; drag its heading and the whole column lifts off.

Use it for: Records people compare, sort, pick out and correct: orders, customers, stock. Up to a few thousand rows at once. Only those in sight are drawn.
Use something else for: A few rows to read and nothing to do with them. The plain `table` is enough. Loading, failed, nothing found. Put `data-view` around it.

```tsx
import { DataGrid, type DataGridColumn } from "@/components/holdfast-ui/data-grid"

const columns: DataGridColumn<Order>[] = [
  { accessor: "customer", header: "Customer" },
  { accessor: "discount", header: "Discount", type: "number", onEdit: (discount, order) => api.save(order.id, { discount }) }, // null when it was cleared
  { id: "each", header: "Per item", accessor: (order) => order.amount / order.items },
]

<DataGrid label="Orders" rows={orders} columns={columns} rowKey={(order) => order.id} selectable />

// What can be done with one row, and with many. 50 of 1,284 are loaded, so with all 50 ticked it asks whether you mean all.
<DataGrid
  label="Orders" rows={orders} columns={columns} rowKey={(order) => order.id} selectable
  total={1284}
  rowActions={(order) => [
    { id: "edit", label: "Edit", icon: <PencilIcon />, onSelect: () => edit(order) },
    { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, onSelect: () => api.delete([order.id]) },
  ]}
  bulkActions={(some) => [
    { id: "export", label: "Export", icon: <DownloadIcon />, keep: true, onSelect: () => api.export(some === "all" ? "all" : some.map((order) => order.id)) },
  ]}
/>
```

DataGrid: `label` string; `rows` Row[]; `columns` DataGridColumn<Row>[]; `rowKey` (row: Row) => string; `sort` { column, down } | null; `defaultSort` { column, down } | null = null; `onSortChange` (sort) => void; `presorted` boolean = false; `selectable` boolean = false; `selected` string[]; `defaultSelected` string[] = []; `onSelectedChange` (selected: string[]) => void; `rowActions` (row: Row) => DataGridRowAction[]; `bulkActions` (rows: Row[] | "all") => DataGridBulkAction[]; `total` number; `onSelectAll` (all: boolean) => void; `expand` (row: Row) => ReactNode; `freeze` boolean = true; `layout` { order?, widths?, hidden?, density? }; `defaultLayout` { order?, widths?, hidden?, density? } = {}; `onLayoutChange` (layout) => void; `maxHeight` number = 480; `flush` boolean = false; `empty` ReactNode; `labels` { selectAll, select, details, rows, selected, view, … }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/data-grid.md
