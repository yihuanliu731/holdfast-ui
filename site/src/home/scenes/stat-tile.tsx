import * as React from "react"
import { StatRow, StatTile, type StatPoint } from "@/registry/base-nova/components/holdfast-ui/stat-tile"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Slide to a day to read it", "滑到哪天就报哪天的数"]

const days = (values: number[]): StatPoint[] => values.map((value, i) => ({ date: new Date(Date.UTC(2026, 11, 24 - values.length + i)).toISOString().slice(0, 10), value }))
const sales = days([31200, 32100, 30800, 33400, 35100, 34200, 36800, 41900, 47600, 44100, 39800, 38200, 39900, 41300, 40100, 42800, 44600, 43900, 46200, 48290])
const returns = days([2.1, 2.0, 2.3, 2.2, 2.1, 2.4, 2.2, 1.9, 1.6, 1.8, 2.5, 3.1, 3.6, 3.3, 2.9, 2.7, 2.8, 2.5, 2.6, 2.4])

export default function StatTileScene() {
  const t = useT()
  const box = React.useRef<HTMLDivElement>(null)
  return (
    <Scene className="flex size-full items-center justify-center px-5" play={async (s) => {
      await s.hover("[data-a] input + *", { x: -85 }, 2000)
      await s.wait(500)
      await s.hover("[data-a] input + *", { x: -30 }, 1200)
      await s.wait(700)
      box.current?.querySelector("[data-a] input")?.dispatchEvent(new PointerEvent("pointerout", { bubbles: true }))
      await s.wait(1800)
    }}>
      <div ref={box} className="w-full max-w-100">
        <StatRow className="[&_.h-12]:h-24 [&>div]:grid-cols-2">
          <StatTile data-a label={t("Sales", "销售额")} points={sales} before={42960} beforeLabel={t("last month", "上月")} goodWhen="up" format={(n) => `${t("$", "¥")}${n.toLocaleString("en")}`} />
          <StatTile label={t("Returned", "退货率")} points={returns} before={2.6} beforeLabel={t("last month", "上月")} goodWhen="down" format={(n) => `${n.toFixed(1)}%`} formatChange={(a, b) => `${Math.abs(a - b).toFixed(1)}${t(" pts", " 个点")}`} />
        </StatRow>
      </div>
    </Scene>
  )
}
