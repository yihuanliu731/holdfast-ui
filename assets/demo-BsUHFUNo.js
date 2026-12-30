const e=`import * as React from "react"
import { BellIcon, CircleCheckIcon, CopyIcon, DownloadIcon, PencilIcon, PrinterIcon, Trash2Icon } from "lucide-react"

import { Dialog, DialogContent, DialogTitle } from "@/registry/base-nova/ui/dialog"
import { DataGrid, type DataGridBulkAction, type DataGridColumn, type DataGridRowAction } from "@/registry/base-nova/components/holdfast-ui/data-grid"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const later = (ms: number, fail?: string) => new Promise<void>((done, stop) => setTimeout(() => (fail ? stop(new Error(fail)) : done()), ms))

interface Order { id: string; customer: string; city: string; state: "paid" | "open" | "late"; items: number; amount: number; placed: Date }

function useOrders(count: number) {
  const zh = useLocale() === "zh"
  return React.useMemo(() => {
    const names = zh ? ["林记花店", "北岸咖啡", "小满书屋", "沿河五金", "三棵树民宿", "晴天烘焙", "青石茶舍", "远山单车"] : ["Alder Flowers", "North Shore Coffee", "Little Window Books", "Riverside Hardware", "Three Pines Inn", "Fair Weather Bakery", "Greystone Tea", "Far Hills Bikes"]
    const cities = zh ? ["厦门", "青岛", "成都", "苏州", "昆明"] : ["Bristol", "Leeds", "Cardiff", "York", "Dundee"]
    return Array.from({ length: count }, (_, i): Order => ({
      id: \`\${10482 - i}\`, customer: names[(i * 5 + Math.floor(i / 8)) % 8]!, city: cities[(i * 7) % 5]!, state: (["paid", "paid", "open", "paid", "late"] as const)[(i * 3) % 5]!,
      items: ((i * 11) % 23) + 1, amount: Math.round((((i * 7919) % 24000) + 1800) * 1.37) / 10, placed: new Date(2026, 11, 22 - Math.floor(i / 5)),
    }))
  }, [zh, count])
}

function useColumns(save: (id: string, change: Partial<Order>) => Promise<void> | void) {
  const t = useT()
  const zh = useLocale() === "zh"
  return React.useMemo((): DataGridColumn<Order>[] => {
    const states = { paid: [zh ? "已付款" : "Paid", "bg-success-vivid"], open: [zh ? "待付款" : "Open", "bg-foreground/25"], late: [zh ? "已逾期" : "Overdue", "bg-warning-vivid"] } as const
    return [
      { accessor: "customer", header: t("Customer", "客户"), width: 180, onEdit: (customer, { id }) => save(id, { customer }), parse: (text) => { if (!text.trim()) throw new Error(t("A customer needs a name.", "客户名不能空着。")); return text.trim() } },
      { accessor: "id", header: t("Order", "订单号"), width: 100, cell: (id) => <span className="text-muted-foreground tabular-nums">{id}</span> },
      { accessor: "state", header: t("Payment", "付款"), width: 120, cell: (state) => <span className="flex items-center gap-2"><span aria-hidden className={\`size-1.5 rounded-full \${states[state][1]}\`} />{states[state][0]}</span> },
      { accessor: "city", header: t("City", "城市"), width: 110 },
      { accessor: "items", header: t("Items", "件数"), width: 90 },
      { accessor: "amount", header: t("Amount", "金额"), width: 130, cell: (amount) => amount.toLocaleString("en-US", { minimumFractionDigits: 2 }), onEdit: (amount, { id }) => { if (amount === null) throw new Error(t("An order needs an amount.", "订单要有金额。")); return save(id, { amount }) } },
      { id: "each", header: t("Per item", "每件"), width: 110, accessor: (row) => Math.round((row.amount / row.items) * 100) / 100, cell: (each) => Number(each).toFixed(2) },
      { accessor: "placed", header: t("Placed on", "下单日期"), width: 130, cell: (placed) => <span className="tabular-nums">{placed.toLocaleDateString(zh ? "zh-CN" : "en-GB")}</span> },
    ]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zh, save])
}

/** What can be done with the selected orders. \`all\` is how many there are when everything was chosen. */
function useBulk(change: (ids: string[] | "all", change: Partial<Order> | null) => void, all: number) {
  const t = useT()
  return (rows: Order[] | "all"): DataGridBulkAction[] => {
    const n = rows === "all" ? all : rows.length, ids = rows === "all" ? rows : rows.map(({ id }) => id), some = t(n === 1 ? "1 order" : \`\${n.toLocaleString("en-US")} orders\`, \`\${n.toLocaleString("en-US")} 条\`)
    return [
      { id: "export", label: t("Export", "导出"), icon: <DownloadIcon />, keep: true, doing: t(\`Exporting \${some}\`, \`正在导出 \${some}\`), done: t(\`\${some} exported\`, \`已导出 \${some}\`), onSelect: () => later(1100) },
      { id: "paid", label: t("Mark as paid", "标为已付"), icon: <CircleCheckIcon />, doing: t(\`Marking \${some}\`, \`正在更新 \${some}\`), done: t(\`\${some} marked as paid\`, \`已把 \${some}标为已付\`), onSelect: () => later(900).then(() => change(ids, { state: "paid" })) },
      { id: "delete", label: t("Delete", "删除"), icon: <Trash2Icon />, danger: true, confirm: t(\`Delete \${some}?\`, \`删除 \${some}？\`), doing: t(\`Deleting \${some}\`, \`正在删除 \${some}\`), done: t(\`\${some} deleted\`, \`已删除 \${some}\`), onSelect: () => later(900).then(() => change(ids, null)) },
    ]
  }
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ rows = "1000", density = "normal", freeze = true, selectable = true, details = true, actions = true }: { rows?: string; density?: "normal" | "compact"; freeze?: boolean; selectable?: boolean; details?: boolean; actions?: boolean }) {
  const t = useT()
  const start = useOrders(Number(rows))
  const [changes, setChanges] = React.useState<Record<string, Partial<Order> | null>>({})
  const orders = React.useMemo(() => start.flatMap((order) => (changes[order.id] === null ? [] : changes[order.id] ? { ...order, ...changes[order.id] } : order)), [start, changes])
  const words = t("An amount cannot be below zero.", "金额不能小于零。")
  const save = React.useCallback(async (id: string, change: Partial<Order>) => {
    await later(700, change.amount !== undefined && change.amount < 0 ? words : undefined)
    setChanges((now) => ({ ...now, [id]: { ...now[id], ...change } }))
  }, [words])
  const columns = useColumns(save)
  const bulk = useBulk((ids, change) => setChanges((now) => ({ ...now, ...Object.fromEntries((ids === "all" ? orders.map(({ id }) => id) : ids).map((id) => [id, change && { ...now[id], ...change }])) })), orders.length)
  const remind = t("Send a reminder", "发提醒"), print = t("Print the packing slip", "打印发货单")
  const rowActions = React.useCallback((): DataGridRowAction[] => [
    { id: "remind", label: remind, icon: <BellIcon />, onSelect: () => later(900) },
    { id: "print", label: print, icon: <PrinterIcon />, onSelect: () => later(600) },
  ], [remind, print])
  return (
    <DataGrid
      key={density}
      rowActions={actions ? rowActions : undefined}
      bulkActions={actions && selectable ? bulk : undefined}
      label={t("Orders", "订单")}
      rows={orders}
      columns={columns}
      rowKey={(order) => order.id}
      selectable={selectable}
      freeze={freeze}
      defaultLayout={{ density }}
      maxHeight={400}
      expand={details ? (order) => (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 px-3 py-3 text-xs sm:ml-20 sm:grid-cols-4">
          {[[t("Order", "订单号"), order.id], [t("City", "城市"), order.city], [t("Items", "件数"), String(order.items)], [t("Shipping", "配送"), order.state === "paid" ? t("Packed, leaves tomorrow", "已打包，明天发出") : t("Waits for the payment", "等付款")]].map(([name, value]) => (
            <div key={name} className="flex min-w-0 flex-col"><dt className="text-muted-foreground">{name}</dt><dd className="font-medium tabular-nums">{value}</dd></div>
          ))}
        </dl>
      ) : undefined}
    />
  )
}

/** The first fifty of many orders: more than two actions for a row, and the question whether all are meant. */
function FirstPage({ selected = 0, compact = false }: { selected?: number; compact?: boolean }) {
  const t = useT()
  const [orders, setOrders] = React.useState(useOrders(50))
  const columns = useColumns(() => {}), total = 1234 + orders.length
  const bulk = useBulk((ids, change) => setOrders((now) => now.flatMap((order) => (ids !== "all" && !ids.includes(order.id) ? order : change ? { ...order, ...change } : []))), total)
  const words = [t("Edit", "修改"), t("Duplicate", "复制一份"), t("Print the packing slip", "打印发货单"), t("Delete", "删除")]
  return (
    <DataGrid
      label={t("Orders", "订单")} rows={orders} columns={columns.slice(0, 6)} rowKey={(order) => order.id} selectable maxHeight={360} total={total} defaultSelected={orders.slice(0, selected).map(({ id }) => id)} defaultLayout={{ density: compact ? "compact" : "normal" }}
      bulkActions={bulk}
      rowActions={(order) => [
        { id: "delete", label: words[3]!, icon: <Trash2Icon />, danger: true, onSelect: () => later(500).then(() => setOrders((now) => now.filter(({ id }) => id !== order.id))) },
        { id: "edit", label: words[0]!, icon: <PencilIcon />, onSelect: () => {} }, { id: "copy", label: words[1]!, icon: <CopyIcon />, onSelect: () => {} }, { id: "print", label: words[2]!, icon: <PrinterIcon />, disabled: order.state === "late", onSelect: () => later(600) },
      ]}
    />
  )
}

function Worst() {
  const t = useT()
  const rows = React.useMemo(() => Array.from({ length: 1000 }, (_, i) => ({
    key: \`k\${i}\`,
    name: i === 1 ? "Donaudampfschifffahrtsgesellschaftskapitänsmütze" : i === 2 ? "" : \`\${1000 - i} \${t("Somebody with a rather long name who works here", "名字起得相当长的一位同事")}\`,
    note: i % 3 ? t("The longest note that anybody has ever put into one single cell, and nobody has read it", "有人在一个格子里写过的最长的备注，写完之后没有人看过") : null,
    ...Object.fromEntries(Array.from({ length: 8 }, (_, c) => [\`c\${c}\`, ((i + 1) * (c + 3) * 7919) % 1000003])),
  } as { key: string; name: string; note: string | null } & Record<\`c\${number}\`, number>)), []) // eslint-disable-line react-hooks/exhaustive-deps
  const columns = React.useMemo((): DataGridColumn<(typeof rows)[number]>[] => [
    { accessor: "name", header: t("A heading that is longer than its column", "一个比列还要宽的表头") },
    { accessor: "note", header: t("Note", "备注") },
    ...Array.from({ length: 8 }, (_, c): DataGridColumn<(typeof rows)[number]> => ({ id: \`c\${c}\`, accessor: (row) => row[\`c\${c}\`], header: \`Q\${(c % 4) + 1} \${2024 + Math.floor(c / 4)}\`, width: 110 })),
  ], []) // eslint-disable-line react-hooks/exhaustive-deps
  return <DataGrid label={t("Everything", "全部")} rows={rows} columns={columns} rowKey={(row) => row.key} selectable expand={(row) => <p className="px-4 py-3">{row.note ?? row.name}</p>} defaultSelected={rows.slice(0, 700).map((row) => row.key)} />
}

interface Fruit { id: string; name: string; kind: string; price: number; stock: number | null }
const fruit: Fruit[] = [
  { id: "a", name: "Apple", kind: "Pome", price: 3, stock: 12 }, { id: "b", name: "Banana", kind: "Berry", price: 1, stock: null }, { id: "c", name: "Cherry", kind: "Stone", price: 9, stock: 40 },
  { id: "d", name: "Damson", kind: "Stone", price: 5, stock: 7 }, { id: "e", name: "Elderberry", kind: "Berry", price: 7, stock: 21 },
]

/** A small table with a note of everything it reports. */
function Noted({ inside }: { inside?: (row: Fruit) => React.ReactNode }) {
  const [rows, setRows] = React.useState(fruit)
  const [selected, setSelected] = React.useState<string[]>([])
  const [layout, setLayout] = React.useState("")
  const [calls, setCalls] = React.useState(0)
  const columns = React.useMemo((): DataGridColumn<Fruit>[] => [
    { accessor: "name", header: "Name", width: 130 },
    { accessor: "kind", header: "Kind", width: 120 },
    { accessor: "price", header: "Price", width: 120, onEdit: async (price, row) => {
      setCalls((n) => n + 1)
      if (price === null) throw new Error("Everything has a price.")
      await later(250, price > 100 ? "Nobody would pay that." : undefined)
      setRows((now) => now.map((other) => (other.id === row.id ? { ...other, price } : other)))
    } },
    { accessor: "stock", header: "Stock", width: 120 },
  ], [])
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <DataGrid label="Fruit" rows={rows} columns={columns} rowKey={(row) => row.id} selectable selected={selected} onSelectedChange={setSelected} onLayoutChange={({ order, widths }) => setLayout(\`\${order?.join(" ") ?? ""} \${JSON.stringify(widths ?? {})}\`)} expand={(row) => inside?.(row) ?? <p className="p-3">More about {row.name}</p>} />
      <output data-testid="selected">{selected.join(",")}</output>
      <output data-testid="layout">{layout}</output>
      <output data-testid="calls">{calls}</output>
    </div>
  )
}

interface Part { id: string; name: string; stock: number | null; rank: number | null; note: string | null; owner: string }
/** Cells that are empty, answers of every kind, and a note of what arrives. */
function Kinds() {
  const [rows, setRows] = React.useState<Part[]>([{ id: "a", name: "Anchor", stock: null, rank: null, note: null, owner: "Ada" }, { id: "b", name: "Buoy", stock: 40, rank: null, note: "Blue", owner: "Bruno" }])
  const [log, setLog] = React.useState<string[]>([])
  const columns = React.useMemo((): DataGridColumn<Part>[] => {
    const keep = (row: Part, change: Partial<Part>) => {
      setLog((l) => [...l, JSON.stringify(Object.values(change)[0])])
      setRows((now) => now.map((other) => (other.id === row.id ? { ...other, ...change } : other)))
    }
    return [
      { accessor: "name", header: "Name", width: 130 },
      { accessor: "stock", header: "Stock", width: 120, onEdit: (stock, row) => keep(row, { stock }) },
      { accessor: "rank", header: "Rank", width: 120, type: "number", onEdit: (rank, row) => keep(row, { rank }) },
      // Like a query that is only sent once somebody waits for it.
      { accessor: "note", header: "Note", width: 120, onEdit: (note, row) => ({ then: (done: () => void) => { keep(row, { note }); setTimeout(done, 150) } }) },
      { accessor: "owner", header: "Owner", width: 120, onEdit: () => { throw new Error("That is decided elsewhere.") } },
    ]
  }, [])
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <DataGrid label="Parts" rows={rows} columns={columns} rowKey={(row) => row.id} />
      <output data-testid="log">{log.join(" ")}</output>
    </div>
  )
}

function Empty() {
  const t = useT()
  const columns = useColumns(() => {})
  return <DataGrid label={t("Orders", "订单")} rows={[]} columns={columns} rowKey={(order) => order.id} selectable empty={t("Orders appear here as soon as somebody buys something.", "有人下单后，订单会出现在这里。")} />
}

/** Rows and what can be done with them, one by one and together, with a note of everything that was asked for. */
function Working({ single = false, long = false }: { single?: boolean; long?: boolean }) {
  const [rows, setRows] = React.useState(() => (long ? Array.from({ length: 60 }, (_, i) => ({ ...fruit[i % fruit.length]!, id: \`n\${i}\` })) : fruit)), [log, setLog] = React.useState<string[]>([]), broken = React.useRef(true)
  const say = (text: string) => setLog((l) => [...l, text]), drop = (ids: string[]) => setRows((now) => now.filter(({ id }) => !ids.includes(id)))
  const columns: DataGridColumn<Fruit>[] = [{ accessor: "name", header: "Name", width: 130 }, { accessor: "kind", header: "Kind", width: 120 }, { accessor: "price", header: "Price", width: 100 }]
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <DataGrid
        label="Fruit" rows={rows} columns={columns} rowKey={(row) => row.id} selectable maxHeight={long ? 4000 : undefined} total={rows.length + 1279} onSelectAll={(all) => say(all ? "all" : "page")}
        rowActions={(row) => [
          { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, onSelect: async () => { say(\`delete \${row.id}\`); await later(200, row.id === "e" ? "Somebody else is eating it" : undefined); drop([row.id]) } },
          { id: "edit", label: "Edit", icon: <PencilIcon />, onSelect: () => say(\`edit \${row.id}\`) },
        ].slice(single ? 1 : 0)}
        bulkActions={(some) => {
          const ids = some === "all" ? ["all"] : some.map(({ id }) => id)
          return [
            { id: "export", label: "Export", keep: true, done: "Exported", onSelect: async () => { say(\`export \${ids}\`); await later(200) } },
            { id: "send", label: "Send", failed: (error) => (error as Error).message, onSelect: async () => { await later(200, broken.current ? "No connection. Nothing was sent." : undefined).finally(() => { broken.current = false }); say(\`send \${ids}\`) } },
            { id: "delete", label: "Delete", danger: true, confirm: true, done: "Deleted", onSelect: async () => { say(\`delete \${ids}\`); await later(200); drop(ids) } },
          ]
        }}
      />
      <output data-testid="log">{log.join(", ")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <Empty />,
  one: () => <Noted />,
  page: () => <FirstPage />,
  compact: () => <FirstPage selected={12} compact />,
  working: () => <Working />,
  single: () => <Working single />,
  long: () => <Working long />,
  kinds: () => <Kinds />,
  "working-rtl": () => <div dir="rtl" className="w-full"><Working /></div>,
  rtl: () => <div dir="rtl" className="w-full"><Noted /></div>,
  // A table in a dialog, and in its rows more tables, with the same columns and the same keys.
  dialog: () => (
    <Dialog defaultOpen>
      <DialogContent showCloseButton={false} className="sm:max-w-2xl">
        <DialogTitle>Stock</DialogTitle>
        <Noted inside={(row) => <div className="p-3"><DataGrid label={\`Kinds of \${row.name}\`} rows={fruit.slice(0, 2)} columns={[{ accessor: "name", header: "Name", width: 100 }, { accessor: "price", header: "Price", width: 100, onEdit: () => {} }]} rowKey={(one) => one.id} selectable /></div>} />
      </DialogContent>
    </Dialog>
  ),
}
`;export{e as default};
