import * as React from "react"
import { Button } from "@/components/ui/button"
import { TrendChart } from "@/registry/base-nova/components/holdfast-ui/trend-chart"
import { Glide } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Mark a stretch to see the change", "按住能圈出一段看涨跌"]

const dates = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2026, 10, 1 + i - 6)).toISOString().slice(0, 10))
const visits = dates.map((_, i) => Math.round(3100 + i * 14 + Math.sin(i * 0.9) * 210 + Math.sin(i * 0.31 + 1) * 260 + 1900 * Math.exp(-(((i - 38) / 4) ** 2))))

export default function TrendChartScene() {
  const t = useT()
  const [range, setRange] = React.useState(30)
  return (
    <Scene className="flex size-full items-center justify-center px-5" play={async (s) => {
      await s.hover("[data-slot=trend-plot]", { x: -120 }, 1500)
      await s.hover("[data-slot=trend-plot]", { x: 110 }, 1100)
      await s.wait(300)
      await s.drag("[data-slot=trend-plot]", { x: -105 }, 1200, 200)
      await s.wait(1500)
      await s.press("[data-range='60']")
      await s.wait(1300)
      await s.press("[data-range='30']")
      await s.wait(1000)
      // A press beside it lets the stretch go.
      await s.hold("[data-slot=trend-plot]", 60)
      await s.wait(500)
    }}>
      <div className="w-full max-w-100 @2xl:max-w-170">
        <TrendChart
          label={t("Visits to the shop", "店铺访问量")}
          dates={dates.slice(-range)}
          lines={[{ key: "visits", label: t("Visits", "访问"), values: visits.slice(-range) }]}
          height={170}
          actions={
            <div className="relative isolate flex">
              <Glide to="[aria-pressed=true]" className="rounded-md bg-card shadow-sm ring-1 ring-foreground/8 dark:bg-foreground/12" />
              {[30, 60].map((n) => <Button key={n} data-range={n} variant="ghost" size="sm" aria-pressed={range === n} onClick={() => setRange(n)} className="text-muted-foreground hover:bg-transparent aria-pressed:text-foreground dark:hover:bg-transparent">{t(`${n} days`, `${n} 天`)}</Button>)}
            </div>
          }
        />
      </div>
    </Scene>
  )
}
