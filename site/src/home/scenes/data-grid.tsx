import * as React from "react"
import { ArchiveIcon, DownloadIcon } from "lucide-react"
import { DataGrid, type DataGridColumn, type DataGridLayout, type DataGridSort } from "@/registry/base-nova/components/holdfast-ui/data-grid"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Pull, sort, tick, and act on many", "拖列、排序、勾一片一起办"]

interface Order { id: string; customer: string; items: number; amount: number }

export default function DataGridScene() {
  const t = useT()
  const [first] = React.useState((): Order[] => [
    { id: "1", customer: t("North Shore Coffee", "北岸咖啡"), items: 12, amount: 1840.5 }, { id: "2", customer: t("Alder Flowers", "林记花店"), items: 3, amount: 212 }, { id: "3", customer: t("Riverside Hardware", "沿河五金"), items: 27, amount: 3065.9 },
    { id: "4", customer: t("Little Window Books", "小满书屋"), items: 8, amount: 640 }, { id: "5", customer: t("Three Pines Inn", "三棵树民宿"), items: 5, amount: 1275.2 },
  ])
  const [columns] = React.useState((): DataGridColumn<Order>[] => [
    { accessor: "customer", header: t("Customer", "客户"), width: 126 },
    { accessor: "items", header: t("Items", "件数"), width: 70 },
    { accessor: "amount", header: t("Amount", "金额"), width: 96, cell: (amount) => amount.toLocaleString("en-US", { minimumFractionDigits: 2 }) },
  ])
  const [layout, setLayout] = React.useState<DataGridLayout>({})
  const [sort, setSort] = React.useState<DataGridSort>(null)
  const [selected, setSelected] = React.useState<string[]>([])
  return (
    <Scene className="flex size-full items-center justify-center px-5" play={async (s) => {
      await s.drag("[data-resize=customer]", { x: -34 }, 700, 150)
      await s.drag("[data-resize=customer]", { x: 26 }, 700, 350)
      await s.wait(300)
      await s.drag("th[data-col=amount] [data-cell]", { x: -104 }, 1000, 450)
      await s.wait(700)
      await s.press("th[data-col=amount] [data-cell]")
      await s.wait(700)
      await s.press("th[data-col=amount] [data-cell]")
      await s.wait(800)
      await s.drag("tbody tr:first-child [data-check]", { y: 86 }, 900, 100)
      await s.wait(1100)
      await s.press("[data-slot=selection-bar] [data-flow=export] button")
      await s.wait(3000)
      setLayout({}); setSort(null); setSelected([])
      await s.wait(900)
    }}>
      <DataGrid className="max-w-92 @2xl:max-w-170" label={t("Orders", "订单")} rows={first} columns={columns} rowKey={(row) => row.id} selectable layout={layout} onLayoutChange={setLayout} sort={sort} onSortChange={setSort} selected={selected} onSelectedChange={setSelected} bulkActions={(rows) => {
        const n = rows.length
        return [
          { id: "export", label: t("Export", "导出"), icon: <DownloadIcon />, doing: t(`Exporting ${n} orders`, `正在导出 ${n} 条`), done: t(`${n} orders exported`, `已导出 ${n} 条`), onSelect: () => new Promise((done) => setTimeout(done, 1200)) },
          { id: "archive", label: t("Archive", "归档"), icon: <ArchiveIcon />, onSelect: () => {} },
        ]
      }} />
    </Scene>
  )
}
