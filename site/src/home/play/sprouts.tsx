// What was in the boxes: the sizes and states the original button has got since. Real buttons, and
// each of them comes out in the skin you gave yours. They have feet, and that is all they have.
import * as React from "react"
import { PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useT } from "../../lib/i18n"
import { CRATE } from "./cartons"
import { sole } from "./draw"
import { calm } from "./world"

/** The right end of the row, and the floor it stands on. */
const ROW = { x: 296, y: 56 }
const kids = (row: HTMLElement) => [...row.children] as HTMLElement[]
/** From where it stands to the open box. */
const toCrate = (row: HTMLElement, kid: HTMLElement) => (CRATE.x - ROW.x) / (parseFloat(getComputedStyle(row).scale) || 1) + row.offsetWidth - kid.offsetLeft - kid.offsetWidth / 2
export const JUMP = 560
/** So many there are. */
export const ALL = 3

export function show(row: HTMLElement, many: number) {
  kids(row).forEach((kid, i) => { kid.toggleAttribute("data-off", i >= many); kid.inert = i >= many })
}
/** Out of the box, over its edge, and on to its place. */
export function jumpOut(row: HTMLElement, i: number) {
  show(row, i + 1)
  const kid = kids(row)[i]!, x = toCrate(row, kid)
  if (calm()) return
  kid.animate([
    { transform: `translate(${x}px, -30px) scale(0.5)`, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" }, { transform: `translate(${x * 0.62}px, -190px) rotate(-16deg) scale(1)`, offset: 0.42, easing: "cubic-bezier(0.6, 0, 0.8, 0.5)" },
    { transform: "translate(0, 0) scale(1.16, 0.74)", offset: 0.76 }, { transform: "translate(0, -14px) scale(0.95, 1.08)", offset: 0.88 }, { transform: "none" },
  ], { duration: JUMP + 170 })
}
const hop = (kid: HTMLElement, high = 16) => { if (!calm()) kid.animate([{ transform: "none" }, { transform: "scale(1.08, 0.86)", offset: 0.2 }, { transform: `translateY(-${high}px)`, offset: 0.5 }, { transform: "scale(1.06, 0.9)", offset: 0.82 }, { transform: "none" }], { duration: 380, easing: "ease-out" }) }
/** Something heavy has landed next to them. */
export const thud = (row: HTMLElement) => kids(row).forEach((kid) => { if (!kid.hasAttribute("data-off")) hop(kid) })

function Kid({ off, children }: { off?: boolean; children: React.ReactNode }) {
  return (
    // holdfast-ui-ignore H10: the control is the button inside, this only hops along
    <span className="kid" data-off={off ? "" : undefined} inert={off} onClick={(event) => hop(event.currentTarget, 34)}>
      <svg aria-hidden viewBox="-30 -8 60 32" width="60" height="32"><path d="M-12 -4V14M12 -4V14" stroke="var(--yl2)" strokeWidth="9" /><path d={sole(-14, 22, 20, 12, -5)} fill="var(--yl2)" /><path d={sole(14, 22, 20, 12, 5)} fill="var(--yl2)" /></svg>
      {children}
    </span>
  )
}
export function Sprouts({ ox, oy, ref }: { ox: number; oy: number; ref: React.Ref<HTMLDivElement> }) {
  const t = useT()
  return (
    <div ref={ref} className="sprouts font-display" style={{ left: ox + ROW.x, top: oy + ROW.y }}>
      <Kid><Button size="sm">{t("Small", "小号")}</Button></Kid>
      <Kid off><Button size="icon-sm" aria-label={t("Icon only", "只有图标")}><PlusIcon aria-hidden /></Button></Kid>
      <Kid off><Button size="sm" aria-busy><Spinner role={undefined} aria-hidden aria-label={undefined} />{t("Loading", "加载中")}</Button></Kid>
    </div>
  )
}
