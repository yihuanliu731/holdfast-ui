// The first thing a visitor sees: the components themselves, all of them live.
import * as React from "react"
import { ChevronsUpDownIcon, BellIcon, DownloadIcon, FolderIcon, HouseIcon, RocketIcon, SearchIcon, SettingsIcon, Trash2Icon, UsersIcon } from "lucide-react"
import { cn } from "cn"
import { ApprovalCard } from "@/registry/base-nova/components/holdfast-ui/approval-card"
import { AsyncButton } from "@/registry/base-nova/components/holdfast-ui/async-button"
import { confirm, ConfirmHost } from "@/registry/base-nova/components/holdfast-ui/confirm"
import { DataView, useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { FilterBar } from "@/registry/base-nova/components/holdfast-ui/filter-bar"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { Pager } from "@/registry/base-nova/components/holdfast-ui/pager"
import { PlanReview, type PlanStepStatus } from "@/registry/base-nova/components/holdfast-ui/plan-review"
import { RunTimeline, type RunStep } from "@/registry/base-nova/components/holdfast-ui/run-timeline"
import { SearchSelect } from "@/registry/base-nova/components/holdfast-ui/search-select"
import { StatusTag, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { Switch } from "@/components/ui/switch"
import { useT } from "../lib/i18n"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** A face without a photo: two theme colours and the initials. */
export function Face({ name, at, className }: { name: string; at: number; className?: string }) {
  const hue = `var(--chart-${(at % 5) + 1})`
  return (
    <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-medium text-background", className)} style={{ background: `linear-gradient(150deg, color-mix(in oklab, ${hue}, var(--background) 34%), ${hue} 72%)` }}>
      {name.slice(0, 1)}
    </span>
  )
}

function Approval() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  return (
    <ApprovalCard
      request={{
        id: `migrate-${round}`,
        title: t("Run the database migration", "执行数据库迁移"),
        command: "npm run db:migrate --prod",
        reason: t("The new orders form needs a due date column.", "新的订单表单要用到期日期这一列。"),
        risks: [t("Locks the orders table for about a minute", "会锁住订单表大约一分钟")],
      }}
      onDecide={async () => { await wait(700); setTimeout(() => setRound((n) => n + 1), 2600) }}
    />
  )
}

function Timeline() {
  const t = useT()
  const names = [
    [t("Read the project", "读取项目文件"), t("42 files", "42 个文件"), "1.8 s"], [t("Plan the change", "规划改动"), t("3 steps", "3 步"), "4.2 s"], [t("Edit the order form", "修改订单表单"), "order-form.tsx", "12.6 s"],
    [t("Run the type check", "运行类型检查"), "tsc -p .", "3.1 s"], [t("Run the tests", "运行测试"), t("128 tests", "128 条测试"), "9.4 s"], [t("Open a preview", "打开预览"), "", "2.0 s"],
  ]
  const [at, setAt] = React.useState(2)
  const [paused, setPaused] = React.useState(false)
  React.useEffect(() => {
    if (paused) return
    const timer = setTimeout(() => setAt((n) => (n >= names.length ? 0 : n + 1)), at >= names.length ? 3200 : 1900)
    return () => clearTimeout(timer)
  }, [at, paused, names.length])
  const steps = names.map(([title, detail, time], i): RunStep => ({ id: `s${i}`, title, detail: i <= at ? detail : undefined, time: i < at ? time : undefined, status: i < at ? "done" : i === at ? "running" : "queued" }))
  return <RunTimeline title={t("Add due dates", "给订单加到期日")} steps={steps} maxHeight={340} paused={paused} onPause={() => setPaused(true)} onResume={() => setPaused(false)} />
}

function Plan() {
  const t = useT()
  const [running, setRunning] = React.useState(false)
  const [status, setStatus] = React.useState<Record<string, PlanStepStatus>>({})
  const [queue, setQueue] = React.useState<string[]>([])
  React.useEffect(() => {
    if (!running) return
    const next = queue.find((id) => status[id] !== "done")
    if (!next) return setRunning(false)
    const timer = setTimeout(() => setStatus((all) => ({ ...all, [next]: all[next] === "running" ? "done" : "running" })), 650)
    return () => clearTimeout(timer)
  }, [running, queue, status])
  const steps = [
    { id: "column", title: t("Add a due date column", "新增到期日期一列"), detail: t("One migration", "一次迁移") },
    { id: "field", title: t("Show it in the form", "在表单里显示") },
    { id: "mail", title: t("Remind a day before", "提前一天提醒"), detail: t("Uses the mail queue", "走现有邮件队列") },
  ]
  return <PlanReview title={t("Plan", "执行计划")} steps={steps.map((s) => ({ ...s, status: status[s.id] }))} defaultDecisions={{ column: "approved" }} running={running} onRun={(ids) => { setStatus({}); setQueue(ids); setRunning(true) }} />
}

const ROWS = [
  ["Harbour site", "港湾官网", "Ada", "林夏", "success", 8039, 12], ["Lighthouse app", "灯塔应用", "Bruno", "周远", "progress", 6958, 4], ["Tide tables API", "潮汐表接口", "Chen", "沈南", "success", 5877, -3],
  ["Reef shop", "礁石商店", "Dana", "顾青", "danger", 4796, -18], ["Ferry booking", "渡轮订票", "Emeka", "陆一鸣", "success", 3715, 7], ["Estuary docs", "河口文档", "Farid", "许知", "warning", 2634, 0],
  ["Salt marsh blog", "盐沼博客", "Grace", "方禾", "success", 1553, 21], ["Kelp survey", "海带普查", "Hana", "秦朗", "neutral", 472, 0],
] as const
const PER_PAGE = 5

function Projects() {
  const t = useT()
  const [search, setSearch] = React.useState("")
  const [filters, setFilters] = React.useState<{ status?: string }>({})
  const [page, setPage] = React.useState(1)
  const fail = React.useRef(false), first = React.useRef(true)
  const words: Record<string, string> = { success: t("Live", "已上线"), progress: t("Building", "构建中"), danger: t("Failed", "失败"), warning: t("Needs review", "待审核"), neutral: t("Draft", "草稿") }
  const list = useAsyncData(async () => {
    const broken = fail.current
    fail.current = false
    if (!first.current) await wait(450)
    first.current = false
    if (broken) throw new Error("network")
    return ROWS.filter(([en, zh, , , tone]) => t(en, zh).toLowerCase().includes(search.trim().toLowerCase()) && (!filters.status || tone === filters.status))
  }, [search, filters.status])
  const total = list.data?.length ?? 0, current = Math.min(page, Math.max(1, Math.ceil(total / PER_PAGE)))
  return (
    <Card>
      <CardHeader className="flex items-center justify-between gap-2">
        <CardTitle>{t("Projects", "项目")}</CardTitle>
        <Button variant="outline" size="sm" onClick={() => { fail.current = true; void list.reload() }}>{t("Make it fail", "让它失败一次")}</Button>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-3">
        <FilterBar
          filters={[{ type: "select", id: "status", label: t("Status", "状态"), options: Object.entries(words).map(([value, label]) => ({ value, label })) }]}
          value={filters}
          onChange={(next) => { setFilters(next); setPage(1) }}
          search={{ value: search, onChange: (next) => { setSearch(next); setPage(1) }, placeholder: t("Search projects", "搜索项目") }}
        />
        <DataView className="min-h-65" {...list} filtered={Boolean(search || filters.status)} onClearFilters={() => { setSearch(""); setFilters({}) }}>
          {(rows) => (
            <ul className="-mx-2 flex min-h-65 flex-col">
              {rows.slice((current - 1) * PER_PAGE, current * PER_PAGE).map(([en, zh, who, whoZh, tone, visits, change], i) => (
                <li key={en} className="relative flex h-13 items-center gap-3 rounded-lg px-2 transition-colors duration-100 after:absolute after:inset-x-2 after:bottom-0 after:h-px after:bg-border last:after:hidden hover:bg-muted">
                  <Face name={t(who, whoZh)} at={i + current} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate leading-5 font-medium">{t(en, zh)}</span>
                    <span className="block truncate text-xs leading-4 text-muted-foreground">{t(who, whoZh)}</span>
                  </span>
                  <span className="hidden w-20 sm:block"><StatusTag tone={tone as StatusTone}>{words[tone]}</StatusTag></span>
                  <span className="w-14 text-right">
                    <span className="block leading-5 font-medium tabular-nums">{visits.toLocaleString("en-US")}</span>
                    <span className={cn("block text-xs leading-4 tabular-nums", change > 0 ? "text-success" : change < 0 ? "text-destructive" : "text-muted-foreground")}>{change > 0 ? "+" : ""}{change}%</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </DataView>
        {total > 0 && <Pager page={current} total={total} pageSize={PER_PAGE} onPageChange={setPage} />}
      </CardContent>
    </Card>
  )
}

function Usage() {
  const t = useT()
  const bars = [38, 52, 44, 61, 57, 72, 48, 66, 81, 69, 92, 78]
  return (
    <Card>
      <CardHeader>
        <p className="text-muted-foreground">{t("Deploys this month", "本月部署")}</p>
        <CardTitle className="flex items-center gap-2.5 text-3xl leading-9 font-medium tracking-tight tabular-nums">1,284<StatusTag tone="success" trend="up">14.8%</StatusTag></CardTitle>
      </CardHeader>
      <CardContent>
        <div aria-hidden className="group/bars flex h-24 items-end gap-1">
          {bars.map((height, i) => <span key={i} className={cn("flex-1 rounded-t-sm bg-linear-to-b transition-opacity duration-150 group-hover/bars:not-hover:opacity-50", i === bars.length - 2 ? "from-chart-1 to-chart-1/80" : "from-chart-1/35 to-chart-1/15")} style={{ height: `${height}%` }} />)}
        </div>
        <p aria-hidden className="mt-2 flex justify-between border-t pt-2 text-xs text-muted-foreground tabular-nums"><span>{t("Dec 12", "12/12")}</span><span>{t("Today", "今天")}</span></p>
      </CardContent>
    </Card>
  )
}

function Buttons() {
  const t = useT()
  const [tries, setTries] = React.useState(0)
  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <AsyncButton action={() => wait(1300)}>{t("Publish", "发布")}</AsyncButton>
          <AsyncButton variant="outline" action={async () => { await wait(900); setTries((n) => n + 1); if (tries % 2 === 0) throw new Error("offline") }}><DownloadIcon aria-hidden />{t("Export", "导出")}</AsyncButton>
          <Button variant="destructive" onClick={() => void confirm({ title: t("Delete this project?", "删除这个项目？"), consequences: [t("12 pages and their history", "12 个页面和历史记录"), t("Access for 4 teammates", "4 位成员的访问权限")], confirmText: t("Delete project", "删除项目"), tone: "danger", onConfirm: () => wait(900) })}>
            <Trash2Icon aria-hidden />{t("Delete", "删除")}
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5 border-t pt-4">
          <StatusTag tone="success">{t("Live", "已上线")}</StatusTag><StatusTag tone="progress">{t("Building", "构建中")}</StatusTag><StatusTag tone="warning">{t("Needs review", "待审核")}</StatusTag><StatusTag tone="danger">{t("Failed", "失败")}</StatusTag><StatusTag tone="info">{t("Beta", "测试版")}</StatusTag>
        </div>
      </CardContent>
    </Card>
  )
}

function Invite() {
  const t = useT()
  const people = [["Alice Chen", "林夏", "Design", "设计"], ["Alan Brooks", "林知远", "Platform", "平台"], ["Bruno Silva", "周远", "Support", "客服"], ["Chiara Rossi", "沈南", "Finance", "财务"]].map(([en, zh, team, teamZh], i) => ({ value: `u${i}`, label: t(en, zh), description: t(team, teamZh) }))
  const [who, setWho] = React.useState<string | null>(null)
  const [mail, setMail] = React.useState("ada@")
  const [digest, setDigest] = React.useState(true)
  const wrong = /^\S+@\S+\.\S+$/.test(mail) ? undefined : t("Add the part after the @.", "@ 后面还没写完。")
  return (
    <Card>
      <CardHeader><CardTitle>{t("Invite someone", "邀请成员")}</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-1">
        <FormRow label={t("Email", "邮箱")} error={wrong}>{(control) => <Input {...control} value={mail} onChange={(event) => setMail(event.target.value)} />}</FormRow>
        <FormRow label={t("Reviewer", "审阅人")}>{(control) => <SearchSelect id={control.id} options={people} value={who} onValueChange={setWho} />}</FormRow>
        <label className="flex items-center justify-between gap-3 pb-3">
          <span>{t("Weekly digest", "每周摘要")}</span>
          <Switch checked={digest} onCheckedChange={setDigest} />
        </label>
        <AsyncButton action={() => wait(1200)} disabled={Boolean(wrong)} className="w-full">{t("Send invite", "发送邀请")}</AsyncButton>
      </CardContent>
    </Card>
  )
}

function Menu() {
  const t = useT()
  const [at, setAt] = React.useState(1)
  const items = [[HouseIcon, t("Overview", "概览")], [FolderIcon, t("Projects", "项目"), "23"], [RocketIcon, t("Deploys", "部署")], [UsersIcon, t("Members", "成员")], [BellIcon, t("Alerts", "提醒"), "4"], [SettingsIcon, t("Settings", "设置")]] as const
  return (
    <Card className="[--card-spacing:--spacing(2)]">
      <CardContent className="flex flex-col gap-0.5">
        <div className="mb-1.5 flex h-8 items-center gap-2.5 rounded-md bg-muted pr-1.5 pl-2.5 text-muted-foreground"><SearchIcon aria-hidden className="size-4" /><span className="flex-1">{t("Search", "搜索")}</span><Kbd className="bg-card text-muted-foreground shadow-xs">⌘K</Kbd></div>
        {items.map(([Icon, label, count], i) => (
          <Button key={i} variant="ghost" aria-pressed={at === i} onClick={() => setAt(i)} className="w-full justify-start gap-2.5 rounded-md font-normal text-muted-foreground aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-foreground">
            <Icon aria-hidden /><span className="flex-1 text-left">{label}</span>{count && <span className="text-xs text-muted-foreground tabular-nums">{count}</span>}
          </Button>
        ))}
        <div className="-mx-2 mt-2 -mb-2 flex items-center gap-2 border-t px-3 py-2.5">
          <Face name={t("Ada", "林夏")} at={3} />
          <span className="min-w-0 flex-1 leading-tight"><span className="block truncate font-medium">{t("Ada Park", "林夏")}</span><span className="block truncate text-xs text-muted-foreground">Kelp</span></span>
          <ChevronsUpDownIcon aria-hidden className="size-4 text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  )
}

const column = "flex min-w-0 flex-1 flex-col gap-4"

export function Wall() {
  return (
    <div className="flex flex-col gap-4 text-left md:flex-row">
      <div className={cn(column, "max-xl:hidden xl:max-w-62")}><Menu /><Usage /></div>
      <div className={column}><Approval /><Plan /></div>
      <div className={cn(column, "xl:grow-[1.2]")}><Projects /><Buttons /></div>
      <div className={cn(column, "md:max-lg:hidden")}><Timeline /><Invite /></div>
      <ConfirmHost />
    </div>
  )
}
