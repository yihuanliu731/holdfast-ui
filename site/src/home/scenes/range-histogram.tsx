import * as React from "react"
import { RangeHistogram } from "@/registry/base-nova/components/holdfast-ui/range-histogram"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Shows how many before you choose", "拖的时候就知道有多少件"]

/** Second-hand furniture: most of it is cheap, some of it is not. */
const prices = Array.from({ length: 1240 }, (_, i) => {
  const q = ((i * 0.61803398875) % 1) * 0.98 + 0.01, z = Math.log(q / (1 - q)) / 1.7
  return Math.round(Math.min(i % 4 ? Math.exp(5.35 + z * 0.42) : Math.exp(6.35 + z * 0.16), 990))
})

export default function RangeHistogramScene() {
  const t = useT()
  const [value, setValue] = React.useState<[number, number]>([120, 480])
  return (
    <Scene className="flex size-full items-center justify-center px-5" play={async (s) => {
      await s.drag("[data-grip=to]", { x: 110 }, 1300, 200)
      await s.drag("[data-grip=from]", { x: 120 }, 1300, 200)
      await s.wait(400)
      await s.drag("[data-sheet]", { x: -90 }, 1200, 250)
      await s.wait(500)
      setValue([120, 480])
      await s.wait(1300)
    }}>
      <RangeHistogram className="max-w-90" label={t("Price", "价格")} values={prices} min={0} max={1000} step={10} bars={36} value={value} onValueChange={setValue} format={(n) => `${t("$", "¥")}${n.toLocaleString("en")}`} />
    </Scene>
  )
}
