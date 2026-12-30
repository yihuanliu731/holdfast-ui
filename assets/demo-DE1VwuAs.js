const e=`import * as React from "react"
import { BuildingIcon, PackageIcon, PlusIcon, ReceiptTextIcon, UserPlusIcon } from "lucide-react"

import { AsyncButton, type AsyncButtonStatus } from "@/registry/base-nova/components/holdfast-ui/async-button"
import { MainAction, mainActionSpace } from "@/registry/base-nova/components/holdfast-ui/main-action"
import { toast, ToastStack } from "@/registry/base-nova/components/holdfast-ui/toast-stack"
import { Button } from "@/registry/base-nova/ui/button"
import { Input } from "@/registry/base-nova/ui/input"
import { Label } from "@/registry/base-nova/ui/label"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

interface Order { no: number; who: string; what: string; sum: string }
const orders: [string, string, string, string, string][] = [
  ["Lin's Flower Shop", "林记花店", "40 vases, clear glass", "透明玻璃花瓶 40 只", "¥1,280"],
  ["Harbour Books", "海港书屋", "Shelf lamps", "书架灯 6 盏", "¥834"],
  ["Osmanthus Tea House", "桂花茶馆", "Tea tins, small", "小号茶叶罐 120 个", "¥2,160"],
  ["Corner Bakery", "街角面包房", "Paper bags", "牛皮纸袋 1,000 只", "¥310"],
  ["Studio North", "北窗工作室", "Linen, 12 m", "亚麻布 12 米", "¥756"],
  ["Pine Lane Clinic", "松巷诊所", "Chairs for the waiting room", "候诊椅 8 把", "¥3,920"],
  ["Tidal Swimming Club", "潮汐游泳馆", "Lane ropes", "泳道绳 4 条", "¥1,540"],
]

function useOrders(count: number) {
  const t = useT()
  const [own, setOwn] = React.useState<Order[]>([])
  const list = [...own, ...Array.from({ length: count }, (_, i): Order => {
    const [en, zh, what, goods, sum] = orders[i % orders.length]!
    return { no: 2041 - i, who: t(en, zh), what: t(what, goods), sum }
  })]
  return { list, add: (who: string, what: string) => setOwn((old) => [{ no: 2042 + old.length, who, what, sum: "¥0" }, ...old]) }
}

function OrderForm({ close, onSave }: { close: () => void; onSave: (who: string, what: string) => void }) {
  const t = useT(), id = React.useId()
  const [who, setWho] = React.useState(""), [what, setWhat] = React.useState("")
  const [status, setStatus] = React.useState<AsyncButtonStatus>("idle")
  const save = async () => {
    if (status === "pending") return
    setStatus("pending")
    await pause(500)
    onSave(who || t("Walk-in customer", "到店客人"), what || t("To be filled in", "待填写"))
    close()
  }
  return (
    <form className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); void save() }}>
      <div className="flex flex-col gap-2"><Label htmlFor={\`\${id}-who\`}>{t("Customer", "客户")}</Label><Input id={\`\${id}-who\`} value={who} onChange={(event) => setWho(event.target.value)} placeholder={t("Name or phone number", "名字或电话")} className="pointer-coarse:h-11" /></div>
      <div className="flex flex-col gap-2"><Label htmlFor={\`\${id}-what\`}>{t("What they want", "要什么")}</Label><Input id={\`\${id}-what\`} value={what} onChange={(event) => setWhat(event.target.value)} placeholder={t("40 vases, clear glass", "透明玻璃花瓶 40 只")} className="pointer-coarse:h-11" /></div>
      <AsyncButton type="submit" status={status} className="self-end">{t("Create order", "建立订单")}</AsyncButton>
    </form>
  )
}

function List({ list }: { list: Order[] }) {
  return (
    <ul className="flex flex-col">
      {list.map(({ no, who, what, sum }) => (
        <li key={no} className="flex min-h-14 items-center gap-4 border-b border-foreground/6 px-1 py-2 last:border-0">
          <span className="flex min-w-0 flex-1 flex-col"><span className="truncate text-sm font-medium">{who}</span><span className="truncate text-xs text-muted-foreground">{what}</span></span>
          <span className="flex flex-col items-end"><span className="text-sm tabular-nums">{sum}</span><span className="text-xs text-muted-foreground tabular-nums">{no}</span></span>
        </li>
      ))}
    </ul>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ opens = "form", hidden = false, count = 12, float }: { opens?: string; hidden?: boolean; count?: number; float?: number }) {
  const t = useT(), { list, add } = useOrders(count)
  const items = [
    { id: "order", label: t("Order", "订单"), icon: <PackageIcon />, onSelect: () => add(t("New customer", "新客户"), t("To be filled in", "待填写")) },
    { id: "customer", label: t("Customer", "客户"), icon: <UserPlusIcon />, onSelect: () => {} },
    { id: "supplier", label: t("Supplier", "供货商"), icon: <BuildingIcon />, onSelect: () => {} },
    { id: "bill", label: t("Bill", "账单"), icon: <ReceiptTextIcon />, onSelect: () => {} },
  ]
  const more = opens === "form" ? { children: (close: () => void) => <OrderForm close={close} onSave={add} /> } : opens === "list" ? { items } : { onSelect: () => pause(900).then(() => add(t("New customer", "新客户"), t("To be filled in", "待填写"))) }
  return (
    <div className={\`flex w-full max-w-2xl flex-col gap-3 \${mainActionSpace}\`}>
      <div className="flex min-h-9 items-center gap-3">
        <h2 className="min-w-0 flex-1 truncate text-xl font-semibold">{t("Orders", "订单")}</h2>
        <MainAction key={opens} label={opens === "list" ? t("New", "新建") : t("New order", "新建订单")} icon={<PlusIcon />} hidden={hidden} floatBelow={float} {...more} />
      </div>
      <List list={list} />
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-center gap-3">
        <h2 className="min-w-0 flex-1 truncate text-xl font-semibold">{t("A title that is a good deal longer than the row it has to stand in", "一个比这一行还要长不少的标题，后面还有好多字没说完")}</h2>
        <MainAction label={t("New appointment for a returning customer", "给老客户新建一个上门预约")} icon={<PlusIcon />} className="sm:max-w-3/5">{() => <p>{t("Nothing to fill in yet.", "这里还没有要填的。")}</p>}</MainAction>
      </div>
      <p className="text-sm text-muted-foreground">{t("A page too short to scroll.", "一页放得下，不能滚动。")}</p>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
function Watched({ opens }: { opens: string }) {
  const t = useT(), { list, add } = useOrders(20)
  const [log, setLog] = React.useState<string[]>([]), [gone, setGone] = React.useState(false), [picked, setPicked] = React.useState(false)
  const note = (id: string) => setLog((old) => [...old, id])
  return (
    <div className={\`flex w-full max-w-2xl flex-col gap-3 \${mainActionSpace}\`}>
      <div className="flex min-h-9 items-center gap-3">
        <h2 className="min-w-0 flex-1 truncate text-xl font-semibold">Orders</h2>
        <MainAction
          label="New order" icon={<PlusIcon />} hidden={gone}
          {...(opens === "form" ? { children: (close: () => void) => <OrderForm close={close} onSave={(who, what) => { note(who); add(who, what) }} /> } : opens === "list" ? { items: ["Order", "Customer", "Supplier"].map((one) => ({ id: one, label: one, icon: <PackageIcon />, onSelect: () => note(one) })) } : { onSelect: () => { note("new"); return pause(300) } })}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className="pointer-coarse:h-11" onClick={() => setGone(!gone)}>Allowed</Button>
        <Button variant="outline" className="pointer-coarse:h-11" onClick={() => setTimeout(() => setGone(true), 300)}>Not for long</Button>
        <Button variant="outline" className="pointer-coarse:h-11" onClick={() => setPicked(!picked)}>Select</Button>
        <Button variant="outline" className="pointer-coarse:h-11" onClick={() => toast({ title: t("Order 2041 is on its way", "订单 2041 已发货"), description: t("Tidal Swimming Club, lane ropes", "潮汐游泳馆，泳道绳 4 条") })}>Say something</Button>
      </div>
      <output data-testid="log">{log.join(",")}</output>
      <List list={list} />
      {/* Stands for a selection bar that is up. */}
      <div data-slot="selection-bar" data-open={picked || undefined} className="pointer-events-none fixed inset-x-4 bottom-4 z-40 hidden h-13 items-center rounded-xl bg-secondary px-4 text-sm shadow-xl ring-1 ring-foreground/10 data-open:flex">3 selected</div>
      <ToastStack />
    </div>
  )
}

export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  form: () => <Watched opens="form" />,
  list: () => <Watched opens="list" />,
  plain: () => <Watched opens="nothing" />,
}
`;export{e as default};
