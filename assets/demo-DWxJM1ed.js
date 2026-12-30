const e=`import * as React from "react"
import { PlusIcon, SearchIcon } from "lucide-react"

import { changeNode, moveNodes, TreeView, type TreeNode, type TreeViewProps } from "@/registry/base-nova/components/holdfast-ui/tree-view"
import { Button } from "@/registry/base-nova/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/base-nova/ui/input-group"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const later = (ms: number, fail?: string) => new Promise<void>((done, stop) => setTimeout(() => (fail ? stop(new Error(fail)) : done()), ms))
const file = (id: string, name: string): TreeNode => ({ id, name })
const folder = (id: string, name: string, ...children: TreeNode[]): TreeNode => ({ id, name, children })
const count = (node: TreeNode): number => node.children?.reduce((sum, child) => sum + (child.children ? count(child) : 1), 0) ?? 0

function useFiles(): TreeNode[] {
  const t = useT()
  return [
    folder("orders", t("Orders", "订单"),
      folder("invoices", t("Invoices", "发票"), file("nov", t("Invoice November.pdf", "十一月发票.pdf")), file("dec", t("Invoice December.pdf", "十二月发票.pdf")), file("credit", t("Credit notes.xlsx", "红字发票.xlsx"))),
      folder("returns", t("Returns", "退货"), file("policy", t("Return policy.md", "退货规则.md")), file("photos", t("Damaged in transit.jpg", "运输破损.jpg"))),
      file("export", t("Orders 2026.csv", "2026 订单.csv"))),
    folder("contracts", t("Contracts", "合同"), file("courier", t("Courier agreement, signed.pdf", "快递合作协议（已签）.pdf")), file("rent", t("Warehouse rent.pdf", "仓库租约.pdf"))),
    { id: "archive", name: t("Archive", "归档"), lazy: true },
    file("notes", t("Meeting notes.md", "会议记录.md")),
  ]
}

/** Everything the tree can do, with the data kept here. */
function Files({ start, answer, ...props }: { start: TreeNode[]; answer?: () => Promise<void> } & Partial<TreeViewProps>) {
  const t = useT()
  const [items, setItems] = React.useState(start)
  return (
    <TreeView
      label={t("Files", "文件")}
      items={items}
      onMove={async (ids, to) => { await answer?.(); setItems((now) => moveNodes(now, ids, to)) }}
      onRename={async (node, name) => {
        await later(500, name.includes("/") ? t("A name cannot contain a slash.", "名字里不能有斜杠。") : undefined)
        setItems((now) => changeNode(now, node.id, { name }))
      }}
      onLoad={async (node) => {
        await later(900)
        setItems((now) => changeNode(now, node.id, { children: [file(\`\${node.id}-24\`, "2024.zip"), file(\`\${node.id}-25\`, "2025.zip")] }))
      }}
      {...props}
    />
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ multiple = true, counts = true }: { multiple?: boolean; counts?: boolean }) {
  const t = useT()
  const [query, setQuery] = React.useState("")
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <InputGroup>
        <InputGroupAddon><SearchIcon /></InputGroupAddon>
        <InputGroupInput className="pointer-coarse:min-h-11" aria-label={t("Search files", "搜索文件")} placeholder={t("Search files", "搜索文件")} value={query} onChange={(event) => setQuery(event.target.value)} />
      </InputGroup>
      <Files key={useLocale()} start={useFiles()} query={query} multiple={multiple} defaultOpen={["orders", "invoices"]} defaultSelected={["dec"]} detail={counts ? (node) => (node.children ? count(node) : null) : undefined} />
    </div>
  )
}

function Worst() {
  const t = useT()
  const deep = (level: number): TreeNode => folder(\`deep\${level}\`, \`\${t("Level", "第")} \${level}\${t("", " 层")}\`, ...(level < 8 ? [deep(level + 1), file(\`leaf\${level}\`, t("Beside it.txt", "旁边的文件.txt"))] : [file("bottom", t("The very last version of the annual report, corrected twice.docx", "年度报告的最后一版的最后一版，又改了两次.docx"))]))
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Files start={[deep(1), file("long", "Donaudampfschifffahrtsgesellschaftskapitänsmütze_final_v27.pdf"), folder("none", t("Nothing in here", "空文件夹"))]} defaultOpen={["none", ...Array.from({ length: 8 }, (_, i) => \`deep\${i + 1}\`)]} defaultSelected={["bottom"]} />
      <Files maxHeight={200} start={[folder("many", t("Two hundred photos", "两百张照片"), ...Array.from({ length: 200 }, (_, i) => file(\`p\${i}\`, \`IMG_\${1000 + i}.jpg\`)))]} defaultOpen={["many"]} />
    </div>
  )
}

const small = [
  folder("docs", "Docs", file("a", "Alpha.txt"), file("b", "Beta.txt"), folder("sub", "Sub", file("deep", "Deep.txt"))),
  folder("media", "Media", file("m", "Movie.mp4")),
  file("c", "Charlie.txt"),
]
const write = (nodes: TreeNode[]): string => nodes.map((node) => node.name.split(".")[0] + (node.children ? \`(\${write(node.children)})\` : "")).join(" ")

function Noted({ multiple }: { multiple?: boolean }) {
  const [items, setItems] = React.useState(small)
  const [selected, setSelected] = React.useState<string[]>([])
  const [calls, setCalls] = React.useState(0)
  return (
    <div className="flex w-full max-w-72 flex-col gap-3">
      <TreeView
        label="Files" items={items} multiple={multiple} selected={selected} onSelectedChange={setSelected} defaultOpen={["docs"]}
        onMove={(ids, to) => { setCalls((n) => n + 1); setItems((now) => moveNodes(now, ids, to)) }}
        onRename={async (node, name) => {
          setCalls((n) => n + 1)
          await later(200, name.includes("/") ? "A name cannot contain a slash." : undefined)
          setItems((now) => changeNode(now, node.id, { name }))
        }}
      />
      <output data-testid="tree">{write(items)}</output>
      <output data-testid="selected">{selected.join(",")}</output>
      <output data-testid="calls">{calls}</output>
    </div>
  )
}

function Loading() {
  const [items, setItems] = React.useState<TreeNode[]>([{ id: "far", name: "Far away", lazy: true }, file("near", "Near.txt")])
  const tries = React.useRef(0)
  return <TreeView className="max-w-72" label="Files" items={items} onLoad={async (node) => {
    await later(300, tries.current++ ? undefined : "The server did not answer.")
    setItems((now) => changeNode(now, node.id, { children: [file("one", "One.txt"), file("two", "Two.txt")] }))
  }} />
}

function Search() {
  const [query, setQuery] = React.useState("")
  return (
    <div className="flex w-full max-w-72 flex-col gap-3">
      <InputGroup><InputGroupInput className="pointer-coarse:min-h-11" aria-label="Search" value={query} onChange={(event) => setQuery(event.target.value)} /></InputGroup>
      <TreeView label="Files" items={small} query={query} />
    </div>
  )
}

function Refused() {
  const t = useT()
  return <Files className="max-w-xs" start={useFiles().slice(0, 1)} defaultOpen={["orders", "invoices"]} defaultSelected={["dec"]} answer={() => later(300, t("This invoice is booked. It cannot be moved any more.", "这张发票已经入账，不能再移动。"))} />
}

/** A tree that can be asked for again, with answers of every kind. */
function Fresh() {
  const start: TreeNode[] = [{ id: "far", name: "Far away", lazy: true }, folder("docs", "Docs", file("a", "Alpha.txt")), file("near", "Near.txt")]
  const [items, setItems] = React.useState(start)
  const [log, setLog] = React.useState<string[]>([])
  const [broken, setBroken] = React.useState(false)
  const say = (text: string) => setLog((l) => [...l, text])
  return (
    <div className="flex w-full max-w-72 flex-col gap-3">
      <TreeView
        label="Files" items={items} detail={(node) => (node.id === "near" ? <Button variant="ghost" size="icon-xs" className="pointer-coarse:size-11" aria-label="Share" onClick={() => say("shared")}><PlusIcon /></Button> : null)}
        onLoad={async (node) => { say("asked"); await later(200); setItems((now) => changeNode(now, node.id, { children: [file("one", "One.txt")] })) }}
        // Like a query that is only sent once somebody waits for it.
        onRename={(node, name) => { if (broken) throw new Error("Nobody may rename this."); return { then: (done: () => void) => { say("sent"); setTimeout(() => { setItems((now) => changeNode(now, node.id, { name })); done() }, 100) } } }}
        onMove={(ids, to) => { if (broken) throw new Error("Nobody may move this."); setItems((now) => moveNodes(now, ids, to)) }}
      />
      <Button variant="outline" onClick={() => setItems(start)}>Refresh</Button>
      <Button variant="outline" onClick={() => setBroken(true)}>Refuse at once</Button>
      <output data-testid="log">{log.join(",")}</output>
      <output data-testid="tree">{write(items)}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <Files start={[]} className="max-w-xs" />,
  refused: () => <Refused />,
  one: () => <Noted />,
  several: () => <Noted multiple />,
  loading: () => <Loading />,
  search: () => <Search />,
  fresh: () => <Fresh />,
  rtl: () => <div dir="rtl" className="w-full"><Noted /></div>,
}
`;export{e as default};
