# Data grid (`data-grid`)

A table for work: give it columns and rows. Pull a column and a line follows your hand through every row; drag its heading and the whole column lifts off.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/data-grid
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/data-grid
```

## Use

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

## When to use it

- Records people compare, sort, pick out and correct: orders, customers, stock.
- Up to a few thousand rows at once. Only those in sight are drawn.

## When to use something else

- A few rows to read and nothing to do with them. The plain `table` is enough.
- Loading, failed, nothing found. Put `data-view` around it.

## Props

### DataGrid

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | Names the table for screen readers. |
| `rows` | `Row[]` |  | The data. |
| `columns` | `DataGridColumn<Row>[]` |  | `{ accessor, header, cell?, width?, align?, sortable?, compare?, type?, onEdit?, parse? }`. `accessor` is a key of the row, or a function together with an `id`. The first column names the row. In a column of numbers only a number is taken, and a cleared one arrives in `onEdit` as `null`; say `type: "number"` when the column may be all empty. To refuse a value, throw an error with the reason. |
| `rowKey` | `(row: Row) => string` |  | What tells one row from another. |
| `sort` | `{ column, down } \| null` |  | How it is sorted, when you keep that yourself. |
| `defaultSort` | `{ column, down } \| null` | `null` | How it is sorted at the start. |
| `onSortChange` | `(sort) => void` |  | When a heading was pressed. |
| `presorted` | `boolean` | `false` | The rows arrive in the right order already, for example from a server. |
| `selectable` | `boolean` | `false` | Puts a box in front of every row. |
| `selected` | `string[]` |  | Keys of the selected rows, when you keep them yourself. |
| `defaultSelected` | `string[]` | `[]` | Selected at the start. |
| `onSelectedChange` | `(selected: string[]) => void` |  | When the selection changes. |
| `rowActions` | `(row: Row) => DataGridRowAction[]` |  | What can be done with one row: `{ id, label, icon, onSelect, danger?, disabled? }`. One or two are icons, three or more go into one menu. With a mouse they take no room: they float over the end of the row while the pointer or the focus is in it, and a table that scrolls sideways goes on far enough to show its last column beside them. On a touch screen, and in a table narrower than 480 px, they are always there, in a place of 44 px: one as its icon, two or more in a “⋯”. They step back while rows are selected. When `onSelect` returns a promise, the button shows the work, and the line below the table says so if it fails. |
| `bulkActions` | `(rows: Row[] \| "all") => DataGridBulkAction[]` |  | What can be done with the selected rows, in the shape `selection-bar` takes: `{ id, label, icon?, onSelect, confirm?, danger?, keep?, doing?, done?, failed? }`. The line below the table turns into them, and follows a promise to its end. `"all"` stands for every row there is, also those that are not loaded. |
| `total` | `number` |  | How many there are in all, when `rows` holds only a part. Once that part is selected, the line asks: this page, or all? Needs `bulkActions`. |
| `onSelectAll` | `(all: boolean) => void` |  | Somebody chose all of them, or went back to those that are loaded. |
| `expand` | `(row: Row) => ReactNode` |  | What a row shows when it is opened. |
| `freeze` | `boolean` | `true` | The first column stays in place when the table scrolls sideways. On narrow screens it lets go. |
| `layout` | `{ order?, widths?, hidden?, density? }` |  | How somebody has set the table up, when you keep it yourself. |
| `defaultLayout` | `{ order?, widths?, hidden?, density? }` | `{}` | The layout at the start, and what “Back to the original layout” returns to. |
| `onLayoutChange` | `(layout) => void` |  | When somebody has changed it. Save it, and hand it back the next time. |
| `maxHeight` | `number` | `480` | As high as this, in px, then it scrolls inside. |
| `flush` | `boolean` | `false` | For a panel that has an edge of its own: no tray, no edge, no shadow. |
| `empty` | `ReactNode` |  | Shown when there are no rows. |
| `labels` | `{ selectAll, select, details, rows, selected, view, … }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ↑ ↓ ← → | From cell to cell, and into the headings. |
| Home / End | First or last cell of the row. With Ctrl or ⌘, of the table. |
| Page Up / Page Down | One screen of rows. |
| Enter / F2 | On a cell: edits it. On a heading: Enter sorts. |
| Space | Selects the row. With Shift, all rows since the last one. |
| Ctrl / ⌘ + A | Selects all rows. |
| Shift + ← → | On a heading: narrower or wider. |
| Alt + ← → | On a heading: moves the column. |
| → | From the last cell on to the actions of the row. Enter does it, or opens their menu. |
| F6 | With rows selected: into the line below, and back. |
| Escape | Leaves the cell as it was. During a drag, puts the column, its width or the selection back. Otherwise, with `bulkActions`, clears the selection. |

## Reduced motion

Rows and columns are at once in their new place. Nothing slides or lifts.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `checkbox`
- shadcn/ui `dropdown-menu`
- shadcn/ui `input`
- holdfast-ui `selection-bar`
- holdfast-ui `tip-group`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ArrowUpIcon, ChevronRightIcon, CircleAlertIcon, SlidersHorizontalIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { SelectionBar, type SelectionAction } from "@/components/holdfast-ui/selection-bar"
import { TipGroup } from "@/components/holdfast-ui/tip-group"
import { Arc, Roll, still, Tick, unfold } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease } from "@/lib/holdfast-ui/motion"
import { ACT, RowActions, slotsOf, useRowWork, type RowAction, type RowWork } from "@/lib/holdfast-ui/row-actions"
import { clamp, creeper, rubber, useDrag, useLongPress } from "@/lib/holdfast-ui/use-drag"
import { useMediaQuery } from "@/lib/holdfast-ui/use-media-query"

export const dataGridLabels = {
  en: {
    selectAll: "Select all rows", select: (name: string) => `Select ${name}`, details: (name: string) => `Details of ${name}`,
    rows: (n: string) => (n === "1" ? "1 row" : `${n} rows`),
    selected: (n: string, all: string) => `${n} of ${all} selected`,
    view: "View", columns: "Columns", compact: "Compact rows", reset: "Back to the original layout", empty: "Nothing here yet",
    edit: (column: string, name: string) => `${column} of ${name}`, notNumber: "This has to be a number.", notSaved: "Not saved. Try again.", saved: "Saved",
    width: (column: string, px: number) => `${column}, ${px} pixels wide`,
    moved: (column: string, n: number, total: number) => `${column} is now column ${n} of ${total}`,
    actions: "Actions", act: (action: string, name: string) => `${action}: ${name}`, more: (name: string) => `More for ${name}`,
    loaded: (n: string, all: string) => `${n} of ${all} rows`, picked: (n: number) => `${n.toLocaleString("en-US")} selected`, failed: (action: string, why: string) => `${action}: ${why || "that did not work"}`,
  },
  zh: {
    selectAll: "选中全部行", select: (name: string) => `选中 ${name}`, details: (name: string) => `${name} 的详情`,
    rows: (n: string) => `共 ${n} 行`,
    selected: (n: string, all: string) => `已选 ${n} 行，共 ${all} 行`,
    view: "显示", columns: "显示哪些列", compact: "紧凑", reset: "恢复原来的样子", empty: "暂时没有内容",
    edit: (column: string, name: string) => `${name} 的${column}`, notNumber: "这里只能填数字。", notSaved: "没有保存，请再试一次。", saved: "已保存",
    width: (column: string, px: number) => `${column}，宽 ${px} 像素`,
    moved: (column: string, n: number, total: number) => `${column}现在是第 ${n} 列，共 ${total} 列`,
    actions: "操作", act: (action: string, name: string) => `${action}：${name}`, more: (name: string) => `${name} 的更多操作`,
    loaded: (n: string, all: string) => `${n} 条，共 ${all} 条`, picked: (n: number) => `已选 ${n.toLocaleString("en-US")} 条`, failed: (action: string, why: string) => `${action}：${why || "没有成功"}`,
  },
}
type Labels = (typeof dataGridLabels)["en"]
type Plain = string | number | boolean | Date | null | undefined

export interface DataGridColumnOptions<Row, Value> {
  header: string
  /** Draws the value. Without it, numbers are written in the reader's language and everything else as it is. */
  cell?: (value: Value, row: Row) => React.ReactNode
  /** In px. Columns nobody has resized share what is left over. */
  width?: number
  /** Numbers go to the right by themselves. */
  align?: "start" | "end"
  sortable?: boolean
  compare?: (a: Value, b: Value) => number
  /** What is typed into its cells. Follows from the values that are there, so it is only needed for a column that may be all empty. */
  type?: "text" | "number"
  /** Allows editing in place. A number that was cleared arrives as `null`. Return a promise: if it fails, the field stays open and says why. Throwing at once does the same. */
  onEdit?: (value: DataGridEdited<Value>, row: Row) => unknown
  /** Reads what was typed. Throw an error to refuse it. Numbers and text are read without it. */
  parse?: (text: string, row: Row) => DataGridEdited<Value>
}
/** What `onEdit` gets: a number may have been cleared. */
export type DataGridEdited<Value> = [NonNullable<Value>] extends [number] ? Value | null : Value
/** `accessor` is a key of the row, and the type of the value follows from it. For a value that is worked out, give a function and an `id`. */
export type DataGridColumn<Row> =
  | { [Key in keyof Row & string]-?: DataGridColumnOptions<Row, Row[Key]> & { accessor: Key; id?: undefined } }[keyof Row & string]
  | (DataGridColumnOptions<Row, Plain> & { accessor: (row: Row) => Plain; id: string })
interface Column<Row> extends DataGridColumnOptions<Row, unknown> { id: string; read: (row: Row) => unknown; numeric: boolean; end: boolean }

export type DataGridRowAction = RowAction
/** What can be done with all selected rows. The same as in `selection-bar`: a promise is followed to its end, `confirm` asks first. */
export type DataGridBulkAction = SelectionAction
export type DataGridSort = { column: string; down: boolean } | null
/** How somebody has set the table up. Keep it, and hand it back the next time. */
export interface DataGridLayout { order?: string[]; widths?: Record<string, number>; hidden?: string[]; density?: "normal" | "compact" }

export interface DataGridProps<Row> extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the table for screen readers. */
  label: string
  rows: Row[]
  /** Keep them outside the component, or in a `useMemo`. The first one names the row. */
  columns: DataGridColumn<Row>[]
  rowKey: (row: Row) => string
  sort?: DataGridSort; defaultSort?: DataGridSort
  onSortChange?: (sort: DataGridSort) => void
  /** The rows arrive in the right order already, for example from a server. */
  presorted?: boolean
  /** Puts a box in front of every row. */
  selectable?: boolean
  selected?: string[]; defaultSelected?: string[]
  onSelectedChange?: (selected: string[]) => void
  /** What can be done with one row. One or two float over its end as icons, three or more go into one menu. For a finger, and in a table narrower than 480 px, two share a menu as well, and it is always there. Keep it outside the component, or in a `useCallback`: then only the rows that come into sight are drawn. */
  rowActions?: (row: Row) => DataGridRowAction[]
  /** What can be done with the selected rows. The line below the table turns into them. `"all"`: also those that are not loaded. */
  bulkActions?: (rows: Row[] | "all") => DataGridBulkAction[]
  /** How many there are in all, when only a part of them is in `rows`. Once that part is selected, it asks whether you mean all. */
  total?: number
  /** Somebody chose all of them, or went back to those that are loaded. */
  onSelectAll?: (all: boolean) => void
  /** What a row shows when it is opened. */
  expand?: (row: Row) => React.ReactNode
  /** The first column stays where it is when the table scrolls sideways. */
  freeze?: boolean
  layout?: DataGridLayout; defaultLayout?: DataGridLayout
  onLayoutChange?: (layout: DataGridLayout) => void
  /** As high as this, in px, then it scrolls inside. */
  maxHeight?: number
  /** For a panel that has an edge of its own: no tray, no edge, no shadow. */
  flush?: boolean
  /** Shown when there are no rows. */
  empty?: React.ReactNode
  labels?: Partial<Labels>
}

const MIN = 64, MAX = 720, NARROW = 480, CHECK = "#check", OPEN = "#open"
const sum = (all: number[]) => all.reduce((a, b) => a + b, 0)
const without = (keys: string[], key: string) => keys.filter((other) => other !== key)
/** The hand is `back` px before the part that can be seen, or `on` px after it: as one number. */
const past = (back: number, on: number) => (back > 0 ? -back : Math.max(on, 0))
/** Not only promises: a query that is sent when somebody waits for it has a `then` as well. */
const waits = (answer: unknown) => typeof (answer as PromiseLike<unknown> | undefined | null)?.then === "function"
/** 1 where columns follow each other to the right, -1 where they do to the left. All places are counted from where the row begins. */
const wayOf = (element: Element) => (getComputedStyle(element).direction === "rtl" ? -1 : 1)

/** The width of every column. Those that nobody has set share what is left over. */
function widthsOf<Row>(columns: Column<Row>[], set: Record<string, number>, room: number) {
  const base = columns.map(({ id, width = 160 }) => Math.max(set[id] ?? width, MIN)), loose = columns.map(({ id }, i) => (set[id] === undefined ? base[i]! : 0))
  const left = Math.max(room - sum(base), 0), all = sum(loose)
  return base.map((width, i) => width + (all ? Math.floor((left * loose[i]!) / all) : 0))
}

function Content<Row>({ column, row }: { column: Column<Row>; row: Row }) {
  const locale = useLocale(), value = column.read(row)
  if (column.cell) return column.cell(value, row)
  if (typeof value === "number") return value.toLocaleString(locale === "zh" ? "zh-CN" : "en-US", { maximumFractionDigits: 20 })
  return value instanceof Date ? value.toLocaleDateString(locale === "zh" ? "zh-CN" : "en-US") : String(value ?? "")
}

interface Edit { row: string; column: string; was: string; text: string; up: boolean; end: boolean; saving?: boolean; reason?: string }
/** The field lies on a raised sheet above its cell. What went wrong is written on the same sheet. */
function Editor({ edit, label, end, onType, onSave, onDrop }: { edit: Edit; label: string; end: boolean; onType: (text: string) => void; onSave: () => void; onDrop: () => void }) {
  const id = React.useId(), side = cn(edit.up ? "-bottom-px flex-col-reverse" : "-top-px flex-col", edit.end ? "-end-px" : "-start-px")
  return (
    <div data-editor className={cn("absolute z-30 flex w-max max-w-64 min-w-[calc(100%+2px)] rounded-md bg-(--sheet) shadow-lg ring-2", edit.reason ? "ring-destructive/70" : "ring-ring/70", side)}>
      <Input
        autoFocus aria-label={label} aria-describedby={edit.reason && id} aria-invalid={edit.reason ? true : undefined} value={edit.text} readOnly={edit.saving}
        onFocus={(event) => (event.target as HTMLInputElement).select()}
        onChange={(event) => onType(event.target.value)}
        onBlur={() => { if (!edit.reason) onSave() }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); onSave() }
          if (event.key === "Escape") { event.stopPropagation(); onDrop() }
        }}
        className={cn("h-[calc(var(--tall)+1px)] rounded-md border-transparent bg-transparent bg-none px-3 focus-visible:border-transparent focus-visible:ring-0 aria-invalid:border-transparent aria-invalid:ring-0 dark:bg-transparent dark:aria-invalid:border-transparent", end && "text-end tabular-nums", edit.saving && "text-muted-foreground")}
      />
      {edit.saving && <Arc className={cn("absolute top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground", end ? "start-3" : "end-3")} />}
      {edit.reason && <p ref={unfold} id={id} role="alert" className="px-3 py-2 text-xs whitespace-normal text-destructive">{edit.reason}</p>}
    </div>
  )
}

/** What a row shows when it is opened. Rows below make room, and close the gap again. */
function Fold({ id, span, open, setHeights, setClosing, children }: {
  id: string; span: number; open: boolean; setHeights: React.Dispatch<React.SetStateAction<Record<string, number>>>; setClosing: React.Dispatch<React.SetStateAction<string[]>>; children: React.ReactNode
}) {
  const box = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const inner = box.current!.firstElementChild as HTMLElement
    const sizes = new ResizeObserver(() => setHeights((old) => (old[id] === inner.offsetHeight ? old : { ...old, [id]: inner.offsetHeight })))
    sizes.observe(inner)
    return () => sizes.disconnect()
  }, [id, setHeights])
  React.useLayoutEffect(() => {
    if (open) return
    const gone = () => setClosing((now) => without(now, id))
    if (still()) return queueMicrotask(gone)
    box.current!.animate([{ height: `${box.current!.offsetHeight}px` }, { height: "0px" }], { duration: 160, easing: "ease-in", fill: "forwards" }).finished.then(gone, () => {})
  }, [id, open, setClosing])
  return (
    <tr role="row" data-fold><td role="gridcell" colSpan={span} className="p-0">
      <div ref={box} className="sticky start-0 w-(--view) overflow-clip"><div className="border-b border-foreground/7 bg-[color-mix(in_oklab,var(--sheet),var(--foreground)_2.5%)]">{children}</div></div>
    </td></tr>
  )
}

interface RowProps<Row> {
  row: Row; id: string; index: number; columns: Column<Row>[]; stops: Record<string, number>; checked?: boolean; open?: boolean; tab?: string; edited?: string; editor?: React.ReactNode; saved?: string; lifted?: string; last: boolean; checkName: string; openName: string
  actions?: (row: Row) => RowAction[]; slots: number; slot: number; tucked: boolean; under: number; busy: boolean; name: string; work: RowWork; t: Pick<Labels, "act" | "more">
}
const line = "h-(--tall) border-b border-foreground/7 bg-(--bg) p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-inset"
/** While a column is held, the others slide, and its own cells are the gap that waits for it. */
const moving = (held: string | undefined, id: string) => held && (held === id ? "after:absolute after:inset-0 after:z-10 after:bg-(--hole)" : "z-1 transition-[translate] duration-(--slide) ease-hf-spring motion-reduce:transition-none")
const frozen = (stops: Record<string, number>, id: string) => (stops[id] === undefined ? "" : "sticky z-10")

// Scrolling draws rows that come into sight, not those that are there already.
const GridRow = React.memo(function GridRow<Row>({ row, id, index, columns, stops, checked, open, tab, edited, editor, saved, lifted, last, checkName, openName, actions, slots, slot, tucked, under, busy, name, work, t }: RowProps<Row>) {
  const edge = last && "border-transparent"
  return (
    <tr
      role="row" data-key={id} aria-rowindex={index + 2} aria-selected={checked}
      className={cn("group/row [--bg:var(--sheet)] hover:[--bg:color-mix(in_oklab,var(--sheet),var(--foreground)_3%)]", checked && "[--bg:color-mix(in_oklab,var(--sheet),var(--foreground)_5%)] hover:[--bg:color-mix(in_oklab,var(--sheet),var(--foreground)_7%)]")}
    >
      {checked !== undefined && <td role="gridcell" data-col={CHECK} data-check style={{ insetInlineStart: stops[CHECK] }} className={cn(line, "select-none", frozen(stops, CHECK), edge)}>
        <span className="grid place-items-center"><Checkbox data-cell checked={checked} aria-label={checkName} tabIndex={tab === CHECK ? 0 : -1} /></span>
      </td>}
      {open !== undefined && <td role="gridcell" data-col={OPEN} style={{ insetInlineStart: stops[OPEN] }} className={cn(line, frozen(stops, OPEN), edge)}>
        <span className="grid place-items-center"><Button data-cell data-unfold variant="ghost" size="icon-xs" aria-expanded={open} aria-label={openName} tabIndex={tab === OPEN ? 0 : -1} className="text-muted-foreground aria-expanded:bg-transparent">
          <ChevronRightIcon className={cn("transition-transform duration-250 ease-hf-spring motion-reduce:transition-none", open ? "rotate-90" : "rtl:rotate-180")} />
        </Button></span>
      </td>}
      {columns.map((column, i) => (
        <td
          key={column.id} role="gridcell" data-col={column.id} data-cell data-under={i >= under || undefined} tabIndex={tab === column.id ? 0 : -1} aria-readonly={column.onEdit ? undefined : true}
          style={{ insetInlineStart: stops[column.id], translate: lifted && `var(--shift-${i}, 0px)` }}
          className={cn(line, "relative", moving(lifted, column.id), frozen(stops, column.id), edge, edited === column.id && "z-20", column.onEdit && "cursor-text")}
        >
          <div className={cn("flex h-[calc(var(--tall)-1px)] items-center px-3", column.end && "justify-end tabular-nums", i === 0 && "font-medium")}><span data-fit className="min-w-0 truncate"><Content column={column} row={row} /></span></div>
          {saved === column.id && <Tick draw className="absolute end-0 top-1/2 size-3 -translate-y-1/2 text-success" />}
          {edited === column.id && editor}
        </td>
      ))}
      <td role="presentation" className={cn("border-b border-foreground/7 bg-(--bg) p-0", edge)} />
      {actions && slots > 0 && <RowActions actions={busy ? [] : actions(row)} width={slot} id={id} row={name} className={cn(line, edge)} {...{ slots, tucked, tab, work, t }} />}
    </tr>
  )
}) as <Row>(props: RowProps<Row>) => React.ReactNode

const Tips = ({ on, children }: { on: boolean; children: React.ReactNode }) => (on ? <TipGroup>{children}</TipGroup> : children)

/** A table for work: sort, resize and move columns, select, open and edit rows. */
export function DataGrid<Row>({ label, rows, columns, rowKey, sort: sortProp, defaultSort = null, onSortChange, presorted = false, selectable = false, selected: selectedProp, defaultSelected = [], onSelectedChange, rowActions, bulkActions, total, onSelectAll, expand, freeze = true, layout: layoutProp, defaultLayout = {}, onLayoutChange, maxHeight = 480, flush = false, empty, labels, className, style, ref, ...props }: DataGridProps<Row>) {
  const t = useLabels(dataGridLabels, labels), locale = useLocale()
  const [ownSort, setOwnSort] = React.useState(defaultSort), [ownSelected, setOwnSelected] = React.useState(defaultSelected), [ownLayout, setOwnLayout] = React.useState(defaultLayout)
  const sort = sortProp === undefined ? ownSort : sortProp, chosen = selectedProp ?? ownSelected, layout = layoutProp ?? ownLayout
  const [box, setBox] = React.useState({ width: 0, height: maxHeight, tall: 40, small: 40 }), [top, setTop] = React.useState(0), [said, say] = React.useState("")
  const [here, setHere] = React.useState<{ row: string | null; column?: string }>({ row: null })
  const [open, setOpen] = React.useState<string[]>([]), [closing, setClosing] = React.useState<string[]>([]), [heights, setHeights] = React.useState<Record<string, number>>({})
  const [edit, setEdit] = React.useState<Edit>(), [saved, setSaved] = React.useState<{ row: string; column: string }>()
  const [whole, setWhole] = React.useState(false), [slots, setSlots] = React.useState(0), [trouble, setTrouble] = React.useState("")
  const [sizing, setSizing] = React.useState<string>(), [lifted, setLifted] = React.useState<string>()
  const root = React.useRef<HTMLDivElement>(null), scroller = React.useRef<HTMLDivElement>(null), table = React.useRef<HTMLTableElement>(null)
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => root.current!, [])
  const ruler = React.useRef<HTMLSpanElement>(null), rule = React.useRef<HTMLSpanElement>(null), board = React.useRef<HTMLDivElement>(null)
  const wanted = React.useRef(false), inside = React.useRef(false), anchor = React.useRef<string>(undefined), fresh = React.useRef<string>(undefined)
  // After Escape the button is still down. Letting go of it then is not a press on the heading.
  const spent = React.useRef(false), slide = React.useRef<Map<string, number>>(undefined), was = React.useRef<{ rows: Row[]; at: Map<string, number> }>(undefined)
  const pull = React.useRef<{ id: string; from: number; set: Record<string, number>; now: number }>(undefined)
  const haul = React.useRef<{ id: string; left: number; x: number; from: number; hand: number; to: number; at: number; frame: number }>(undefined)
  const sweep = React.useRef<{ from: number; on: boolean; before: string[]; y: number; frame: number }>(undefined)

  // Which columns, in which order, how wide.
  const all = React.useMemo(() => {
    const known = columns.map((column): Column<Row> => {
      const { accessor } = column as { accessor: unknown }, read = typeof accessor === "function" ? (accessor as (row: Row) => unknown) : (row: Row) => row[accessor as keyof Row]
      // The first value that is there speaks for the column. Without any, only the column itself can say.
      const known = rows.find((row) => read(row) != null), numeric = column.type ? column.type === "number" : known ? typeof read(known) === "number" : column.align === "end"
      return { ...(column as unknown as DataGridColumnOptions<Row, unknown>), id: column.id ?? String(accessor), read, numeric, end: column.align ? column.align === "end" : numeric }
    })
    const place = (id: string, i: number) => { const at = layout.order?.indexOf(id) ?? -1; return at < 0 ? i : at }
    const order = new Map(known.map(({ id }, i) => [id, freeze && !i ? -1 : place(id, i)]))
    return known.sort((a, b) => order.get(a.id)! - order.get(b.id)!)
  }, [columns, rows, layout.order, freeze])
  const shown = React.useMemo(() => all.filter(({ id }, i) => !i || !layout.hidden?.includes(id)), [all, layout.hidden])
  // For a finger, and where there is little room, the actions are one button in a column of its own. With a mouse they lie over the row that is looked at, and have no column.
  const coarse = useMediaQuery("(pointer: coarse)"), tucked = coarse || (box.width > 0 && box.width < NARROW), slot = tucked ? Math.max(box.small, 44) : box.small
  const lead = (selectable ? box.small : 0) + (expand ? box.small : 0), cover = rowActions ? (tucked ? Math.min(slots, 1) : slots) * slot : 0, tail = tucked ? cover : 0, room = box.width - lead - tail
  /** What is left behind the last column. A table that scrolls can go on a little, so that at its end nothing lies below the actions. */
  const spare = (widths: number[]) => { const free = box.width - lead - sum(widths) - tail; return free < 0 ? cover - tail : free }
  const widths = widthsOf(shown, layout.widths ?? {}, room), wide = lead + sum(widths) + spare(widths) + tail
  // Where nothing scrolls, they lie over the last cells. The first of those, counted from 0.
  const covered = cover > tail && lead + sum(widths) <= box.width ? shown.findIndex((_, i) => lead + sum(widths.slice(0, i + 1)) > box.width - cover) : Infinity
  // On a narrow screen a column that stays would leave no room for the others.
  const stays = freeze && (!box.width || lead + widths[0]! <= (box.width - tail) * 0.6)
  const stops = React.useMemo((): Record<string, number> => (stays ? { ...(selectable && { [CHECK]: 0 }), ...(expand && { [OPEN]: selectable ? box.small : 0 }), [shown[0]!.id]: lead } : {}), [stays, selectable, expand, box.small, shown, lead])
  const cells = tucked ? Math.min(slots, 1) : slots

  // Which rows, in which order, and where each one lies.
  const sorted = React.useMemo(() => {
    const by = sort && !presorted ? all.find(({ id }) => id === sort.column) : undefined
    if (!by) return rows
    const { compare: words } = new Intl.Collator(locale, { numeric: true }), missing = (value: unknown) => value === null || value === undefined || value === ""
    const compare = by.compare ?? ((a: unknown, b: unknown) => (typeof a === "string" && typeof b === "string" ? words(a, b) : Number(a) - Number(b)))
    // What is missing comes last, whichever way it is sorted.
    return rows.map((row) => ({ row, value: by.read(row) })).sort(({ value: a }, { value: b }) => (missing(a) || missing(b) ? Number(missing(a)) - Number(missing(b)) : compare(a, b) * (sort!.down ? -1 : 1))).map(({ row }) => row)
  }, [rows, all, sort, presorted, locale])
  const keys = sorted.map(rowKey), indexOf = new Map(keys.map((key, i) => [key, i]))
  const folds = [...open, ...closing].flatMap((key) => (indexOf.has(key) ? [{ at: indexOf.get(key)!, height: heights[key] ?? 0 }] : []))
  const topOf = (index: number) => index * box.tall + sum(folds.map(({ at, height }) => (at < index ? height : 0)))
  const rowAt = (y: number) => {
    let index = clamp(Math.floor(y / box.tall), 0, Math.max(keys.length - 1, 0))
    while (index > 0 && topOf(index) > y) index--
    return index
  }
  const active = here.row === null ? -1 : indexOf.get(here.row) ?? -1
  const drawn: number[] = []
  if (keys.length) for (let i = Math.max(rowAt(top) - 5, 0), end = Math.min(rowAt(top + box.height) + 5, keys.length - 1); i <= end; i++) drawn.push(i)
  // The row with the focus stays, also when it has been scrolled away. Otherwise the focus would be lost.
  if (active >= 0 && !drawn.includes(active)) drawn.splice(active < drawn[0]! ? 0 : drawn.length, 0, active)
  // The widest row that has been seen says how much room the actions get. It never gives any back, or the columns would move while somebody scrolls.
  const most = rowActions ? Math.max(slots, ...drawn.map((i) => slotsOf(rowActions(sorted[i]!)))) : slots
  if (most > slots) setSlots(most)
  if (whole && !chosen.length) setWhole(false)
  // Emptied from outside, `all` is over as well, and whoever was told that it began has to hear it.
  const toldAll = React.useRef(false)
  React.useEffect(() => { if (!whole && toldAll.current) { toldAll.current = false; onSelectAll?.(false) } }, [whole, onSelectAll])
  // All of them is also what has not been loaded yet: whatever arrives later is ticked as well.
  const selected = whole ? [...new Set([...chosen, ...keys])] : chosen
  const picked = new Set(selected), marked = sorted.filter((_, i) => picked.has(keys[i]!)), count = marked.length
  // While rows are selected, those that only lie over the row are not there. A column keeps its place, or the others would move.
  const acts = Array.from({ length: rowActions && (tucked || !count) ? cells : 0 }, (_, i) => `${ACT}${i}`)
  const lanes = [...(selectable ? [CHECK] : []), ...(expand ? [OPEN] : []), ...shown.map(({ id }) => id), ...acts]
  // Whoever stood on an action that is gone stands on what is last now.
  const column = lanes.includes(here.column ?? "") ? here.column! : here.column?.startsWith(ACT) ? lanes.at(-1)! : shown[0]!.id
  const beyond = total !== undefined && total > keys.length, every = whole && beyond
  const number = (n: number) => n.toLocaleString(locale === "zh" ? "zh-CN" : "en-US")
  const nameOf = (row: Row) => String(shown[0]!.read(row) ?? "")
  const setAll = (on: boolean) => { toldAll.current = on; setWhole(on); onSelectAll?.(on) }
  const setSelected = (next: string[]) => {
    if (whole) setAll(false)
    setTrouble("")
    setOwnSelected(next); onSelectedChange?.(next)
  }
  const selectAll = () => setSelected([...new Set([...selected, ...keys])])
  // Only what is this table's own: a row may hold another table, with the same columns and the same keys.
  const headings = () => [...table.current!.querySelectorAll<HTMLElement>(":scope > thead > tr > th[data-col]")]
  const cellsOf = (id: string, inside = "") => [...table.current!.querySelectorAll<HTMLElement>(`:scope > * > tr > [data-col="${CSS.escape(id)}"]${inside}`)]
  const cellAt = (row: string | null, id: string) => table.current!.querySelector<HTMLElement>(`:scope > ${row === null ? "thead > tr" : `tbody > tr[data-key="${CSS.escape(row)}"]`} > [data-col="${CSS.escape(id)}"]`)
  /** The cell something happened in, or nothing if that was in a table inside of this one, or in a popup. */
  const cellOf = (target: EventTarget) => {
    const cell = (target as Element).closest<HTMLElement>("[data-col]")
    return cell?.closest("table") === table.current ? cell : null
  }
  /** Where a column begins, on the screen. */
  const begins = (th: HTMLElement) => { const { left, right } = th.getBoundingClientRect(); return wayOf(th) > 0 ? left : right }
  // Where every column is right now. After the next redraw they slide on from there.
  const note = () => { slide.current = new Map(headings().map((th) => [th.dataset.col!, begins(th)])) }
  const setLayout = (change: Partial<DataGridLayout> | null) => {
    const next = change ? { ...layout, ...change } : defaultLayout
    note(); setOwnLayout(next)
    onLayoutChange?.(next)
  }
  // Up, down, and then back to the order in which the rows came.
  const toggleSort = (id: string) => {
    const next = sort?.column !== id ? { column: id, down: false } : sort.down ? null : { column: id, down: true }
    setOwnSort(next); onSortChange?.(next)
  }
  const check = (index: number, range: boolean) => {
    const key = keys[index]!, from = range ? indexOf.get(anchor.current ?? "") ?? index : index, some = new Set(keys.slice(Math.min(from, index), Math.max(from, index) + 1))
    if (!range) anchor.current = key
    // A range takes the state of the row it began with.
    setSelected((from === index ? !picked.has(key) : picked.has(keys[from]!)) ? [...selected.filter((key) => !some.has(key)), ...some] : selected.filter((key) => !some.has(key)))
  }
  const fold = (key: string) => {
    const shut = open.includes(key)
    if (!shut) fresh.current = key
    setClosing((now) => (shut ? [...now, key] : without(now, key)))
    setOpen(shut ? without(open, key) : [...open, key])
  }

  // Measured, because the row height follows the text size and the kind of pointer.
  React.useLayoutEffect(() => {
    const measure = () => {
      const next = { width: scroller.current!.clientWidth, height: scroller.current!.clientHeight, tall: ruler.current!.offsetHeight, small: ruler.current!.offsetWidth }
      setBox((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
    }, sizes = new ResizeObserver(measure)
    measure()
    for (const { current } of [scroller, ruler]) sizes.observe(current!)
    return () => sizes.disconnect()
  }, [])
  const stand = (row: string | null, column?: string) => setHere({ row, column })
  // Shadows only where there is something behind them.
  const edges = () => {
    const { scrollLeft, scrollWidth, clientWidth } = scroller.current!, last = scrollWidth - clientWidth - cover + tail
    root.current!.toggleAttribute("data-scrolled", Math.abs(scrollLeft) > 1)
    root.current!.toggleAttribute("data-more", Math.abs(scrollLeft) < last - 1)
  }

  // Sorted: every row slides from where it was. Those that were out of sight appear.
  React.useLayoutEffect(() => {
    edges()
    const old = was.current
    was.current = { rows: sorted, at: indexOf }
    if (old && old.rows !== sorted && !still()) for (const tr of table.current!.querySelectorAll<HTMLElement>(":scope > tbody > tr[data-key]")) {
      const before = old.at.get(tr.dataset.key!), now = indexOf.get(tr.dataset.key!)
      if (before === undefined || now === undefined || before === now) continue
      const y = (before - now) * box.tall, far = Math.abs(y) > box.height, after = tr.nextElementSibling
      const from = far ? { translate: `0 ${Math.sign(y) * 28}px`, opacity: 0 } : { translate: `0 ${y}px`, opacity: 1 }
      for (const part of after?.hasAttribute("data-fold") ? [tr, after] : [tr]) part.animate([from, { translate: "0 0", opacity: 1 }], { duration: 440, easing: ease.glide })
    }
    const lefts = slide.current
    slide.current = undefined
    if (lefts && !still()) for (const th of headings()) {
      const id = th.dataset.col!, x = (lefts.get(id) ?? NaN) - begins(th)
      if (id !== lifted && Math.abs(x) > 0.5) for (const cell of cellsOf(id)) cell.animate([{ translate: `${x}px 0` }, { translate: "0 0" }], { duration: 320, easing: ease.glide })
    }
    if (fresh.current) unfold(table.current!.querySelector<HTMLElement>(`:scope > tbody > tr[data-key="${CSS.escape(fresh.current)}"] + [data-fold] > td > div`))
    fresh.current = undefined
    // What had the focus is gone: a row that was just deleted, or a button that stepped back. It goes on to the same place in what is left.
    const lost = inside.current && document.activeElement === document.body && here.row !== null
    if (here.row !== null && active < 0 && old) {
      const from = [...old.at.keys()], at = old.at.get(here.row) ?? 0, next = [...from.slice(at), ...from.slice(0, at).reverse()].find((key) => indexOf.has(key))
      wanted.current ||= lost
      return stand(next ?? null, here.column)
    }
    if (lost && !lifted) wanted.current = true
    if (!wanted.current) return
    wanted.current = false
    const cell = cellAt(active < 0 ? null : keys[active]!, column), area = scroller.current!, head = table.current!.tHead!.offsetHeight, y = topOf(active)
    if (active >= 0) area.scrollTop = clamp(area.scrollTop, y + box.tall + head - area.clientHeight, y)
    if (cell && stops[column] === undefined && !acts.includes(column)) {
      const way = wayOf(area), from = way > 0 ? cell.offsetLeft : area.offsetWidth - cell.offsetLeft - cell.offsetWidth
      area.scrollLeft = way * clamp(Math.abs(area.scrollLeft), from + cell.offsetWidth - area.clientWidth + cover, from - (stays ? lead + widths[0]! : 0))
    }
    ;(cell?.matches("[data-cell]") ? cell : cell?.querySelector<HTMLElement>("[data-cell]"))?.focus({ preventScroll: true })
  })
  React.useLayoutEffect(() => () => { for (const { current } of [haul, sweep]) cancelAnimationFrame(current?.frame ?? 0) }, [])
  const focus = (row: string | null, column?: string) => { wanted.current = true; stand(row, column) }

  // Column widths. The table is redrawn once at the end; until then only the widths themselves change.
  const stretch = (width: number) => {
    const p = pull.current!, index = shown.findIndex(({ id }) => id === p.id), next = widthsOf(shown, { ...p.set, [p.id]: clamp(width, MIN, MAX) }, room), rest = spare(next)
    p.now = next[index]!
    table.current!.querySelectorAll<HTMLElement>(":scope > colgroup > col[data-w]").forEach((col, i) => { col.style.width = `${next[i] ?? rest}px` })
    table.current!.style.width = `${lead + sum(next) + rest + tail}px`
    root.current!.style.setProperty("--frozen", `${lead + next[0]!}px`)
    edges()
    if (!rule.current) return
    // Pulled past the smallest width, the line gives a little and the column does not.
    rule.current.style.translate = `${wayOf(rule.current) * (lead + sum(next.slice(0, index + 1)) + (width < MIN ? rubber(width - MIN, 14) : 0) - (index || !stays ? Math.abs(scroller.current!.scrollLeft) : 0))}px 0`
    rule.current.firstElementChild!.textContent = String(Math.round(p.now))
  }
  /** Everything before the hand stays exactly as wide as it is. */
  const hold = (id: string) => {
    const index = shown.findIndex((column) => column.id === id), set = { ...layout.widths, ...Object.fromEntries(shown.slice(0, index + 1).map((column, i) => [column.id, widths[i]!])) }
    return (pull.current = { id, from: widths[index]!, set, now: widths[index]! })
  }
  const release = () => {
    const { id, now, from, set } = pull.current!, width = Math.round(now)
    setSizing((pull.current = undefined))
    if (width !== Math.round(from)) setLayout({ widths: { ...set, [id]: width } })
    say(t.width(shown.find((column) => column.id === id)!.header, width))
  }
  const resize = useDrag({
    onStart: (_, event) => { event.preventDefault(); setSizing(hold(event.currentTarget.dataset.resize!).id) },
    onMove: ({ dx }) => { if (pull.current) stretch(pull.current.from + dx * wayOf(table.current!)) },
    onEnd: (_, cancelled) => { if (pull.current) { if (cancelled) stretch(pull.current.from); release() } },
  })
  React.useLayoutEffect(() => { if (sizing && pull.current) stretch(pull.current.now) }, [sizing]) // eslint-disable-line react-hooks/exhaustive-deps
  /** As wide as the longest text that can be seen. */
  const fit = (id: string) => {
    const parts = cellsOf(id, " [data-fit]")
    for (const part of parts) part.style.cssText = "width: max-content; flex-shrink: 0"
    const wide = clamp(Math.max(...parts.map((part) => part.offsetWidth)) + 25, MIN, MAX), { from } = hold(id)
    let start: number | undefined
    for (const part of parts) part.style.cssText = ""
    const step = (now: number) => {
      start ??= now
      const share = still() ? 1 : clamp((now - start) / 240, 0, 1)
      if (!pull.current) return
      stretch(from + (wide - from) * (1 - (1 - share) ** 3))
      if (share < 1) requestAnimationFrame(step)
      else release()
    }
    requestAnimationFrame(step)
  }

  const [creepX] = React.useState(() => creeper()), [creepY] = React.useState(() => creeper())
  // Moving a column. It is lifted off the table as a sheet of its own, and the others make room.
  const lefts = shown.map((_, i) => lead + sum(widths.slice(0, i))), firm = freeze ? 1 : 0
  const steer = () => {
    const h = haul.current, area = scroller.current
    if (!h || !area) return
    const edge = area.getBoundingClientRect(), near = stays ? lead + widths[0]! : 0, way = wayOf(area)
    area.scrollLeft += way * creepX(way > 0 ? past(edge.left + near + 28 - h.hand, h.hand - edge.right + tail + 28) : past(h.hand - edge.right + near + 28, edge.left + tail + 28 - h.hand))
    // Only in the hand they slide by themselves. Once it lets go, `note` takes over.
    table.current!.style.setProperty("--slide", "300ms")
    const wide = widths[h.at]!, min = lefts[firm]!, max = lead + sum(widths) - wide, scrolled = Math.abs(area.scrollLeft), x = h.left + way * (h.hand - h.from) + scrolled - h.x
    const held = x < min ? min + rubber(x - min, 16) : x > max ? max + rubber(x - max, 16) : x
    board.current?.style.setProperty("translate", `${way * (held - scrolled)}px 0`)
    board.current?.style.setProperty("--top", `${-area.scrollTop}px`)
    const rest = shown.map((_, i) => i).filter((i) => i !== h.at), far = (slot: number) => Math.abs(lead + sum(rest.slice(0, slot).map((i) => widths[i]!)) - held)
    let to = firm
    for (let slot = firm; slot <= rest.length; slot++) if (far(slot) < far(to)) to = slot
    h.to = to
    table.current!.style.setProperty(`--shift-${h.at}`, `${way * (lead + sum(rest.slice(0, to).map((i) => widths[i]!)) - lefts[h.at]!)}px`)
    rest.forEach((i, slot) => table.current!.style.setProperty(`--shift-${i}`, `${way * ((i > h.at && slot < to ? -wide : 0) + (i < h.at && slot >= to ? wide : 0))}px`))
    h.frame = requestAnimationFrame(steer)
  }
  const put = (id: string, to: number) => {
    const order = shown.map((column) => column.id), from = order.indexOf(id)
    if (to < firm || to >= order.length || to === from) return false
    order.splice(to, 0, ...order.splice(from, 1))
    // Hidden columns keep their place behind the one they followed.
    all.forEach((column, i) => { if (!order.includes(column.id)) order.splice(order.indexOf(all[i - 1]!.id) + 1, 0, column.id) })
    setLayout({ order })
    say(t.moved(shown[from]!.header, to + 1, shown.length))
    return true
  }
  const move = useDrag({ threshold: 6,
    onStart: ({ x }, event) => {
      const id = cellOf(event.target)?.dataset.col, at = shown.findIndex((column) => column.id === id)
      if (at < firm || shown.length - firm < 2 || lifted) return false
      haul.current = { id: id!, at, to: at, left: lefts[at]!, x: Math.abs(scroller.current!.scrollLeft), from: x, hand: x, frame: 0 }
      setLifted(id)
    },
    onMove: ({ x }) => { if (haul.current) haul.current.hand = x },
    onEnd: (_, cancelled) => {
      const h = haul.current, sheet = board.current
      if (!h) return
      // A quick hand lets go before the next frame. What counts is where it let go, not where it was a frame ago.
      if (!cancelled) steer()
      cancelAnimationFrame(h.frame)
      haul.current = undefined
      spent.current = cancelled
      const to = cancelled ? h.at : h.to, order = shown.map((_, i) => i).filter((i) => i !== h.at), home = wayOf(scroller.current!) * (lead + sum(order.slice(0, to).map((i) => widths[i]!)) - Math.abs(scroller.current!.scrollLeft))
      if (to === h.at || !put(h.id, to)) note()
      for (const name of ["--slide", ...shown.map((_, i) => `--shift-${i}`)]) table.current!.style.removeProperty(name)
      // A heading that changes places loses the focus.
      const down = () => { setLifted(undefined); if (document.activeElement === document.body) focus(null, h.id) }
      if (!sheet || still()) return queueMicrotask(down)
      sheet.dataset.landing = ""
      sheet.animate([{ translate: sheet.style.translate }, { translate: `${home}px 0` }], { duration: 340, easing: ease.spring, fill: "forwards" }).finished.then(down, () => {})
    },
  })
  React.useLayoutEffect(() => { if (lifted) steer() }, [lifted]) // eslint-disable-line react-hooks/exhaustive-deps

  // Down along the boxes with the button pressed: every row on the way takes the state of the first.
  const brush = () => {
    const s = sweep.current, area = scroller.current
    if (!s || !area) return
    const edge = area.getBoundingClientRect(), head = table.current!.tHead!.offsetHeight
    area.scrollTop += creepY(past(edge.top + head + 24 - s.y, s.y - edge.bottom + 24))
    const to = rowAt(s.y - edge.top - head + area.scrollTop), some = new Set(keys.slice(Math.min(s.from, to), Math.max(s.from, to) + 1)), rest = s.before.filter((key) => !some.has(key)), next = s.on ? [...rest, ...some] : rest
    if (next.length !== selected.length || next.some((key) => !picked.has(key))) setSelected(next)
  }
  const latest = React.useRef(brush)
  React.useLayoutEffect(() => { latest.current = brush })
  const paint = useDrag({ threshold: 4, disabled: !selectable,
    onStart: ({ y }, event) => {
      const cell = event.pointerType === "touch" ? null : cellOf(event.target), key = cell?.matches("[data-check]") ? cell.closest("tr")!.dataset.key : undefined
      if (key === undefined) return false
      const run = () => { latest.current(); if (sweep.current) sweep.current.frame = requestAnimationFrame(run) }
      sweep.current = { from: indexOf.get(key)!, on: !picked.has(key), before: selected, y, frame: requestAnimationFrame(run) }
      anchor.current = key
    },
    onMove: ({ y }) => { if (sweep.current) { sweep.current.y = y; brush() } },
    onEnd: (_, cancelled) => { if (cancelled && sweep.current) setSelected(sweep.current.before); sweep.current = undefined },
  })

  // Editing in place.
  const begin = (key: string, id: string) => {
    const target = shown.find((column) => column.id === id), row = sorted[indexOf.get(key) ?? -1]
    if (!target?.onEdit || !row || edit?.saving) return
    const cell = cellAt(key, id)!.getBoundingClientRect(), area = scroller.current!.getBoundingClientRect(), was = String(target.read(row) ?? "")
    // The sheet is 256 px at most. It hangs from the side of the cell on which there is room for that.
    const right = cell.left + 256 <= area.right, left = cell.right - 256 >= area.left, [on, back] = wayOf(table.current!) > 0 ? [right, left] : [left, right]
    setEdit({ row: key, column: id, was, text: was, up: cell.bottom + 48 > area.bottom && cell.top - 48 > area.top, end: back && (target.end || !on) })
  }
  const close = () => {
    if (document.activeElement?.closest("[data-editor]") && edit) focus(edit.row, edit.column)
    setEdit(undefined)
  }
  const save = async () => {
    const target = shown.find(({ id }) => id === edit?.column), row = sorted[indexOf.get(edit?.row ?? "") ?? -1]
    if (!edit || edit.saving || !target || !row) return
    const value = target.read(row), fail = (error: unknown, other: string) => setEdit({ ...edit, saving: false, reason: error instanceof Error && error.message ? error.message : other })
    if (edit.text === edit.was) return close()
    try {
      // The value that is there says what it is. An empty cell is what its column is.
      const numeric = target.type || value == null ? target.numeric : typeof value === "number"
      const next = target.parse ? target.parse(edit.text, row) : !numeric ? edit.text : edit.text.trim() ? Number(edit.text.replace(/[,\s]/g, "") || NaN) : null
      if (typeof next === "number" && !Number.isFinite(next)) return fail(undefined, t.notNumber)
      if (Object.is(next, value)) return close()
      const answer = target.onEdit!(next, row)
      if (waits(answer)) setEdit({ ...edit, saving: true, reason: undefined })
      await answer
    } catch (error) { return fail(error, t.notSaved) }
    close()
    setSaved({ row: edit.row, column: edit.column })
    say(t.saved)
  }
  React.useEffect(() => { const timer = saved && setTimeout(() => setSaved(undefined), 1400); return () => clearTimeout(timer) }, [saved])

  const keyDown = (event: React.KeyboardEvent) => {
    const { key } = event, target = event.target as HTMLElement, lane = lanes.indexOf(column), far = event.ctrlKey || event.metaKey, page = Math.max(Math.floor(box.height / box.tall) - 2, 1)
    if (!target.matches("[data-cell]") || !cellOf(target)) return
    const way = wayOf(target), side = key === "ArrowLeft" ? -way : key === "ArrowRight" ? way : 0, at = shown.findIndex(({ id }) => id === column)
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, side], ArrowRight: [0, side], PageUp: [-page, 0], PageDown: [page, 0], Home: [far ? -Infinity : 0, -Infinity], End: [far ? Infinity : 0, Infinity] }[key]
    if (side && active < 0 && at >= 0 && event.altKey) { if (put(column, at + side)) focus(null, column) }
    else if (side && active < 0 && at >= 0 && event.shiftKey) { stretch(Math.round(hold(column).from) + side * 16); release() }
    else if (step) focus(keys[clamp(active + step[0]!, key === "Home" && far ? 0 : -1, keys.length - 1)] ?? null, lanes[clamp(lane + step[1]!, 0, lanes.length - 1)])
    else if (selectable && far && key === "a") selectAll()
    else if (selectable && key === " " && active >= 0 && !target.matches("button, [role=checkbox]")) check(active, event.shiftKey)
    else if ((key === "Enter" || key === "F2") && active >= 0 && target.matches("td")) begin(keys[active]!, column)
    else return
    event.preventDefault()
  }
  const click = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement, cell = cellOf(target), key = cell?.closest("tr")!.dataset.key
    // The box sends a second click to a hidden field of its own.
    if (!cell || key === undefined || target instanceof HTMLInputElement) return
    if (cell.matches("[data-check]")) check(indexOf.get(key)!, event.shiftKey)
    else if (cell.dataset.col === OPEN) { if (target.closest("[data-unfold]")) fold(key) }
    else if (event.detail === 2 && !target.closest("[data-editor]")) begin(key, cell.dataset.col!)
  }
  const press = useLongPress(table, move.onPointerDown)
  const under = shown.find(({ id }) => id === edit?.column), about = sorted[indexOf.get(edit?.row ?? "") ?? -1]
  const editor = edit && under && about && <Editor edit={edit} label={t.edit(under.header, nameOf(about))} end={under.end} onType={(text) => { if (!edit.saving) setEdit({ ...edit, text, reason: undefined }) }} onSave={() => void save()} onDrop={() => { if (!edit.saving) close() }} />

  // The same object as long as the words are the same, or every row would be drawn again on every scroll.
  const { act, more, failed } = t, words = React.useMemo(() => ({ act, more }), [act, more])
  /** The rows that the action of the bar below was started for. */
  const acted = React.useRef<string[]>([])
  const report = React.useCallback((action?: RowAction, error?: unknown) => {
    const text = action ? failed(action.label, error instanceof Error ? error.message : "") : ""
    setTrouble(text)
    if (text) say(text)
  }, [failed])
  const work = useRowWork(report)
  const acting = { work, actions: rowActions, slots: acts.length, slot, tucked, under: covered, busy: count > 0, t: words }
  const body: React.ReactNode[] = []
  let reached = 0
  const gap = (to: number) => { if (to > reached) body.push(<tr key={`gap-${body.length ? "end" : "start"}-${to === keys.length}`} aria-hidden><td colSpan={lanes.length + 1} style={{ height: topOf(to) - topOf(reached) }} className="p-0" /></tr>) }
  for (const index of drawn) {
    const row = sorted[index]!, key = keys[index]!, opened = open.includes(key)
    gap(index)
    body.push(<GridRow key={key} {...{ row, index, stops, lifted }} id={key} columns={shown} checkName={t.select(nameOf(row))} openName={t.details(nameOf(row))} last={index === keys.length - 1 && !opened} name={nameOf(row)} {...acting} checked={selectable ? picked.has(key) : undefined} open={expand ? opened : undefined} tab={active === index ? column : undefined} edited={edit?.row === key ? edit.column : undefined} editor={edit?.row === key && editor} saved={saved?.row === key ? saved.column : undefined} />)
    if (expand && (opened || closing.includes(key))) body.push(<Fold key={`${key} fold`} id={key} span={lanes.length + 1} open={opened} {...{ setHeights, setClosing }}>{expand(row)}</Fold>)
    reached = index + 1
  }
  gap(keys.length)
  const flying = shown.find(({ id }) => id === lifted)
  const arrow = (id: string) => <ArrowUpIcon aria-hidden data-on={sort?.column === id || undefined} className={cn("size-3.5 opacity-0 transition-[opacity,rotate] duration-250 ease-hf-spring group-hover/head:opacity-40 group-focus-visible/button:opacity-40 data-on:opacity-100 motion-reduce:transition-none", sort?.column === id && sort.down && "rotate-180")} />

  return (
    <div
      ref={root}
      data-slot="data-grid"
      {...props}
      style={{ "--tall": `${box.tall}px`, "--view": `${box.width}px`, "--frozen": `${lead + widths[0]!}px`, ...style } as React.CSSProperties}
      className={cn("group/grid relative isolate w-full min-w-0 rounded-xl bg-(--tray) p-1 text-sm after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-xl after:ring-1 after:ring-foreground/6 after:ring-inset [--hole:color-mix(in_oklab,var(--tray),var(--foreground)_3%)] [--sheet:var(--card)] [--tray:var(--secondary)] dark:[--hole:color-mix(in_oklab,var(--tray),var(--background)_50%)] dark:[--sheet:color-mix(in_oklab,var(--card),var(--foreground)_8%)] dark:[--tray:color-mix(in_oklab,var(--card),var(--foreground)_3%)]", flush && "rounded-none p-0 after:hidden [--sheet:var(--card)] [--tray:var(--card)] dark:[--sheet:var(--card)] dark:[--tray:var(--card)]", className)}
    >
      <span ref={ruler} aria-hidden className={cn("invisible absolute w-10 pointer-coarse:h-11 pointer-coarse:w-11", layout.density === "compact" ? "h-8" : "h-10")} />
      <div className="relative">
        <div ref={scroller} onScroll={(event) => { edges(); setTop(Math.round(event.currentTarget.scrollTop / box.tall / 2) * box.tall * 2) }} className="overflow-auto overscroll-x-contain [scrollbar-width:thin]" style={{ maxHeight }}>
          <Tips on={!!rowActions}><table
            ref={table}
            role="grid" aria-label={label} aria-rowcount={keys.length + 1} aria-colcount={lanes.length} aria-multiselectable={selectable || undefined}
            onPointerDownCapture={() => root.current!.toggleAttribute("data-quiet", true)} onKeyDownCapture={() => root.current!.toggleAttribute("data-quiet", false)} onKeyDown={keyDown}
            onBlur={(event) => { if (table.current!.contains(event.target)) inside.current = document.activeElement === event.target }}
            onFocus={(event) => {
              inside.current = table.current!.contains(event.target)
              const cell = event.target.closest("[data-cell]") && cellOf(event.target), key = cell?.closest("tr")?.dataset.key ?? null
              if (cell && (cell.dataset.col !== column || key !== here.row)) setHere({ row: key, column: cell.dataset.col })
            }}
            style={{ width: wide }}
            className="table-fixed border-separate border-spacing-0 bg-(--sheet)"
          >
            <colgroup>
              {lanes.slice(0, lanes.indexOf(shown[0]!.id)).map((id) => <col key={id} style={{ width: box.small }} />)}
              {shown.map(({ id }, i) => <col key={id} data-w style={{ width: widths[i] }} />)}
              <col data-w style={{ width: spare(widths) }} />
              {acts.map((id) => <col key={id} style={{ width: tucked ? slot : 0 }} />)}
            </colgroup>
            <thead className="sticky top-0 z-20 bg-(--tray)">
              <tr role="row" aria-rowindex={1}>
                {selectable && <th role="columnheader" data-col={CHECK} style={{ insetInlineStart: stops[CHECK] }} className={cn("h-(--tall) bg-(--tray) p-0", frozen(stops, CHECK))}><span className="grid place-items-center">
                  <Checkbox
                    data-cell checked={count > 0 && count === keys.length} indeterminate={count > 0 && count < keys.length} disabled={!keys.length} aria-label={t.selectAll} tabIndex={active < 0 && column === CHECK ? 0 : -1}
                    onCheckedChange={() => (count === keys.length ? setSelected(selected.filter((key) => !indexOf.has(key))) : selectAll())}
                    className="data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:bg-none dark:data-indeterminate:bg-primary data-indeterminate:before:h-0.5 data-indeterminate:before:w-2 data-indeterminate:before:rounded-full data-indeterminate:before:bg-primary-foreground data-indeterminate:[&_svg]:hidden"
                  />
                </span></th>}
                {expand && <th role="columnheader" data-col={OPEN} style={{ insetInlineStart: stops[OPEN] }} className={cn("bg-(--tray) p-0", frozen(stops, OPEN))}><span data-cell tabIndex={active < 0 && column === OPEN ? 0 : -1} className="block h-5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/70"><span className="sr-only">{t.details("")}</span></span></th>}
                {shown.map(({ id, header, end, sortable = true }, i) => (
                  <th
                    key={id} role="columnheader" scope="col" data-col={id} aria-sort={sort?.column === id ? (sort.down ? "descending" : "ascending") : sortable ? "none" : undefined}
                    style={{ insetInlineStart: stops[id], translate: lifted && `var(--shift-${i}, 0px)` }}
                    className={cn("group/head relative h-(--tall) bg-(--tray) px-1 py-0 text-start font-normal", moving(lifted, id), frozen(stops, id), lifted === id && "after:bg-(--tray)")}
                  >
                    <Button
                      data-cell variant="ghost" size="sm" tabIndex={active < 0 && column === id ? 0 : -1}
                      onPointerDown={(event) => { spent.current = false; press(event) }} onClick={() => { if (sortable && !spent.current) toggleSort(id) }}
                      className={cn("w-full touch-manipulation border-0 px-2 text-xs font-medium text-muted-foreground hover:bg-foreground/5 active:not-aria-[haspopup]:translate-y-0 group-data-quiet/grid:focus-visible:ring-0 dark:hover:bg-foreground/5", end ? "justify-end" : "justify-start", sort?.column === id && "text-foreground")}
                    >
                      <span data-fit className={cn("flex min-w-0 items-center gap-1", end && "flex-row-reverse")}><span className="truncate">{header}</span>{sortable && arrow(id)}</span>
                    </Button>
                    {/* The grip between two columns. Under the hand it becomes a line through all rows. */}
                    <span data-resize={id} aria-hidden {...resize} onDoubleClick={() => fit(id)} className={cn("absolute inset-y-0 z-10 grid w-2.5 cursor-col-resize touch-none place-items-center pointer-coarse:w-6", i < shown.length - 1 ? "-end-1 pointer-coarse:-end-3" : "end-0")}>
                      <span className="h-3.5 w-0.5 rounded-full bg-foreground/12 transition-[height,background-color] duration-150 group-hover/head:bg-foreground/30 in-[[data-resize]:hover]:h-5 in-[[data-resize]:hover]:bg-foreground/60 motion-reduce:transition-none" />
                    </span>
                  </th>
                ))}
                <th role="presentation" className="bg-(--tray) p-0" />
                {acts.map((id, i) => (
                  <th key={id} role="columnheader" data-col={id} style={{ insetInlineEnd: 0 }} className={cn("sticky z-10 p-0", tucked && "bg-(--tray)")}>
                    <span data-cell tabIndex={active < 0 && column === id ? 0 : -1} style={tucked ? undefined : { width: slot, insetInlineEnd: (acts.length - 1 - i) * slot }} className={cn("block h-5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/70", !tucked && "pointer-events-none absolute top-1/2 -translate-y-1/2 focus-visible:bg-(--tray)")}><span className="sr-only">{t.actions}</span></span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody onMouseDown={(event) => { if (event.shiftKey) event.preventDefault() }} onClick={click} {...paint}>
              {body}
              {!keys.length && <tr><td colSpan={lanes.length + 1} className="bg-(--sheet) p-0"><div className="sticky start-0 grid min-h-32 w-(--view) place-items-center px-4 py-8 text-center text-muted-foreground">{empty ?? t.empty}</div></td></tr>}
            </tbody>
          </table></Tips>
        </div>
        {tail > 0
          ? <span aria-hidden style={{ insetInlineEnd: tail }} className="pointer-events-none absolute inset-y-0 z-20 w-3 border-e border-foreground/10 bg-linear-to-l from-foreground/8 to-transparent opacity-0 transition-opacity duration-200 motion-reduce:transition-none rtl:bg-linear-to-r dark:from-background/50 [[data-more]>div>&]:opacity-100" />
          // Over the cells, and below what floats over a row. Over the heading nothing floats.
          : ["top-0 z-20 h-(--tall)", "top-(--tall) bottom-0 z-5"].map((part) => <span key={part} aria-hidden className={cn("pointer-events-none absolute end-0 w-6 bg-linear-to-l from-(--tray) to-transparent opacity-0 transition-opacity duration-200 motion-reduce:transition-none rtl:bg-linear-to-r [[data-more]>div>&]:opacity-100", part)} />)}
        {/* The edge of the sheet. Rows scroll below it, so its round corners are laid over them. */}
        {flush ? <span aria-hidden className="pointer-events-none absolute inset-x-0 top-(--tall) z-20 border-t" /> : <span aria-hidden className="pointer-events-none absolute inset-x-0 top-(--tall) bottom-0 z-20 rounded-lg" style={{ boxShadow: "0 0 0 4px var(--tray)" }}><span className="absolute inset-0 rounded-lg shadow-sm ring-1 ring-foreground/8" /></span>}
        {stays && <span aria-hidden className="pointer-events-none absolute inset-y-0 start-(--frozen) z-20 w-3 border-s border-foreground/10 bg-linear-to-r from-foreground/8 to-transparent opacity-0 dark:from-background/50 transition-opacity duration-200 motion-reduce:transition-none rtl:bg-linear-to-l [[data-scrolled]>div>&]:opacity-100" />}
        {sizing && <span ref={rule} aria-hidden className="pointer-events-none absolute inset-y-0 start-0 z-30 w-px bg-foreground"><span className="absolute end-1.5 top-2 rounded-md bg-foreground px-1.5 py-0.5 text-xs font-medium text-background tabular-nums pointer-coarse:top-3" /></span>}
        {flying && (
          <div ref={board} aria-hidden inert style={{ width: widths[shown.indexOf(flying)] }} className="absolute inset-y-0 start-0 z-30 scale-[1.015] overflow-clip rounded-lg bg-(--sheet) shadow-xl ring-1 ring-foreground/12 dark:bg-[color-mix(in_oklab,var(--sheet),var(--foreground)_7%)] dark:data-landing:bg-(--sheet) transition-[scale,box-shadow,background-color] duration-200 ease-hf-spring data-landing:scale-100 data-landing:shadow-none motion-reduce:transition-none starting:scale-100 starting:shadow-none">
            <div className={cn("flex h-(--tall) items-center px-3 text-xs font-medium", flying.end && "justify-end")}><span className="truncate">{flying.header}</span></div>
            <div className="absolute inset-x-0 top-(--tall) bottom-0 overflow-clip border-t border-foreground/8"><div className="relative top-(--top)">
                {drawn.map((index) => <div key={keys[index]} style={{ top: topOf(index) }} className={cn("absolute inset-x-0 flex h-(--tall) items-center border-b border-foreground/7 px-3", flying.end && "justify-end tabular-nums")}><span className="min-w-0 truncate"><Content column={flying} row={sorted[index]!} /></span></div>)}
            </div></div>
          </div>
        )}
      </div>
      {/* One line, as high as a row: how many there are, and in its place what can be done with those that are selected. */}
      {/* Of a table longer than the window the foot is out of sight. What can be done with the selection comes to where people are. */}
      <div className="grid *:[grid-area:1/1] has-[>[data-slot=selection-bar][data-open]]:sticky has-[>[data-slot=selection-bar][data-open]]:bottom-0 has-[>[data-slot=selection-bar][data-open]]:z-30 has-[>[data-slot=selection-bar][data-open]]:rounded-b-lg has-[>[data-slot=selection-bar][data-open]]:bg-(--tray)">
        {bulkActions && (
          <SelectionBar
            placement="tray" className="peer pt-1" count={every ? total! : count} actions={count ? bulkActions(every ? "all" : marked).map((action) => ({ ...action, onSelect: () => { acted.current = keys.filter((key) => picked.has(key)); return action.onSelect() } })) : []}
            // Rows of other pages stay ticked. Those it was done to do not, also when they are gone by now.
            onClear={() => { const done = new Set(acted.current); acted.current = []; setSelected(selected.filter((key) => !indexOf.has(key) && !done.has(key))) }}
            everything={beyond && count > 0 && count === keys.length ? { page: count, total: total!, on: every, onChange: setAll } : undefined} labels={{ selected: t.picked }}
          />
        )}
        <div className="flex min-h-(--tall) min-w-0 items-center justify-between gap-2 ps-3 pt-1 text-xs text-muted-foreground tabular-nums peer-data-open:invisible peer-data-open:opacity-0">
          {trouble ? <span className="flex min-w-0 items-center gap-1.5 text-destructive"><CircleAlertIcon aria-hidden className="size-3.5 shrink-0" /><span className="wrap-anywhere">{trouble}</span></span>
            : <Roll text={count && !bulkActions ? t.selected(number(count), number(keys.length)) : beyond ? t.loaded(number(keys.length), number(total!)) : t.rows(number(keys.length))} />}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:bg-foreground/5 aria-expanded:bg-foreground/5 dark:hover:bg-foreground/5" />}><SlidersHorizontalIcon />{t.view}</DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" className="w-52">
              <DropdownMenuGroup><DropdownMenuLabel>{t.columns}</DropdownMenuLabel>
                {all.slice(1).map(({ id, header }) => <DropdownMenuCheckboxItem key={id} checked={!layout.hidden?.includes(id)} onCheckedChange={(on) => setLayout({ hidden: on ? without(layout.hidden ?? [], id) : [...(layout.hidden ?? []), id] })}><span className="truncate">{header}</span></DropdownMenuCheckboxItem>)}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={layout.density === "compact"} onCheckedChange={(on) => setLayout({ density: on ? "compact" : "normal" })}>{t.compact}</DropdownMenuCheckboxItem>
              <DropdownMenuItem onClick={() => setLayout(null)}>{t.reset}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <LiveRegion message={said} />
    </div>
  )
}
```
