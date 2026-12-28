import * as React from "react"
import { TimeWheel } from "@/registry/base-nova/components/holdfast-ui/wheel-picker"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Spin it and it settles by itself", "甩一把会自己停准"]

export default function WheelPickerScene() {
  const t = useT()
  const [time, setTime] = React.useState("07:30")
  return (
    <Scene className="flex size-full flex-col items-center justify-center px-8" play={async (s) => {
      await s.drag("[role=listbox]:nth-of-type(2)", { y: -150 }, 140)
      await s.wait(1600)
      await s.drag("[role=listbox]:nth-of-type(1)", { y: 120 }, 150)
      await s.wait(1600)
      setTime("07:30")
      await s.wait(1500)
    }}>
      <TimeWheel label={t("Wake me at", "叫醒时间")} value={time} onValueChange={setTime} />
    </Scene>
  )
}
