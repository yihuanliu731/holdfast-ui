# 列表页 (`page-list`)

很多条东西的页面：现成的几种看法、搜索和筛选、手机上变卡片的表格，勾几行一起办，点一行就在旁边打开，不用离开列表。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/page-list
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/page-list
```

## 用法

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

## 什么时候用

- 项目、订单、成员：要搜、要点开、要一条条删的东西。

## 什么时候别用

- 要成批改单元格：用表格编辑器。
- 固定的几项：放进 `page-settings`。

## 参数

### PageList

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `title` | `ReactNode` |  | 页面标题。 |
| `description` | `ReactNode` |  | 标题下面一句话。 |
| `action` | `ReactNode` |  | 主按钮。 |
| `list` | `{ status, data, error?, attempt?, failedAt?, refreshing?, onRetry? }` |  | 请求的状态，`data` 是行数组。 |
| `columns` | `{ id, header, cell(row), align?, priority?, sortable?, width? }[]` |  | 第一列是这一行的名字。写了 `priority: "low"` 的，旁边打开详情时先让开。 |
| `rowKey` | `(row) => string` |  | 稳定的键。 |
| `rowName` | `(row) => string` |  | 用来给这一行的菜单起名。 |
| `rowActions` | `{ label, icon?, onSelect(row) }[]` |  | 菜单里删除以外的项。 |
| `remove` | `{ label, ask(row), run(row) }` |  | 删除，带确认。 |
| `filter` | `FilterBarProps` |  | 传给 `filter-bar`。 |
| `pager` | `PagerProps` |  | 传给 `pager`。 |
| `views` | `{ value, label, count? }[]` |  | 几种现成的看法，两到五个，都摆在眼前。 |
| `view` | `string` |  | 现在是哪一种。 |
| `onViewChange` | `(view) => void` |  | 换了一种。 |
| `table` | `"plain" \| "grid"` | `"plain"` | `grid` 用 `data-grid` 来画：列能拖动、改宽、隐藏，行能变紧凑、勾选、排序。这时每行只有一行高。 |
| `bulkActions` | `(rows: Row[] \| "all") => DataGridBulkAction[]` |  | 传了，每行前面就有勾选框，返回的操作对勾上的几行生效。`"all"` 表示所有页。会用 `grid` 来画。 |
| `sort` | `{ column, down } \| null` |  | 用 `grid` 时：现在按哪一列排。数据要按这个顺序给。 |
| `onSortChange` | `(sort) => void` |  | 点了表头。按新的顺序重新取。 |
| `detail` | `(row) => ReactNode` |  | 点一行时在旁边打开什么；窗口不到 1280 像素时盖在上面。 |
| `onRefresh` | `() => void` |  | 传了就有刷新按钮。 |
| `empty` | `ReactNode` |  | 列表为空时给什么。 |
| `labels` | `{ refresh, actions, views, … }` |  | 换掉自带的文字。 |
| `className` | `string` |  | 加在最外层。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Enter | 在一行的名字上，把它在旁边打开。 |
| ↑ ↓ | 到下一行，打开的详情跟着换。 |
| Enter / Space | 在行的菜单按钮上打开菜单。 |
| Escape | 关掉菜单、详情或确认框，焦点回到这一行；删掉后到下一行。 |

## 减少动画时

转圈和占位块停住不动，详情直接出现。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `checkbox`
- shadcn/ui `dropdown-menu`
- shadcn/ui `table`
- holdfast-ui `adaptive-dialog`
- holdfast-ui `confirm`
- holdfast-ui `data-grid`
- holdfast-ui `data-view`
- holdfast-ui `filter-bar`
- holdfast-ui `page-shell`
- holdfast-ui `pager`
- holdfast-ui `segmented`
- holdfast-ui `selection-bar`

## 更新记录

- 0.3.0, 2026-12-28: 加了几种看法、勾选几行一起办、点一行在旁边打开；有 `bulkActions` 时，列能拖动、改宽、隐藏。表格和它的搜索、翻页放在同一个托盘里。
- 0.2.0, 2026-12-23: 新外观：表头更安静。
- 0.1.0, 2026-12-23: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { ChevronDownIcon, ChevronUpIcon, EllipsisIcon, RefreshCwIcon, Trash2Icon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AdaptiveDialog } from "@/components/holdfast-ui/adaptive-dialog"
import { confirm, ConfirmHost, type ConfirmOptions } from "@/components/holdfast-ui/confirm"
import { DataGrid, type DataGridBulkAction, type DataGridColumn, type DataGridProps, type DataGridRowAction, type DataGridSort } from "@/components/holdfast-ui/data-grid"
import { DataView, type DataViewProps } from "@/components/holdfast-ui/data-view"
import { FilterBar, type FilterBarProps } from "@/components/holdfast-ui/filter-bar"
import { PageHeader } from "@/components/holdfast-ui/page-shell"
import { Pager, type PagerProps } from "@/components/holdfast-ui/pager"
import { Segmented } from "@/components/holdfast-ui/segmented"
import { SelectionBar } from "@/components/holdfast-ui/selection-bar"
import { byKeys, still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { useMediaQuery } from "@/lib/holdfast-ui/use-media-query"

export const pageListLabels = {
  en: {
    refresh: "Refresh",
    actions: (name: string) => `Actions for ${name}`,
    actionsColumn: "Actions",
    deleted: (name: string) => `Deleted ${name}`,
    views: "Which ones",
    rows: "Rows",
    select: (name: string) => `Select ${name}`,
    selectPage: (n: number) => `Select the ${n} on this page`,
    previous: "Previous row",
    next: "Next row",
    close: "Close",
  },
  zh: {
    refresh: "刷新",
    actions: (name: string) => `${name} 的操作`,
    actionsColumn: "操作",
    deleted: (name: string) => `已删除 ${name}`,
    views: "看哪些",
    rows: "表格",
    select: (name: string) => `选中 ${name}`,
    selectPage: (n: number) => `选中这一页的 ${n} 条`,
    previous: "上一行",
    next: "下一行",
    close: "关闭",
  },
}

export interface PageListColumn<Row> {
  id: string
  header: string
  /** Rendered twice, in the table and in the phone card, so give it no `id`. */
  cell: (row: Row) => React.ReactNode
  /** `end` for numbers. */
  align?: "start" | "end"
  /** `low` steps aside while a row is open beside the list, and on phones when there is `detail` to look it up in. */
  priority?: "low"
  /** In a `grid`: the heading can be pressed, and `onSortChange` says so. */
  sortable?: boolean
  /** In a `grid`: in px. The columns share what is left over. */
  width?: number
}

export interface PageListAction<Row> {
  label: string
  icon?: React.ReactNode
  onSelect: (row: Row) => void
}

export interface PageListRemove<Row> {
  /** The words in the menu: “Delete project”. */
  label: string
  /** What the confirmation says about this row. */
  ask: (row: Row) => Pick<ConfirmOptions, "title" | "description" | "consequences" | "confirmText">
  /** Delete it and update `list` before resolving. Throw to keep the dialog open with the reason. */
  run: (row: Row) => unknown
}

export interface PageListProps<Row, Filters extends object> {
  title: React.ReactNode
  description?: React.ReactNode
  /** The one main button, for example “New project”. */
  action?: React.ReactNode
  /** The state of the request, as `useAsyncData` returns it, with `data` narrowed to the rows. */
  list: Pick<DataViewProps<Row[]>, "status" | "data" | "error" | "attempt" | "failedAt" | "refreshing" | "onRetry">
  /** The first one names the row and heads the phone card. */
  columns: PageListColumn<Row>[]
  rowKey: (row: Row) => string
  /** Used to name each row’s menu. */
  rowName: (row: Row) => string
  rowActions?: PageListAction<Row>[]
  remove?: PageListRemove<Row>
  filter?: FilterBarProps<Filters>
  pager?: PagerProps
  /** Ways to look at the list, all of them in sight: “All”, “Needs attention”, “Mine”. Two to five. */
  views?: { value: string; label: string; count?: number }[]
  view?: string
  onViewChange?: (view: string) => void
  /** `grid` draws the table with `data-grid`: columns can be moved, resized and hidden, rows made compact, ticked and sorted. Every row is one line high there. */
  table?: "plain" | "grid"
  /** Puts a box in front of every row, and offers this for the ticked ones. `"all"` stands for all pages; with `pager.total` it is asked for once the page is ticked. Turns the table into a `grid`. */
  bulkActions?: (rows: Row[] | "all") => DataGridBulkAction[]
  /** For a `grid`. The rows have to arrive in that order. */
  sort?: DataGridSort
  onSortChange?: (sort: DataGridSort) => void
  /** What opens beside the list when a row is pressed. The arrow keys go on to the next row, Escape closes it. */
  detail?: (row: Row) => React.ReactNode
  /** Shows a Refresh button. */
  onRefresh?: () => void
  /** Replaces “nothing here yet”, to offer the first step. */
  empty?: React.ReactNode
  labels?: Partial<(typeof pageListLabels)["en"]>
  className?: string
}

/** Whether there is room for a table. Unknown until it has been measured; the classes decide until then. */
function useRoom(box: React.RefObject<HTMLElement | null>) {
  const [room, setRoom] = React.useState<boolean>()
  React.useLayoutEffect(() => {
    const element = box.current!, rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize)
    const measure = () => setRoom(element.clientWidth >= 42 * rem()), sizes = new ResizeObserver(measure)
    measure()
    sizes.observe(element)
    return () => sizes.disconnect()
  }, [box])
  return room
}

const none: never[] = []

export function PageList<Row, Filters extends object = object>({ title, description, action, list, columns, rowKey, rowName, rowActions = none, remove, filter, pager, views, view, onViewChange, table = "plain", bulkActions, sort, onSortChange, detail, onRefresh, empty, labels, className }: PageListProps<Row, Filters>) {
  const t = useLabels(pageListLabels, labels)
  const root = React.useRef<HTMLDivElement>(null)
  const [news, setNews] = React.useState("")
  const [ticked, setTicked] = React.useState<string[]>([])
  const [open, setOpen] = React.useState<string | null>(null)
  const room = useRoom(root), wide = useMediaQuery("(min-width: 80rem)"), grid = table === "grid" || !!bulkActions
  const hasMenu = rowActions.length > 0 || !!remove
  const [head, ...rest] = columns
  const filtered = !!filter && (Object.keys(filter.value).length > 0 || !!filter.search?.value)
  const data = list.data ?? none, at = open === null ? -1 : data.findIndex((row) => rowKey(row) === open), opened = data[at]
  const beside = !!detail && !!opened && wide
  const shown = React.useMemo(() => (beside ? columns.filter((column) => column.priority !== "low") : columns), [beside, columns])
  const marked = data.filter((row) => ticked.includes(rowKey(row)))

  const tick = (row: Row, on: boolean) => setTicked(on ? [...ticked, rowKey(row)] : ticked.filter((key) => key !== rowKey(row)))
  const toggle = (row: Row) => setOpen(rowKey(row) === open ? null : rowKey(row))
  const names = () => [...(root.current?.querySelectorAll<HTMLElement>("[data-row-name]") ?? [])].filter((element) => element.getClientRects().length).map((element) => element.closest("td") ?? element)
  /** Goes to the row before or after, and what is open goes along. In a `grid` the arrow keys move the focus by themselves. */
  const keys = (event: React.KeyboardEvent, from: number) => {
    const by = grid ? 0 : event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0, row = data[from + by]
    if (by && row) {
      event.preventDefault()
      if (opened) setOpen(rowKey(row))
      names()[from + by]?.focus()
    } else if (event.key === "Escape" && beside) {
      event.stopPropagation()
      names()[at]?.focus()
      setOpen(null)
    }
  }

  const clear = () => {
    filter?.search?.onChange("")
    if (filter?.onReset) filter.onReset()
    else filter?.onChange({})
  }

  const ask = async (row: Row, trigger?: HTMLElement | null) => {
    if (!remove) return
    const at = list.data?.indexOf(row) ?? 0
    const name = rowName(row)
    setNews("")
    const done = await confirm({
      ...remove.ask(row),
      tone: "danger",
      onConfirm: () => remove.run(row),
      // The row's own button, or, once the row is gone, the one that took its place.
      returnFocus: () => {
        if (trigger?.isConnected) return trigger
        const own = root.current?.querySelector<HTMLElement>(`tr[data-key="${CSS.escape(rowKey(row))}"] [data-col^="#act"] button`)
        const left = [...(root.current?.querySelectorAll<HTMLElement>('[data-row-menu], tr[data-key] [data-col^="#act"] button') ?? [])].filter((element) => element.getClientRects().length)
        return own ?? left[Math.min(at, left.length - 1)] ?? null
      },
    })
    if (!done) return
    setNews(t.deleted(name))
    setTicked((old) => old.filter((key) => key !== rowKey(row)))
  }

  const menu = (row: Row) => <RowMenu row={row} name={rowName(row)} label={t.actions(rowName(row))} actions={rowActions} remove={remove} onRemove={ask} />
  /** The first cell opens the row. It is a button, so that it can be reached and is called one. In a `grid` the cell itself answers to Tab and Enter. */
  const name = (row: Row, i: number) => detail
    ? <Button variant="ghost" data-row-name aria-expanded={rowKey(row) === open} tabIndex={grid && room ? -1 : undefined} onKeyDown={(event) => keys(event, i)} onClick={(event) => { if (grid) event.currentTarget.closest("td")?.focus(); toggle(row) }} className={cn(touch, "-mx-2 -my-1 h-auto max-w-[calc(100%+1rem)] shrink justify-start px-2 py-1 text-start whitespace-normal wrap-anywhere hover:bg-transparent aria-expanded:bg-transparent active:not-aria-[haspopup]:translate-y-0 dark:hover:bg-transparent", grid && "@2xl:max-w-none @2xl:truncate")}>{head?.cell(row)}</Button>
    : head?.cell(row)
  /** By the buttons beside its name. The keyboard stays on them. */
  const go = (by: number) => { const row = data[at + by]; if (row) setOpen(rowKey(row)) }
  const openAt = (target: EventTarget) => {
    // A bigger target for the mouse. Keyboard and screen readers have the first cell.
    const element = target as Element, key = element.closest<HTMLElement>("tr[data-key]")?.dataset.key
    if (!detail || !key || element.closest("button, a, input, label, [role=checkbox], [role=menu], [data-col^='#'], [data-resize]") || window.getSelection()?.toString()) return
    setOpen(key === open ? null : key)
  }

  return (
    <div ref={root} data-slot="page-list" className={cn("@container flex w-full min-w-0 flex-col gap-4 *:data-[slot=page-header]:mb-2", className)}>
      <PageHeader
        title={title}
        description={description}
        actions={
          (onRefresh || action) && (
            <>
              {onRefresh && (
                <Button
                  variant="outline"
                  className={cn(touch, "aria-disabled:cursor-progress aria-disabled:opacity-80")}
                  aria-disabled={list.refreshing || undefined}
                  onClick={() => { if (!list.refreshing) onRefresh() }}
                >
                  <RefreshCwIcon aria-hidden />
                  {t.refresh}
                </Button>
              )}
              {action}
            </>
          )
        }
      />
      <div className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-6", beside && "grid-cols-[minmax(0,1fr)_22rem]")}>
        <div className="relative min-w-0 rounded-2xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10">
          {views && <div className="p-1"><Segmented size="sm" label={t.views} options={views} value={view} onValueChange={onViewChange} className="bg-foreground/5" /></div>}
          {/* How many there are is written below a `grid`. */}
          {filter && <div className={cn("p-1 pb-2 [&_p]:pe-2 [&_p]:text-xs", grid && "@2xl:pb-1 @2xl:[&_p]:sr-only")}><FilterBar<Filters> {...filter} /></div>}
          <DataView<Row[]> {...list} filtered={filtered} onClearFilters={filter && clear} empty={empty} className="[&>[data-slot=data-view-empty]]:bg-card [&>[data-slot=data-view-error]]:bg-card [&>[data-slot=data-view-loading]]:p-3">
            {(rows) => (
              <>
                {room !== false && (
                  <div className="hidden @2xl:block">
                    {grid ? (
                      <Grid {...{ rows, columns: shown, head, name, rowKey, rowName, rowActions, remove, sort, onSortChange, t }} label={typeof title === "string" ? title : t.rows} onRemove={ask} selected={ticked} onSelectedChange={setTicked} bulkActions={bulkActions} total={pager && "total" in pager ? pager.total : undefined}
                        onClick={(event) => openAt(event.target)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && detail && (event.target as Element).matches("td[data-cell]")) setOpen((event.target as Element).closest("tr")?.dataset.key ?? null)
                          else keys(event, at)
                        }}
                        onFocus={(event) => { const key = event.target.closest<HTMLElement>("tr[data-key]")?.dataset.key; if (beside && key && event.target.matches("td[data-cell]:focus-visible")) setOpen(key) }}
                        className={cn("p-0 after:hidden dark:[--sheet:var(--card)] dark:[--tray:var(--background)]", detail && "[&_tbody]:cursor-pointer [&_tr:has([data-row-name][aria-expanded=true])]:[--bg:color-mix(in_oklab,var(--sheet),var(--foreground)_5%)]")}
                      />
                    ) : (
                      <div className="overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10">
                        <Table>
                          <TableHeader>
                            <TableRow className="border-foreground/7 hover:bg-transparent">
                              {shown.map((column) => (
                                <TableHead key={column.id} className={cn("h-9 px-4 text-xs text-muted-foreground", column.align === "end" && "text-right")}>{column.header}</TableHead>
                              ))}
                              {hasMenu && (
                                <TableHead className="h-9 w-px px-2">
                                  <span className="sr-only">{t.actionsColumn}</span>
                                </TableHead>
                              )}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {rows.map((row, i) => (
                              <TableRow key={rowKey(row)} data-key={rowKey(row)} data-state={rowKey(row) === open ? "selected" : undefined} className={cn("group/row border-foreground/7 hover:bg-foreground/2 data-[state=selected]:bg-foreground/5", detail && "cursor-pointer")} onClick={detail && ((event) => openAt(event.target))}>
                                {shown.map((column) => (
                                  <TableCell key={column.id} className={cn("px-4 py-2.5 whitespace-normal wrap-anywhere", column === head && "font-medium", column.align === "end" && "text-right tabular-nums")}>
                                    {column === head ? name(row, i) : column.cell(row)}
                                  </TableCell>
                                ))}
                                {hasMenu && <TableCell className="px-2 py-1 text-right">{menu(row)}</TableCell>}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </div>
                )}
                {room !== true && (
                  <ul className="flex flex-col gap-1 @2xl:hidden">
                    {bulkActions && rows.length > 1 && (
                      <li>
                        <label className="flex min-h-11 cursor-pointer items-center gap-3 px-4 text-sm text-muted-foreground">
                          <Checkbox className="data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:bg-none dark:data-indeterminate:bg-primary data-indeterminate:before:h-0.5 data-indeterminate:before:w-2 data-indeterminate:before:rounded-full data-indeterminate:before:bg-primary-foreground data-indeterminate:[&_svg]:hidden" checked={marked.length === rows.length} indeterminate={marked.length > 0 && marked.length < rows.length} onCheckedChange={(on) => setTicked(on ? [...new Set([...ticked, ...rows.map(rowKey)])] : ticked.filter((key) => !rows.some((row) => rowKey(row) === key)))} />
                          {t.selectPage(rows.length)}
                        </label>
                      </li>
                    )}
                    {rows.map((row, i) => (
                      <li key={rowKey(row)} className="rounded-xl bg-card px-4 py-3 text-sm shadow-xs ring-1 ring-foreground/6 dark:ring-foreground/10">
                        <div className="flex items-center gap-3">
                          {bulkActions && <label className="-m-3 grid size-11 shrink-0 cursor-pointer place-items-center"><Checkbox checked={ticked.includes(rowKey(row))} onCheckedChange={(on) => tick(row, on)} aria-label={t.select(rowName(row))} /></label>}
                          <div className="min-w-0 flex-1 font-medium wrap-anywhere">{name(row, i)}</div>
                          {hasMenu && <span className="-m-2">{menu(row)}</span>}
                        </div>
                        {rest.length > 0 && (
                          <dl className="mt-1.5 grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-center gap-x-4 gap-y-1">
                            {rest.filter((column) => !detail || column.priority !== "low").map((column) => (
                              <React.Fragment key={column.id}>
                                <dt className="text-muted-foreground wrap-anywhere">{column.header}</dt>
                                <dd className={cn("text-right wrap-anywhere", column.align === "end" && "tabular-nums")}>{column.cell(row)}</dd>
                              </React.Fragment>
                            ))}
                          </dl>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </DataView>
          {pager && list.data !== undefined && <div className="py-1.5"><Pager {...pager} /></div>}
          {bulkActions && room === false && <SelectionBar placement="list" count={marked.length} actions={marked.length ? bulkActions(marked) : none} onClear={() => setTicked([])} />}
        </div>
        {beside && (
          <Beside title={rowName(opened)} at={at} count={data.length} t={t} onStep={go} onClose={() => { names()[at]?.focus(); setOpen(null) }} onKeyDown={(event) => { if (event.key === "Escape") keys(event, at) }}>
            {detail(opened)}
          </Beside>
        )}
      </div>
      {detail && !wide && (
        <AdaptiveDialog open={!!opened} onOpenChange={(next) => { if (!next) setOpen(null) }} placement="side" title={opened ? rowName(opened) : ""} footer={<Steps at={at} count={data.length} t={t} onStep={go} />}>
          {opened && detail(opened)}
        </AdaptiveDialog>
      )}
      <LiveRegion message={news} />
      <ConfirmHost />
    </div>
  )
}

interface GridProps<Row> extends Omit<DataGridProps<Row>, "columns" | "rowActions" | "rows"> {
  rows: Row[]
  columns: PageListColumn<Row>[]
  head?: PageListColumn<Row>
  name: (row: Row, i: number) => React.ReactNode
  rowName: (row: Row) => string
  rowActions: PageListAction<Row>[]
  remove?: PageListRemove<Row>
  onRemove: (row: Row) => void
  t: (typeof pageListLabels)["en"]
}

/** The same columns and actions, in the shapes `data-grid` takes. */
function Grid<Row>({ rows, columns, head, name, rowName, rowActions, remove, onRemove, bulkActions, t, ...grid }: GridProps<Row>) {
  const act = (row: Row): DataGridRowAction[] => [
    ...rowActions.map((item) => ({ id: item.label, label: item.label, icon: item.icon ?? <EllipsisIcon />, onSelect: () => item.onSelect(row) })),
    // Asked for in a dialog of its own: the button has nothing to wait for.
    ...(remove ? [{ id: "remove", label: remove.label, icon: <Trash2Icon />, danger: true, onSelect: () => { void onRemove(row) } }] : []),
  ]
  return (
    <DataGrid<Row>
      {...grid}
      rows={rows}
      columns={columns.map((column): DataGridColumn<Row> => ({
        id: column.id, header: column.header, align: column.align, width: column.width, sortable: !!column.sortable,
        accessor: column === head ? rowName : () => "",
        cell: (_, row) => (column === head ? name(row, rows.indexOf(row)) : column.cell(row)),
      }))}
      presorted
      selectable={!!bulkActions}
      bulkActions={bulkActions}
      rowActions={rowActions.length || remove ? act : undefined}
      labels={{ more: t.actions, select: t.select }}
      // A page of rows stands there in full. What scrolls is the window.
      maxHeight={rows.length * 60 + 80}
    />
  )
}

interface StepsProps { at: number; count: number; t: (typeof pageListLabels)["en"]; onStep: (by: number) => void }
function Steps({ at, count, t, onStep }: StepsProps) {
  const press = cn(touch, "text-muted-foreground hover:bg-foreground/5 aria-disabled:opacity-40")
  return (
    <span className="flex">
      <Button variant="ghost" size="icon-sm" aria-label={t.previous} aria-disabled={at <= 0 || undefined} className={press} onClick={() => onStep(-1)}><ChevronUpIcon aria-hidden /></Button>
      <Button variant="ghost" size="icon-sm" aria-label={t.next} aria-disabled={at >= count - 1 || undefined} className={press} onClick={() => onStep(1)}><ChevronDownIcon aria-hidden /></Button>
    </span>
  )
}

/** The open row, beside the list and not on top of it. */
function Beside({ title, onClose, onKeyDown, children, ...steps }: StepsProps & { title: string; onClose: () => void; onKeyDown: (event: React.KeyboardEvent) => void; children: React.ReactNode }) {
  const box = React.useRef<HTMLElement>(null)
  // By mouse it slides in from the edge. By keyboard it is there.
  React.useLayoutEffect(() => { if (!still() && !byKeys()) box.current!.animate([{ translate: "1.5rem 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 260, easing: ease.glide }) }, [])
  return (
    <aside ref={box} data-slot="page-list-detail" aria-label={title} onKeyDown={onKeyDown} className="sticky top-16 flex max-h-[calc(100svh-(--spacing(20)))] min-w-0 flex-col rounded-2xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10">
      <div className="flex min-h-10 items-center gap-1 ps-3 pe-1">
        <h2 className="min-w-0 flex-1 text-sm font-medium wrap-anywhere">{title}</h2>
        <Steps {...steps} />
        <Button variant="ghost" size="icon-sm" aria-label={steps.t.close} className={cn(touch, "text-muted-foreground hover:bg-foreground/5")} onClick={onClose}><XIcon aria-hidden /></Button>
      </div>
      <div className="min-h-0 overflow-y-auto rounded-xl bg-card p-4 text-sm shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10">{children}</div>
    </aside>
  )
}

function RowMenu<Row>({ row, name, label, actions, remove, onRemove }: { row: Row; name: string; label: string; actions: PageListAction<Row>[]; remove?: PageListRemove<Row>; onRemove: (row: Row, trigger: HTMLElement | null) => void }) {
  const trigger = React.useRef<HTMLButtonElement>(null)
  // One or two stand there themselves. A menu with one thing in it only costs a press.
  if (actions.length + (remove ? 1 : 0) <= 2 && actions.every((item) => item.icon)) return (
    <span className="inline-flex">
      {actions.map((item) => <Button key={item.label} variant="ghost" size="icon-sm" title={item.label} aria-label={`${item.label}: ${name}`} className={cn(touch, "text-muted-foreground hover:bg-foreground/5")} onClick={() => item.onSelect(row)}>{item.icon}</Button>)}
      {remove && <Button ref={trigger} data-row-menu variant="ghost" size="icon-sm" title={remove.label} aria-label={`${remove.label}: ${name}`} className={cn(touch, "text-muted-foreground hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/15")} onClick={() => onRemove(row, trigger.current)}><Trash2Icon aria-hidden /></Button>}
    </span>
  )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger ref={trigger} data-row-menu render={<Button variant="ghost" size="icon-sm" className={cn(touch, "text-muted-foreground hover:bg-foreground/5")} />} aria-label={label}>
        <EllipsisIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {actions.map((item) => (
          <DropdownMenuItem key={item.label} className="pointer-coarse:min-h-11" onClick={() => item.onSelect(row)}>
            {item.icon}
            {item.label}
          </DropdownMenuItem>
        ))}
        {remove && (
          <>
            {actions.length > 0 && <DropdownMenuSeparator />}
            <DropdownMenuItem variant="destructive" className="pointer-coarse:min-h-11" onClick={() => onRemove(row, trigger.current)}>
              <Trash2Icon aria-hidden />
              {remove.label}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```
