import * as React from "react"
import { NumberScrub } from "@/registry/base-nova/components/holdfast-ui/number-scrub"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Drag the name to change the number", "按住名字左右拖就能改数"]

export default function NumberScrubScene() {
  const t = useT()
  const zh = t("en", "zh") === "zh"
  const money = { style: "currency", currency: zh ? "CNY" : "USD", maximumFractionDigits: 0 } as const
  const [count, setCount] = React.useState<number | null>(12)
  const [price, setPrice] = React.useState<number | null>(980)
  return (
    <Scene className="flex size-full flex-col items-center justify-center gap-6 px-8 pb-8" play={async (s) => {
      await s.drag("[data-price] [data-scrub]", { x: 96 }, 1500, 450)
      await s.wait(700)
      await s.drag("[data-price] [data-scrub]", { x: -60 }, 1100, 450)
      await s.wait(600)
      for (let i = 0; i < 3; i++) await s.press("[data-count] button:last-of-type")
      await s.wait(1300)
      setCount(12); setPrice(980)
      await s.wait(1200)
    }}>
      <div className="flex flex-col items-center gap-1">
        <span className="text-muted-foreground">{t("Total", "合计")}</span>
        <span className="text-3xl font-semibold tabular-nums">{new Intl.NumberFormat(zh ? "zh-CN" : "en-US", money).format((count ?? 0) * (price ?? 0))}</span>
      </div>
      <div className="flex w-full max-w-64 flex-col gap-2">
        <NumberScrub data-count label={t("Chairs", "椅子")} unit={t("pcs", "把")} min={1} max={500} value={count} onValueChange={setCount} />
        <NumberScrub data-price label={t("Price", "单价")} min={0} max={9999} step={10} format={money} value={price} onValueChange={setPrice} />
      </div>
    </Scene>
  )
}
