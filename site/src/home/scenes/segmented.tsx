import * as React from "react"
import { cn } from "cn"
import { Segmented } from "@/registry/base-nova/components/holdfast-ui/segmented"
import { Roll } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["The sheet itself can be dragged", "白板可以直接抓着拖"]

const visits = {
  day: { total: "1,284", bars: [22, 14, 9, 31, 58, 84, 71, 49, 33] },
  week: { total: "8,917", bars: [61, 74, 70, 82, 45, 38, 64, 88, 52] },
  month: { total: "36,402", bars: [48, 50, 57, 63, 60, 72, 70, 83, 90] },
  year: { total: "412,650", bars: [20, 26, 31, 38, 45, 58, 64, 80, 92] },
}

export default function SegmentedScene() {
  const t = useT()
  const [range, setRange] = React.useState<keyof typeof visits>("day")
  return (
    <Scene className="flex size-full flex-col items-center justify-center gap-6 px-8" play={async (s) => {
      await s.drag("label:nth-of-type(1)", { x: 148 }, 1500, 250)
      await s.wait(900)
      await s.press("label:nth-of-type(1)")
      await s.wait(700)
      await s.press("label:nth-of-type(4)")
      await s.wait(900)
      await s.drag("label:nth-of-type(4)", { x: -210 }, 1300, 150)
      await s.wait(1200)
    }}>
      <div className="flex w-full max-w-72 flex-col gap-4 @2xl:max-w-140">
        <span className="text-3xl font-semibold tabular-nums"><Roll text={visits[range].total} /></span>
        <div className="flex h-24 items-end @2xl:h-32 gap-1.5">
          {visits[range].bars.map((bar, i) => <span key={i} className={cn("flex-1 rounded-sm transition-[height,background-color] duration-400 ease-hf-spring motion-reduce:transition-none", bar === Math.max(...visits[range].bars) ? "bg-foreground/80" : "bg-foreground/12")} style={{ height: `${bar}%`, transitionDelay: `${i * 14}ms` }} />)}
        </div>
        <Segmented
          label={t("Period", "时间范围")}
          className="w-full"
          equal
          value={range}
          onValueChange={setRange}
          options={[{ value: "day", label: t("Day", "日") }, { value: "week", label: t("Week", "周") }, { value: "month", label: t("Month", "月") }, { value: "year", label: t("Year", "年") }]}
        />
      </div>
    </Scene>
  )
}
