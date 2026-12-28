import * as React from "react"
import { moveNodes, TreeView, type TreeNode } from "@/registry/base-nova/components/holdfast-ui/tree-view"
import { Roll } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Folders open under a waiting file", "文件停在文件夹上就打开"]

export default function TreeViewScene() {
  const t = useT()
  const first: TreeNode[] = [
    { id: "orders", name: t("Orders", "订单"), children: [{ id: "csv", name: t("Orders 2026.csv", "2026 订单.csv") }, { id: "returns", name: t("Return policy.md", "退货规则.md") }, { id: "damage", name: t("Damaged in transit.jpg", "运输破损.jpg") }] },
    { id: "invoices", name: t("Invoices", "发票"), children: [{ id: "oct", name: t("October.pdf", "十月.pdf") }, { id: "nov", name: t("November.pdf", "十一月.pdf") }] },
    { id: "contracts", name: t("Contracts", "合同"), children: [{ id: "rent", name: t("Warehouse rent.pdf", "仓库租约.pdf") }] },
    { id: "dec", name: t("December.pdf", "十二月.pdf") },
  ]
  const [items, setItems] = React.useState(first)
  const [open, setOpen] = React.useState<string[]>([])
  const [selected, setSelected] = React.useState(["dec"])
  return (
    <Scene className="flex size-full items-start justify-center px-8 pt-5" play={async (s) => {
      await s.press("[data-row=orders]")
      await s.wait(500)
      await s.press("[data-row=returns]")
      await s.wait(500)
      // Held over a closed folder, until it opens.
      await s.drag("[data-row=dec]", { y: -66 }, 800, 1250)
      await s.wait(700)
      await s.drag("[data-row=returns]", { x: -20, y: 46 }, 900, 500)
      await s.wait(1700)
      setItems(first); setOpen([]); setSelected(["dec"])
      await s.wait(900)
    }}>
      <TreeView className="max-w-80" label={t("Files", "文件")} items={items} open={open} onOpenChange={setOpen} selected={selected} onSelectedChange={setSelected} detail={(node) => node.children && <Roll text={String(node.children.length)} />} onMove={(ids, to) => setItems((now) => moveNodes(now, ids, to))} />
    </Scene>
  )
}
