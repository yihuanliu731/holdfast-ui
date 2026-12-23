import * as React from "react"
import { CopyIcon, PencilIcon, PlusIcon } from "lucide-react"

import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { PageList } from "@/registry/base-nova/components/holdfast-ui/page-list"
import { StatusTag, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"

import { Face, Frame } from "../page-shell/demo"

interface Project {
  id: string
  name: string
  owner: string
  state: "live" | "building" | "failed"
  visits: number
}

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const states: Record<Project["state"], { tone: StatusTone; label: { en: string; zh: string } }> = {
  live: { tone: "success", label: { en: "Live", zh: "已上线" } },
  building: { tone: "progress", label: { en: "Building", zh: "构建中" } },
  failed: { tone: "danger", label: { en: "Failed", zh: "失败" } },
}
const words = {
  en: { places: ["Harbour", "Lighthouse", "Tide table", "Ferry", "Reef", "Estuary", "Saltmarsh", "Breakwater"], kinds: [" site", " app", " API"], people: ["Ada", "Grace", "Linus", "Margaret"] },
  zh: { places: ["港湾", "灯塔", "潮汐表", "渡轮", "礁石", "河口", "盐沼", "防波堤"], kinds: ["官网", "应用", "接口"], people: ["林夏", "周远", "沈南", "顾青"] },
}
const sample = (count: number, locale: keyof typeof words): Project[] => {
  const { places, kinds, people } = words[locale]
  return Array.from({ length: count }, (_, i) => ({
    id: `p${i + 1}`,
    name: `${places[i % places.length]}${kinds[i % 3]}${i >= 24 ? ` ${i + 1}` : ""}`,
    owner: people[i % people.length],
    state: (["live", "live", "building", "live", "failed"] as const)[i % 5],
    visits: ((i * 7919) % 9000) + 120,
  }))
}

const SIZE = 8
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

interface Behaviour {
  rows?: Project[]
  delay?: number
  /** Which requests fail, counting from 1. */
  failing?: (request: number) => boolean
  deleteFails?: boolean
}

function Projects({ rows: initial, delay = 300, failing, deleteFails = false }: Behaviour) {
  const locale = useLocale()
  const t = useT()
  const all = React.useRef(initial ?? sample(23, locale))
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
    if (failing?.(number)) throw new Error(t("The server did not answer.", "服务器没有响应。"))
    const found = matching(filters.state, search)
    return { rows: found.slice((page - 1) * SIZE, page * SIZE), total: found.length }
  }, [search, filters.state, page])
  const total = request.data?.total ?? 0

  return (
    <Frame width="list">
      <PageList
        title={t("Projects", "项目")}
        description={t("Everything your team has published.", "团队发布过的所有内容。")}
        action={
          <Button className="pointer-coarse:min-h-11">
            <PlusIcon aria-hidden />
            {t("New project", "新建项目")}
          </Button>
        }
        list={{ ...request, data: request.data?.rows }}
        onRefresh={() => void request.reload()}
        columns={[
          { id: "name", header: t("Name", "名称"), cell: (p) => p.name },
          { id: "owner", header: t("Owner", "负责人"), cell: (p) => <span className="inline-flex items-center gap-2"><Face name={p.owner} at={words[locale].people.indexOf(p.owner)} />{p.owner}</span> },
          { id: "state", header: t("State", "状态"), cell: (p) => <StatusTag tone={states[p.state].tone}>{states[p.state].label[locale]}</StatusTag> },
          { id: "visits", header: t("Visits", "访问量"), cell: (p) => p.visits.toLocaleString("en-US"), align: "end" },
        ]}
        rowKey={(p) => p.id}
        rowName={(p) => p.name}
        rowActions={[
          { label: t("Rename", "重命名"), icon: <PencilIcon aria-hidden />, onSelect: (p) => setPicked(t(`Rename ${p.name}`, `重命名 ${p.name}`)) },
          { label: t("Duplicate", "创建副本"), icon: <CopyIcon aria-hidden />, onSelect: (p) => setPicked(t(`Duplicate ${p.name}`, `复制 ${p.name}`)) },
        ]}
        remove={{
          label: t("Delete project", "删除项目"),
          ask: (p) => ({ title: t(`Delete ${p.name}?`, `删除“${p.name}”？`), description: t("This cannot be undone.", "删除后无法恢复。"), consequences: [t("Its pages and their history", "它的页面及历史记录"), t("The public link", "公开链接")], confirmText: t("Delete project", "删除项目") }),
          run: async (p) => {
            await wait(200)
            if (deleteFails && deletes.current++ === 0) throw new Error(t("The server did not answer.", "服务器没有响应。"))
            all.current = all.current.filter((other) => other.id !== p.id)
            const pages = Math.max(1, Math.ceil(matching(filters.state, search).length / SIZE))
            if (page > pages) setPage(pages)
            else await request.reload()
          },
        }}
        filter={{
          filters: [{ type: "select", id: "state", label: t("State", "状态"), options: Object.entries(states).map(([value, s]) => ({ value, label: s.label[locale] })) }],
          value: filters,
          onChange: (next) => {
            setFilters(next)
            setPage(1)
          },
          search: {
            value: search,
            placeholder: t("Search projects", "搜索项目"),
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
            <p>{t("No projects yet. The first one takes about a minute.", "还没有项目。创建第一个大约只要一分钟。")}</p>
            <Button variant="outline" className="pointer-coarse:min-h-11">{t("Create a project", "创建项目")}</Button>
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

function One() {
  return <Projects rows={sample(1, useLocale())} />
}

function Worst() {
  const locale = useLocale()
  const long = locale === "zh" ? "名字长得一行放不下".repeat(4) : "Pneumonoultramicroscopicsilicovolcanoconiosis"
  return <Projects rows={sample(1000, locale).map((p, i) => (i < 3 ? { ...p, name: `${long}${long} ${i}`, owner: long, visits: 9_876_543_210 } : p))} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Projects />,
  loading: () => <Projects delay={3_600_000} />,
  failing: () => <Projects delay={100} failing={(n) => n === 1} />,
  stale: () => <Projects delay={400} failing={(n) => n === 2} />,
  deleteFails: () => <Projects deleteFails />,
  one: () => <One />,
  worst: () => <Worst />,
  empty: () => <Projects rows={[]} />,
}
