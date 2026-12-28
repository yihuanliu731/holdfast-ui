import * as React from "react"
import { DateRangeCalendar, type DateRangeValue } from "@/registry/base-nova/components/holdfast-ui/date-range"
import { Scene } from "../scene"

export const blurb: [string, string] = ["One ribbon through all the weeks", "选中的日子连成一条带子"]

const at = (iso: string) => `[data-day="${Date.parse(`${iso}T00:00:00Z`) / 864e5}"]`

export default function DateRangeScene() {
  const [value, setValue] = React.useState<DateRangeValue>({ from: "2026-12-08", to: "2026-12-11" })
  return (
    <Scene className="flex size-full items-center justify-center" play={async (s) => {
      // Down two weeks and across: the ribbon runs out at the end of one and comes in at the start of the next.
      await s.drag(at("2026-12-11"), { x: 32, y: 70 }, 1500, 350)
      await s.wait(700)
      await s.drag(at("2026-12-08"), { x: -32, y: -35 }, 900, 200)
      await s.wait(700)
      await s.press("[role=group] button:nth-of-type(2)"); await s.wait(1200)
      await s.press("[role=group] button:nth-of-type(4)"); await s.wait(1400)
      setValue({ from: "2026-12-08", to: "2026-12-11" }); await s.wait(1100)
    }}>
      <DateRangeCalendar today="2026-12-24" value={value} onValueChange={setValue} className="w-110 shrink-0 [zoom:0.88] max-sm:[zoom:0.78] @2xl:w-185 @2xl:[zoom:0.98] [&>div]:mx-auto [&>div]:shadow-xl" />
    </Scene>
  )
}
