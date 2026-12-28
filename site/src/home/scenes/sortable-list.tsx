import * as React from "react"
import { SortableList } from "@/registry/base-nova/components/holdfast-ui/sortable-list"
import { Roll } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["The row in your hand tilts", "抓起来的那行会歪一点"]

export default function SortableListScene() {
  const t = useT()
  const names: Record<string, string> = {
    pay: t("Payment page", "付款页"), search: t("Search by order number", "按订单号搜索"), pdf: t("Invoice as a PDF", "发票导出 PDF"),
    stock: t("Alert when stock runs low", "库存不足提醒"), log: t("Who changed what", "修改记录"),
  }
  const first = ["pay", "search", "pdf", "stock", "log"]
  const [order, setOrder] = React.useState(first)
  return (
    <Scene className="flex size-full items-center justify-center px-8" play={async (s) => {
      await s.drag("[data-key=stock] [data-grip]", { x: 14, y: -128 }, 1300, 250)
      await s.wait(900)
      await s.drag("[data-key=pay] [data-grip]", { x: -8, y: 86 }, 900, 200)
      await s.wait(900)
      await s.drag("[data-key=log] [data-grip]", { x: 10, y: -176 }, 700, 150)
      await s.wait(1600)
      setOrder(first)
      await s.wait(900)
    }}>
      <SortableList className="max-w-80" label={t("Next up", "接下来做")} items={order} itemKey={(id) => id} itemLabel={(id) => names[id]!} onReorder={setOrder}>
        {(id, { index }) => (
          <div className="flex items-center gap-3">
            <span className="min-w-0 flex-1 truncate font-medium">{names[id]}</span>
            <span className="text-xs text-muted-foreground tabular-nums"><Roll text={String(index + 1)} /></span>
          </div>
        )}
      </SortableList>
    </Scene>
  )
}
