import * as React from "react"
import { FineSlider } from "@/registry/base-nova/components/holdfast-ui/fine-slider"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["The ruler rises under your hand", "刻度在手边抬起来"]

export default function FineSliderScene() {
  const t = useT()
  const [radius, setRadius] = React.useState(20)
  const [turn, setTurn] = React.useState(0)
  return (
    <Scene className="flex size-full flex-col items-center justify-center gap-8 px-8 @2xl:flex-row @2xl:gap-16" play={async (s) => {
      await s.drag("[data-a]", { x: 62 }, 1100, 250)
      await s.drag("[data-b]", { x: -70 }, 800, 100)
      await s.drag("[data-b]", { x: 60 }, 800, 250)
      await s.wait(500)
      await s.drag("[data-a]", { x: -110 }, 1100, 200)
      setRadius(20); setTurn(0)
      await s.wait(1400)
    }}>
      <div className="size-24 @2xl:size-40 bg-linear-to-br from-foreground/60 to-foreground shadow-lg" style={{ borderRadius: radius, rotate: `${turn}deg` }} />
      <div className="flex w-full max-w-72 flex-col @2xl:max-w-90 gap-2">
        <FineSlider data-a label={t("Corners", "圆角")} unit="px" max={48} value={radius} onValueChange={setRadius} />
        <FineSlider data-b label={t("Turn", "旋转")} unit="°" min={-90} max={90} from={0} home={0} value={turn} onValueChange={setTurn} />
      </div>
    </Scene>
  )
}
