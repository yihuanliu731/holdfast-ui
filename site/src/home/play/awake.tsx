// The dark mode switch of the first page: a switch with one eye, standing in the bar. The eye is the thumb.
// Switch it, and it lies down, and everybody goes to sleep with it.
import { Switch } from "@/components/ui/switch"
import { useT } from "../../lib/i18n"
import { setDark, useDark } from "../../lib/theme"
import { Boot, Char, Eye, Layer, Limb, Mouth } from "./parts"
import { say } from "./world"

const BOX = { w: 200, h: 170, ox: 100, oy: 112 }
export function Awake({ nap }: { /** For the sheet. */ nap?: boolean }) {
  const t = useT(), dark = useDark(), asleep = nap ?? dark
  return (
    <Char name="awake" {...BOX} data-asleep={asleep ? "" : undefined}>
      <Layer {...BOX}>
        <g className="dangle"><Limb d="M-30 -20C-24 -8 -28 10 -28 34" w={30} c="var(--pk2)" /><Boot x={-28} y={52} w={30} l={44} h={26} c="var(--pk2)" dir={-1} /></g>
        <g className="dangle two"><Limb d="M24 -20C34 -8 34 6 34 34" w={30} c="var(--pk2)" /><Boot x={34} y={52} w={30} l={44} h={26} c="var(--pk2)" /></g>
      </Layer>
      <div className="lean" style={{ left: BOX.ox, top: BOX.oy }}>
        <Switch checked={asleep} aria-label={t("Dark theme", "深色主题")} onCheckedChange={(on) => { setDark(on); say("awake", on ? t("Lights out.", "都睡吧。") : t("I was awake.", "我没睡。"), 1500) }} />
        <svg aria-hidden viewBox="-92 -108 188 104" width="188" height="104" className="face"><g className="roll"><Eye x={-40} y={-56} r={43} ring="transparent" lid="var(--pk2)" look={[-0.75, 0.75]} dot={0.52} shut={asleep} /></g></svg>
      </div>
      <Mouth side="under" x={30} y={78} ox={BOX.ox} oy={BOX.oy} />
    </Char>
  )
}
/** At the size of the bar. */
export const LightSwitch = () => <span className="toon mini"><Awake /></span>
