import * as React from "react"

import { Input } from "@/registry/base-nova/ui/input"
import { FilterBar, type FilterDefinition } from "@/registry/base-nova/components/holdfast-ui/filter-bar"

type Range = { from?: string; to?: string }
type Filters = { status: "open" | "waiting" | "closed"; tags: string[]; created: Range }

const filters: FilterDefinition<Filters>[] = [
  { type: "select", id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "waiting", label: "Waiting" }, { value: "closed", label: "Closed" }] },
  { type: "select", id: "tags", label: "Tags", multiple: true, options: [{ value: "bug", label: "Bug" }, { value: "billing", label: "Billing" }, { value: "idea", label: "Idea" }] },
  {
    type: "custom",
    id: "created",
    label: "Created",
    render: (draft, setDraft) => (
      <div className="flex flex-col gap-2">
        {(["from", "to"] as const).map((end) => (
          <label key={end} className="flex items-center gap-2">
            <span className="w-10">{end === "from" ? "From" : "To"}</span>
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
    summary: ({ from, to }) => (from && to ? `${from} to ${to}` : from ? `after ${from}` : `before ${to}`),
  },
]

const tickets = Array.from({ length: 48 }, (_, i) => ({
  title: `Ticket ${i + 1}`,
  status: (["open", "waiting", "closed"] as const)[i % 3],
  tags: [["bug", "billing", "idea", "bug"][i % 4]],
  created: `2026-${String((i % 12) + 1).padStart(2, "0")}-15`,
}))

const matching = ({ status, tags, created }: Partial<Filters>, query: string) =>
  tickets.filter(
    (t) =>
      (!status || t.status === status) &&
      (!tags || t.tags.some((tag) => tags.includes(tag))) &&
      (!created?.from || t.created >= created.from) &&
      (!created?.to || t.created <= created.to) &&
      t.title.toLowerCase().includes(query.toLowerCase())
  ).length

function Tickets({ initial = {}, withSearch = true, withCount = true }: { initial?: Partial<Filters>; withSearch?: boolean; withCount?: boolean }) {
  const [value, setValue] = React.useState(initial)
  const [query, setQuery] = React.useState("")
  const [reported, setReported] = React.useState<string[]>([])
  return (
    <>
      <FilterBar
        filters={filters}
        value={value}
        onChange={setValue}
        search={withSearch ? { value: query, placeholder: "Search tickets", onChange: (next) => { setQuery(next); setReported((all) => [...all, next]) } } : undefined}
        resultCount={withCount ? (draft) => matching(draft, query) : undefined}
      />
      <output data-testid="value" className="text-xs break-all text-muted-foreground">{JSON.stringify(value)}</output>
      <output data-testid="searches" className="sr-only">{JSON.stringify(reported)}</output>
    </>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ withSearch = true, withCount = true }: { withSearch?: boolean; withCount?: boolean }) {
  return <Tickets withSearch={withSearch} withCount={withCount} />
}

const long = "Pneumonoultramicroscopicsilicovolcanoconiosisresearchandpreventionworkinggroup"
type Worst = { team: string; labels: string[] }
const worst: FilterDefinition<Worst>[] = [
  { type: "select", id: "team", label: `Team ${long}`, options: [{ value: "long", label: long }] },
  { type: "select", id: "labels", label: "Every label anybody has ever added to any ticket in this workspace", multiple: true, options: Array.from({ length: 1000 }, (_, i) => ({ value: `n${i}`, label: i ? `Label ${i}` : long })) },
]

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  applied: () => <Tickets initial={{ status: "open", tags: ["bug", "billing"] }} />,
  worst: () => {
    const [value, setValue] = React.useState<Partial<Worst>>({ team: "long", labels: ["n0", "n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8", "n9", "n10", "n11"] })
    return <FilterBar filters={worst} value={value} onChange={setValue} resultCount={1234567} search={{ value: long, onChange: () => {} }} />
  },
  empty: () => <FilterBar<object> filters={[]} value={{}} onChange={() => {}} resultCount={0} />,
  // Someone else resets the search and the filters.
  reset: () => {
    const [value, setValue] = React.useState<Partial<Filters>>({ status: "closed" })
    const [query, setQuery] = React.useState("old words")
    return <FilterBar filters={filters} value={value} onChange={setValue} search={{ value: query, onChange: setQuery }} onReset={() => { setValue({ status: "open" }); setQuery("") }} />
  },
}
