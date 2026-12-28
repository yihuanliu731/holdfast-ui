// The body rules of the cast. A body is one bright shape. Arms and legs are one tone deeper, all
// equally thick, with round ends. Eyes are radio buttons: a ring in the body's colour, white, a black
// dot. The lid is one straight cut in the deeper tone, and its angle is the mood. Whose eyes are where, how
// many and how big is what tells them apart: only the dachshund has them on top of its head.
import * as React from "react"
import type { Spot } from "./draw"
import { aimed, useIdle, useSaid, watch, type Who } from "./world"
export type { Spot }

export const INK = "var(--ink)"

export const Limb = ({ d, w, c, from, ref, className }: { d: string; w: number; c: string; from?: number; ref?: React.Ref<SVGPathElement>; className?: string }) => (
  <path ref={ref} d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" className={className} {...(from !== undefined && { pathLength: 100, strokeDasharray: `${100 - from} 300`, strokeDashoffset: -from })} />
)

/**
 * A boot. The back runs on from a leg `w` wide; the sole is flat, on y = 0; the toe is `l` ahead.
 * `bent`: the leg comes in at an angle, and its round end, half the height of the boot up, is the ankle.
 */
export function Boot({ x, y, w, l, h, c, dir = 1, turn = 0, bent = false }: { x: number; y: number; w: number; l: number; h: number; c: string; dir?: 1 | -1; turn?: number; bent?: boolean }) {
  const a = -w / 2, b = w / 2, r = h * 0.34
  const sole = `${-r}Q${a} 0 ${a + r} 0H${l - h * 0.4}C${l + h * 0.12} 0 ${l + h * 0.1} ${-h * 0.96} ${l - h * 0.56} ${-h * 0.96}`
  return <path transform={`translate(${x} ${y}) rotate(${turn}) scale(${dir} 1)`} d={bent ? `M${a} ${-h * 0.5}V${sole}L0 ${-h * 0.96}Z` : `M${a} ${-h * 1.12}V${sole}C${b + h * 0.36} ${-h * 0.96} ${b} ${-h} ${b} ${-h * 1.12}Z`} fill={c} />
}

const placed = (x: number, y: number, turn: number, s: number) => `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${s})`
/** Three fingers on the end of an arm, pointing along `turn` degrees. */
export function Hand({ x, y, turn, s = 1, c, spread = 22, len = 1, ref }: { x: number; y: number; turn: number; s?: number; c: string; spread?: number; len?: number; ref?: React.Ref<SVGGElement> }) {
  const rad = (spread * Math.PI) / 180, side = 46 * len
  return (
    <g ref={ref} transform={placed(x, y, turn, s)} stroke={c} strokeWidth="28" strokeLinecap="round">
      <path d={`M0 -15L${(Math.cos(rad) * side).toFixed(1)} ${(-15 - Math.sin(rad) * side).toFixed(1)}M0 0H${58 * len}M0 15L${(Math.cos(rad) * side).toFixed(1)} ${(15 + Math.sin(rad) * side).toFixed(1)}`} fill="none" />
    </g>
  )
}
Hand.at = placed
/** The same hand from the side, palm up, with room for something on it. */
export const Palm = ({ c, className, transform }: { c: string; className?: string; transform?: string }) => <path className={className} transform={transform} d="M-50 -10Q-48 12 -20 13H26Q50 12 54 -10M-14 10V-12M18 10V-12" stroke={c} strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" fill="none" />

export const Drop = ({ x, y, s, turn, c = "var(--drop)", className }: { x: number; y: number; s: number; turn: number; c?: string; className?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}><path className={className} d="M0 -20C10 -6 13 2 13 8A13 13 0 0 1 -13 8C-13 2 -10 -6 0 -20Z" fill={c} /></g>
)
export const Floor = ({ x, rx, ry = 12, className }: { x: number; rx: number; ry?: number; className?: string }) => <ellipse cx={x} cy={2} rx={rx} ry={ry} fill="var(--floor)" className={`floor ${className ?? ""}`} />

export interface Gaze { look?: Spot; open?: number; low?: number; tilt?: number; dot?: number; shut?: boolean }
/** `ring`: it sits on the upper edge and needs one. Without it the eye lies in the face, and the lid gets a line of ink. `skin` pushes up from below. */
export function Eye({ x, y, r, ring, lid, skin = lid, look = [0, 0], open = 1, low = 1, tilt = 0, dot = 0.58, shut = false }: Gaze & { x: number; y: number; r: number; ring?: string; lid: string; skin?: string }) {
  const id = "eye" + React.useId().replace(/\W/g, "")
  const ball = React.useRef<SVGGElement>(null), socket = React.useRef<SVGCircleElement>(null)
  const [lx, ly] = look
  React.useEffect(() => watch(ball.current!, { socket: socket.current!, r, home: [lx, ly] }), [r, lx, ly])
  const at = (drop: number, turn: number) => ({ "--lx": `${x}px`, "--ly": `${y}px`, "--tilt": `${turn}deg`, "--drop": `${drop}px`, "--full": `${2 * r + 2}px` }) as React.CSSProperties
  return (
    <g>
      <circle ref={socket} cx={x} cy={y} r={ring ? r * 1.24 : r} fill={ring ?? "none"} />
      <clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <circle cx={x} cy={y} r={r + 1} fill="var(--snow)" />
        <g ref={ball} className="eye-ball" style={{ transform: aimed(r, lx, ly) }}><circle cx={x} cy={y} r={r * 0.58} fill="var(--jet)" className="eye-dot" style={{ transformOrigin: `${x}px ${y}px`, scale: String(dot / 0.58) }} /></g>
        <circle r={r * 1.6} cy={r * 2.62} fill={skin} className="eye-low" style={at(-2 * r * (1 - (shut ? 1 : low)), 0)} />
        <g className="eye-lid" style={at(2 * r * (1 - (shut ? 0 : open)) + (shut ? r * 0.2 : 0), shut ? 0 : tilt)}><rect x={-r * 2} y={-r * 4} width={r * 4} height={r * 3} fill={lid} />{!ring && <rect x={-r * 2} y={-r * 1.12} width={r * 4} height={r * 0.12} fill="var(--jet)" style={{ opacity: open === 1 && !shut ? 0 : 1 }} />}</g>
        <path d={`M${x - r * 0.6} ${y + r * 0.2}q${r * 0.6} ${r * 0.5} ${r * 1.2} 0`} stroke="var(--jet)" strokeWidth={r * 0.16} strokeLinecap="round" fill="none" className="eye-lash" style={{ opacity: shut ? 1 : 0 }} />
      </g>
    </g>
  )
}

/** The place of one of them. `ox`, `oy`: the point on the ground, inside a box of `w` by `h`. */
export function Char({ name, w, h, ox, oy, children, ref, ...props }: { name: Who; w: number; h: number; ox: number; oy: number; ref?: React.RefObject<HTMLDivElement | null> } & Omit<React.ComponentProps<"div">, "ref">) {
  const own = React.useRef<HTMLDivElement>(null), root = ref ?? own
  useIdle(name, root)
  return <div ref={root} className={`char c-${name}`} style={{ width: w, height: h, "--ox": `${ox}px`, "--oy": `${oy}px` } as React.CSSProperties} {...props}>{children}</div>
}
/** One layer of drawing. Its zero is the point on the ground. */
export function Layer({ w, h, ox, oy, children, className }: { w: number; h: number; ox: number; oy: number; children: React.ReactNode; className?: string }) {
  return <svg aria-hidden viewBox={`${-ox} ${-oy} ${w} ${h}`} width={w} height={h} className={`layer ${className ?? ""}`}>{children}</svg>
}
/** Where the words of one of them come out, in the coordinates of its drawing. With two of them, the one that is not hidden. */
export const Mouth = ({ x, y, ox, oy, side }: { x: number; y: number; ox: number; oy: number; side?: "right" | "below" | "under" }) => <i data-voice={side ?? "left"} style={{ left: ox + x, top: oy + y }} />

/** The one bubble there is. It lies over everybody, wherever on the page the one who talks may stand. */
export function Voice() {
  const said = useSaid(), own = React.useRef<HTMLSpanElement>(null)
  const [kept, setKept] = React.useState(said)
  if (said && said !== kept) setKept(said)
  React.useLayoutEffect(() => {
    const bubble = own.current!, stage = bubble.parentElement!, from = said && [...document.querySelectorAll(`.c-${said.who} [data-voice]`)].find((mouth) => mouth.getClientRects().length)
    if (!from) return
    const a = from.getBoundingClientRect(), s = stage.getBoundingClientRect(), side = from.getAttribute("data-voice")!, w = bubble.offsetWidth
    const x = a.left - s.left - (side === "right" || side === "under" ? w : 0), down = side === "below" || side === "under"
    bubble.dataset.side = side
    bubble.style.left = `${Math.max(8, Math.min(s.width - w - 8, x))}px`
    // It gives way a little to the edge of the window, but never leaves whoever is speaking. Out of sight, nobody speaks.
    const at = a.top - s.top, least = bubble.offsetHeight - s.top + 6
    bubble.style.top = `${down || least - at > 48 ? at : Math.max(least, at)}px`
    bubble.toggleAttribute("data-away", a.top < 0 || a.top > innerHeight)
  }, [said])
  return <span ref={own} aria-hidden data-on={said ? "" : undefined} className="bubble">{kept?.text}</span>
}
