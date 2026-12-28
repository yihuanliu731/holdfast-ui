// Brings the updates: a long thin button in a cap, one eye bigger than the other from checking labels.
// Whatever is handed over here is taken, and that is a great relief.
import * as React from "react"
import { AsyncButton, type AsyncButtonStatus } from "@/registry/base-nova/components/holdfast-ui/async-button"
import { useT } from "../../lib/i18n"
import { useDark } from "../../lib/theme"
import { Boot, Char, Eye, Floor, Hand, Layer, Limb, Palm } from "./parts"
import { handOver, onDeed } from "./world"

const BOX = { w: 480, h: 600, ox: 270, oy: 575 }
const ARM = "M-60 -218C-78 -168 -116 -206 -124 -284"
const ink = { stroke: "var(--jet)", strokeLinecap: "round" as const, fill: "none" }

export function Courier({ posed, nap }: { /** Both for the sheet. */ posed?: AsyncButtonStatus; nap?: boolean }) {
  const t = useT(), dark = useDark(), asleep = nap ?? dark
  const [felt, setFelt] = React.useState<AsyncButtonStatus>("idle")
  const [dropped, setDropped] = React.useState(false)
  /** Nothing left to bring. */
  const [shrug, setShrug] = React.useState(false)
  React.useEffect(() => { let rest: ReturnType<typeof setTimeout>; const off = [onDeed("drop", () => setDropped(true)), onDeed("lift", () => setDropped(false)), onDeed("full", () => { setShrug(true); clearTimeout(rest); rest = setTimeout(() => setShrug(false), 2100) })]; return () => { off.forEach((f) => f()); clearTimeout(rest) } }, [])
  const status = posed ?? felt, done = status === "success" && !shrug, shut = asleep && status === "idle" && !dropped
  // It smiles with its eyes. A box on the floor opens them.
  const eye = { lid: "var(--gr2)", skin: "var(--gr)", shut, look: [-0.6, 0.7] as const, dot: 0.36 }
  const show = (on: boolean) => ({ className: "mouth", "data-on": on ? "" : undefined })
  return (
    <Char name="courier" {...BOX} data-status={status} data-asleep={shut ? "" : undefined} data-dropped={dropped ? "" : undefined} data-shrug={shrug ? "" : undefined}>
      <Layer {...BOX}>
        <Floor x={14} rx={140} />
        <Limb d="M-26 -140V-26" w={40} c="var(--gr2)" /><Boot x={-26} y={0} w={40} l={66} h={38} c="var(--gr2)" dir={-1} />
        <Limb d="M34 -140C40 -110 52 -92 52 -26" w={40} c="var(--gr2)" /><Boot x={52} y={0} w={40} l={66} h={38} c="var(--gr2)" dir={-1} />
        <g transform="translate(0 -130)"><g className="lean-g"><g transform="translate(0 130)">{shrug ? <><Limb d="M58 -250C84 -196 134 -196 138 -262" w={38} c="var(--gr2)" /><Palm c="var(--gr2)" transform="translate(142 -276) rotate(14) scale(0.72)" /></> : <Limb d="M60 -300C146 -286 146 -196 74 -190" w={38} c="var(--gr2)" />}</g></g></g>
      </Layer>
      <div className="lean" style={{ left: BOX.ox, top: BOX.oy }}>
        <AsyncButton action={handOver} successDuration={1300} className="font-display" labels={{ pending: t("Merging", "合并中"), success: t("Merged", "收好了") }} onStatusChange={setFelt}>{t("Update", "收更新")}</AsyncButton>
        <svg aria-hidden viewBox="-160 -540 320 430" width="320" height="430" className="face">
          {shut || dropped ? <><Eye x={-34} y={-352} r={42} {...eye} /><Eye x={42} y={-360} r={28} {...eye} /></> : <path {...ink} strokeWidth="12" d="M-66 -338q30 -44 60 0M24 -346q19 -28 38 0" className="glad" />}
          <path {...show(!done && !dropped)} {...ink} strokeWidth="10" d="M-28 -286q28 30 56 2" />
          <g {...show(done && !dropped)}><path d="M-34 -290H32Q34 -248 0 -248T-34 -290Z" fill="var(--jet)" /><path d="M-18 -258Q-2 -276 16 -258Q0 -246 -18 -258Z" fill="var(--rd)" /></g>
          <g {...show(dropped)}><ellipse cx="0" cy="-276" rx="14" ry="17" fill="var(--jet)" /></g>
          <g className="cap"><path d="M-82 -414C-88 -492 -46 -514 6 -514C60 -514 90 -486 84 -424Q83 -412 70 -412H-70Q-82 -410 -82 -414Z" fill="var(--gr2)" /><path d="M56 -432H-86C-116 -432 -138 -422 -142 -406C-143 -398 -136 -396 -126 -396H50Q66 -396 66 -414Q66 -432 56 -432Z" fill="var(--gr2)" /><rect x="-26" y="-482" width="54" height="34" rx="9" fill="var(--snow)" /><path d="M-13 -465h26m-8 -8l8 8l-8 8" stroke="var(--gr2)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
        </svg>
      </div>
      <Layer {...BOX} className="over"><g className="push">{shrug ? <><Limb d="M-60 -218C-78 -170 -122 -176 -128 -232" w={38} c="var(--gr2)" /><Palm c="var(--gr2)" transform="translate(-130 -246) rotate(-14) scale(0.72)" /></> : <><Limb d={ARM} w={38} c="var(--gr2)" /><Hand x={-124} y={-290} turn={-170} s={0.72} spread={22} c="var(--gr2)" /></>}</g></Layer>
    </Char>
  )
}
