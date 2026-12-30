const t=`import * as React from "react"
import { DatabaseIcon, FileTextIcon, GlobeIcon, SearchIcon, SendIcon } from "lucide-react"

import { ToolCalls, type ToolCall } from "@/registry/base-nova/components/holdfast-ui/tool-call"
import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return React.useCallback((en: string, cn: string) => (zh ? cn : en), [zh])
}
type T = ReturnType<typeof useT>

/** The script of one run: when each tool starts and how long it takes, in ms from the beginning. */
const script = (t: T) => [
  { id: "search", tool: "web_search", icon: <SearchIcon />, at: 0, takes: 1600, now: t("Searching the web for courier rates", "正在网上查快递价格"), past: t("Searched the web for courier rates", "在网上查了快递价格"), input: { query: t("parcel rates 2 kg next day", "2 公斤 次日达 价格"), limit: 8 }, output: { results: 8, best: t("Northline, 11.20 per parcel", "北线，每件 11.20 元") } },
  { id: "orders", tool: "orders.query", icon: <DatabaseIcon />, at: 250, takes: 3400, now: t("Reading last month's orders", "正在读上个月的订单"), past: t("Read last month's orders", "读了上个月的订单"), input: { from: "2026-11-01", to: "2026-11-30", status: ["shipped", "returned"] }, output: { orders: 1284, parcels: 1391, average_kg: 1.7 } },
  { id: "sheet", tool: "sheet.read", icon: <FileTextIcon />, at: 1700, takes: 900, now: t("Opening the contract sheet", "正在打开合同价目表"), past: t("Opened the contract sheet", "打开了合同价目表"), input: { file: "rates-2026.xlsx", sheet: "Domestic" }, output: { rows: 42, expires: "2026-12-31" } },
  { id: "mail", tool: "mail.draft", icon: <SendIcon />, at: 3700, takes: 1400, now: t("Drafting the mail to the courier", "正在起草给快递公司的邮件"), past: t("Drafted the mail to the courier", "起草了给快递公司的邮件"), input: { to: "rates@example.com", subject: t("Renewal for 2027", "2027 年续约") }, output: t("Draft saved. It has not been sent.", "草稿已保存，还没有发出。") },
]

const BASE = 1_700_000_000_000

/** The run as it looks when it is over. The third call can be left broken. */
function finished(t: T, fail: boolean): ToolCall[] {
  return script(t).map(({ at, takes, now, past, output, ...call }) => {
    const broken = fail && call.id === "sheet"
    return { ...call, startedAt: BASE + at, endedAt: BASE + at + takes, state: broken ? "failed" : "done", summary: broken ? t("Could not open the contract sheet", "没能打开合同价目表") : past, ...(broken ? { error: t("The file is locked by another editor.", "文件正被别人编辑，锁住了。") } : { output }) }
  })
}

/** A run that happens while you watch: calls arrive, work and finish on the real clock. */
function useRun(t: T, fail: boolean) {
  const [calls, setCalls] = React.useState<ToolCall[]>(() => finished(t, fail))
  const [round, setRound] = React.useState(0)
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  const later = React.useCallback((ms: number, run: () => void) => void timers.current.push(setTimeout(run, ms)), [])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const replay = () => {
    timers.current.forEach(clearTimeout)
    setRound((n) => n + 1)
    setCalls([])
    for (const { at, takes, now, past, output, ...call } of script(t)) {
      later(at + 50, () => setCalls((all) => [...all, { ...call, summary: now, startedAt: Date.now(), state: "running" }]))
      later(at + takes + 50, () => setCalls((all) => all.map((c): ToolCall => (c.id !== call.id ? c : fail && c.id === "sheet" ? { ...c, state: "failed", endedAt: Date.now(), summary: t("Could not open the contract sheet", "没能打开合同价目表"), error: t("The file is locked by another editor.", "文件正被别人编辑，锁住了。") } : { ...c, state: "done", endedAt: Date.now(), summary: past, output }))))
    }
  }
  const retry = (id: string) => {
    const step = script(t).find((s) => s.id === id)!
    setCalls((all) => all.map((c): ToolCall => (c.id === id ? { ...c, state: "running", summary: step.now, startedAt: Math.max(Date.now(), (c.endedAt ?? 0) + 1), endedAt: undefined, error: undefined } : c)))
    return new Promise<void>((done) => later(900, () => {
      setCalls((all) => all.map((c): ToolCall => (c.id === id ? { ...c, state: "done", endedAt: Math.max(Date.now(), c.startedAt + 900), summary: step.past, output: step.output } : c)))
      done()
    }))
  }
  return { calls, round, replay, retry }
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ fail = true, maxHeight = 480 }: { fail?: boolean; maxHeight?: number }) {
  const t = useT()
  const { calls, round, replay, retry } = useRun(t, fail)
  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <Button variant="outline" onClick={replay}>{t("Run it again", "再跑一遍")}</Button>
      <ToolCalls key={round} calls={calls} onRetry={retry} maxHeight={maxHeight} defaultOpen={round ? undefined : true} />
    </div>
  )
}

/** Forty calls: one of 20 ms beside one of three minutes, all starting together, and names that never end. */
function many(t: T): ToolCall[] {
  const long = Array.from({ length: 2000 }, (_, i) => \`\${String(i + 1).padStart(4, "0")}  GET /v1/shipments/\${90000 + i} 200\`).join("\\n")
  const odd: ToolCall[] = [
    { id: "quick", tool: "cache.get", summary: t("Looked in the cache", "查了一下缓存"), startedAt: BASE, endedAt: BASE + 20, state: "done" },
    { id: "slow", tool: "warehouse_export_with_every_line_item_and_attachment_v2", summary: t("Exported every order of the year from the warehouse, with line items, returns, refunds and the scanned delivery notes that belong to them", "从仓库系统导出了今年的全部订单，连同明细、退货、退款，以及每一单对应的签收单扫描件，一张都没有漏掉"), startedAt: BASE, endedAt: BASE + 184_000, state: "done", output: long, input: { filter: { year: 2026, include: { returns: true, notes: ["scan", "photo"] } }, format: "csv" } },
    { id: "word", tool: "fs", summary: "Donaudampfschifffahrtsgesellschaftskapitänsmützenaufbewahrungsschrank", startedAt: BASE, endedAt: BASE + 61_000, state: "failed", error: \`ENOENT: /var/data/exports/2026/12/\${"a-very-long-folder-name/".repeat(4)}orders.csv\` },
  ]
  return [...odd, ...Array.from({ length: 37 }, (_, i): ToolCall => ({ id: \`n\${i}\`, tool: "http.get", summary: t(\`Checked parcel \${i + 1}\`, \`核对了第 \${i + 1} 件包裹\`), startedAt: BASE + 4000 * i, endedAt: BASE + 4000 * i + 700 + (i % 5) * 900, state: "done" }))]
}

function Worst() {
  const t = useT()
  return <ToolCalls className="max-w-xl" calls={many(t)} onRetry={() => Promise.reject(new Error("offline"))} defaultOpen />
}

/** Buttons that move a run along, for the tests. */
function Driven() {
  const [calls, setCalls] = React.useState<ToolCall[]>(() => [{ id: "a", tool: "files.read", summary: "Reading the notes", startedAt: Date.now(), state: "running", input: { path: "notes.md" } }])
  const [tries, setTries] = React.useState(0)
  const settle = React.useRef<(ok: boolean) => void>(undefined)
  const end = (state: "done" | "failed") => setCalls((all) => all.map((c): ToolCall => (c.state === "running" ? { ...c, state, endedAt: c.startedAt + 1200, summary: state === "done" ? "Read the notes" : "Could not read the notes", ...(state === "failed" ? { error: "No such file." } : { output: { lines: 12 } }) } : c)))
  const retry = () => {
    setTries((n) => n + 1)
    return new Promise<void>((done, no) => {
      settle.current = (ok) => {
        if (!ok) return no(new Error("offline"))
        setCalls((all) => all.map((c): ToolCall => ({ ...c, state: "running", summary: "Reading the notes", startedAt: c.startedAt + 60_000, endedAt: undefined })))
        done()
      }
    })
  }
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => end("done")}>Finish</Button>
        <Button variant="outline" onClick={() => end("failed")}>Fail</Button>
        <Button variant="outline" onClick={() => settle.current?.(true)}>Accept retry</Button>
        <Button variant="outline" onClick={() => settle.current?.(false)}>Refuse retry</Button>
      </div>
      <ToolCalls calls={calls} onRetry={retry} />
      <output data-testid="tries">{tries}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <ToolCalls className="max-w-xl" calls={[]} />,
  driven: () => <Driven />,
  folded: () => <Folded />,
  icons: () => <ToolCalls className="max-w-xl" calls={[{ id: "g", tool: "browser.open", icon: <GlobeIcon />, summary: "Opened the status page", startedAt: BASE, endedAt: BASE + 800, state: "done" }]} />,
}

function Folded() {
  const t = useT()
  return <ToolCalls className="max-w-xl" calls={finished(t, false)} />
}
`;export{t as default};
