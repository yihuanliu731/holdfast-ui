import * as React from "react"
import { ColorPicker } from "@/registry/base-nova/components/holdfast-ui/color-picker"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Tells you which text can be read on it", "顺便告诉你字看不看得清"]

// holdfast-ui-ignore H1: the colours to choose from
const palette = [["#2b7fff", "Lake", "湖蓝"], ["#0e9f6e", "Moss", "苔绿"], ["#f5b81f", "Loquat", "枇杷黄"], ["#ef5b3c", "Persimmon", "柿子红"], ["#d6457f", "Peony", "牡丹"], ["#8a6f5a", "Clay", "陶土"], ["#14213d", "Night", "夜色"]] as const

export default function ColorPickerScene() {
  const t = useT()
  const [colour, setColour] = React.useState<string>(palette[0][0])
  return (
    <Scene className="flex size-full flex-col items-center justify-center px-8" play={async (s) => {
      await s.drag("[data-drop]", { x: -120, y: 6 }, 800, 300)
      await s.wait(300)
      await s.drag("[data-drop]", { x: 105, y: 44 }, 800, 300)
      await s.wait(700)
      await s.press("[aria-pressed]:nth-child(3)")
      await s.wait(1100)
      await s.press("[aria-pressed]:nth-child(7)")
      await s.wait(1100)
      await s.press("[aria-pressed]:nth-child(1)")
      await s.wait(900)
    }}>
      <ColorPicker label={t("Accent", "主色")} className="[&_[data-plane]]:h-28" presets={palette.map(([value, en, zh]) => ({ value, label: t(en, zh) }))} value={colour} onValueChange={setColour} />
    </Scene>
  )
}
