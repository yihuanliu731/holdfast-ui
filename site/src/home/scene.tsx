// A stage on which a component shows by itself what it does: a small pointer presses
// what a visitor would press. It plays only while it can be seen, and never when the
// system asks for reduced motion; then the first picture simply stays.
import * as React from "react"
import { cn } from "cn"
import { ease } from "@/registry/base-nova/lib/holdfast-ui/motion"

export interface Stage {
  wait: (ms: number) => Promise<void>
  /** Moves the pointer to the first match and clicks it. */
  press: (selector: string) => Promise<void>
  /** Moves the pointer there without clicking. */
  point: (selector: string) => Promise<void>
  /**
   * Takes hold of the first match and drags it by `by` px, with real pointer events, so the
   * component behaves as it does in a hand. `ms` is how long the way takes; `hold` keeps it pressed at the end.
   */
  drag: (selector: string, by: { x?: number; y?: number }, ms?: number, hold?: number) => Promise<void>
  /** Presses and stays there for `ms`, then lets go. */
  hold: (selector: string, ms: number) => Promise<void>
  /** Moves the pointer over the first match, so that the component notices: hover cards, charts. */
  hover: (selector: string, by?: { x?: number; y?: number }, ms?: number) => Promise<void>
  /** Hands over a text letter by letter. */
  type: (from: string, to: string, set: (text: string) => void) => Promise<void>
}

class Over extends Error {}

/** Every stage has a pointer of its own. With the same number, one film would pull at what another holds. */
let pointers = 70

const Restart = React.createContext<() => void>(() => {})

/** Gives a scene a fresh start each time it has been out of sight. */
export function Fresh({ children }: { children: React.ReactNode }) {
  const [round, setRound] = React.useState(0)
  const restart = React.useCallback(() => setRound((n) => n + 1), [])
  return <Restart value={restart}><React.Fragment key={round}>{children}</React.Fragment></Restart>
}

export function Scene({ play, children, className }: { play: (stage: Stage) => Promise<void>; children: React.ReactNode; className?: string }) {
  const box = React.useRef<HTMLDivElement>(null)
  const pointer = React.useRef<HTMLSpanElement>(null)
  const script = React.useRef(play)
  const restart = React.use(Restart)
  React.useLayoutEffect(() => { script.current = play })

  React.useEffect(() => {
    const root = box.current, hand = pointer.current
    if (!root || !hand || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let turn = 0, playing = false
    let gone: ReturnType<typeof setTimeout> | undefined
    let at = { x: 0, y: 0 }
    let over: Element | null = null
    const pointerId = ++pointers
    const begin = async () => {
      const mine = ++turn
      const wait = (ms: number) => new Promise<void>((done, stop) => setTimeout(() => (mine === turn ? done() : stop(new Over())), ms))
      /** The pointer goes somewhere else, and what it was over is told. */
      const leave = () => {
        if (!over) return
        over.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, pointerId, isPrimary: true, pointerType: "mouse", relatedTarget: root }))
        over.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, relatedTarget: root }))
        over = null
      }
      const point = async (selector: string) => {
        const target = root.querySelector<HTMLElement>(selector)
        if (!target) return
        leave()
        const home = root.getBoundingClientRect(), box = target.getBoundingClientRect()
        const to = { x: box.left - home.left + box.width * 0.6, y: box.top - home.top + box.height * 0.62 }
        hand.style.translate = `${to.x}px ${to.y}px`
        if (hand.style.opacity !== "1") {
          hand.style.opacity = "1"
          at = { x: to.x + 60, y: to.y + 70 }
        }
        hand.animate([{ translate: `${at.x}px ${at.y}px` }, { translate: `${to.x}px ${to.y}px` }], { duration: 620, easing: ease.glide })
        at = to
        await wait(560)
      }
      const send = (target: Element, type: string, p: { x: number; y: number }, pressed: boolean) => {
        const home = root.getBoundingClientRect()
        target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, pointerId, isPrimary: true, pointerType: "mouse", button: type === "pointermove" ? -1 : 0, buttons: pressed ? 1 : 0, clientX: home.left + p.x, clientY: home.top + p.y }))
      }
      const travel = async (target: Element, by: { x?: number; y?: number }, ms: number, pressed: boolean) => {
        const from = at, start = performance.now()
        for (let k = 0; k < 1; ) {
          await new Promise(requestAnimationFrame)
          if (mine !== turn) throw new Over()
          k = Math.min((performance.now() - start) / ms, 1)
          const e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2
          at = { x: from.x + (by.x ?? 0) * e, y: from.y + (by.y ?? 0) * e }
          hand.style.translate = `${at.x}px ${at.y}px`
          send(target, "pointermove", at, pressed)
        }
      }
      const press = (on: boolean) => hand.animate(on ? [{ scale: 1 }, { scale: 0.84 }] : [{ scale: 0.84 }, { scale: 1 }], { duration: 140, easing: "ease-out", fill: "forwards" })
      const stage: Stage = {
        wait,
        point,
        drag: async (selector, by, ms = 900, hold = 0) => {
          await point(selector)
          const target = root.querySelector(selector)
          if (!target) return
          press(true)
          send(target, "pointerdown", at, true)
          try {
            await wait(120)
            await travel(target, by, ms, true)
            if (hold) await wait(hold)
          } finally {
            send(target, "pointerup", at, false)
          }
          press(false)
          await wait(160)
        },
        hold: async (selector, ms) => {
          await point(selector)
          const target = root.querySelector(selector)
          if (!target) return
          press(true)
          send(target, "pointerdown", at, true)
          try { await wait(ms) } finally { send(target, "pointerup", at, false) }
          press(false)
          await wait(160)
        },
        hover: async (selector, by = {}, ms = 900) => {
          const target = root.querySelector(selector)
          // Still over it: go on from here, or the pointer and what it shows part ways.
          if (target !== over) await point(selector)
          if (!target) return
          over = target
          // React builds its enter events from these two.
          send(target, "pointerover", at, false)
          target.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }))
          await travel(target, by, ms, false)
        },
        press: async (selector) => {
          await point(selector)
          hand.animate([{ scale: 1 }, { scale: 0.8, offset: 0.4 }, { scale: 1 }], { duration: 260, easing: "ease-out" })
          await wait(90)
          // The stage is inert: this reaches the component, but no focus can go astray.
          // `detail`: a press by hand. Without it the components take it for the keyboard, and show no movement.
          root.querySelector<HTMLElement>(selector)?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }))
          await wait(170)
        },
        type: async (from, to, set) => {
          for (let i = 1; i <= to.length; i++) {
            set(from + to.slice(0, i))
            await wait(70 + ((i * 37) % 60))
          }
        },
      }
      try {
        await wait(700)
        for (;;) await script.current(stage)
      } catch (error) {
        if (!(error instanceof Over)) throw error
      }
    }
    const seen = new IntersectionObserver(([entry]) => {
      clearTimeout(gone)
      if (entry.isIntersecting && !playing) {
        playing = true
        void begin()
      } else if (!entry.isIntersecting && playing) gone = setTimeout(restart, 400)
    }, { threshold: 0.55 })
    seen.observe(root)
    return () => { turn++; clearTimeout(gone); seen.disconnect() }
  }, [restart])

  return (
    <div ref={box} aria-hidden inert className={cn("relative overflow-hidden", className)}>
      {children}
      <span ref={pointer} style={{ opacity: 0 }} className="pointer-events-none absolute top-0 left-0 z-10 origin-top-left transition-opacity duration-300">
        <svg viewBox="0 0 20 22" className="w-5 drop-shadow-md"><path d="M2 1.6 17.4 10.9 10.4 12.4 6.6 18.9Z" className="fill-foreground stroke-background" strokeWidth={1.6} strokeLinejoin="round" /></svg>
      </span>
    </div>
  )
}

/** Fades its content over to a fresh start whenever `round` goes up. */
export function Round({ round, children }: { round: number; children: React.ReactNode }) {
  return <div key={round} className={cn("flex w-full min-w-0 justify-center", round > 0 && "animate-hf-rise motion-reduce:animate-none")}>{children}</div>
}
