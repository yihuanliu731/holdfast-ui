import * as React from "react"
import { CopyIcon, PencilIcon, PlusIcon } from "lucide-react"

import { Button } from "@/registry/base-nova/ui/button"
import { useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { PageList } from "@/registry/base-nova/components/holdfast-ui/page-list"
import { StatusTag, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"

import { Frame } from "../page-shell/demo"

interface Project {
  id: string
  name: string
  owner: string
  state: "live" | "building" | "failed"
  visits: number
}

const states: Record<Project["state"], { tone: StatusTone; label: string }> = {
  live: { tone: "success", label: "Live" },
  building: { tone: "progress", label: "Building" },
  failed: { tone: "danger", label: "Failed" },
}
const places = ["Harbour", "Lighthouse", "Tide table", "Ferry", "Reef", "Estuary", "Saltmarsh", "Breakwater"]
const people = ["Ada", "Grace", "Linus", "Margaret"]
const sample = (count: number): Project[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `p${i + 1}`,
    name: `${places[i % places.length]} ${["site", "app", "API"][i % 3]}${i >= 24 ? ` ${i + 1}` : ""}`,
    owner: people[i % people.length],
    state: (["live", "live", "building", "live", "failed"] as const)[i % 5],
    visits: ((i * 7919) % 9000) + 120,
  }))

const SIZE = 8
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

interface Behaviour {
  rows?: Project[]
  delay?: number
  /** Which requests fail, counting from 1. */
  failing?: (request: number) => boolean
  deleteFails?: boolean
}

function Projects({ rows: initial = sample(23), delay = 300, failing, deleteFails = false }: Behaviour) {
  const all = React.useRef(initial)
  const requests = React.useRef(0)
  const deletes = React.useRef(0)
  const [search, setSearch] = React.useState("")
  const [filters, setFilters] = React.useState<{ state?: string }>({})
  const [page, setPage] = React.useState(1)
  const [picked, setPicked] = React.useState("")

  const matching = (state: string | undefined, text: string) => all.current.filter((p) => (!state || p.state === state) && p.name.toLowerCase().includes(text.toLowerCase()))
  const request = useAsyncData(async () => {
    const number = ++requests.current
    await wait(delay)
    if (failing?.(number)) throw new Error("The server did not answer.")
    const found = matching(filters.state, search)
    return { rows: found.slice((page - 1) * SIZE, page * SIZE), total: found.length }
  }, [search, filters.state, page])
  const total = request.data?.total ?? 0

  return (
    <Frame width="list">
      <PageList
        title="Projects"
        description="Everything your team has published."
        action={
          <Button className="pointer-coarse:min-h-11">
            <PlusIcon aria-hidden />
            New project
          </Button>
        }
        list={{ ...request, data: request.data?.rows }}
        onRefresh={() => void request.reload()}
        columns={[
          { id: "name", header: "Name", cell: (p) => p.name },
          { id: "owner", header: "Owner", cell: (p) => p.owner },
          { id: "state", header: "State", cell: (p) => <StatusTag tone={states[p.state].tone}>{states[p.state].label}</StatusTag> },
          { id: "visits", header: "Visits", cell: (p) => p.visits.toLocaleString("en-US"), align: "end" },
        ]}
        rowKey={(p) => p.id}
        rowName={(p) => p.name}
        rowActions={[
          { label: "Rename", icon: <PencilIcon aria-hidden />, onSelect: (p) => setPicked(`Rename ${p.name}`) },
          { label: "Duplicate", icon: <CopyIcon aria-hidden />, onSelect: (p) => setPicked(`Duplicate ${p.name}`) },
        ]}
        remove={{
          label: "Delete project",
          ask: (p) => ({ title: `Delete ${p.name}?`, description: "This cannot be undone.", consequences: ["Its pages and their history", "The public link"], confirmText: "Delete project" }),
          run: async (p) => {
            await wait(200)
            if (deleteFails && deletes.current++ === 0) throw new Error("The server did not answer.")
            all.current = all.current.filter((other) => other.id !== p.id)
            const pages = Math.max(1, Math.ceil(matching(filters.state, search).length / SIZE))
            if (page > pages) setPage(pages)
            else await request.reload()
          },
        }}
        filter={{
          filters: [{ type: "select", id: "state", label: "State", options: Object.entries(states).map(([value, s]) => ({ value, label: s.label })) }],
          value: filters,
          onChange: (next) => {
            setFilters(next)
            setPage(1)
          },
          search: {
            value: search,
            placeholder: "Search projects",
            onChange: (next) => {
              setSearch(next)
              setPage(1)
            },
          },
          resultCount: request.data?.total,
        }}
        pager={{ page, total, pageSize: SIZE, onPageChange: setPage, busy: request.refreshing }}
        empty={
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-8 text-center text-sm">
            <p>No projects yet. The first one takes about a minute.</p>
            <Button variant="outline" className="pointer-coarse:min-h-11">Create a project</Button>
          </div>
        }
      />
      <p className="sr-only" data-testid="picked">{picked}</p>
    </Frame>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ delay = 300, outcome = "success" }: { delay?: number; outcome?: string }) {
  return <Projects key={`${delay}${outcome}`} delay={delay} failing={outcome === "failure" ? () => true : undefined} />
}

const long = "Pneumonoultramicroscopicsilicovolcanoconiosis"

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Projects />,
  loading: () => <Projects delay={3_600_000} />,
  failing: () => <Projects delay={100} failing={(n) => n === 1} />,
  stale: () => <Projects delay={400} failing={(n) => n === 2} />,
  deleteFails: () => <Projects deleteFails />,
  one: () => <Projects rows={sample(1)} />,
  worst: () => <Projects rows={sample(1000).map((p, i) => (i < 3 ? { ...p, name: `${long}${long} ${i}`, owner: long, visits: 9_876_543_210 } : p))} />,
  empty: () => <Projects rows={[]} />,
}
