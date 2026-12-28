// Every component on a stage of its own, showing what it does. They are the real ones; only
// what would open on top of the page is built again here from the same pieces.
import * as React from "react"
import { CheckIcon, MinusIcon, RefreshCwIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"
import { Glide } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { surface } from "@/registry/base-nova/lib/holdfast-ui/surface"
import { ApprovalCard } from "@/registry/base-nova/components/holdfast-ui/approval-card"
import { AsyncButton } from "@/registry/base-nova/components/holdfast-ui/async-button"
import { DataView } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { FilterBar } from "@/registry/base-nova/components/holdfast-ui/filter-bar"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { Pager } from "@/registry/base-nova/components/holdfast-ui/pager"
import { PlanReview, type PlanStepStatus } from "@/registry/base-nova/components/holdfast-ui/plan-review"
import { RunTimeline, type RunStep } from "@/registry/base-nova/components/holdfast-ui/run-timeline"
import { StatusTag, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { href, useT } from "../lib/i18n"
import { parts } from "../lib/registry"
import { Fresh, Round, Scene } from "./scene"
import { Face } from "./wall"

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))
const stage = "flex size-full items-center justify-center px-3"
/** One line each. The whole story is on the component's own page. */
const BLURBS: Record<string, [string, string]> = {
  "adaptive-dialog": ["Docks to the bottom on a phone", "到了手机上会贴着底边"],
  "async-button": ["Working and failing, all in the button", "处理中和失败都在按钮上说"],
  confirm: ["Says what will be lost", "先写明会失去什么"],
  "data-view": ["A failed refresh keeps your list", "刷新失败也不清空列表"],
  "filter-bar": ["Every condition can be tapped away", "每个条件都是能点掉的标签"],
  "form-row": ["Errors never push the page down", "报错出现时页面不跳"],
  pager: ["Loads more when there is no total", "没有总数时改成加载更多"],
  "search-select": ["Pick from thousands by typing", "几千条里搜着选"],
  "status-tag": ["Shape and words, not colour alone", "颜色之外还有形状和文字"],
  "approval-card": ["The agent stops and asks first", "agent 动手前先停下来问"],
  "plan-review": ["Approve or skip, step by step", "一步一步批准或跳过"],
  "run-timeline": ["Follow a long run as it happens", "长任务走到哪一步都看得见"],
}
function ConfirmScene() {
  const t = useT()
  const [open, setOpen] = React.useState(true)
  const [status, setStatus] = React.useState<"idle" | "pending" | "success">("idle")
  return (
    <Scene className={stage} play={async (s) => {
      await s.wait(500)
      await s.press("[data-yes]")
      setStatus("pending"); await s.wait(1000)
      setStatus("success"); await s.wait(650)
      setOpen(false); await s.wait(900)
      setStatus("idle")
      await s.press("[data-ask]")
      setOpen(true); await s.wait(1500)
    }}>
      <Button data-ask variant="outline" className="absolute">{t("Delete project", "删除项目")}</Button>
      <Card className={cn(surface.tray, "relative w-80 max-w-full shadow-xl transition-[opacity,scale,translate] ease-hf-spring motion-reduce:transition-none", open ? "duration-400" : "translate-y-1 scale-94 opacity-0 duration-150")}>
        <div className={cn(surface.sheet, "p-4")}>
          <div className="flex items-center gap-3">
            <span key={String(open)} className="grid size-9 shrink-0 animate-hf-pop place-items-center rounded-lg border border-destructive/25 bg-linear-to-b from-destructive/6 to-destructive/18 text-destructive [animation-delay:80ms] motion-reduce:animate-none"><TriangleAlertIcon className="size-4.5" /></span>
            <span className="text-base font-medium">{t("Delete Harbour site?", "删除「港湾官网」？")}</span>
          </div>
          <ul key={`list-${open}`} className="flex flex-col gap-1.5 rounded-lg bg-muted px-3 py-2.5">{[t("12 pages and their history", "12 个页面和历史记录"), t("Access for 4 teammates", "4 位成员的访问权限")].map((x, i) => <li key={x} style={{ animationDelay: `${120 + i * 60}ms` }} className="flex animate-hf-rise items-center gap-2 motion-reduce:animate-none"><MinusIcon className="size-4 text-destructive" />{x}</li>)}</ul>
        </div>
        <div className={cn(surface.controls, "justify-end")}>
          <Button variant="outline" className="px-3">{t("Cancel", "取消")}</Button>
          <AsyncButton data-yes status={status} labels={{ success: t("Deleted", "已删除") }} className="bg-destructive px-3 text-background shadow-xs dark:bg-destructive">{t("Delete project", "删除项目")}</AsyncButton>
        </div>
      </Card>
    </Scene>
  )
}

/** One window that becomes a phone, with the same dialog in it, and the same words in the dialog. */
function DialogScene() {
  const t = useT()
  const [phone, setPhone] = React.useState(false)
  const [text, setText] = React.useState(t("Harbour", "港湾"))
  const move = "transition-[left,top,width,height,border-radius] duration-500 ease-hf-spring motion-reduce:transition-none"
  return (
    <Scene className={stage} play={async (s) => {
      const start = t("Harbour", "港湾")
      await s.type(start, t(" site", "官网"), setText); await s.wait(600)
      setPhone(true); await s.wait(2400)
      setPhone(false); await s.wait(1200)
      setText(start); await s.wait(900)
    }}>
      <div className={cn("relative overflow-hidden border border-foreground/10 bg-background shadow-xl", move)} style={phone ? { width: 152, height: 288, borderRadius: 26 } : { width: 340, height: 252, borderRadius: 14 }}>
        <div className="flex h-7 items-center gap-1.5 border-b px-3">{phone ? <span className="mx-auto h-2 w-10 animate-hf-pop rounded-full bg-foreground motion-reduce:animate-none" /> : [0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-foreground/12" />)}</div>
        <div className="flex flex-col gap-2 p-3">{[70, 45, 60, 52, 66].map((w) => <span key={w} className="h-2 rounded-full bg-muted" style={{ width: `${w}%` }} />)}</div>
        <span className="absolute inset-0 bg-foreground/14" />
        <div className={cn("absolute flex flex-col bg-secondary p-1 dark:bg-background shadow-xl ring-1 ring-foreground/8", move)} style={phone ? { left: 0, top: 132, width: 150, height: 154, borderRadius: 14 } : { left: 54, top: 52, width: 230, height: 158, borderRadius: 14 }}>
          <div className="flex min-h-0 flex-1 flex-col gap-2 rounded-lg bg-card p-2.5 shadow-sm ring-1 ring-foreground/6">
            <span className="text-xs font-medium">{t("Edit project", "编辑项目")}</span>
            <span className="flex h-7 items-center rounded-md border border-ring px-2 text-xs ring-2 ring-ring/30">{text}<span className="ml-px h-3 w-px animate-hf-caret bg-foreground motion-reduce:hidden" /></span>
            <span className="flex h-7 items-center rounded-md border border-input px-2 text-xs">harbour</span>
          </div>
          <div className="flex justify-end gap-1.5 px-2 pt-2 pb-1"><span className={cn("grid h-6.5 place-items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground", phone && "w-full")}>{t("Save", "保存")}</span></div>
        </div>
      </div>
    </Scene>
  )
}

function ButtonScene() {
  const t = useT()
  const tries = React.useRef(0)
  return (
    <Scene className={stage} play={async (s) => {
      await s.press("[data-one]"); await s.wait(2900)
      await s.press("[data-two]"); await s.wait(2100)
      await s.press("[data-two]"); await s.wait(3200)
    }}>
      <div className="flex flex-col items-center gap-4">
        <AsyncButton data-one size="touch" className="min-w-36" action={() => pause(1300)}>{t("Save changes", "保存修改")}</AsyncButton>
        <AsyncButton data-two size="touch" variant="outline" className="min-w-36" action={async () => { await pause(1000); if (tries.current++ % 2 === 0) throw new Error("offline") }} onError={() => {}}>{t("Export", "导出")}</AsyncButton>
      </div>
    </Scene>
  )
}

function DataScene() {
  const t = useT()
  const [state, setState] = React.useState<{ refreshing?: boolean; error?: string; attempt?: number }>({ error: "network", attempt: 1 })
  const again = async () => {
    setState((old) => ({ ...old, refreshing: true })); await pause(1200)
    setState((old) => (old.error ? {} : { error: "network", attempt: 1 }))
  }
  return (
    <Scene className={stage} play={async (s) => {
      await s.wait(800)
      await s.press("[data-slot=data-view-notice] button"); await s.wait(2600)
      await s.press("[data-refresh]"); await s.wait(2900)
    }}>
      <Card className="w-80 max-w-full"><CardHeader className="flex items-center justify-between"><CardTitle>{t("Members", "成员")}</CardTitle><Button data-refresh variant="ghost" size="icon-sm" aria-label="refresh" onClick={() => void again()}><RefreshCwIcon className={cn("text-muted-foreground", state.refreshing && "animate-spin motion-reduce:animate-none")} /></Button></CardHeader><CardContent className="h-44">
        <DataView status="ready" data={[["Ada Park", "林夏"], ["Bruno Costa", "周远"], ["Chen Wei", "沈南"]]} {...state} onRetry={() => void again()}>
          {(people) => <ul className="flex flex-col divide-y">{people.map(([en, zh], i) => <li key={en} className="flex h-10 items-center gap-2.5"><Face name={t(en, zh)} at={i} /><span className="flex-1 font-medium">{t(en, zh)}</span><span className="text-xs text-muted-foreground">{t("Member", "成员")}</span></li>)}</ul>}
        </DataView>
      </CardContent></Card>
    </Scene>
  )
}

function FilterScene() {
  const t = useT()
  const [value, setValue] = React.useState<{ status?: string; team?: string; label?: string[] }>({ status: "open", team: "design", label: ["bug"] })
  const count = 48 - (value.status ? 21 : 0) - (value.team ? 9 : 0) - (value.label?.length ?? 0) * 6
  return (
    <Scene className={stage} play={async (s) => {
      await s.wait(500)
      await s.press("[data-chip]:nth-of-type(2)"); await s.wait(1100)
      await s.press("[data-chip]:nth-of-type(1)"); await s.wait(1100)
      setValue({ label: ["bug", "billing"] }); await s.wait(900)
      setValue({ status: "open", label: ["bug", "billing"] }); await s.wait(1200)
      await s.press("[data-flow='*']"); await s.wait(1000)
      setValue({ status: "open" }); await s.wait(500)
      setValue({ status: "open", team: "design" }); await s.wait(500)
      setValue({ status: "open", team: "design", label: ["bug"] }); await s.wait(1300)
    }}>
      <Card className="w-92 max-w-full"><CardContent className="h-28">
        <FilterBar
          filters={[
            { type: "select", id: "status", label: t("Status", "状态"), options: [{ value: "open", label: t("Open", "待处理") }] },
            { type: "select", id: "team", label: t("Team", "团队"), options: [{ value: "design", label: t("Design", "设计") }] },
            { type: "select", id: "label", multiple: true, label: t("Label", "标签"), options: [{ value: "bug", label: t("Bug", "缺陷") }, { value: "billing", label: t("Billing", "账单") }] },
          ]}
          value={value}
          onChange={setValue}
          resultCount={count}
        />
      </CardContent></Card>
    </Scene>
  )
}

function FormScene() {
  const t = useT()
  const [mail, setMail] = React.useState("ada@")
  const [wrong, setWrong] = React.useState(true)
  return (
    <Scene className={stage} play={async (s) => {
      await s.wait(900)
      setWrong(false); await s.type("ada@", "kelp.example", setMail); await s.wait(1700)
      setMail(""); await s.wait(500)
      await s.type("", "ada@", setMail); await s.wait(600)
      setWrong(true); await s.wait(1600)
    }}>
      <Card className="w-80 max-w-full"><CardContent className="flex flex-col gap-1">
        <FormRow label={t("Name", "名称")} required>{(control) => <Input {...control} readOnly value={t("Ada Park", "林夏")} />}</FormRow>
        <FormRow label={t("Email", "邮箱")} hint={t("Only used to sign in.", "仅用于登录。")} error={wrong ? t("Add the part after the @.", "@ 后面还没写完。") : undefined}>{(control) => <Input {...control} readOnly value={mail} />}</FormRow>
      </CardContent></Card>
    </Scene>
  )
}

function PagerScene() {
  const t = useT()
  const [page, setPage] = React.useState(3)
  const names = [["Harbour site", "港湾官网"], ["Lighthouse app", "灯塔应用"], ["Tide tables", "潮汐表"], ["Reef shop", "礁石商店"], ["Ferry booking", "渡轮订票"], ["Estuary docs", "河口文档"], ["Salt marsh blog", "盐沼博客"]]
  return (
    <Scene className={stage} play={async (s) => {
      await s.press("li:last-child > button"); await s.wait(1000)
      await s.press("li:last-child > button"); await s.wait(1000)
      await s.press("li:last-child > button"); await s.wait(1400)
      await s.press("nav li:first-child > button"); await s.wait(1300)
      setPage(3); await s.wait(1200)
    }}>
      <Card className="w-80 max-w-full"><CardContent className="flex flex-col gap-4">
        <ul className="flex flex-col divide-y overflow-hidden">{[0, 1, 2].map((i) => { const at = (page * 3 + i) % names.length; return <li key={`${page}-${i}`} style={{ animationDelay: `${i * 45}ms` }} className="flex h-10 animate-hf-rise items-center gap-2.5 motion-reduce:animate-none"><Face name={t(names[at][0], names[at][1])} at={at} className="size-6 rounded-md" /><span className="font-medium">{t(names[at][0], names[at][1])}</span></li> })}</ul>
        <Pager page={page} total={240} pageSize={20} onPageChange={setPage} />
      </CardContent></Card>
    </Scene>
  )
}

function SelectScene() {
  const t = useT()
  const people = [["Alice Chen", "林夏", "Design", "设计"], ["Alan Brooks", "林知远", "Platform", "平台"], ["Dana Okafor", "顾青林", "Design", "设计"], ["Bruno Costa", "周远", "Support", "客服"]].map(([en, zh, team, teamZh]) => ({ name: t(en, zh), team: t(team, teamZh) }))
  const word = t("a", "林")
  const [text, setText] = React.useState(word)
  const [at, setAt] = React.useState(0)
  const [chosen, setChosen] = React.useState<string>()
  const list = people.filter((p) => p.name.toLowerCase().includes((chosen ? word : text).toLowerCase())).slice(0, 4)
  return (
    <Scene className={stage} play={async (s) => {
      await s.wait(500)
      setAt(1); await s.wait(420)
      setAt(2); await s.wait(700)
      setAt(1); await s.wait(700)
      setChosen(people[1].name); setText(people[1].name); await s.wait(1700)
      setChosen(undefined); setText(""); setAt(0); await s.wait(900)
      await s.type("", word, setText); await s.wait(700)
    }}>
      <div className="flex h-62 w-76 flex-col gap-1.5">
        <span className="flex h-9 shrink-0 items-center rounded-lg border border-ring bg-card px-3 ring-3 ring-ring/30">{text || <span className="text-muted-foreground">{t("Search people", "输入关键词查找")}</span>}{!chosen && <span className="ml-px h-4 w-px animate-hf-caret bg-foreground motion-reduce:hidden" />}</span>
        <div className={cn("origin-top rounded-lg bg-popover p-1 shadow-lg ring-1 ring-foreground/10 transition-[opacity,scale] duration-200 ease-hf-glide motion-reduce:transition-none", chosen && "scale-96 opacity-0")}>
          <div className="relative isolate flex flex-col">
            <Glide to="[data-on=true]" className="rounded-md bg-accent" />
            {list.map((p, i) => {
              const hit = p.name.toLowerCase().indexOf(text.toLowerCase())
              return <span key={p.name} data-on={i === at} className="flex items-center gap-2.5 px-2 py-2"><Face name={p.name} at={people.indexOf(p) + 1} className="size-6" /><span className="flex-1">{hit < 0 || !text ? p.name : <>{p.name.slice(0, hit)}<mark className="rounded-sm bg-info-vivid/16 text-inherit">{p.name.slice(hit, hit + text.length)}</mark>{p.name.slice(hit + text.length)}</>}</span><span className="text-xs text-muted-foreground">{p.team}</span>{i === at && <CheckIcon className="size-4 animate-hf-pop motion-reduce:animate-none" />}</span>
            })}
          </div>
        </div>
      </div>
    </Scene>
  )
}

function TagScene() {
  const t = useT()
  const [step, setStep] = React.useState(0)
  const live = ["success", t("Live", "已上线")] as const, building = ["progress", t("Building", "构建中")] as const, failed = ["danger", t("Failed", "失败")] as const, review = ["warning", t("Needs review", "待审核")] as const, queued = ["neutral", t("Queued", "排队中")] as const
  const rows: [string, (readonly [string, string])[]][] = [[t("Harbour site", "港湾官网"), [building, live, live, live]], [t("Tide tables API", "潮汐表接口"), [queued, building, failed, building]], [t("Reef shop", "礁石商店"), [review, review, building, live]]]
  const growth = ["12.4%", "14.8%", "14.8%", "17.1%"][step]
  return (
    <Scene className={stage} play={async (s) => { await s.wait(1300); setStep((n) => (n + 1) % 4) }}>
      <Card className="w-80 max-w-full"><CardContent className="flex flex-col">
        <div className="flex items-center justify-between pb-3"><span className="text-muted-foreground">{t("Visits this week", "本周访问")}</span><StatusTag tone="success" trend="up">{growth}</StatusTag></div>
        {rows.map(([name, states], i) => <div key={name} className="flex h-11 items-center gap-2.5 border-t"><Face name={name} at={i} className="size-6 rounded-md" /><span className="flex-1 font-medium">{name}</span><StatusTag tone={states[step][0] as StatusTone}>{states[step][1]}</StatusTag></div>)}
      </CardContent></Card>
    </Scene>
  )
}

function ApprovalScene() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  return (
    <Scene className={stage} play={async (s) => { await s.wait(900); await s.press("[data-decision=once]"); await s.wait(3000); setRound((n) => n + 1); await s.wait(1100) }}>
      <Round round={round}>
        <ApprovalCard className="w-84 max-w-full" request={{ id: "x", title: t("Run the database migration", "执行数据库迁移"), command: "npm run db:migrate --prod", risks: [t("Locks the orders table for a minute", "会锁住订单表大约一分钟")] }} onDecide={() => pause(900)} />
      </Round>
    </Scene>
  )
}

function PlanScene() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  const [queue, setQueue] = React.useState<string[] | null>(null)
  const [done, setDone] = React.useState(0)
  const running = queue !== null && done < queue.length
  React.useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setDone((n) => n + 1), 900)
    return () => clearTimeout(timer)
  }, [running, done])
  const status = (id: string): PlanStepStatus | undefined => { const at = queue?.indexOf(id) ?? -1; return at < 0 ? undefined : at < done ? "done" : at === done ? "running" : "queued" }
  return (
    <Scene className={stage} play={async (s) => {
      await s.press("ol > li:nth-child(1) [data-action=approve]"); await s.wait(350)
      await s.press("ol > li:nth-child(3) [data-action=skip]"); await s.wait(500)
      await s.press("ol > li:nth-child(2) [data-action=approve]"); await s.wait(600)
      await s.press("button[aria-describedby$=why]"); await s.wait(4300)
      setQueue(null); setDone(0); setRound((n) => n + 1); await s.wait(1200)
    }}>
      <Round round={round}>
        <PlanReview className="w-92 shrink-0 max-sm:scale-90" title={t("Plan", "执行计划")} running={running} onRun={(ids) => { setDone(0); setQueue(ids) }} steps={[{ id: "a", title: t("Add a due date column", "新增到期日期一列") }, { id: "b", title: t("Show it in the form", "在表单里显示") }, { id: "c", title: t("Remind a day before", "提前一天提醒") }].map((step) => ({ ...step, status: status(step.id) }))} />
      </Round>
    </Scene>
  )
}

function RunScene() {
  const t = useT()
  const [at, setAt] = React.useState(1)
  const [round, setRound] = React.useState(0)
  const steps = [["Read the project", "读取项目文件", "42 files", "42 个文件", "1.8 s"], ["Edit the order form", "修改订单表单", "order-form.tsx", "order-form.tsx", "12.6 s"], ["Run the tests", "运行测试", "128 passed", "128 项通过", "9.4 s"], ["Open a preview", "打开预览", "ready", "已就绪", "2.1 s"]]
  return (
    <Scene className={stage} play={async (s) => {
      for (let n = 2; n <= 4; n++) { await s.wait(1500); setAt(n) }
      await s.wait(2200); setAt(0); setRound((n) => n + 1); await s.wait(1300); setAt(1)
    }}>
      <Round round={round}>
        <RunTimeline className="w-84 max-w-full" title={t("Add due dates", "给订单加到期日")} steps={steps.map(([en, zh, detail, detailZh, time], i): RunStep => ({ id: en, title: t(en, zh), status: i < at ? "done" : i === at ? "running" : "queued", ...(i < at && { detail: t(detail, detailZh), time }) }))} />
      </Round>
    </Scene>
  )
}

const SCENES: Record<string, () => React.ReactNode> = {
  "adaptive-dialog": DialogScene, "async-button": ButtonScene, confirm: ConfirmScene, "data-view": DataScene, "filter-bar": FilterScene, "form-row": FormScene,
  pager: PagerScene, "search-select": SelectScene, "status-tag": TagScene, "approval-card": ApprovalScene, "plan-review": PlanScene, "run-timeline": RunScene,
}

/** The newer scenes, a file each: `scenes/<name>.tsx` with its `blurb` and the scene itself. */
const files = import.meta.glob<{ default: () => React.ReactNode; blurb: [string, string] }>("./scenes/*.tsx", { eager: true })
for (const [path, file] of Object.entries(files)) {
  const name = path.slice("./scenes/".length, -".tsx".length)
  SCENES[name] = file.default
  BLURBS[name] = file.blurb
}

/** The ones that have more to show in a wide cell, the best first. */
const WIDE = ["data-grid", "trend-chart", "fine-slider", "date-range", "segmented", "prompt-box", "step-track", "selection-bar", "data-view", "form-row", "command-menu", "wave-player", "tool-call", "toast-stack"]

export function Gallery({ names }: { names?: string[] }) {
  const locale = useLocale()
  const t = useT()
  const list = (names ? parts.filter((p) => names.includes(p.name)) : parts).filter((p) => SCENES[p.name])
  // Three in a row, with as many wide ones as it takes to leave no hole at the end.
  const missing = (3 - (list.length % 3)) % 3 || (list.length > 9 ? 3 : 0)
  const wide = WIDE.filter((name) => list.some((c) => c.name === name)).slice(0, missing)
  return (
    <ul className="grid grid-flow-dense gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-2 xl:grid-cols-3">
      {list.map((c) => {
        const Show = SCENES[c.name]
        return (
        <li key={c.name} className={cn("group relative flex min-w-0 flex-col bg-card has-focus-visible:z-10 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 md:max-xl:last:odd:col-span-2", wide.includes(c.name) && "xl:col-span-2")}>
          <div className="@container h-88 overflow-hidden bg-(--foam) text-sm">
            <Fresh><Show /></Fresh>
          </div>
          <div className="flex items-baseline gap-4 border-t px-5 py-4 transition-colors duration-150 group-hover:bg-(--foam)">
            <h3 className="shrink-0 text-base font-medium">
              {/* holdfast-ui-ignore H12: the whole card shows the focus ring */}
              <a className="focus-visible:outline-none after:absolute after:inset-0" href={href(locale, `components/${c.name}/`)}>{c.title[locale]}</a>
            </h3>
            <p className="min-w-0 flex-1 text-sm text-pretty text-muted-foreground transition-colors duration-150 group-hover:text-foreground">{t(...BLURBS[c.name])}</p>
          </div>
        </li>
        )
      })}
    </ul>
  )
}
