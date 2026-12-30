const e=`import * as React from "react"

import { Input } from "@/registry/base-nova/ui/input"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { FilterBar, type FilterDefinition } from "@/registry/base-nova/components/holdfast-ui/filter-bar"

type Range = { from?: string; to?: string }
type Filters = { status: "open" | "waiting" | "closed"; tags: string[]; created: Range }

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const filtersFor = (t: (en: string, cn: string) => string): FilterDefinition<Filters>[] => [
  { type: "select", id: "status", label: t("Status", "状态"), options: [{ value: "open", label: t("Open", "待处理") }, { value: "waiting", label: t("Waiting", "等待中") }, { value: "closed", label: t("Closed", "已关闭") }] },
  { type: "select", id: "tags", label: t("Tags", "标签"), multiple: true, options: [{ value: "bug", label: t("Bug", "缺陷") }, { value: "billing", label: t("Billing", "账单") }, { value: "idea", label: t("Idea", "建议") }] },
  {
    type: "custom",
    id: "created",
    label: t("Created", "创建时间"),
    render: (draft, setDraft) => (
      <div className="flex flex-col gap-2">
        {(["from", "to"] as const).map((end) => (
          <label key={end} className="flex items-center gap-2">
            <span className="w-10">{end === "from" ? t("From", "从") : t("To", "到")}</span>
            <Input
              type="date"
              value={draft?.[end] ?? ""}
              onChange={(event) => {
                const next = { ...draft, [end]: event.target.value || undefined }
                setDraft(next.from || next.to ? next : undefined)
              }}
            />
          </label>
        ))}
      </div>
    ),
    summary: ({ from, to }) => (from && to ? t(\`\${from} to \${to}\`, \`\${from} 至 \${to}\`) : from ? t(\`after \${from}\`, \`\${from} 之后\`) : t(\`before \${to}\`, \`\${to} 之前\`)),
  },
]

const tickets = Array.from({ length: 48 }, (_, i) => ({
  number: i + 1,
  status: (["open", "waiting", "closed"] as const)[i % 3],
  tags: [["bug", "billing", "idea", "bug"][i % 4]],
  created: \`2026-\${String((i % 12) + 1).padStart(2, "0")}-15\`,
}))

const matching = ({ status, tags, created }: Partial<Filters>, query: string, title: (n: number) => string) =>
  tickets.filter(
    (t) =>
      (!status || t.status === status) &&
      (!tags || t.tags.some((tag) => tags.includes(tag))) &&
      (!created?.from || t.created >= created.from) &&
      (!created?.to || t.created <= created.to) &&
      title(t.number).toLowerCase().includes(query.toLowerCase())
  ).length

function Tickets({ initial = {}, withSearch = true, withCount = true }: { initial?: Partial<Filters>; withSearch?: boolean; withCount?: boolean }) {
  const [value, setValue] = React.useState(initial)
  const [query, setQuery] = React.useState("")
  const [reported, setReported] = React.useState<string[]>([])
  const t = useT()
  const title = (n: number) => t(\`Ticket \${n}\`, \`工单 \${n}\`)
  return (
    <>
      <FilterBar
        filters={filtersFor(t)}
        value={value}
        onChange={setValue}
        search={withSearch ? { value: query, placeholder: t("Search tickets", "搜索工单"), onChange: (next) => { setQuery(next); setReported((all) => [...all, next]) } } : undefined}
        resultCount={withCount ? (draft) => matching(draft, query, title) : undefined}
      />
      <output data-testid="value" hidden>{JSON.stringify(value)}</output>
      <output data-testid="searches" hidden>{JSON.stringify(reported)}</output>
    </>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ withSearch = true, withCount = true }: { withSearch?: boolean; withCount?: boolean }) {
  return <Tickets withSearch={withSearch} withCount={withCount} />
}

type Worst = { team: string; labels: string[] }
function WorstBar() {
  const t = useT()
  const long = t("Pneumonoultramicroscopicsilicovolcanoconiosisresearchandpreventionworkinggroup", "名字长得一行放不下的研究与预防联合工作小组".repeat(4))
  const worst: FilterDefinition<Worst>[] = [
    { type: "select", id: "team", label: t(\`Team \${long}\`, \`团队 \${long}\`), options: [{ value: "long", label: long }] },
    { type: "select", id: "labels", label: t("Every label anybody has ever added to any ticket in this workspace", "这个工作区里所有人给所有工单加过的全部标签"), multiple: true, options: Array.from({ length: 1000 }, (_, i) => ({ value: \`n\${i}\`, label: i ? t(\`Label \${i}\`, \`标签 \${i}\`) : long })) },
  ]
  const [value, setValue] = React.useState<Partial<Worst>>({ team: "long", labels: ["n0", "n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8", "n9", "n10", "n11"] })
  return <FilterBar filters={worst} value={value} onChange={setValue} resultCount={1234567} search={{ value: long, onChange: () => {} }} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  applied: () => <Tickets initial={{ status: "open", tags: ["bug", "billing"] }} />,
  worst: () => <WorstBar />,
  empty: () => <FilterBar<object> filters={[]} value={{}} onChange={() => {}} resultCount={0} />,
  // Someone else resets the search and the filters.
  reset: () => {
    const [value, setValue] = React.useState<Partial<Filters>>({ status: "closed" })
    const [query, setQuery] = React.useState("old words")
    const t = useT()
    return <FilterBar filters={filtersFor(t)} value={value} onChange={setValue} search={{ value: query, onChange: setQuery }} onReset={() => { setValue({ status: "open" }); setQuery("") }} />
  },
}
`;export{e as default};
