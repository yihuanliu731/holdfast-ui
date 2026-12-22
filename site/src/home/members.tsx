import * as React from "react"
import { DataView, useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { FilterBar } from "@/registry/base-nova/components/holdfast-ui/filter-bar"
import { Pager } from "@/registry/base-nova/components/holdfast-ui/pager"
import { Button } from "@/components/ui/button"
import { useT } from "../lib/i18n"
import { card } from "../parts/rich"

const PEOPLE = [
  ["Ada", "林夏", 0], ["Bashir", "周远", 1], ["Carmen", "沈南", 1], ["Dmitri", "顾青", 1], ["Elif", "陆一鸣", 0], ["Farid", "许知", 1], ["Grace", "方禾", 1], ["Hana", "秦朗", 1], ["Ivo", "苏木", 1], ["Jun", "叶澄", 0], ["Kaya", "何远山", 1], ["Lucia", "程小满", 1],
] as const
const PER_PAGE = 6

type Person = (typeof PEOPLE)[number]

export function Members() {
  const t = useT()
  const [search, setSearch] = React.useState("")
  const [filters, setFilters] = React.useState<{ role?: string }>({})
  const [page, setPage] = React.useState(1)
  const refreshes = React.useRef(0)
  const failNext = React.useRef(false)
  const roles = [t("Admin", "管理员"), t("Member", "成员")]
  const members = useAsyncData(
    () => new Promise<Person[]>((resolve, reject) => {
      const fail = failNext.current
      failNext.current = false
      setTimeout(() => {
        if (fail) return reject(new Error("network"))
        const word = search.trim().toLowerCase()
        resolve(PEOPLE.filter(([en, zh, role]) => t(en, zh).toLowerCase().includes(word) && (!filters.role || String(role) === filters.role)))
      }, 500)
    }),
    [search, filters.role],
  )
  const rows = members.data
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
        onChange={(next) => { setFilters(next); setPage(1) }}
        search={{ value: search, onChange: (next) => { setSearch(next); setPage(1) }, placeholder: t("Search members", "搜索成员") }}
        resultCount={rows?.length}
      />
      <DataView {...members} filtered={Boolean(search || filters.role)} onClearFilters={() => { setSearch(""); setFilters({}) }}>
        {(list) => (
          <ul className="flex min-h-60 flex-col divide-y">
            {list.slice((current - 1) * PER_PAGE, current * PER_PAGE).map(([en, zh, role]) => (
              <li key={en} className="flex h-10 items-center justify-between text-sm">
                <span className="font-medium">{t(en, zh)}</span>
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
