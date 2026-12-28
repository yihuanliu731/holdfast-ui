import * as React from "react"
import { DownloadIcon, ListFilterIcon } from "lucide-react"
import { SearchField, type SearchToken } from "@/registry/base-nova/components/holdfast-ui/search-field"
import { Button } from "@/components/ui/button"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["Opens from its icon, over the rest", "从图标里长开，盖住旁边"]

export default function SearchFieldScene() {
  const t = useT()
  const [round, setRound] = React.useState(0), [text, setText] = React.useState(""), [tokens, setTokens] = React.useState<SearchToken[]>([])
  const orders = [[t("Alder Flowers", "林记花店"), "10482"], [t("North Shore Coffee", "北岸咖啡"), "10481"], [t("Little Window Books", "小满书屋"), "10480"], [t("Alder Flowers", "林记花店"), "10474"], [t("Riverside Hardware", "沿河五金"), "10473"]] as const
  const word = t("Alder", "林记"), shown = orders.filter(([name, id]) => `${name} ${id}`.includes(text) && tokens.every(({ label }) => label === name))
  return (
    <Scene className="flex size-full items-center justify-center px-5" play={async (s) => {
      await s.press("[data-slot=search-field] button")
      await s.wait(700)
      await s.type("", word, setText)
      await s.wait(900)
      setTokens([{ id: "a", field: t("Customer", "客户"), label: orders[0][0] }]); setText("")
      await s.wait(1800)
      await s.press("[data-slot=search-field] [data-token] [data-cross]")
      await s.wait(900)
      setText(""); setTokens([]); setRound((n) => n + 1)
      await s.wait(800)
    }}>
      <Round round={round}><div className="isolate w-full max-w-92 rounded-xl bg-secondary p-1 ring-1 ring-foreground/6">
        <div className="flex items-center gap-1 p-1 pb-2">
          <SearchField label={t("Search orders", "搜订单")} placeholder={t("Order number or customer", "订单号或客户")} value={text} onValueChange={setText} tokens={tokens} onTokensChange={setTokens} shortcut={null} />
          <Button variant="ghost"><ListFilterIcon />{t("Filter", "筛选")}</Button>
          <Button variant="ghost"><DownloadIcon />{t("Export", "导出")}</Button>
          <Button>{t("New order", "新建订单")}</Button>
        </div>
        <ul className="h-50 overflow-clip rounded-lg bg-card shadow-sm ring-1 ring-foreground/6">
          {shown.map(([name, id]) => <li key={id} className="flex h-10 items-center justify-between border-b border-foreground/6 px-3"><span className="font-medium">{name}</span><span className="text-muted-foreground tabular-nums">{id}</span></li>)}
        </ul>
      </div></Round>
    </Scene>
  )
}
