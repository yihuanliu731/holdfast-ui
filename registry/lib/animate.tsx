"use client"

import * as React from "react"
import { cn } from "cn"

import { ease } from "@/registry/base-nova/lib/holdfast-ui/motion"

/*
 * The few movements the components share. Nothing here performs on arrival: what is
 * there from the start stands still, and only a change moves. With reduced motion
 * every change is simply there.
 */

/** Nothing may move: the system asks for reduced motion, or there is no screen. */
export const still = () => typeof window === "undefined" || !Element.prototype.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches

let keyed = false
if (typeof window !== "undefined") {
  window.addEventListener("keydown", (event) => { if (event.isTrusted) keyed = true }, true)
  for (const hand of ["pointerdown", "pointermove"]) window.addEventListener(hand, () => { keyed = false }, { capture: true, passive: true })
}
/** The last thing somebody did was on the keyboard. That is done a hundred times a day, so what follows is simply there. */
export const byKeys = () => keyed

/** False until the value changes for the first time, true from then on. */
export function useChanged(value: unknown) {
  const [first] = React.useState(value)
  const [changed, setChanged] = React.useState(false)
  if (!changed && !Object.is(first, value)) setChanged(true)
  return changed || !Object.is(first, value)
}

const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const

/** A tick that is drawn, like one made with a pen, when `draw` is set. */
export function Tick({ draw = false, className, style }: { draw?: boolean; className?: string; style?: React.CSSProperties }) {
  return (
    <svg {...svg} className={className}>
      <path d="M5 12.8 9.8 17.5 19 7.5" pathLength={1} style={style} className={cn(draw && "animate-hf-draw [stroke-dasharray:1] motion-reduce:animate-none")} />
    </svg>
  )
}

/** Work going on: a light arc on a faint ring. */
export function Arc({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg {...svg} className={cn("animate-spin motion-reduce:animate-none", className)} {...props}>
      <circle cx="12" cy="12" r="9" strokeOpacity={0.2} />
      <path d="M21 12a9 9 0 0 0-9-9" />
    </svg>
  )
}

/** One ripple outwards, for the moment something is done. The parent is `relative` and round. */
export function Ripple({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden style={style} className={cn("pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 animate-hf-ring motion-reduce:hidden", className)} />
}

const numbers = /(\d[\d.,:]*)/

/** Short text whose numbers roll over when they change. Text without numbers rolls as a whole. */
export function Roll({ text, className }: { text: string; className?: string }) {
  const [state, setState] = React.useState<{ now: string; was?: string; turn: number }>({ now: text, turn: 0 })
  if (state.now !== text) setState({ now: text, was: state.now, turn: state.turn + 1 })
  const now = text.split(numbers), was = state.was?.split(numbers)
  const alike = was?.length === now.length && now.every((part, i) => i % 2 || part === was[i])
  const rolled = (part: string, before: string | undefined, key: React.Key) => {
    // Larger numbers come from below, smaller ones from above.
    const down = parseFloat(part.replaceAll(",", "")) < parseFloat((before ?? "").replaceAll(",", ""))
    return (
      <span
        key={key}
        // A longer old text would lie over what follows it.
        data-was={before && before.length <= part.length ? before : undefined}
        style={{ "--hf-from": down ? "-0.7em" : "0.7em" } as React.CSSProperties}
        // The old text is only painted, so it is never read out, copied or found.
        className="relative inline-block before:absolute before:inset-y-0 before:left-0 before:animate-hf-sink before:whitespace-pre before:content-[attr(data-was)/''] motion-reduce:before:hidden"
      >
        <span className="inline-block animate-hf-rise motion-reduce:animate-none">{part}</span>
      </span>
    )
  }
  return (
    // The parts are boxes of their own, so the text has to say itself which way it runs.
    <span dir="auto" className={className}>
      {!state.turn ? text : !alike ? rolled(text, state.was, state.turn) : now.map((part, i) => (i % 2 && part !== was![i] ? rolled(part, was![i], `${i}-${state.turn}`) : part))}
    </span>
  )
}

/** How far a spring has come after `t` seconds: 0 at the start, 1 where it settles. */
const sprung = (stiff: number, damp: number) => {
  const w = Math.sqrt(stiff), z = damp / (2 * w), d = w * Math.sqrt(1 - z * z)
  return (t: number) => 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t))
}
const ahead = sprung(540, 38), behind = sprung(170, 21)
/** One side of a box, on its way: the edge that goes first gets there first, so that the box is drawn out like water between the two. */
function flow([from, long]: [number, number], [to, wide]: [number, number], t: number) {
  const back = to + wide / 2 < from + long / 2, near = back ? ahead(t) : behind(t), far = back ? behind(t) : ahead(t)
  const start = from + (to - from) * near, end = from + long + (to + wide - from - long) * far
  return [start - to, Math.max(0, end - start)] as const
}

/**
 * The highlight behind the current one of several. It slides to the next instead of going
 * out here and on there. Put it first inside a `relative isolate` parent; `to` finds the current one.
 * `watch` is for a target that changes, or scrolls, without this being drawn again.
 */
export function Glide({ to, watch, className }: { to: string; watch?: string; className?: string }) {
  const self = React.useRef<HTMLSpanElement>(null), last = React.useRef<HTMLElement>(null)
  const place = React.useCallback((move: boolean) => {
    const element = self.current, parent = element?.parentElement
    if (!element || !parent) return
    const target = parent.querySelector<HTMLElement>(to), seen = element.dataset.seen
    element.dataset.seen = ""
    if (!target?.getClientRects().length) return void (element.style.opacity = "0")
    // The same one in another place: then the page has moved, because a font has arrived for example, and not the choice.
    const same = last.current === target
    last.current = target
    const home = parent.getBoundingClientRect(), old = element.getBoundingClientRect(), shown = element.style.opacity === "1"
    const at = target.getBoundingClientRect()
    // Boxes on the screen are measured after any scaling, a dialog that is just opening for example; positions are set before it.
    const scale = home.width / parent.offsetWidth || 1
    const x = (at.left - home.left) / scale - parent.clientLeft + parent.scrollLeft, y = (at.top - home.top) / scale - parent.clientTop + parent.scrollTop
    const next = [x, y, at.width / scale, at.height / scale].map((n) => `${Math.round(n * 100) / 100}px`)
    if (shown && element.dataset.at === next.join()) return
    element.dataset.at = next.join()
    for (const animation of element.getAnimations()) animation.cancel()
    Object.assign(element.style, { left: next[0], top: next[1], width: next[2], height: next[3], opacity: "1" })
    // From where it is right now, also when that is halfway to somewhere else.
    if (!move || seen === undefined || (same && shown) || still() || byKeys()) return
    if (!shown) element.animate([{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { duration: 240, easing: ease.spring })
    else {
      const was = [(old.left - home.left) / scale, old.width / scale, (old.top - home.top) / scale, old.height / scale] as const, is = [(at.left - home.left) / scale, at.width / scale, (at.top - home.top) / scale, at.height / scale] as const
      const steps = 24, long = 0.46
      element.animate(
        Array.from({ length: steps + 1 }, (_, i) => {
          const t = (i / steps) * long, [x, width] = flow([was[0], was[1]], [is[0], is[1]], t), [y, height] = flow([was[2], was[3]], [is[2], is[3]], t)
          return i === steps ? { translate: "0 0", width: next[2], height: next[3] } : { translate: `${x}px ${y}px`, width: `${width}px`, height: `${height}px` }
        }),
        // In a list the pointer runs over many. There it has to keep up.
        { duration: watch ? 240 : long * 1000 },
      )
    }
  }, [to, watch])
  React.useLayoutEffect(() => place(true))
  React.useLayoutEffect(() => {
    const parent = self.current?.parentElement
    if (!parent) return
    const sizes = new ResizeObserver(() => { if (!self.current?.getAnimations().length) place(false) })
    sizes.observe(parent)
    if (!watch) return () => sizes.disconnect()
    const marks = new MutationObserver(() => place(true)), scrolled = () => place(false)
    marks.observe(parent, { subtree: true, childList: true, attributes: true, attributeFilter: [watch] })
    parent.addEventListener("scroll", scrolled, { capture: true, passive: true })
    return () => {
      sizes.disconnect()
      marks.disconnect()
      parent.removeEventListener("scroll", scrolled, { capture: true })
    }
  }, [place, watch])
  return <span ref={self} aria-hidden data-slot="glide" style={{ opacity: 0 }} className={cn("pointer-events-none absolute -z-10", className)} />
}

/** After `box` was scrolled by `distance` at once: lets its content travel there. */
export function follow(content: HTMLElement | null | undefined, distance: number) {
  const box = content?.parentElement
  if (!content || !box || Math.abs(distance) <= 1 || still()) return
  // Safari holds on to what is in sight. While the content travels it would scroll after it, and end up somewhere else.
  box.style.setProperty("overflow-anchor", "none")
  const travel = content.animate([{ translate: `0 ${distance}px` }, { translate: "0 0" }], { duration: 420, easing: ease.glide })
  travel.onfinish = travel.oncancel = () => { if (!content.getAnimations().some((one) => one.playState === "running")) box.style.removeProperty("overflow-anchor") }
}

/** Where an element is painted right now, as an offset from its own place: halfway through a movement that is not nothing. */
const underway = (node: HTMLElement) => {
  const [x = 0, y = 0] = node.getAnimations().length ? getComputedStyle(node).translate.split(" ").map((part) => parseFloat(part) || 0) : []
  return { x, y }
}

/** A picture of something that is about to go: no name, no focus, nothing to find. */
function pictureOf(node: HTMLElement) {
  const copy = node.cloneNode(true) as HTMLElement
  for (const element of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) for (const { name } of [...element.attributes]) if (/^(id|name|role|tabindex|autofocus|for|aria-|data-(?!icon|size|slot|variant))/.test(name)) element.removeAttribute(name)
  copy.inert = true
  copy.ariaHidden = "true"
  // Or it would play its own arrival once more, on the way out.
  for (const element of [copy, ...copy.querySelectorAll<HTMLElement>("[class*=animate-]")]) element.style.animation = "none"
  return copy
}

/**
 * For a row or list whose members come and go. Mark each with `data-flow="its key"`: new ones
 * arrive, the ones that go shrink away, and their neighbours close the gap. The box is `relative`.
 */
export function useFlow(box: React.RefObject<HTMLElement | null>) {
  const before = React.useRef<Map<string, { x: number; y: number; node: HTMLElement }>>(null)
  // A wider window or a font that arrives late moves them too. That is no news: the next change starts from there.
  React.useLayoutEffect(() => {
    if (!box.current) return
    const sizes = new ResizeObserver(() => before.current?.forEach((place) => { place.x = place.node.offsetLeft; place.y = place.node.offsetTop }))
    sizes.observe(box.current)
    return () => sizes.disconnect()
  }, [box])
  React.useLayoutEffect(() => {
    const root = box.current, old = before.current
    const now = new Map([...(root?.querySelectorAll<HTMLElement>("[data-flow]") ?? [])].map((node) => [node.dataset.flow!, { x: node.offsetLeft, y: node.offsetTop, node }]))
    before.current = now
    // While a font is loading, places differ by a pixel without anything having happened.
    if (!root || !old || still() || document.fonts.status === "loading") return
    for (const [key, { x, y, node }] of now) {
      const was = old.get(key)
      if (!was) node.animate([{ opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1 }], { duration: 320, easing: ease.spring })
      else if (was.x !== x || was.y !== y) {
        // Still on its way from the change before: it goes on from where it is, not from where it would have arrived.
        const now = underway(node)
        node.animate([{ translate: `${was.x + now.x - x}px ${was.y + now.y - y}px` }, { translate: "0 0" }], { duration: 420, easing: ease.spring })
      }
    }
    for (const [key, { x, y, node }] of old) {
      if (now.has(key) || !node.style) continue
      const copy = pictureOf(node)
      Object.assign(copy.style, { position: "absolute", left: `${x}px`, top: `${y}px`, margin: "0", pointerEvents: "none" })
      root.append(copy)
      copy.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.94 }], { duration: 140, easing: "ease-out" }).finished.catch(() => {}).then(() => copy.remove())
    }
  })
}

/** Opens up something new inside a list, so that what is below makes room instead of jumping. */
export function unfold(element: HTMLElement | null) {
  if (!element || still()) return
  element.animate([{ height: "0px", opacity: 0, overflow: "clip" }, { height: `${element.offsetHeight}px`, opacity: 1, overflow: "clip" }], { duration: 440, easing: ease.spring })
}

/**
 * Changes height in one movement when `on` changes, instead of jumping. Returns `leave`: called
 * just before the change, it lets what was shown fade out on top of what comes.
 */
export function useGrow(box: React.RefObject<HTMLElement | null>, on: unknown) {
  const height = React.useRef(0)
  const last = React.useRef(on)
  const picture = React.useRef<HTMLElement>(null)
  React.useLayoutEffect(() => {
    const element = box.current
    if (!element) return
    // In the middle of the change before: from the height it has now, and the end is only known without it.
    const moving = element.getAnimations().filter((a) => !(a instanceof CSSAnimation || a instanceof CSSTransition))
    const from = moving.length ? element.offsetHeight : height.current
    for (const animation of moving) animation.cancel()
    const to = element.offsetHeight
    if (!Object.is(last.current, on) && from && !still()) {
      if (Math.abs(from - to) > 1) element.animate([{ height: `${from}px`, overflow: "clip" }, { height: `${to}px`, overflow: "clip" }], { duration: 440, easing: ease.spring })
      const copy = picture.current
      if (copy) {
        Object.assign(copy.style, { position: "absolute", inset: "0 0 auto", pointerEvents: "none" })
        element.append(copy)
        copy.animate([{ opacity: 1 }, { opacity: 0, filter: "blur(4px)" }], { duration: 180, easing: "ease-out" }).finished.catch(() => {}).then(() => copy.remove())
      }
    }
    picture.current = null
    last.current = on
    const watch = new ResizeObserver(() => { if (!element.getAnimations().length) height.current = element.offsetHeight })
    watch.observe(element)
    height.current = to
    return () => watch.disconnect()
  }, [box, on])
  return () => {
    if (box.current && !still()) picture.current = pictureOf(box.current)
  }
}

/** Lets go of something that was moved by hand: from `from` (a `translate`) back to its own place, like a spring. */
export function settle(element: HTMLElement | null | undefined, from: string, duration = 420) {
  if (!element || still()) return
  element.animate([{ translate: from }, { translate: "0 0" }], { duration, easing: ease.spring })
}
