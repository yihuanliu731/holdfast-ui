const e=`import * as React from "react"
import { ArrowUpRightIcon, CopyIcon, PauseIcon, PencilIcon, PlusIcon, RocketIcon, Trash2Icon, UserIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { AsyncButton } from "@/registry/base-nova/components/holdfast-ui/async-button"
import { useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { MainAction } from "@/registry/base-nova/components/holdfast-ui/main-action"
import type { DataGridSort } from "@/registry/base-nova/components/holdfast-ui/data-grid"
import { PageList } from "@/registry/base-nova/components/holdfast-ui/page-list"
import { StatTile } from "@/registry/base-nova/components/holdfast-ui/stat-tile"
import { StatusTag, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { curve } from "@/registry/base-nova/lib/holdfast-ui/chart"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

import { DATES, Face, Frame, needsYou, sample, states, useAgo, useGo, useMissing, useT, words, type Project } from "../page-shell/demo"

/** A week in 72 px: whether it goes up or down, no more. */
function Spark({ values, down }: { values: number[]; down?: boolean }) {
  const low = Math.min(...values), high = Math.max(...values), line = curve(values)
  return <svg aria-hidden viewBox="0 0 72 20" className={cn("ms-auto h-5 w-18 overflow-visible", down ? "text-muted-foreground/60" : "text-chart-1")}><path d={line.path((x) => (x / 6) * 72, (y) => 18 - ((y - low) / (high - low || 1)) * 16)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
}

/** What is worth knowing about one project before it is opened. */
function Details({ project: p, onFixed }: { project: Project; onFixed: () => void }) {
  const locale = useLocale(), t = useT(), ago = useAgo(), go = useGo(), at = words[locale].people.indexOf(p.owner)
  const runs: [string, string, StatusTone, string][] = [
    [p.state === "failed" ? t("Resize the pictures", "缩放商品图片") : t("New pricing page", "新的价格页"), ago(p.since), states[p.state === "expiring" ? "live" : p.state].tone, states[p.state === "expiring" ? "live" : p.state].label[locale]],
    [t("Smaller hero pictures", "压小首屏图片"), ago(p.since + 144), "neutral", t("Replaced", "已被替换")],
    [t("Opening hours for the holidays", "节日营业时间"), ago(p.since + 5800), "neutral", t("Replaced", "已被替换")],
  ]
  return (
    <div className="flex flex-col gap-5">
      {needsYou(p) && (
        <div className={cn("flex items-center gap-3 rounded-lg p-3", p.state === "failed" ? "bg-destructive/8" : "bg-warning-vivid/12")}>
          <p className="min-w-0 flex-1 leading-snug"><span className={cn("block font-medium", p.state === "failed" ? "text-destructive" : "text-warning")}>{p.state === "failed" ? t("Out of disk space", "磁盘空间不足") : t("The certificate ends tomorrow", "证书明天到期")}</span><span className="text-xs">{p.state === "failed" ? t("The version before is still online.", "线上还是上一个版本。") : t("Visitors would see a warning.", "到期后访客会看到警告。")}</span></p>
          <AsyncButton size="sm" className="shrink-0" labels={{ pending: t("Doing it", "处理中"), success: t("Done", "办好了") }} action={async () => { await wait(900); setTimeout(onFixed, 700) }}>{p.state === "failed" ? t("Build again", "重新构建") : t("Renew", "续期")}</AsyncButton>
        </div>
      )}
      <StatTile className="-m-1 rounded-lg shadow-none" label={t("Visits a day", "每天访问")} points={p.days.map((value, i) => ({ date: DATES[i]!, value }))} before={Math.round(p.visits / 7)} beforeLabel={t("the week’s average", "本周日均")} goodWhen="up" />
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5">
        <dt className="text-muted-foreground">{t("Domain", "域名")}</dt><dd className="text-end wrap-anywhere">{p.domain}</dd>
        <dt className="text-muted-foreground">{t("Owner", "负责人")}</dt><dd className="flex items-center justify-end gap-1.5 wrap-anywhere"><Face name={p.owner} at={at} className="size-5" />{p.owner}</dd>
        <dt className="text-muted-foreground">{t("Visits this week", "本周访问")}</dt><dd className="text-end tabular-nums">{p.visits.toLocaleString("en-US")}</dd>
      </dl>
      <section className="flex flex-col gap-2.5">
        <h3 className="text-xs font-medium text-muted-foreground">{t("Deployments", "部署")}</h3>
        <ul className="flex flex-col gap-2.5">
          {runs.map(([what, when, tone, word]) => <li key={what} className="flex items-center gap-3"><span className="min-w-0 flex-1 leading-snug"><span className="block wrap-anywhere">{what}</span><span className="text-xs text-muted-foreground">{when}</span></span><StatusTag tone={tone} className="shrink-0">{word}</StatusTag></li>)}
        </ul>
      </section>
      <Button variant="outline" className="pointer-coarse:min-h-11" onClick={() => go(\`#/projects/\${p.id}\`)}><ArrowUpRightIcon aria-hidden />{t("Open the project", "打开项目")}</Button>
    </div>
  )
}

const SIZE = 10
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
  const [filters, setFilters] = React.useState<{ state?: string; owner?: string }>({})
  const [view, setView] = React.useState("all"), [sort, setSort] = React.useState<DataGridSort>(null)
  const [page, setPage] = React.useState(1)

  const me = words[locale].people[0]
  const inView = (p: Project, which: string) => which === "all" || (which === "you" ? needsYou(p) : p.owner === me)
  const matching = () => all.current.filter((p) => inView(p, view) && (!filters.state || p.state === filters.state) && (!filters.owner || p.owner === filters.owner) && \`\${p.name} \${p.domain}\`.toLowerCase().includes(search.toLowerCase()))
  const ago = useAgo(), go = useGo(), missing = useMissing()
  /** Does it to the sample data, and shows it. */
  const change = async (some: Project[], to: Partial<Project>, ms = 700) => {
    await wait(ms)
    all.current = all.current.map((p) => (some.some((one) => one.id === p.id) ? { ...p, ...to } : p))
    void request.reload()
  }
  const away = async (gone: Project[]) => {
    await wait(200)
    all.current = all.current.filter((other) => !gone.some((p) => p.id === other.id))
    const pages = Math.max(1, Math.ceil(matching().length / SIZE))
    if (page > pages) setPage(pages)
    else await request.reload()
  }
  const request = useAsyncData(async () => {
    const number = ++requests.current
    await wait(delay)
    if (failing?.(number)) throw new Error(t("The server did not answer.", "服务器没有响应。"))
    const by = sort && ({ name: (p: Project) => p.name, since: (p: Project) => p.since, visits: (p: Project) => p.visits } as Record<string, (p: Project) => string | number>)[sort.column]
    const found = by ? [...matching()].sort((a, b) => { const [x, y] = [by(a), by(b)]; return (typeof x === "string" ? x.localeCompare(String(y), locale) : x - Number(y)) * (sort.down ? -1 : 1) }) : matching()
    return { rows: found.slice((page - 1) * SIZE, page * SIZE), total: found.length, counts: ["all", "you", "mine"].map((which) => all.current.filter((p) => inView(p, which)).length) }
  }, [search, filters.state, filters.owner, view, page, sort])
  const total = request.data?.total ?? 0

  return (
    <Frame width="wide">
      <PageList
        title={t("Projects", "项目")}
        description={t("What your team has online, and what needs a hand.", "团队发布过的网站和接口，哪些要你看一眼。")}
        action={<MainAction className="sm:h-8" label={t("New project", "新建项目")} icon={<PlusIcon aria-hidden />} onSelect={() => go("#/projects/new")} />}
        list={{ ...request, data: request.data?.rows }}
        onRefresh={() => void request.reload()}
        views={[t("All", "全部"), t("Needs you", "要处理"), t("Mine", "我负责的")].map((label, i) => ({ value: ["all", "you", "mine"][i]!, label, count: request.data?.counts[i] }))}
        view={view}
        onViewChange={(next) => {
          setView(next)
          setPage(1)
        }}
        sort={sort}
        onSortChange={setSort}
        detail={(p) => <Details key={p.id} project={p} onFixed={() => void change([p], { state: "live", ...(p.state === "failed" && { since: 0 }) }, 0)} />}
        bulkActions={(rows) => {
          const which = rows === "all" ? matching() : rows, n = which.length
          return [
            { id: "deploy", label: t("Deploy", "部署"), icon: <RocketIcon aria-hidden />, onSelect: () => change(which, { state: "live", since: 0 }), doing: t(\`Deploying \${n}\`, \`正在部署 \${n} 个\`), done: t(\`Deployed \${n}\`, \`已部署 \${n} 个\`) },
            { id: "owner", label: t("Change owner", "换负责人"), icon: <UserIcon aria-hidden />, onSelect: missing },
            { id: "pause", label: t("Pause", "暂停"), icon: <PauseIcon aria-hidden />, onSelect: () => change(which, { state: "paused" }), done: t(\`Paused \${n}\`, \`已暂停 \${n} 个\`) },
            { id: "delete", label: t("Delete", "删除"), icon: <Trash2Icon aria-hidden />, danger: true, confirm: t(\`Delete \${n} with their pages?\`, \`删除这 \${n} 个和它们的页面？\`), done: t(\`Deleted \${n}\`, \`已删除 \${n} 个\`), onSelect: () => away(which) },
          ]
        }}
        columns={[
          { id: "name", header: t("Name", "名称"), cell: (p) => p.name, sortable: true, width: 168 },
          { id: "state", header: t("State", "状态"), cell: (p) => <StatusTag tone={states[p.state].tone}>{states[p.state].label[locale]}</StatusTag>, width: 140 },
          { id: "domain", header: t("Domain", "域名"), cell: (p) => <span className="text-muted-foreground">{p.domain}</span>, priority: "low", width: 190 },
          { id: "owner", header: t("Owner", "负责人"), cell: (p) => <span className="inline-flex items-center gap-2"><Face name={p.owner} at={words[locale].people.indexOf(p.owner)} className="size-5" />{p.owner}</span>, priority: "low", width: 120 },
          { id: "since", header: t("Deployed", "最近部署"), cell: (p) => <span className="text-muted-foreground">{ago(p.since)}</span>, align: "end", priority: "low", sortable: true, width: 124 },
          { id: "week", header: t("7 days", "7 天"), cell: (p) => <Spark values={p.days} down={p.days[6]! < p.days[0]!} />, align: "end", width: 112 },
          { id: "visits", header: t("Visits", "访问"), cell: (p) => p.visits.toLocaleString("en-US"), align: "end", sortable: true, width: 100 },
        ]}
        rowKey={(p) => p.id}
        rowName={(p) => p.name}
        rowActions={[
          { label: t("Rename", "重命名"), icon: <PencilIcon aria-hidden />, onSelect: missing },
          { label: t("Duplicate", "创建副本"), icon: <CopyIcon aria-hidden />, onSelect: missing },
        ]}
        remove={{
          label: t("Delete project", "删除项目"),
          ask: (p) => ({ title: t(\`Delete \${p.name}?\`, \`删除“\${p.name}”？\`), description: t("This cannot be undone.", "删除后无法恢复。"), consequences: [t("Its pages and their history", "它的页面及历史记录"), t("The public link", "公开链接")], confirmText: t("Delete project", "删除项目") }),
          run: async (p) => {
            if (deleteFails && deletes.current++ === 0) {
              await wait(200)
              throw new Error(t("The server did not answer.", "服务器没有响应。"))
            }
            await away([p])
          },
        }}
        filter={{
          filters: [
            { type: "select", id: "state", label: t("State", "状态"), options: Object.entries(states).map(([value, s]) => ({ value, label: s.label[locale] })) },
            { type: "select", id: "owner", label: t("Owner", "负责人"), options: words[locale].people.map((name) => ({ value: name, label: name })) },
          ],
          value: filters,
          onChange: (next) => {
            setFilters(next)
            setPage(1)
          },
          search: {
            value: search,
            placeholder: t("Project or domain", "项目名或域名"),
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
    </Frame>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ delay = 300, outcome = "success" }: { delay?: number; outcome?: string }) {
  return <Projects key={\`\${delay}\${outcome}\`} delay={delay} failing={outcome === "failure" ? () => true : undefined} />
}

/** The way it was used before there was more than a table: no boxes, nothing beside it. */
function Plain() {
  const locale = useLocale(), t = useT(), [page, setPage] = React.useState(1), all = React.useMemo(() => sample(23, locale), [locale])
  const request = useAsyncData(async () => all.slice((page - 1) * 8, page * 8), [page, all])
  return (
    <Frame width="list">
      <PageList
        title={t("Projects", "项目")}
        list={request}
        columns={[{ id: "name", header: t("Name", "名称"), cell: (p) => <span className="block">{p.name}<span className="block text-xs font-normal text-muted-foreground">{p.domain}</span></span> }, { id: "visits", header: t("Visits", "访问"), cell: (p) => p.visits.toLocaleString("en-US"), align: "end" }]}
        rowKey={(p) => p.id}
        rowName={(p) => p.name}
        rowActions={[{ label: t("Rename", "重命名"), icon: <PencilIcon aria-hidden />, onSelect: () => {} }]}
        pager={{ page, total: 23, pageSize: 8, onPageChange: setPage }}
      />
    </Frame>
  )
}

function One() {
  return <Projects rows={sample(1, useLocale())} />
}

function Worst() {
  const locale = useLocale()
  const long = locale === "zh" ? "名字长得一行放不下".repeat(4) : "Pneumonoultramicroscopicsilicovolcanoconiosis"
  return <Projects rows={sample(1000, locale).map((p, i) => (i < 3 ? { ...p, name: \`\${long}\${long} \${i}\`, owner: long, visits: 9_876_543_210 } : p))} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Projects />,
  plain: () => <Plain />,
  loading: () => <Projects delay={3_600_000} />,
  failing: () => <Projects delay={100} failing={(n) => n === 1} />,
  stale: () => <Projects delay={400} failing={(n) => n === 2} />,
  deleteFails: () => <Projects deleteFails />,
  one: () => <One />,
  worst: () => <Worst />,
  empty: () => <Projects rows={[]} />,
}
`;export{e as default};
