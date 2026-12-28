"use client"

import * as React from "react"
import { cn } from "cn"

import { still } from "@/registry/base-nova/lib/holdfast-ui/animate"
import type { Locale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { clamp } from "@/registry/base-nova/lib/holdfast-ui/use-drag"

/* What the components with a line in them share: the line, its numbers, and moving along it. */

const days: Partial<Record<Locale, Intl.DateTimeFormat>> = {}
/** `2026-12-04` as `Dec 4`. Anything that is not a date stays as it is. */
export function writeDay(date: string, locale: Locale) {
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) return date
  days[locale] ??= new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" })
  // A figure space is as wide as a digit, so the 9th and the 10th take the same room.
  return days[locale].format(new Date(`${date}T00:00Z`)).replace(/(\D)(\d)(?!\d)(?=\D*$)/, "$1\u2007$2")
}

/**
 * Numbers whose digits turn like those of a counter. Unlike `Roll` they can be sent somewhere else
 * at any moment, so they stay readable under a hand that keeps moving.
 */
export function Digits({ text, className }: { text: string; className?: string }) {
  const all = [...text]
  return (
    // The digits stand side by side as boxes. On a page that runs from right to left they would come out backwards.
    <span dir="ltr" className={cn("inline-flex leading-tight whitespace-pre tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      {/* Drawn from attributes: what is read out, copied and found is the text above, once. The first is only there for the baseline. */}
      <span aria-hidden data-char={"\u200b"} className="before:content-[attr(data-char)]" />
      {all.map((char, i) => {
        const key = all.length - i
        if (!/\d/.test(char)) return <span key={`${key}${char}`} aria-hidden data-char={char} className="before:content-[attr(data-char)]" />
        return (
          <span key={key} aria-hidden className="h-lh overflow-clip [mask-image:linear-gradient(transparent,currentColor_14%,currentColor_86%,transparent)]">
            <span data-strip={"0\n1\n2\n3\n4\n5\n6\n7\n8\n9"} style={{ translate: `0 ${-10 * Number(char)}%` }} className="block transition-[translate] duration-300 ease-hf-glide before:block before:content-[attr(data-strip)] motion-reduce:transition-none" />
          </span>
        )
      })}
    </span>
  )
}

/**
 * A smooth line through evenly spaced values. It never swings past them, and breaks where one is missing.
 * With `steps` each value holds until the next one: a sum that grew on one day did not grow on the way there.
 */
export function curve(values: (number | null)[], steps = false) {
  const slope = values.map((v, i) => {
    const left = v === null || values[i - 1] == null ? null : v - values[i - 1]!
    const right = v === null || values[i + 1] == null ? null : values[i + 1]! - v
    if (left === null || right === null) return left ?? right ?? 0
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right)
  })
  return {
    /** The height at any place between the first (0) and the last value; `null` inside a gap. */
    at(x: number): number | null {
      const i = clamp(Math.floor(x), 0, values.length - 1), a = values[i], b = values[i + 1], t = x - i
      if (a == null || t < 1e-4) return t > 1 - 1e-4 && b != null ? b : a ?? null
      if (b == null) return null
      if (steps) return a
      return a + t * slope[i]! + t * t * (3 * (b - a) - 2 * slope[i]! - slope[i + 1]!) + t * t * t * (slope[i]! + slope[i + 1]! - 2 * (b - a))
    },
    /** As an SVG path, and the same closed down to `floor` for the ground under it. */
    path(sx: (x: number) => number, sy: (y: number) => number, floor?: number) {
      const n = (value: number) => Math.round(value * 100) / 100
      let d = "", from = 0
      values.forEach((v, i) => {
        if (v === null) return
        const last = values[i - 1]
        if (last == null) d += `M${n(sx((from = i)))} ${n(sy(v))}`
        else if (steps) d += `H${n(sx(i))}V${n(sy(v))}`
        else d += `C${n(sx(i - 2 / 3))} ${n(sy(last + slope[i - 1]! / 3))} ${n(sx(i - 1 / 3))} ${n(sy(v - slope[i]! / 3))} ${n(sx(i))} ${n(sy(v))}`
        if (values[i + 1] != null) return
        if (floor !== undefined) d += `L${n(sx(i))} ${floor}L${n(sx(from))} ${floor}Z`
      })
      return d
    },
    /** Days between two gaps make no line. They are drawn as dots. */
    dots(sx: (x: number) => number, sy: (y: number) => number) {
      return values.map((v, i) => (v !== null && values[i - 1] == null && values[i + 1] == null ? `M${sx(i)} ${sy(v)}h0` : "")).join("")
    },
  }
}

/** Runs after `goal`, and calls `draw` on the way. It can be sent somewhere else at any time. With `pace` 0 it is there at once. */
export function useChase(goal: number, pace: number, what: unknown, draw: (x: number) => void) {
  const x = React.useRef(goal), seen = React.useRef(what), now = React.useRef(draw)
  React.useLayoutEffect(() => { now.current = draw })
  React.useLayoutEffect(() => {
    let frame = 0, last = performance.now()
    // Another line: the old place means nothing on it.
    if (seen.current !== what) x.current = goal
    seen.current = what
    const step = (time: number) => {
      x.current += (goal - x.current) * (pace ? 1 - Math.exp((last - time) / pace) : 1)
      last = time
      if (still() || Math.abs(goal - x.current) < 0.01) x.current = goal
      now.current(x.current)
      if (x.current !== goal) frame = requestAnimationFrame(step)
    }
    step(last)
    return () => cancelAnimationFrame(frame)
  }, [goal, pace, what])
}
