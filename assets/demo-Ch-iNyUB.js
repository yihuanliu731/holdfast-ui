const e=`import * as React from "react"
import { DownloadIcon, ListFilterIcon, PlusIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { Textarea } from "@/registry/base-nova/ui/textarea"
import { SearchField, type SearchFieldProps, type SearchQuery, type SearchToken } from "@/registry/base-nova/components/holdfast-ui/search-field"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
const later = (ms: number, fail?: string) => new Promise<void>((done, stop) => setTimeout(() => (fail === undefined ? done() : stop(new Error(fail))), ms))

interface Order { id: string; customer: string; city: string; part: "open" | "sent" }
function useOrders() {
  const zh = useLocale() === "zh"
  return React.useMemo((): Order[] => {
    const names = zh ? ["林记花店", "北岸咖啡", "小满书屋", "沿河五金", "三棵树民宿", "晴天烘焙", "青石茶舍", "远山单车"] : ["Alder Flowers", "North Shore Coffee", "Little Window Books", "Riverside Hardware", "Three Pines Inn", "Fair Weather Bakery", "Greystone Tea", "Far Hills Bikes"]
    const cities = zh ? ["厦门", "青岛", "成都", "苏州", "昆明"] : ["Bristol", "Leeds", "Cardiff", "York", "Dundee"]
    return Array.from({ length: 48 }, (_, i) => ({ id: \`\${10482 - i}\`, customer: names[(i * 5 + Math.floor(i / 8)) % 8]!, city: cities[(i * 7) % 5]!, part: i % 4 ? "sent" : "open" }))
  }, [zh])
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ width = 640, parts = true, wait = 350, rows = 6, className, ...props }: { width?: number; parts?: boolean; wait?: number; rows?: number } & Partial<SearchFieldProps>) {
  const t = useT(), orders = useOrders()
  const [shown, setShown] = React.useState(orders), [recent, setRecent] = React.useState([t("Alder", "林记"), "10476", t("Leeds", "青岛")])
  const kinds = [t("Customer", "客户"), t("City", "城市")]
  const offers = React.useMemo(() => [...new Set(orders.map(({ customer }) => customer))].map((label): SearchToken => ({ id: \`customer \${label}\`, field: kinds[0], label })).concat([...new Set(orders.map(({ city }) => city))].map((label) => ({ id: \`city \${label}\`, field: kinds[1], label }))), [orders]) // eslint-disable-line react-hooks/exhaustive-deps
  const search = async ({ text, tokens, scope }: SearchQuery, signal: AbortSignal) => {
    await later(wait)
    if (signal.aborted) return
    const has = (order: Order, word: string) => \`\${order.id} \${order.customer} \${order.city}\`.toLocaleLowerCase().includes(word.toLocaleLowerCase())
    const found = orders.filter((order) => (scope === "all" || !scope || order.part === scope) && has(order, text.trim()) && tokens.every(({ label }) => has(order, label)))
    setShown(found)
    return found.length
  }
  return (
    <div style={{ width }} className={cn("max-w-full rounded-xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-card", className)}>
      <div className="flex items-center gap-2 p-1 pb-2">
        <SearchField
          label={t("Search orders", "搜订单")} placeholder={t("Order number, customer or city", "订单号、客户或城市")} onSearch={search} recent={recent} onRecentChange={setRecent}
          suggest={(text) => offers.filter(({ label }) => label.toLocaleLowerCase().includes(text.toLocaleLowerCase())).slice(0, 5)}
          scopes={parts ? [{ value: "all", label: t("All orders", "全部订单"), count: orders.length }, { value: "open", label: t("To send", "待发货"), count: 12 }, { value: "sent", label: t("Sent", "已发货"), count: 36 }] : undefined}
          {...props}
        />
        <span className="ms-auto flex shrink-0 items-center gap-1">
          <Button variant="ghost" className="hover:bg-foreground/6"><ListFilterIcon />{t("Filter", "筛选")}</Button>
          <Button variant="ghost" className="hover:bg-foreground/6"><DownloadIcon />{t("Export", "导出")}</Button>
          <Button aria-label={t("New order", "新建订单")}><PlusIcon />{t("New", "新建")}</Button>
        </span>
      </div>
      <ul aria-label={t("Orders", "订单")} className="overflow-clip rounded-lg bg-card shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/5">
        {shown.slice(0, rows).map((order) => (
          <li key={order.id} className="flex h-10 items-center gap-4 border-b border-foreground/6 px-3 text-sm last:border-b-0">
            <span className="min-w-0 flex-1 truncate font-medium">{order.customer}</span>
            <span className="text-muted-foreground">{order.city}</span>
            <span className="text-muted-foreground tabular-nums">{order.id}</span>
          </li>
        ))}
        {!shown.length && <li className="px-3 py-8 text-center text-sm text-muted-foreground">{t("No order fits. Try fewer words or another part.", "没有符合的订单。少写几个字，或换个范围。")}</li>}
      </ul>
    </div>
  )
}

const long = "Donaudampfschifffahrtsgesellschaftskapitänsmützenfabrik"
function Worst() {
  const t = useT()
  const [many, setMany] = React.useState((): SearchToken[] => [[t("Customer", "客户"), t("Alder Flowers", "林记花店")], [t("City", "城市"), t("Bristol", "厦门")], [t("Payment", "付款"), t("Overdue", "已逾期")], [t("Tag", "标签"), long], [t("Month", "月份"), t("December", "十二月")], [t("From", "来自"), t("Shop window", "门店")], [t("Size", "大小"), "XL"], [t("Note", "备注"), t("Leave it with the neighbour on the second floor", "放在二楼邻居那里就行")]].map(([field, label], i) => ({ id: \`\${i}\`, field, label: label! })))
  const field = { placeholder: t("Order number, customer or city, and whatever else somebody may remember", "订单号、客户、城市，或者还记得的随便什么"), shortcut: null }
  const refuse = () => later(200, t("No connection. What you see is from 14:05.", "没有网络。现在看到的是 14:05 的内容。"))
  return (
    <div className="flex w-full flex-col items-stretch gap-16 pb-16">
      <div className="flex"><SearchField {...field} label={t("Search orders", "搜订单")} tokens={many} onTokensChange={setMany} defaultValue={t("tulips", "郁金香")} /></div>
      <div className="flex w-50 max-w-full gap-2"><SearchField {...field} label={t("Search the archive", "搜档案")} defaultValue={long} onSearch={() => later(200).then(() => 0)} scopes={["All", long, "Archive", "Trash"].map((label, i) => ({ value: label, label, count: i * 128430 }))} scope={long} /></div>
      <div className="flex w-50 max-w-full items-center gap-2"><SearchField {...field} label={t("Search customers", "搜客户")} onSearch={refuse} /><Button variant="outline">{t("Export everything", "全部导出")}</Button></div>
    </div>
  )
}

/** A narrow bar, with a note of everything that was asked for. */
function Bar({ wide = false, rtl = false, last = false, answer }: { wide?: boolean; rtl?: boolean; last?: boolean; answer?: (query: SearchQuery, signal: AbortSignal) => unknown }) {
  const [log, setLog] = React.useState<string[]>([]), [text, setText] = React.useState(""), [tokens, setTokens] = React.useState<SearchToken[]>([]), [recent, setRecent] = React.useState(["tea", "10476"]), [scope, setScope] = React.useState("all")
  const say = (what: string) => setLog((l) => [...l, what])
  const field = (
    <SearchField
      label="Search orders" placeholder="Order number, customer or city" value={text} onValueChange={(next) => { setText(next); say(\`text \${next || "-"}\`) }} tokens={tokens} onTokensChange={setTokens} recent={recent} onRecentChange={setRecent} scope={scope} onScopeChange={setScope}
      scopes={[{ value: "all", label: "All", count: 48 }, { value: "open", label: "To send", count: 12 }, { value: "sent", label: "Sent", count: 36 }]}
      suggest={(typed) => [{ id: "a", field: "Customer", label: "Alder Flowers" }, { id: "b", field: "City", label: "Bristol" }].filter(({ label }) => label.toLowerCase().includes(typed.toLowerCase()))}
      onSearch={async (query, signal) => {
        say(\`search \${[...query.tokens.map(({ label }) => label), query.text, query.scope].filter(Boolean).join("+")}\`)
        return answer?.(query, signal)
      }}
    />
  )
  return (
    <div dir={rtl ? "rtl" : undefined} className="flex w-full flex-col gap-24">
      <div data-testid="bar" className={cn("flex items-center gap-2", wide ? "w-full" : "w-72 max-w-full")}>
        {!last && field}
        <Button variant="outline" onClick={() => say("filter")}>Filter orders</Button>
        <Button variant="outline">Export</Button>
        {last && field}
      </div>
      <Textarea aria-label="Note" className="max-w-xs" />
      <output data-testid="log">{log.join(", ")}</output>
      <output data-testid="recent">{recent.join(", ")}</output>
      <output data-testid="tokens">{tokens.map(({ label }) => label).join(", ")}</output>
    </div>
  )
}
function Broken() {
  const broken = React.useRef(true)
  return <Bar wide answer={() => later(100, broken.current ? "No connection." : undefined).finally(() => { broken.current = false }).then(() => 3)} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  narrow: () => <Playground width={360} />,
  phone: () => <Playground dock="bottom" rows={12} />,
  bar: () => <Bar />,
  last: () => <Bar last />,
  rtl: () => <Bar rtl />,
  wide: () => <Bar wide />,
  broken: () => <Broken />,
  // The answer to the first letters takes longer than the one to the whole word.
  race: () => <Bar wide answer={({ text }) => later(text.length < 3 ? 900 : 100).then(() => text.length)} />,
}
`;export{e as default};
