// data-view, filter-bar and pager once all three are in the registry; a plain
// stand-in until then.
import * as React from "react"
import { LoaderCircleIcon, TriangleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useT } from "../lib/i18n"
import { card } from "../parts/rich"

/* eslint-disable @typescript-eslint/no-explicit-any -- the folders may not be there yet, so their types cannot be named. */
const found = import.meta.glob<Record<string, any>>("../../../registry/{data-view,filter-bar,pager}/component.tsx", { eager: true })
const part = (name: string) => found[`../../../registry/${name}/component.tsx`]
const view = part("data-view"), bar = part("filter-bar"), pager = part("pager")

const PEOPLE = [
  ["Ada", 0], ["Bashir", 1], ["Carmen", 1], ["Dmitri", 1], ["Elif", 0], ["Farid", 1], ["Grace", 1], ["Hana", 1], ["Ivo", 1], ["Jun", 0], ["Kaya", 1], ["Lucia", 1],
] as const
const PER_PAGE = 4

function StandIn() {
  const t = useT()
  const [search, setSearch] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [state, setState] = React.useState<"ready" | "refreshing" | "error">("ready")
  const tries = React.useRef(0)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  // Every other refresh fails, so both endings can be seen.
  const refresh = () => {
    if (state === "refreshing") return
    setState("refreshing")
    timer.current = setTimeout(() => setState(tries.current++ % 2 ? "ready" : "error"), 700)
  }
  const roles = [t("Admin", "管理员"), t("Member", "成员")]
  const found = PEOPLE.filter(([name]) => name.toLowerCase().includes(search.trim().toLowerCase()))
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE))
  const current = Math.min(page, pages)
  const step = (to: number) => () => { if (to >= 1 && to <= pages) setPage(to) }

  return (
    <section aria-labelledby="try-members" className={`${card} flex flex-col gap-3`}>
      <h3 id="try-members" className="text-base font-medium">{t("A list that can fail and retry", "会失败、能重试的列表")}</h3>
      <div className="flex gap-2">
        <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} aria-label={t("Search members", "搜索成员")} placeholder={t("Search members", "搜索成员")} />
        <Button variant="outline" onClick={refresh} aria-disabled={state === "refreshing" || undefined}>
          {state === "refreshing" && <LoaderCircleIcon aria-hidden className="animate-spin motion-reduce:animate-none" />}
          {t("Refresh", "刷新")}
        </Button>
      </div>
      <div role="status">
        {state === "error" && (
          <p className="flex flex-wrap items-center gap-2 rounded-lg border border-destructive/40 px-3 py-2 text-sm">
            <TriangleAlertIcon aria-hidden className="size-4 text-destructive" />
            {t("Could not refresh. This is the earlier list.", "刷新失败，下面是之前的数据。")}
            <Button size="sm" variant="outline" className="ml-auto" onClick={refresh}>{t("Try again", "重试")}</Button>
          </p>
        )}
      </div>
      <ul className="flex min-h-40 flex-col divide-y">
        {found.slice((current - 1) * PER_PAGE, current * PER_PAGE).map(([name, role]) => (
          <li key={name} className="flex h-10 items-center justify-between text-sm">
            <span className="font-medium">{name}</span>
            <span className="text-muted-foreground">{roles[role]}</span>
          </li>
        ))}
        {!found.length && <li className="py-3 text-sm text-muted-foreground">{t("No one matches. Clear the search to see everyone.", "没有匹配的人。清掉搜索词看全部。")}</li>}
      </ul>
      <nav aria-label={t("Member pages", "成员翻页")} className="flex items-center justify-between gap-2">
        <Button variant="outline" size="sm" aria-disabled={current === 1 || undefined} className="aria-disabled:opacity-50" onClick={step(current - 1)}>{t("Previous", "上一页")}</Button>
        <span className="text-sm text-muted-foreground tabular-nums">{current} / {pages}</span>
        <Button variant="outline" size="sm" aria-disabled={current === pages || undefined} className="aria-disabled:opacity-50" onClick={step(current + 1)}>{t("Next", "下一页")}</Button>
      </nav>
      <p className="text-xs text-muted-foreground">{t("Placeholder until data-view, filter-bar and pager land.", "占位版本，data-view、filter-bar、pager 合进来后换成它们。")}</p>
    </section>
  )
}

function RealList({ DataView, useAsyncData, FilterBar, Pager }: Record<string, any>) {
  const t = useT()
  const [search, setSearch] = React.useState("")
  const [filters, setFilters] = React.useState<{ role?: string }>({})
  const [page, setPage] = React.useState(1)
  const refreshes = React.useRef(0)
  const failNext = React.useRef(false)
  const roles = [t("Admin", "管理员"), t("Member", "成员")]
  const members = useAsyncData(
    () => new Promise((resolve, reject) => {
      const fail = failNext.current
      failNext.current = false
      setTimeout(() => {
        if (fail) return reject(new Error("network"))
        const word = search.trim().toLowerCase()
        resolve(PEOPLE.filter(([name, role]) => name.toLowerCase().includes(word) && (!filters.role || String(role) === filters.role)))
      }, 500)
    }),
    [search, filters.role],
  )
  const rows: (typeof PEOPLE)[number][] | undefined = members.data
  const current = Math.min(page, Math.max(1, Math.ceil((rows?.length ?? 0) / PER_PAGE)))
  // Every other press fails, so both endings can be seen.
  const refresh = () => {
    failNext.current = refreshes.current++ % 2 === 0
    void members.reload()
  }
  return (
    <section aria-labelledby="try-members" className={`${card} flex min-w-0 flex-col gap-3`}>
      <div className="flex items-center justify-between gap-2">
        <h3 id="try-members" className="text-base font-medium">{t("A list that can fail and retry", "会失败、能重试的列表")}</h3>
        <Button variant="outline" size="sm" onClick={refresh}>{t("Refresh", "刷新")}</Button>
      </div>
      <FilterBar
        filters={[{ type: "select", id: "role", label: t("Role", "角色"), options: roles.map((label, i) => ({ value: String(i), label })) }]}
        value={filters}
        onChange={(next: { role?: string }) => { setFilters(next); setPage(1) }}
        search={{ value: search, onChange: (next: string) => { setSearch(next); setPage(1) }, placeholder: t("Search members", "搜索成员") }}
        resultCount={rows?.length}
      />
      <DataView {...members} filtered={Boolean(search || filters.role)} onClearFilters={() => { setSearch(""); setFilters({}) }}>
        {(list: (typeof PEOPLE)[number][]) => (
          <ul className="flex min-h-40 flex-col divide-y">
            {list.slice((current - 1) * PER_PAGE, current * PER_PAGE).map(([name, role]) => (
              <li key={name} className="flex h-10 items-center justify-between text-sm">
                <span className="font-medium">{name}</span>
                <span className="text-muted-foreground">{roles[role]}</span>
              </li>
            ))}
          </ul>
        )}
      </DataView>
      {rows && rows.length > 0 && <Pager page={current} total={rows.length} pageSize={PER_PAGE} onPageChange={setPage} />}
    </section>
  )
}

export function Members() {
  if (!view || !bar || !pager) return <StandIn />
  return <RealList DataView={view.DataView} useAsyncData={view.useAsyncData} FilterBar={bar.FilterBar} Pager={pager.Pager} />
}
