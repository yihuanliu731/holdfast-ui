"use client"

import * as React from "react"

/** Where the hand is during a drag. Distances in px from where it began, speeds in px per ms. */
export interface Drag {
  x: number
  y: number
  dx: number
  dy: number
  vx: number
  vy: number
  shiftKey: boolean
}

export interface DragHandlers {
  /** The drag has begun. Return `false` to leave this press alone. */
  onStart?: (drag: Drag, event: React.PointerEvent<HTMLElement>) => boolean | void
  onMove?: (drag: Drag) => void
  /** `cancelled` is true after Escape, or when the system took the pointer away: put everything back. */
  onEnd?: (drag: Drag, cancelled: boolean) => void
  /** Px to move before it counts as a drag. Until then a press stays a press. */
  threshold?: number
  disabled?: boolean
}

/**
 * Follows a mouse, a finger or a pen. Spread the result on the element, and say with
 * `touch-none`, `touch-pan-y` or `touch-pan-x` which way a finger may still scroll.
 * It is only the quick way: everything it does also needs a way by keyboard.
 */
export function useDrag(handlers: DragHandlers) {
  const now = React.useRef(handlers)
  const stop = React.useRef<() => void>(undefined)
  React.useLayoutEffect(() => {
    now.current = handlers
  })
  React.useLayoutEffect(() => () => stop.current?.(), [])

  const [onPointerDown] = React.useState(() => (event: React.PointerEvent<HTMLElement>) => {
    const { threshold = 0, disabled } = now.current
    if (disabled || event.button || !event.isPrimary || stop.current) return
    const element = event.currentTarget, id = event.pointerId, from = { x: event.clientX, y: event.clientY }
    let trail = [{ ...from, t: event.timeStamp }]
    let last: Drag = { ...from, dx: 0, dy: 0, vx: 0, vy: 0, shiftKey: event.shiftKey }
    let going = false

    const begin = () => {
      // The one of now: with a threshold the page may have been drawn again since the press.
      if (now.current.onStart?.(last, event) === false) return done()
      going = true
      try {
        // Outside the element, over a frame, outside the window: it is still ours.
        element.setPointerCapture(id)
      } catch { /* The pointer is already gone, or was never a real one. */ }
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      trail = [...trail.filter((p) => e.timeStamp - p.t < 80), { x: e.clientX, y: e.clientY, t: e.timeStamp }]
      const first = trail[0]!, time = Math.max(e.timeStamp - first.t, 1)
      last = { x: e.clientX, y: e.clientY, dx: e.clientX - from.x, dy: e.clientY - from.y, vx: (e.clientX - first.x) / time, vy: (e.clientY - first.y) / time, shiftKey: e.shiftKey }
      if (!going && Math.hypot(last.dx, last.dy) >= threshold) begin()
      if (going) now.current.onMove?.(last)
    }
    const end = (cancelled: boolean) => {
      const was = going
      done()
      if (!was) return
      // The press that ends a drag is not a click on what lies under it. After Escape the
      // button is still down, so the click is still to come.
      if (threshold) {
        const swallow = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation() }
        const until = () => {
          window.addEventListener("click", swallow, { capture: true, once: true })
          setTimeout(() => window.removeEventListener("click", swallow, true))
        }
        if (cancelled) window.addEventListener("pointerup", until, { capture: true, once: true })
        else until()
      }
      now.current.onEnd?.(last, cancelled)
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      // Held still before letting go: that is no throw.
      if (e.timeStamp - trail.at(-1)!.t > 60) last = { ...last, vx: 0, vy: 0 }
      end(false)
    }
    const cancel = (e: PointerEvent) => { if (e.pointerId === id) end(true) }
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !going) return
      e.preventDefault()
      e.stopPropagation()
      end(true)
    }
    function done() {
      going = false
      stop.current = undefined
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", cancel)
      window.removeEventListener("keydown", key, true)
    }
    stop.current = done
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", cancel)
    window.addEventListener("keydown", key, true)
    if (!threshold) begin()
  })
  return { onPointerDown }
}

/**
 * For rows and columns that a finger also scrolls over: a mouse takes hold at once, a finger after
 * resting for a moment. Give the result to `onPointerDown`, and leave out `touch-none`. `box` is what scrolls.
 */
export function useLongPress(box: React.RefObject<HTMLElement | null>, begin: (event: React.PointerEvent<HTMLElement>) => void) {
  const taken = React.useRef(false), stop = React.useRef<() => void>(undefined)
  React.useLayoutEffect(() => {
    // Scrolling can only be refused here, and only from the very first movement on.
    const element = box.current!, stay = (event: TouchEvent) => { if (taken.current) event.preventDefault() }
    element.addEventListener("touchmove", stay, { passive: false })
    return () => {
      element.removeEventListener("touchmove", stay)
      stop.current?.()
    }
  }, [box])
  return (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "touch") return begin(event)
    const { currentTarget, target, pointerId, clientX, clientY, timeStamp } = event, over = new AbortController(), { signal } = over
    const timer = setTimeout(() => {
      taken.current = true
      begin({ currentTarget, target, pointerId, clientX, clientY, timeStamp, button: 0, isPrimary: true, shiftKey: false } as unknown as React.PointerEvent<HTMLElement>)
    }, 320)
    const end = () => {
      over.abort()
      clearTimeout(timer)
      taken.current = false
    }
    stop.current = end
    window.addEventListener("pointermove", (e) => { if (!taken.current && Math.hypot(e.clientX - clientX, e.clientY - clientY) > 8) end() }, { signal })
    for (const name of ["pointerup", "pointercancel"]) window.addEventListener(name, end, { signal })
  }
}

/**
 * A value that is changed by hand, and that this component or whoever uses it may keep. `change` asks
 * for another one, `commit` says that the hand is done, `undo` goes back to where it began. What
 * counts is what comes back with the next picture: a value that was not taken is forgotten, and
 * `onValueCommitted` gets the one that was, once, and only when a hand has changed it.
 * `now` is the value at this moment, also before it is drawn. Do not ask for it while drawing.
 */
export function useValue<T>(given: T | undefined, first: T, { onValueChange, onValueCommitted, same = Object.is }: { onValueChange?: (value: T) => void; onValueCommitted?: (value: T) => void; same?: (a: T, b: T) => boolean }) {
  const [own, setOwn] = React.useState(first)
  const [, redraw] = React.useReducer((n: number) => n + 1, 0)
  const value = given === undefined ? own : given
  const latest = React.useRef(value)
  /** Set from the first change until it is saved: what the value was before. */
  const work = React.useRef<{ from: T; over: boolean }>(undefined)
  const heard = React.useRef({ onValueChange, onValueCommitted, same })
  const [hand] = React.useState(() => {
    const change = (next: T) => {
      if (heard.current.same(next, latest.current)) return
      work.current ??= { from: latest.current, over: false }
      latest.current = next
      setOwn(() => next)
      // Also when nothing comes of it: only then is it known that nothing did.
      redraw()
      heard.current.onValueChange?.(next)
    }
    return {
      now: () => latest.current,
      change,
      commit: () => {
        if (!work.current) return
        work.current.over = true
        redraw()
      },
      undo: () => {
        if (work.current) change(work.current.from)
        work.current = undefined
      },
    }
  })
  React.useLayoutEffect(() => {
    latest.current = value
    heard.current = { onValueChange, onValueCommitted, same }
    const done = work.current
    if (!done?.over) return
    work.current = undefined
    if (!same(done.from, value)) onValueCommitted?.(value)
  })
  // Taken away before there was another picture: what was asked for last is all there is to save.
  React.useLayoutEffect(() => () => {
    const done = work.current, { same, onValueCommitted } = heard.current
    if (done?.over && !same(done.from, latest.current)) onValueCommitted?.(latest.current)
  }, [])
  return { value, ...hand }
}

/** Boxes and pointers are measured on the screen, after any scaling; styles are set before it. Divide by this to get from one to the other. */
export const scaleOf = (element: HTMLElement) => {
  const { width } = element.getBoundingClientRect(), { offsetWidth } = element
  // `offsetWidth` is a whole number, so less than 1 px apart is the same.
  return offsetWidth && Math.abs(width - offsetWidth) >= 1 ? width / offsetWidth : 1
}

/**
 * For scrolling on while the hand rests at an edge. Ask the result on every frame, with how many px the
 * hand is past the edge: below 0 at the start, above 0 at the end, 0 in between. It answers how far to
 * scroll now, in whole px, and goes by the clock: as fast on a slow screen as on a quick one.
 */
export function creeper(limit = 14) {
  let last = 0, rest = 0
  return (past: number) => {
    const now = performance.now(), frames = now - last > 250 ? 1 : (now - last) / 16.7
    last = now
    rest = past ? rest + clamp(past / 4, -limit, limit) * frames : 0
    const whole = Math.trunc(rest)
    rest -= whole
    return whole
  }
}

/** How far something gives when it is pulled past its end: less and less, never more than `limit` px. */
export const rubber = (past: number, limit = 24) => Math.sign(past) * limit * (1 - 1 / (Math.abs(past) / limit / 1.8 + 1))

export const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max)

/** The nearest step, without the crumbs of binary fractions: 0.30000000000000004 is 0.3. */
export const toStep = (n: number, step: number, min = 0) => Number((min + Math.round((n - min) / step) * step).toFixed(10))
