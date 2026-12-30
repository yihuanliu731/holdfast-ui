const e=`import * as React from "react"
import { DownloadIcon, ReceiptIcon, RotateCcwIcon, SendIcon, Undo2Icon, XIcon } from "lucide-react"

import { Button } from "@/registry/base-nova/ui/button"
import { useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import type { DataGridBulkAction, DataGridColumn, DataGridRowAction } from "@/registry/base-nova/components/holdfast-ui/data-grid"
import type { DateRangeValue } from "@/registry/base-nova/components/holdfast-ui/date-range"
import { PageDashboard, type DashboardFigures, type DashboardMetric, type DashboardShare, type DashboardTask } from "@/registry/base-nova/components/holdfast-ui/page-dashboard"
import { SearchField } from "@/registry/base-nova/components/holdfast-ui/search-field"
import { Segmented } from "@/registry/base-nova/components/holdfast-ui/segmented"
import { StatusTag, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { writeDay } from "@/registry/base-nova/lib/holdfast-ui/chart"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

import { Frame, navFor, useMissing, useT } from "../page-shell/demo"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const TODAY = "2026-12-28", FIRST = "2026-07-01", DAY = 86_400_000
const dayAt = (i: number) => new Date(Date.parse(\`\${FIRST}T00:00Z\`) + i * DAY).toISOString().slice(0, 10)
const placeOf = (day: string) => Math.round((Date.parse(\`\${day}T00:00Z\`) - Date.parse(\`\${FIRST}T00:00Z\`)) / DAY)

type State = "paid" | "open" | "failed" | "refunded"
interface Order { id: string; day: string; time: string; customer: number; plan: number; amount: number; state: State }
const plans = [["Pro", "专业版", 199, 34], ["Team", "团队版", 599, 12], ["Starter", "入门版", 49, 28], ["Extra traffic", "流量包", 120, 15], ["Domain", "域名", 68, 11]] as const
const customers = [["Harbour Bakery", "港湾面包房"], ["Lighthouse Books", "灯塔书店"], ["Tide Coffee", "潮汐咖啡"], ["Ferry Bikes", "渡轮单车"], ["Reef Ceramics", "礁石陶艺"], ["Estuary Flowers", "河口花店"], ["Saltmarsh Studio", "盐沼工作室"], ["Breakwater Law", "防波堤律所"], ["Sandbar Clinic", "沙洲诊所"], ["Buoy Photo", "浮标摄影"], ["Anchorage Travel", "锚地旅行"], ["Tidepool Nursery", "潮池幼儿园"]] as const

/** Half a year of orders, the same ones every time. Every number, line and row on the page is counted from this one list. */
const book = (() => {
  let seed = 20261228
  const next = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
  const pick = (weights: readonly number[]) => { let at = next() * weights.reduce((a, b) => a + b, 0); return weights.findIndex((w) => (at -= w) < 0) }
  const orders: Order[] = [], week = [0.52, 1.18, 1.1, 1.06, 1, 0.96, 0.6]
  for (let i = 0; i <= placeOf(TODAY); i++) {
    const day = dayAt(i), many = Math.round(19 * week[new Date(\`\${day}T00:00Z\`).getUTCDay()]! * (0.72 + (i / placeOf(TODAY)) * 0.42) * (0.88 + next() * 0.26))
    const times = Array.from({ length: many }, () => Math.floor(7 * 60 + next() * 11 * 60)).sort((a, b) => a - b)
    for (const minute of times) {
      const plan = pick(plans.map((p) => p[3])), luck = next()
      orders.push({ id: \`K-\${10481 + orders.length}\`, day, time: \`\${String(Math.floor(minute / 60)).padStart(2, "0")}:\${String(minute % 60).padStart(2, "0")}\`, customer: pick([16, 14, 12, 11, 9, 8, 8, 7, 5, 4, 3, 3]), plan, amount: plans[plan]![2], state: luck < 0.03 ? "failed" : luck < 0.055 ? "open" : "paid" })
    }
  }
  return orders
})()

const seriesOf = (orders: Order[], from: number, days: number) => {
  const revenue = Array<number>(days).fill(0), count = Array<number>(days).fill(0), paid = Array<number>(days).fill(0), failed = Array<number>(days).fill(0)
  for (const order of orders) {
    const at = placeOf(order.day) - from
    if (at < 0 || at >= days) continue
    count[at]!++
    if (order.state === "paid") { revenue[at]! += order.amount; paid[at]!++ }
    if (order.state === "failed") failed[at]!++
  }
  return { revenue, orders: count, paid, failed, basket: revenue.map((sum, i) => (paid[i] ? Math.round(sum / paid[i]!) : null)) }
}
const sum = (values: (number | null)[] = []) => values.reduce<number>((all, value) => all + (value ?? 0), 0)
const states: Record<State, { tone: StatusTone; en: string; zh: string }> = { paid: { tone: "success", en: "Paid", zh: "已付" }, open: { tone: "warning", en: "Open", zh: "待付" }, failed: { tone: "danger", en: "Failed", zh: "扣款失败" }, refunded: { tone: "neutral", en: "Refunded", zh: "已退款" } }

interface Behaviour { orders?: Order[]; delay?: number; rowsFail?: boolean; allFail?: boolean; start?: DateRangeValue; long?: boolean; idle?: boolean; taskFails?: boolean; onSample?: () => void }

function Overview({ orders: all = book, delay = 260, rowsFail = false, allFail = false, start = { from: "2026-12-22", to: TODAY }, long = false, idle = false, taskFails = false, onSample }: Behaviour) {
  const locale = useLocale(), t = useT(), missing = useMissing(), zh = locale === "zh"
  const [range, setRange] = React.useState(start), [compare, setCompare] = React.useState(true)
  const [stretch, setStretch] = React.useState<DateRangeValue | null>(null), [picked, setPicked] = React.useState<string | null>(null)
  const [query, setQuery] = React.useState(""), [show, setShow] = React.useState<"all" | "open" | "failed">("all")
  // What was done on this page since it was opened.
  const [changed, setChanged] = React.useState<Record<string, State>>({})
  const tries = React.useRef(0)
  const orders = React.useMemo(() => all.map((order) => (changed[order.id] ? { ...order, state: changed[order.id]! } : order)), [all, changed])
  const from = placeOf(range.from), days = placeOf(range.to) - from + 1
  const money = React.useCallback((n: number) => \`\${zh ? "¥" : "$"}\${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}\`, [zh])
  const customer = (order: Order) => customers[order.customer]![zh ? 1 : 0], plan = (order: Order) => plans[order.plan]![zh ? 1 : 0]
  const load = async <V,>(value: V, fails = false) => { await wait(delay); if (allFail || fails) throw new Error("offline"); return value }

  const inRange = orders.filter((order) => { const at = placeOf(order.day); return at >= from && at < from + days })
  const figures = useAsyncData<DashboardFigures>(() => load(all.length ? { dates: Array.from({ length: days }, (_, i) => dayAt(from + i)), values: seriesOf(orders, from, days), before: seriesOf(orders, from - days, days) } : { dates: [], values: {} }), [range, orders])
  const rows = useAsyncData(() => load(inRange, rowsFail && tries.current < 1), [range, orders])
  const shares = useAsyncData<DashboardShare[]>(() => {
    const by = (key: "plan" | "customer", names: readonly (readonly [string, string, ...unknown[]])[]) => names.map((name, i) => ({ key: String(i), label: name[zh ? 1 : 0], value: sum(inRange.filter((order) => order[key] === i && order.state === "paid").map((order) => order.amount)) })).sort((a, b) => b.value - a.value)
    const people = by("customer", customers), rest = sum(people.slice(10).map((one) => one.value))
    return load(!all.length ? [] : [{ key: "customer", label: t("Customer", "客户"), items: [...people.slice(0, 10), { key: "rest", label: t("Everybody else", "其他客户"), value: rest }] }, { key: "plan", label: t("Plan", "产品"), items: by("plan", plans) }])
  }, [range, orders, locale])

  // The two largest charges of the week that did not go through, and a payment to give back: all three are rows of the table as well.
  const [first, second] = all.filter((order) => order.state === "failed" && order.day >= "2026-12-22").sort((a, b) => b.amount - a.amount), back = [...all].reverse().find((order) => order.plan === 0 && order.state === "paid" && order.customer === 1)
  const settle = (order: Order | undefined, state: State) => async () => {
    await wait(delay + 300)
    if (taskFails && tries.current++ === 0) throw new Error(t("The bank did not answer.", "银行没有响应。"))
    if (order) setChanged((old) => ({ ...old, [order.id]: state }))
  }
  const retry = (order: Order | undefined): DashboardTask[] => (order ? [{ id: order.id, tone: "danger", title: t(\`\${customer(order)}: charge failed\`, \`\${customer(order)}扣款失败\`), detail: t(\`\${plan(order)}, \`, \`\${plan(order)}，\`) + money(order.amount), action: { label: t("Charge again", "再扣一次"), run: settle(order, "paid") } }] : [])
  const word = t("Pneumonoultramicroscopicsilicovolcanoconiosis", "名字长得一行放不下".repeat(3))
  const todo: DashboardTask[] = !all.length
    ? [
        { id: "pay", title: t("Connect payments", "接上收款"), detail: t("Orders can come in from then on", "接上以后才能收到订单"), action: { label: t("Connect", "接上"), run: () => wait(600) } },
        { id: "site", title: t("Publish the first project", "发布第一个项目"), detail: t("Takes about a minute", "大约一分钟"), link: { label: t("New project", "新建项目"), href: "#/projects/new" } },
        { id: "team", title: t("Invite your team", "邀请同事"), detail: t("Three seats are free", "还有 3 个空位"), link: { label: t("Invite", "邀请"), href: "#/team" } },
      ]
    : idle ? [] : [
        ...retry(first),
        { id: "reef", tone: "danger", title: t("Reef app did not build", "礁石应用构建失败"), detail: t("11:40, out of disk space", "11:40，磁盘空间不足"), action: { label: t("Build again", "重新构建"), run: () => wait(900) } },
        { id: "cert", tone: "warning", title: t("Ferry certificate ends tomorrow", "渡轮官网的证书明天到期"), detail: t("Visitors would see a warning", "到期后访客会看到警告"), action: { label: t("Renew", "续期"), run: () => wait(700) } },
        ...(back ? [{ id: back.id, tone: "info" as const, title: t(\`\${customer(back)}: refund\`, \`\${customer(back)}申请退款\`), detail: t(\`\${plan(back)}, \`, \`\${plan(back)}，\`) + money(back.amount), action: { label: t("Refund", "退款"), run: settle(back, "refunded") } }] : []),
        { id: "migrate", tone: "info", title: t("Grace needs your approval", "周远在等你批准"), detail: t("Database migration, 14:02", "数据库迁移，14:02 起"), link: { label: t("Look at it", "去看看"), href: "#/runs" } },
        ...retry(second),
        ...(long ? Array.from({ length: 12 }, (_, i): DashboardTask => ({ id: \`w\${i}\`, title: \`\${word} \${i}\`, detail: word.repeat(3), action: { label: word.slice(0, 18), run: () => wait(400) } })) : []),
      ]
  const tasks = useAsyncData(() => load(todo), [])
  const ready = { ...tasks, data: tasks.data && todo.filter((task) => tasks.data!.some((one) => one.id === task.id)) }

  const metrics: DashboardMetric[] = [
    { key: "revenue", label: long ? word : t("Revenue", "收入"), goodWhen: "up", format: money },
    { key: "orders", label: t("Orders", "订单"), goodWhen: "up" },
    { key: "basket", label: t("Average order", "客单价"), goodWhen: "up", format: money, total: (cut) => (sum(cut.paid) ? sum(cut.revenue) / sum(cut.paid) : 0) },
    { key: "failed", label: t("Failed charges", "扣款失败"), goodWhen: "down" },
  ]
  const columns = React.useMemo((): DataGridColumn<Order>[] => [
    { id: "customer", header: t("Customer", "客户"), accessor: (order) => customers[order.customer]![zh ? 1 : 0], width: 140 },
    { accessor: "id", header: t("Order", "单号"), width: 88, cell: (id) => <span className="text-muted-foreground tabular-nums">{id}</span> },
    { accessor: "state", header: t("Status", "状态"), width: 112, cell: (state) => <StatusTag tone={states[state].tone}>{states[state][locale]}</StatusTag> },
    { id: "plan", header: t("Plan", "产品"), accessor: (order) => plans[order.plan]![zh ? 1 : 0], width: 88 },
    { id: "when", header: t("Time", "时间"), accessor: (order) => \`\${order.day} \${order.time}\`, width: 150, align: "end", cell: (_, order) => <span className="text-muted-foreground">{\`\${writeDay(order.day, locale)} \${order.time}\`}</span> },
    { accessor: "amount", header: t("Amount", "金额"), width: 84, cell: (amount, order) => <span className={order.state === "paid" ? "" : "text-muted-foreground"}>{money(amount)}</span> },
  ], [t, zh, locale, money])

  const day = (date: string) => writeDay(date, locale).replace("\\u2007", ""), span = ({ from, to }: DateRangeValue) => (from === to ? day(from) : t(\`\${day(from)} to \${day(to)}\`, \`\${day(from)}至\${day(to)}\`))
  const rowActions = React.useCallback((order: Order): DataGridRowAction[] => [
    order.state === "failed" ? { id: "again", label: t("Charge again", "再扣一次"), icon: <RotateCcwIcon />, onSelect: async () => { await wait(500); setChanged((old) => ({ ...old, [order.id]: "paid" })) } }
      : order.state === "open" ? { id: "remind", label: t("Send a reminder", "发提醒"), icon: <SendIcon />, onSelect: () => wait(500) }
      : { id: "back", label: t("Refund", "退款"), icon: <Undo2Icon />, disabled: order.state === "refunded", onSelect: async () => { await wait(500); setChanged((old) => ({ ...old, [order.id]: "refunded" })) } },
    { id: "bill", label: t("Open the bill", "看账单"), icon: <ReceiptIcon />, onSelect: missing },
  ], [t, missing])
  const bulkActions = (some: Order[] | "all"): DataGridBulkAction[] => {
    const failed = some === "all" ? [] : some.filter((order) => order.state === "failed")
    return [
      { id: "export", label: t("Export", "导出"), icon: <DownloadIcon />, keep: true, onSelect: () => wait(600), done: t("Exported", "已导出") },
      { id: "remind", label: t("Send reminders", "发提醒"), icon: <SendIcon />, onSelect: () => wait(600), done: t("Sent", "已发出") },
      ...(failed.length ? [{ id: "again", label: t(\`Charge \${failed.length} again\`, \`再扣 \${failed.length} 笔\`), icon: <RotateCcwIcon />, onSelect: async () => { await wait(600); setChanged((old) => ({ ...old, ...Object.fromEntries(failed.map((order) => [order.id, "paid" as const])) })) }, done: t("Charged", "已扣款") }] : []),
    ]
  }
  const [kind, key] = picked?.split(":") ?? []
  const named = (rows.data ?? []).filter((order) => (!stretch || (order.day >= stretch.from && order.day <= stretch.to)) && (!key || (key === "rest" ? !shares.data?.[0]?.items.some((item) => item.key === String(order.customer)) : String(order[kind as "plan" | "customer"]) === key)) && \`\${customer(order)} \${order.id} \${plan(order)}\`.toLowerCase().includes(query.trim().toLowerCase()))
  const seen = named.filter((order) => show === "all" || order.state === show)
  // The same numbers as the chart, written the same way: two roundings of one change look like two changes.
  const total = sum(figures.data?.values.revenue), was = sum(figures.data?.before?.revenue), share = was ? Math.abs((total - was) / was).toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 }) : ""
  const beforeLabel = days === 1 ? t("the day before", "前一天") : t(\`the \${days} days before\`, \`前 \${days} 天\`), pickedName = key && shares.data?.find((one) => one.key === kind)?.items.find((item) => item.key === key)?.label

  return (
    <Frame at="#/overview" width="full" {...(!all.length && { nav: navFor(t).filter((_, i) => i !== 1).map((group) => ({ ...group, items: group.items.map(({ badge: _, ...item }) => item) })), usage: null, actions: null })}>
      <PageDashboard<Order>
        title={t("Overview", "概览")}
        description={
          !all.length ? t("Three steps, and the first order can come in.", "还差三步，就能收到第一笔订单。")
          : !figures.data ? t("How business is going, and what needs you.", "生意怎么样，哪里要你管。")
          : t(\`\${money(total)} came in, \${share} \${total >= was ? "more" : "less"} than in \${beforeLabel}.\`, \`收入 \${money(total)}，比\${beforeLabel}\${total >= was ? "多" : "少"} \${share}。\`)
        }
        range={range}
        onRangeChange={setRange}
        rangeOptions={{ today: TODAY, min: "2026-09-30", max: TODAY, presets: [
          { label: t("Last 7 days", "最近 7 天"), range: () => ({ from: "2026-12-22", to: TODAY }) },
          { label: t("Last 30 days", "最近 30 天"), range: () => ({ from: "2026-11-29", to: TODAY }) },
          { label: t("This month", "本月"), range: () => ({ from: "2026-12-01", to: TODAY }) },
          { label: t("Last month", "上个月"), range: () => ({ from: "2026-11-01", to: "2026-11-30" }) },
        ] }}
        beforeLabel={all.length ? beforeLabel : undefined}
        compare={compare}
        onCompareChange={setCompare}
        metrics={metrics}
        figures={figures}
        onStretch={setStretch}
        tasks={ready}
        shares={shares}
        sharesTitle={t("Where it comes from", "收入来自")}
        sharesFormat={money}
        picked={picked}
        onPick={setPicked}
        empty={
          <div className="flex max-w-80 flex-col items-center gap-3 text-center">
            <p className="text-base font-semibold">{t("Your revenue will be drawn here", "收入会画在这里")}</p>
            <p className="text-pretty text-muted-foreground">{t("Connect payments, and the line begins with the first order. Until then you can look around with sample data.", "接上收款后，从第一笔订单开始有线。在那之前，可以先用示例数据看看。")}</p>
            <Button variant="outline" className="pointer-coarse:min-h-11" onClick={onSample}>{t("Show sample data", "看示例数据")}</Button>
          </div>
        }
        table={{
          title: stretch ? t(\`Orders, \${span(stretch)}\`, \`订单，\${span(stretch)}\`) : t("Orders", "订单"),
          note: rows.data && all.length ? t(\`\${money(sum(seen.filter((order) => order.state === "paid").map((order) => order.amount)))} paid\`, \`已付合计 \${money(sum(seen.filter((order) => order.state === "paid").map((order) => order.amount)))}\`) : undefined,
          rows: { ...rows, data: rows.data && seen, onRetry: () => { tries.current++; rows.onRetry() } },
          columns,
          rowKey: (order) => order.id,
          defaultSort: { column: "when", down: true },
          // The number is there for whoever needs it, under “View”.
          defaultLayout: { hidden: ["id"] },
          selectable: all.length > 0,
          bulkActions: all.length ? bulkActions : undefined,
          rowActions: all.length ? rowActions : undefined,
          empty: all.length ? t("No order fits. Take away a filter.", "没有符合的订单，去掉一个条件试试。") : t("Every order will be listed here, with its payment.", "每一笔订单和它的付款，都会列在这里。"),
          toolbar: all.length > 0 && (
            <div className="flex items-center gap-2">
              <SearchField label={t("Search orders", "搜订单")} placeholder={t("Customer, order or plan", "客户、单号或产品")} value={query} onValueChange={setQuery} className="max-w-60" />
              <Segmented size="sm" label={t("Status", "状态")} value={show} onValueChange={setShow} className="shrink-0 bg-foreground/5 @max-md:shrink" options={[{ value: "all", label: t("All", "全部") }, { value: "open", label: states.open[locale], count: rows.data && named.filter((order) => order.state === "open").length }, { value: "failed", label: states.failed[locale], count: rows.data && named.filter((order) => order.state === "failed").length }]} />
              {pickedName && <Button variant="ghost" size="sm" className="min-w-0 shrink font-normal pointer-coarse:min-h-11" aria-label={t(\`Only \${pickedName}, take away\`, \`只看\${pickedName}，去掉\`)} onClick={() => setPicked(null)}><span className="truncate">{t(\`Only \${pickedName}\`, \`只看\${pickedName}\`)}</span><XIcon aria-hidden /></Button>}
            </div>
          ),
        }}
      />
    </Frame>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ rows = "ready", delay = 260 }: { rows?: string; delay?: number }) {
  return <Overview key={\`\${rows}\${delay}\`} delay={delay} rowsFail={rows === "failed"} />
}

/** A new account, and what it will look like. */
function Fresh() {
  const [filled, fill] = React.useState(false)
  return filled ? <Overview key="filled" /> : <Overview orders={[]} onSample={() => fill(true)} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Overview />,
  month: () => <Overview start={{ from: "2026-11-29", to: TODAY }} />,
  day: () => <Overview start={{ from: TODAY, to: TODAY }} />,
  loading: () => <Overview delay={3_600_000} />,
  partial: () => <Overview rowsFail delay={80} />,
  failing: () => <Overview allFail delay={80} />,
  taskFails: () => <Overview taskFails delay={80} />,
  clear: () => <Overview idle />,
  worst: () => <Overview long start={{ from: "2026-09-30", to: TODAY }} />,
  empty: () => <Fresh />,
}
`;export{e as default};
