const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { Input } from "@/registry/base-nova/ui/input"
import { SortableGroup, SortableList, type SortableListProps } from "@/registry/base-nova/components/holdfast-ui/sortable-list"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

interface Task { id: string; name: string; who: string; hours: number }

function useTasks(): Task[] {
  const t = useT()
  return [
    { id: "brief", name: t("Agree on the brief", "定下需求说明"), who: "LM", hours: 2 },
    { id: "import", name: t("Import last year’s orders", "导入去年的订单"), who: "RO", hours: 6 },
    { id: "refund", name: t("Refunds in two currencies", "支持两种货币退款"), who: "JT", hours: 12 },
    { id: "invoice", name: t("Invoice as a PDF", "发票导出成 PDF"), who: "LM", hours: 4 },
    { id: "search", name: t("Search by order number", "按订单号搜索"), who: "AK", hours: 3 },
    { id: "alerts", name: t("Alert when stock runs low", "库存不足时提醒"), who: "RO", hours: 5 },
  ]
}

function TaskRow({ task }: { task: Task }) {
  const t = useT()
  return (
    <div className="flex items-center gap-3">
      <span className="min-w-0 flex-1 truncate font-medium">{task.name}</span>
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{task.hours} {t("h", "小时")}</span>
      <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground/7 text-xs font-medium text-muted-foreground">{task.who[0]}</span>
    </div>
  )
}

const later = (ms: number, fail?: string) => new Promise<void>((done, stop) => setTimeout(() => (fail ? stop(new Error(fail)) : done()), ms))
const common = { itemKey: (task: Task) => task.id, itemLabel: (task: Task) => task.name, children: (task: Task) => <TaskRow task={task} /> } satisfies Partial<SortableListProps<Task>>

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ lists = "one", pinned = true, fail = false }: { lists?: string; pinned?: boolean; fail?: boolean }) {
  const t = useT()
  const tasks = useTasks()
  const [order, setOrder] = React.useState({ now: tasks.map((task) => task.id), next: [] as string[] })
  const [split, setSplit] = React.useState({ now: ["brief", "import", "refund"], next: ["invoice", "search", "alerts"] })
  const read = (ids: string[]) => ids.map((id) => tasks.find((task) => task.id === id)!)
  const ids = (items: Task[]) => items.map((task) => task.id)
  const save = async (keep: () => void) => {
    if (fail) await later(900, t("You can look at this list, but not change it.", "你可以查看这个列表，但不能改它。"))
    keep()
  }
  const locked = pinned ? (task: Task) => task.id === "brief" : undefined
  if (lists === "two") return (
    <div className="grid w-full max-w-2xl items-start gap-4 sm:grid-cols-2">
      <SortableGroup lists={{ now: read(split.now), next: read(split.next) }} onReorder={(all) => fail ? save(() => {}) : setSplit({ now: ids(all.now!), next: ids(all.next!) })}>
        {(["now", "next"] as const).map((name) => (
          <section key={name} className="flex min-w-0 flex-col gap-2">
            <h2 className="flex justify-between px-1 text-sm font-medium">{name === "now" ? t("This week", "本周") : t("Later", "以后")}<span className="font-normal text-muted-foreground tabular-nums">{split[name].length}</span></h2>
            <SortableList list={name} label={name === "now" ? t("This week", "本周") : t("Later", "以后")} locked={locked} {...common} />
          </section>
        ))}
      </SortableGroup>
    </div>
  )
  return <SortableList className="max-w-md" label={t("This week", "本周要做")} items={read(order.now)} locked={locked} onReorder={(items) => (fail ? save(() => {}) : setOrder({ now: ids(items), next: [] }))} {...common} />
}

function Simple({ names, maxHeight }: { names: string[]; maxHeight?: number }) {
  const [items, setItems] = React.useState(names)
  return (
    <SortableList
      maxHeight={maxHeight}
      label="Steps"
      items={items}
      itemKey={(name) => name}
      itemLabel={(name) => name}
      onReorder={setItems}
    >
      {(name) => <span className="block break-words">{name}</span>}
    </SortableList>
  )
}

function Worst() {
  const t = useT()
  const long = [
    t("The longest name that anybody has ever given to one single step, written out in full because nobody wanted to shorten it", "有人给一个步骤起过的最长最长最长的名字，因为谁都不想缩短它，所以就这样一字不差地全部写了出来"),
    "Donaudampfschifffahrtsgesellschaftskapitänsmütze_final_v27_(copy).pdf",
    t("Short", "短"),
  ]
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Simple names={long} />
      <Simple maxHeight={288} names={Array.from({ length: 200 }, (_, i) => \`\${t("Step", "步骤")} \${i + 1}\`)} />
    </div>
  )
}

function Two({ empty = false }) {
  const [lists, setLists] = React.useState<Record<string, string[]>>(empty ? { todo: ["A", "B"], done: [] } : { todo: ["A", "B", "C"], done: ["D", "E"] })
  return (
    <div className="grid w-full max-w-lg grid-cols-2 items-start gap-4">
      <SortableGroup lists={lists} onReorder={setLists}>
        {["todo", "done"].map((name) => <SortableList<string> key={name} list={name} label={name === "todo" ? "To do" : "Done"} itemKey={(item) => item} itemLabel={(item) => item}>{(item) => item}</SortableList>)}
      </SortableGroup>
      <output data-testid="lists">{\`\${lists.todo!.join("")}|\${lists.done!.join("")}\`}</output>
    </div>
  )
}

/** One list with a note of everything it reports. */
function Noted({ pinned, answer }: { pinned?: string; answer?: () => Promise<void> }) {
  const [items, setItems] = React.useState(["A", "B", "C", "D", "E"])
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <SortableList label="Steps" items={items} itemKey={(item) => item} itemLabel={(item) => item} locked={(item) => item === pinned} onReorder={async (next, move) => {
        setLog((l) => [...l, \`\${move.key}\${move.from.index}\${move.to.index}\`])
        if (answer) await answer()
        setItems(next)
      }}>{(item) => item}</SortableList>
      <output data-testid="order">{items.join("")}</output>
      <output data-testid="calls">{log.join(",")}</output>
    </div>
  )
}

/** While something is being moved, others come and go. The buttons are pressed from outside, so the focus stays where it is. */
function Live() {
  const [items, setItems] = React.useState(["one", "two", "three"])
  const [log, setLog] = React.useState<string[]>([])
  const [answer, setAnswer] = React.useState("keep")
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <SortableList label="Steps" items={items} itemKey={(item) => item} itemLabel={(item) => item} onReorder={(next) => {
        if (answer === "break") throw new Error("Nobody is allowed to do that.")
        if (answer === "keep") return setItems(next)
        // Like a query that is only sent once somebody waits for it.
        return { then: (done: () => void) => { setLog((l) => [...l, "sent"]); setTimeout(() => { setItems(next); done() }, 200) } }
      }}>{(item) => item}</SortableList>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setItems((now) => [...now, "last"])}>Add last</Button>
        <Button variant="outline" onClick={() => setItems((now) => ["first", ...now])}>Add first</Button>
        <Button variant="outline" onClick={() => setItems((now) => now.filter((item) => item !== "one"))}>Take one away</Button>
        <Button variant="outline" onClick={() => setAnswer("lazy")}>Answer later</Button>
        <Button variant="outline" onClick={() => setAnswer("break")}>Refuse at once</Button>
      </div>
      <Input className="pointer-coarse:min-h-11" aria-label="Note" />
      <output data-testid="order">{items.join(" ")}</output>
      <output data-testid="calls">{log.join(",")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <Two empty />,
  one: () => <Noted />,
  pinned: () => <Noted pinned="A" />,
  failing: () => <Noted answer={() => later(400, "The server said no.")} />,
  two: () => <Two />,
  live: () => <Live />,
  rtl: () => <div dir="rtl" className="w-full"><Two /></div>,
}
`;export{e as default};
