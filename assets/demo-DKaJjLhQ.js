const e=`import * as React from "react"
import { ArchiveIcon, CopyIcon, MoreHorizontalIcon, PencilIcon, PlusIcon, Share2Icon, Trash2Icon } from "lucide-react"

import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { PourMenu } from "@/registry/base-nova/components/holdfast-ui/pour-menu"
import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

function useData() {
  const t = useT()
  return {
    actions: [
      { id: "rename", label: t("Rename", "重命名"), icon: <PencilIcon />, hint: "F2" },
      { id: "copy", label: t("Make a copy", "复制一份"), icon: <CopyIcon /> },
      { id: "share", label: t("Share", "分享"), icon: <Share2Icon /> },
      { id: "archive", label: t("Archive", "归档"), icon: <ArchiveIcon />, disabled: true },
      { id: "delete", label: t("Delete", "删除"), icon: <Trash2Icon />, danger: true },
    ],
    ways: [
      { value: "standard", label: t("Standard", "标准快递"), detail: t("3 to 5 days, free", "3 到 5 天，免运费") },
      { value: "express", label: t("Express", "特快"), detail: t("Arrives tomorrow, ¥18", "明天到，18 元") },
      { value: "today", label: t("Same day", "当日达"), detail: t("Order before 11:00, ¥32", "11 点前下单，32 元") },
      { value: "pickup", label: t("Pick up", "到店自提"), detail: t("Closed today", "今天闭店"), disabled: true },
    ],
  }
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ side = "bottom", disabled = false }: { side?: "bottom" | "top"; disabled?: boolean }) {
  const t = useT()
  const { actions, ways } = useData()
  const [way, setWay] = React.useState("express")
  const [done, setDone] = React.useState("")
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-4">
      <div className="flex w-full flex-wrap items-center gap-3">
        <PourMenu label={t("Delivery", "配送方式")} options={ways} value={way} onValueChange={setWay} className="w-56" {...{ side, disabled }} />
        <PourMenu label={t("More", "更多")} items={actions} onSelect={(id) => setDone(actions.find((a) => a.id === id)!.label)} {...{ side, disabled }} />
        <PourMenu label={t("File actions", "文件操作")} icon={<MoreHorizontalIcon />} items={actions} onSelect={(id) => setDone(actions.find((a) => a.id === id)!.label)} {...{ side, disabled }} />
      </div>
      <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">{done && t(\`Last: \${done}\`, \`刚才：\${done}\`)}</p>
    </div>
  )
}

function Worst() {
  const t = useT()
  const many = Array.from({ length: 40 }, (_, i) => ({ value: String(i), label: t(\`Warehouse \${i + 1}\`, \`\${i + 1} 号仓库\`) }))
  const long = [
    { value: "a", label: t("Deliver to the neighbour on the third floor when nobody answers the door twice in a row", "连续两次敲门没有人应的话，就交给三楼的邻居代收，并在门上留一张写明时间的字条") },
    { value: "b", label: "Donaudampfschifffahrtsgesellschaftskapitaensmuetzenaufbewahrungsbehaelter" },
  ]
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <PourMenu label={t("Warehouse", "仓库")} options={many} defaultValue="17" />
      <PourMenu label={t("If nobody is home", "家里没人时")} options={long} defaultValue="a" className="w-full max-w-72" />
      <PourMenu label={t("More", "更多")} icon={<PlusIcon />} items={long.map((o) => ({ id: o.value, label: o.label, hint: "⌘⇧K" }))} className="w-8" />
      <PourMenu label={t("A button far wider than anything it holds", "一个比它装的东西宽得多的按钮")} items={[{ id: "a", label: t("Yes", "好") }]} className="w-full" />
      <div className="flex w-full justify-end">
        <PourMenu label={t("At the far edge", "贴着右边")} items={long.map((o) => ({ id: o.value, label: o.label }))} />
      </div>
      <PourMenu label={t("Not now", "暂不可用")} items={[]} disabled />
    </div>
  )
}

function Watched() {
  const [log, setLog] = React.useState<string[]>([])
  const { actions, ways } = useData()
  return (
    <div className="flex w-full max-w-80 flex-col items-start gap-3 pb-16">
      <PourMenu label="More" items={actions} onSelect={(id) => setLog((l) => [...l, id])} />
      <PourMenu label="Delivery" options={ways} name="way" onValueChange={(v) => setLog((l) => [...l, v])} className="w-56" />
      <Button variant="outline">Next</Button>
      <output data-testid="log">{log.join(",")}</output>
    </div>
  )
}

/** Near the lower edge of the window: it has to go up. */
function Low() {
  const { ways } = useData()
  return (
    <div className="flex h-[calc(100dvh-7rem)] w-full flex-col justify-end">
      <PourMenu label="Delivery" options={ways} defaultValue="standard" className="w-56" />
    </div>
  )
}

function InForm() {
  const { ways } = useData()
  const [sent, setSent] = React.useState("")
  return (
    <form className="flex w-full max-w-80 flex-col items-start" onSubmit={(e) => { e.preventDefault(); setSent(String(new FormData(e.currentTarget).get("way"))) }}>
      <FormRow label="Delivery" hint="You can change it until the parcel leaves." error="Choose how it should arrive." required>{(control) => <PourMenu {...control} options={ways} name="way" className="w-full" />}</FormRow>
      <Button type="submit">Send</Button>
      <output data-testid="sent">{sent}</output>
    </form>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <PourMenu label="Printer" options={[]} className="w-56" />,
  one: () => <Watched />,
  low: () => <Low />,
  form: () => <InForm />,
}
`;export{e as default};
