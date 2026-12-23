"use client"

import * as React from "react"
import { EllipsisIcon, RefreshCwIcon, Trash2Icon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/registry/base-nova/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/base-nova/ui/table"
import { confirm, ConfirmHost, type ConfirmOptions } from "@/registry/base-nova/components/holdfast-ui/confirm"
import { DataView, type DataViewProps } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { FilterBar, type FilterBarProps } from "@/registry/base-nova/components/holdfast-ui/filter-bar"
import { PageHeader } from "@/registry/base-nova/components/holdfast-ui/page-shell"
import { Pager, type PagerProps } from "@/registry/base-nova/components/holdfast-ui/pager"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { LiveRegion } from "@/registry/base-nova/lib/holdfast-ui/live-region"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

export const pageListLabels = {
  en: {
    refresh: "Refresh",
    actions: (name: string) => `Actions for ${name}`,
    actionsColumn: "Actions",
    deleted: (name: string) => `Deleted ${name}`,
  },
  zh: {
    refresh: "刷新",
    actions: (name: string) => `${name} 的操作`,
    actionsColumn: "操作",
    deleted: (name: string) => `已删除 ${name}`,
  },
}

export interface PageListColumn<Row> {
  id: string
  header: string
  /** Rendered twice, in the table and in the phone card, so give it no `id`. */
  cell: (row: Row) => React.ReactNode
  /** `end` for numbers. */
  align?: "start" | "end"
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
  /** Shows a Refresh button. */
  onRefresh?: () => void
  /** Replaces “nothing here yet”, to offer the first step. */
  empty?: React.ReactNode
  labels?: Partial<(typeof pageListLabels)["en"]>
  className?: string
}

export function PageList<Row, Filters extends object = object>({ title, description, action, list, columns, rowKey, rowName, rowActions = [], remove, filter, pager, onRefresh, empty, labels, className }: PageListProps<Row, Filters>) {
  const t = useLabels(pageListLabels, labels)
  const root = React.useRef<HTMLDivElement>(null)
  const [news, setNews] = React.useState("")
  const hasMenu = rowActions.length > 0 || !!remove
  const [head, ...rest] = columns
  const filtered = !!filter && (Object.keys(filter.value).length > 0 || !!filter.search?.value)

  const clear = () => {
    filter?.search?.onChange("")
    if (filter?.onReset) filter.onReset()
    else filter?.onChange({})
  }

  const ask = async (row: Row, trigger: HTMLElement | null) => {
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
        const left = [...(root.current?.querySelectorAll<HTMLElement>("[data-row-menu]") ?? [])].filter((element) => element.getClientRects().length)
        return left[Math.min(at, left.length - 1)] ?? null
      },
    })
    if (done) setNews(t.deleted(name))
  }

  const menu = (row: Row) => <RowMenu row={row} label={t.actions(rowName(row))} actions={rowActions} remove={remove} onRemove={ask} />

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
      {filter && <FilterBar<Filters> {...filter} />}
      <DataView<Row[]> {...list} filtered={filtered} onClearFilters={filter && clear} empty={empty}>
        {(rows) => (
          <>
            <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs @2xl:block">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/60 hover:bg-muted/60">
                    {columns.map((column) => (
                      <TableHead key={column.id} className={cn("h-9 px-4 text-xs text-muted-foreground", column.align === "end" && "text-right")}>{column.header}</TableHead>
                    ))}
                    {hasMenu && (
                      <TableHead className="h-9 w-12 px-2">
                        <span className="sr-only">{t.actionsColumn}</span>
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={rowKey(row)}>
                      {columns.map((column) => (
                        <TableCell key={column.id} className={cn("px-4 py-2.5 whitespace-normal wrap-anywhere", column === head && "font-medium", column.align === "end" && "text-right tabular-nums")}>
                          {column.cell(row)}
                        </TableCell>
                      ))}
                      {hasMenu && <TableCell className="px-2 py-1 text-right">{menu(row)}</TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <ul className="flex flex-col gap-3 @2xl:hidden">
              {rows.map((row) => (
                <li key={rowKey(row)} className="rounded-xl border bg-card p-4 text-sm shadow-xs">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1 font-medium wrap-anywhere">{head?.cell(row)}</div>
                    {hasMenu && menu(row)}
                  </div>
                  {rest.length > 0 && (
                    <dl className="mt-2 grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5">
                      {rest.map((column) => (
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
          </>
        )}
      </DataView>
      {pager && list.data !== undefined && <Pager {...pager} />}
      <LiveRegion message={news} />
      <ConfirmHost />
    </div>
  )
}

function RowMenu<Row>({ row, label, actions, remove, onRemove }: { row: Row; label: string; actions: PageListAction<Row>[]; remove?: PageListRemove<Row>; onRemove: (row: Row, trigger: HTMLElement | null) => void }) {
  const trigger = React.useRef<HTMLButtonElement>(null)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger ref={trigger} data-row-menu render={<Button variant="ghost" size="icon-sm" className={cn(touch, "text-muted-foreground")} />} aria-label={label}>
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
