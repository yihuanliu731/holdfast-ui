// Boxes: the one being handed over, the two it has already taken, and the one that stands open.
import * as React from "react"

/** The one being handed over. Set down and opened it is a little smaller, with the bottom at `y`. */
export const NEW = { w: 176, h: 140 }, FAR = 0.78, CRATE = { x: 396, y: 34, w: NEW.w * FAR, h: NEW.h * FAR }

export function Carton({ w, h, taken, children }: { w: number; h: number; /** With a tick, and out of the way of whoever stands in front. */ taken?: boolean; children?: React.ReactNode }) {
  const wordy = typeof children === "string" && children.length > 3, l = -w / 2, r = w / 2, u = -h / 2, size = w * (!taken ? 0.23 : wordy ? 0.145 : 0.18), y = h * (taken ? 0.33 : 0.27)
  return (
    <>
      <rect x={l} y={u} width={w} height={h} rx="12" fill="var(--bx)" />
      <path d={`M${l + 12} ${u}H${r - 12}Q${r} ${u} ${r} ${u + 12}V${-h * 0.24}H${l}V${u + 12}Q${l} ${u} ${l + 12} ${u}Z`} fill="var(--bx2)" />
      <rect x={-w * 0.11} y={u} width={w * 0.22} height={h * (taken ? 0.26 : 0.36)} fill="var(--snow)" />
      {taken && <path d={`M${-w * (wordy ? 0.42 : 0.4)} ${y - size * 0.36}l${size * 0.26} ${size * 0.28}l${size * 0.48} ${-size * 0.58}`} stroke="var(--gr)" strokeWidth={size * 0.24} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      <text x={taken ? -w * (wordy ? 0.23 : 0.17) : 0} y={y} textAnchor={taken ? "start" : "middle"} fontSize={size} fill="var(--jet)" className="font-display">{children}</text>
    </>
  )
}
/** The pile behind its back, a little crooked, because it puts them there without looking. */
export const PILE = [[172, 116, -380, -54, -1.5], [148, 102, -374, -161, 3]] as const

/** Set down, and open. Taken away and put back, `data-lid` makes the lid fly open. */
export function Crate({ children, ref }: { children: React.ReactNode; ref: React.Ref<SVGGElement> }) {
  const { x, y, w, h } = CRATE, r = w / 2
  return (
    <g transform={`translate(${x} ${y})`}><g ref={ref} className="crate" data-lid="open">
      <rect className="flap l" x={-r + 2} y={-h - 5} width={r - 4} height="15" rx="6" fill="var(--bx2)" style={{ transformOrigin: `${-r + 8}px ${-h + 3}px` }} />
      <rect className="flap r" x="2" y={-h - 5} width={r - 4} height="15" rx="6" fill="var(--bx2)" style={{ transformOrigin: `${r - 8}px ${-h + 3}px` }} />
      <rect x={-r} y={-h} width={w} height={h} rx="10" fill="var(--bx)" /><rect x={-r + 9} y={-h} width={w - 18} height="13" rx="4" fill="var(--bx3)" />
      <text y={-h * 0.24} textAnchor="middle" fontSize={NEW.w * FAR * 0.23} fill="var(--jet)" className="font-display">{children}</text>
    </g></g>
  )
}
export interface Place { x: number; y: number; r: number }
export const put = ({ x, y, r }: Place, s = 1) => `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s.toFixed(3)})`
