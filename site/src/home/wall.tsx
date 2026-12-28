// What stands on the reef at the top of the front page: the components themselves, all of them live.
import * as React from "react"
import { Trash2Icon } from "lucide-react"
import { cn } from "cn"
import { ColorPicker } from "@/registry/base-nova/components/holdfast-ui/color-picker"
import { DateRangeCalendar, type DateRangeValue } from "@/registry/base-nova/components/holdfast-ui/date-range"
import { DataView, useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { FilterBar } from "@/registry/base-nova/components/holdfast-ui/filter-bar"
import { FineSlider } from "@/registry/base-nova/components/holdfast-ui/fine-slider"
import { HoldButton } from "@/registry/base-nova/components/holdfast-ui/hold-button"
import { Pager } from "@/registry/base-nova/components/holdfast-ui/pager"
import { PromptBox } from "@/registry/base-nova/components/holdfast-ui/prompt-box"
import { QuestionCard } from "@/registry/base-nova/components/holdfast-ui/question-card"
import { RangeHistogram } from "@/registry/base-nova/components/holdfast-ui/range-histogram"
import { RunTimeline, type RunStep } from "@/registry/base-nova/components/holdfast-ui/run-timeline"
import { Segmented } from "@/registry/base-nova/components/holdfast-ui/segmented"
import { SlideConfirm } from "@/registry/base-nova/components/holdfast-ui/slide-confirm"
import { StatusTag, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { TrendChart } from "@/registry/base-nova/components/holdfast-ui/trend-chart"
import { UsageMeter } from "@/registry/base-nova/components/holdfast-ui/usage-meter"
import { WavePlayer } from "@/registry/base-nova/components/holdfast-ui/wave-player"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { notes } from "../../../registry/wave-player/demo"
import { useT } from "../lib/i18n"
import { ACCENTS, chooseAccent, SITE_ACCENT, useChosenAccent } from "../lib/theme"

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
    <QuestionCard
      key={round}
      onAnswer={async () => { await wait(500); setTimeout(() => setRound((n) => n + 1), 3200) }}
      questions={[
        { id: "where", ask: t("Where should the report go?", "周报发到哪里？"), options: [{ value: "mail", label: t("Email", "邮件") }, { value: "chat", label: t("The team channel", "团队群"), recommended: t("Everybody reads it there", "大家都在那里看") }, { value: "page", label: t("A page in the app", "应用里的一页") }] },
        { id: "when", ask: t("When does it run?", "什么时候跑？"), options: [{ value: "mon", label: t("Monday at 9:00", "周一 9:00") }, { value: "fri", label: t("Friday at 17:00", "周五 17:00") }] },
      ]}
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

const DAYS = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2026, 9, 26) + i * 864e5).toISOString().slice(0, 10))
const VISITS = DAYS.map((_, i) => Math.round(2900 + i * 26 + Math.sin((i / 7) * Math.PI * 2) * 210 + Math.sin(i * 0.31) * 260 + 1500 * Math.exp(-(((i - 41) / 4) ** 2))))

function Visits() {
  const t = useT()
  const [range, setRange] = React.useState("30")
  const n = Number(range)
  return (
    <TrendChart
      label={t("Visits", "访问量")}
      dates={DAYS.slice(-n)}
      lines={[{ key: "visits", label: t("Visits", "访问"), values: VISITS.slice(-n) }]}
      height={176}
      actions={<Segmented size="sm" label={t("Time range", "时间范围")} value={range} onValueChange={setRange} options={[["7", t("Week", "一周")], ["30", t("Month", "一月")], ["60", t("Two", "两月")]].map(([value, label]) => ({ value, label }))} />}
    />
  )
}

/** The one picker on the page that means it: the whole site takes the colour. */
function Accent() {
  const t = useT()
  const chosen = useChosenAccent()
  const names = [t("Blue", "蓝"), t("Violet", "紫"), t("Rose", "玫红"), t("Rust", "铁锈"), t("Teal", "青")]
  return <ColorPicker className="w-full max-w-none" label={t("Colour of this page", "整站的颜色")} value={chosen === SITE_ACCENT ? ACCENTS[1] : chosen} onValueChange={chooseAccent} presets={ACCENTS.slice(1).map((value, i) => ({ value, label: names[i] }))} />
}

function Storage() {
  const t = useT()
  return (
    <UsageMeter
      label={t("Storage", "存储空间")}
      limit={100}
      unit=" GB"
      parts={[{ key: "photos", label: t("Photos", "照片"), value: 31.2 }, { key: "videos", label: t("Videos", "视频"), value: 24.6 }, { key: "docs", label: t("Documents", "文档"), value: 12.4 }]}
    />
  )
}

const PRICES = Array.from({ length: 620 }, (_, i) => { const x = Math.sin(i * 127.1) * 43758.5453, y = Math.sin(i * 311.7) * 24634.6345; const a = x - Math.floor(x), b = y - Math.floor(y); return Math.round(i % 4 ? 90 + a * b * 520 : 480 + (a + b) * 200) })

function Prices() {
  const t = useT()
  const [range, setRange] = React.useState<[number, number]>([120, 480])
  return <RangeHistogram label={t("Price", "价格")} values={PRICES} min={0} max={1000} step={10} value={range} onValueChange={setRange} format={(n) => t(`$${n}`, `¥${n}`)} />
}

function Shape() {
  const t = useT()
  return (
    <div className="flex flex-col gap-2">
      <FineSlider label={t("Corners", "圆角")} unit="px" max={32} home={10} defaultValue={14} />
      <FineSlider label={t("Contrast", "对比")} min={-50} max={50} from={0} home={0} defaultValue={18} />
    </div>
  )
}

function Ask() {
  const t = useT()
  const [busy, setBusy] = React.useState(false)
  const stop = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(stop.current), [])
  return (
    <PromptBox
      busy={busy}
      onSend={() => { setBusy(true); stop.current = setTimeout(() => setBusy(false), 2600) }}
      onStop={() => { clearTimeout(stop.current); setBusy(false) }}
      commands={[{ value: t("summarize", "总结"), hint: t("The main points", "只留要点") }, { value: t("translate", "翻译"), hint: t("Into another language", "换一种语言") }]}
      mentions={[{ value: "orders.csv" }, { value: "due-dates.md" }]}
    />
  )
}

function Danger() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  const again = () => void setTimeout(() => setRound((n) => n + 1), 2600)
  return (
    <div key={round} className="flex flex-col gap-3">
      <SlideConfirm action={async () => { await wait(1100); again() }} labels={{ success: t("Paid $268.50", "已付 ¥268.50") }}>{t("Slide to pay $268.50", "滑动付款 ¥268.50")}</SlideConfirm>
      <HoldButton className="w-full" icon={<Trash2Icon />} action={async () => { await wait(900); again() }} labels={{ pending: t("Deleting…", "正在删除…"), success: t("Deleted", "已删除") }}>{t("Hold to delete", "按住删除")}</HoldButton>
    </div>
  )
}

function Voice() {
  const t = useT()
  const [src, setSrc] = React.useState<string>()
  React.useEffect(() => {
    const url = URL.createObjectURL(notes.pilot.sound())
    const later = setTimeout(() => setSrc(url))
    return () => { clearTimeout(later); URL.revokeObjectURL(url) }
  }, [])
  return <WavePlayer label={t("Voice message from the pilot boat", "引航船发来的语音")} src={src} peaks={notes.pilot.peaks} duration={notes.pilot.seconds} />
}

function Days() {
  const [value, setValue] = React.useState<DateRangeValue>({ from: "2026-12-08", to: "2026-12-17" })
  return <DateRangeCalendar className="[&>div]:max-w-none" months={1} presets={[]} today="2026-12-24" value={value} onValueChange={setValue} />
}

/** The four columns of the front page, for whoever lays them out. */
export const COLUMNS = {
  colour: () => <><Accent /><Storage /><Shape /></>,
  decide: () => <><Approval /><Danger /><Ask /><Prices /></>,
  numbers: () => <><Visits /><Projects /></>,
  days: () => <><Days /><Voice /><Timeline /></>,
}
