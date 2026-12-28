import * as React from "react"
import { ActivityGrid, type ActivityDay, type ActivitySpan } from "@/registry/base-nova/components/holdfast-ui/activity-grid"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["The busy days of a year", "一年里哪几天最忙"]

const days: ActivityDay[] = Array.from({ length: 140 }, (_, i) => {
  const time = Date.UTC(2026, 11, 24) - (139 - i) * 86400000, weekday = new Date(time).getUTCDay()
  const chance = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1, push = 9 * Math.exp(-((i % 55 - 38) ** 2) / 60)
  return { date: new Date(time).toISOString().slice(0, 10), count: Math.max(0, Math.round((weekday % 6 ? 3 + chance * 5 + push : chance * 4 - 2) - (chance < 0.14 ? 9 : 0))) }
})

export default function ActivityGridScene() {
  const t = useT()
  const [span, setSpan] = React.useState<ActivitySpan | null>(null)
  const box = React.useRef<HTMLDivElement>(null)
  return (
    <Scene className="flex size-full items-center justify-center px-5" play={async (s) => {
      await s.hover("[role=grid]", { x: -110, y: -30 }, 1600)
      await s.hover("[role=grid]", { x: 90, y: 20 }, 1300)
      await s.drag("[role=grid]", { x: -120, y: 10 }, 1300, 200)
      box.current?.querySelector("[role=grid]")?.dispatchEvent(new PointerEvent("pointerout", { bubbles: true }))
      await s.wait(1700)
      setSpan(null)
      await s.wait(900)
    }}>
      <div ref={box} className="w-full max-w-94">
        <ActivityGrid label={t("Merged changes", "合并的改动")} data={days} today="2026-12-24" weeks={18} value={span} onValueChange={setSpan} />
      </div>
    </Scene>
  )
}
