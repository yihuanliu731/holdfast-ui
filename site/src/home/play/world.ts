// What the cast has in common: one of them talks at a time, all of them watch the pointer,
// and now and then one of them moves a little. Nothing here draws.
import * as React from "react"

export type Who = "grip" | "awake" | "dog" | "breath" | "courier" | "sleuth"
export const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches

/* ---- talking ---- */
let said: { who: Who; text: string } | null = null
let hush: ReturnType<typeof setTimeout> | undefined
const hearing = new Set<() => void>()
const tell = () => hearing.forEach((f) => f())
export function say(who: Who, text: string, ms = 1900) {
  clearTimeout(hush)
  said = { who, text }
  tell()
  hush = setTimeout(() => { said = null; tell() }, ms)
}
const hear = (f: () => void) => { hearing.add(f); return () => { hearing.delete(f) } }
export const useSaid = () => React.useSyncExternalStore(hear, () => said, () => null)

/* ---- one does something to another ---- */
type Deed = "drop" | "lift" | "full"
const minds: Record<Deed, Set<() => void>> = { drop: new Set(), lift: new Set(), full: new Set() }
export const deed = (what: Deed) => minds[what].forEach((f) => f())
export const onDeed = (what: Deed, f: () => void) => { minds[what].add(f); return () => { minds[what].delete(f) } }

let taker: (() => Promise<void>) | undefined
/** A box changes hands. Ends once it is opened. */
export const handOver = () => taker?.() ?? Promise.resolve()
export const onTake = (f: () => Promise<void>) => { taker = f; return () => { if (taker === f) taker = undefined } }

/* ---- eyes ---- */
interface Seeing { socket: Element; r: number; home: readonly [number, number] }
const eyes = new Map<SVGGElement, Seeing>()
let px = 0, py = 0, fresh = false, drawn = 0, frame = 0, bored: ReturnType<typeof setTimeout> | undefined
export const aimed = (r: number, x: number, y: number) => `translate(${(x * r * 0.4).toFixed(2)}px, ${(y * r * 0.4).toFixed(2)}px)`

function aim() {
  frame = 0
  // All sizes are read first and all places written after, so the page is laid out once.
  const seen = [...eyes].map(([ball, eye]) => {
    if (!fresh) return [ball, eye, eye.home[0], eye.home[1]] as const
    const b = eye.socket.getBoundingClientRect(), dx = px - b.left - b.width / 2, dy = py - b.top - b.height / 2, far = Math.hypot(dx, dy) || 1
    const k = Math.min(1, far / (b.width * 1.1)) / far
    return [ball, eye, dx * k, dy * k] as const
  })
  for (const [ball, eye, x, y] of seen) ball.style.transform = aimed(eye.r, x, y)
}
const later = () => { frame ||= requestAnimationFrame(aim) }
function follow(event: PointerEvent) {
  // The hand the dog passes on is not where the pointer is.
  if (!event.isTrusted) return
  // A box in the air is more interesting than a pointer.
  if (performance.now() - drawn > 120) see(event.clientX, event.clientY)
}
/** Everybody looks there. */
export const attend = (x: number, y: number) => { drawn = performance.now(); see(x, y, 260) }
function see(x: number, y: number, ms = 2600) {
  px = x; py = y; fresh = true
  later()
  clearTimeout(bored)
  // With nothing going on they go back to what they were doing.
  bored = setTimeout(() => { fresh = false; later() }, ms)
}
export function watch(ball: SVGGElement, eye: Seeing) {
  if (!eyes.size) { addEventListener("pointermove", follow, { passive: true }); addEventListener("pointerdown", follow, { passive: true }) }
  eyes.set(ball, eye)
  if (fresh) later()
  return () => {
    eyes.delete(ball)
    if (!eyes.size) { removeEventListener("pointermove", follow); removeEventListener("pointerdown", follow) }
  }
}

/* ---- small things while nobody does anything ---- */
const idlers = new Map<Who, HTMLElement>()
let last: Who | undefined, clock: ReturnType<typeof setTimeout> | undefined, rest: ReturnType<typeof setTimeout> | undefined
let hands = 0
/** Somebody is being held: the others keep still. */
export const busy = (on: boolean) => { hands = Math.max(0, hands + (on ? 1 : -1)) }
function next() {
  clock = setTimeout(() => {
    const free = [...idlers.keys()].filter((who) => who !== last)
    if (!document.hidden && !hands && !said && free.length && !calm()) {
      const who = free[Math.floor(Math.random() * free.length)]!, el = idlers.get(who)!
      last = who
      el.dataset.act = ""
      clearTimeout(rest)
      rest = setTimeout(() => { delete el.dataset.act }, 1300)
    }
    next()
  }, 2200 + Math.random() * 2400)
}
export function useIdle(who: Who, ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    if (!idlers.size) next()
    idlers.set(who, ref.current!)
    return () => { idlers.delete(who); if (!idlers.size) clearTimeout(clock) }
  }, [who, ref])
}
