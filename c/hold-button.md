# Hold button (`hold-button`)

A button for what cannot be undone. It fills like a glass while you hold it, runs when it is full, and empties again if you let go too early.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/hold-button
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/hold-button
```

## Use

```tsx
import { HoldButton } from "@/components/holdfast-ui/hold-button"

<HoldButton icon={<Trash2Icon />} action={() => api.deleteProject(id)} labels={{ pending: "Deleting…", success: "Deleted" }}>
  Hold to delete
</HoldButton>
```

## When to use it

- Deleting, publishing or stopping something, when a dialog would be too much and a single click too little.
- The last step in a dialog that already says what will be lost.

## When to use something else

- What can be undone. Do it at once, and offer to undo it.
- When people have to read a list of what will be lost first. Use `confirm`.
- Paying on a phone. `slide-confirm` is easier with a thumb.

## Props

### HoldButton

| Name | Type | Default | What it does |
|---|---|---|---|
| `children` | `ReactNode` |  | What it says. Say that it has to be held: “Hold to delete”. |
| `action` | `() => unknown` |  | The work to do, once the button has been held long enough. The button follows the promise it returns. |
| `onStatusChange` | `(status) => void` |  | `idle`, `holding`, `armed`, `pending`, `success` or `error`. |
| `onError` | `(error: unknown) => void` |  | Gets what `action` threw. |
| `icon` | `ReactNode` |  | Stands before the text. |
| `duration` | `number` | `1200` | How long to hold, in milliseconds. |
| `successDuration` | `number` |  | How long the result stays before the button is ready again. Without it, it stays for good. |
| `tone` | `"danger" \| "default"` | `"danger"` | `danger` is for what cannot be undone. |
| `fallback` | `boolean` | `true` | For people who cannot hold a button down: a short press by keyboard or screen reader asks for a second one. |
| `size` | `"sm" \| "default"` | `"default"` | `sm` is as high as a normal button. |
| `disabled` | `boolean` | `false` | Cannot be pressed. |
| `labels` | `{ seconds, how, again, pending, success, error, failed }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Space / Enter, held | The same as holding the mouse button. Letting go early takes it back. |
| Space / Enter, twice | A short press asks “Press again to confirm”, the second one runs it. |
| Escape | Takes it back. |

## Reduced motion

The colour still rises to show the time, but flat and without waves. Letting go empties it at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Arc, still, Tick } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"

export const holdButtonLabels = {
  en: {
    seconds: (n: string) => `${n} s`,
    how: (n: string, twice: boolean) => `Hold for ${n} seconds${twice ? ", or press twice" : ""}.`,
    again: "Press again to confirm",
    pending: "Working…",
    success: "Done",
    error: "Hold to try again",
    failed: "That did not work. You can try again.",
  },
  zh: {
    seconds: (n: string) => `${n} 秒`,
    how: (n: string, twice: boolean) => `按住 ${n} 秒才会执行${twice ? "，也可以按两次" : ""}。`,
    again: "再按一次确认",
    pending: "正在处理…",
    success: "完成",
    error: "按住重试",
    failed: "操作失败，可以重试。",
  },
}

export type HoldButtonStatus = "idle" | "holding" | "armed" | "pending" | "success" | "error"

export interface HoldButtonProps extends Omit<React.ComponentProps<typeof Button>, "onClick" | "size" | "variant" | "disabled" | "render"> {
  /** The work to do, once the button has been held long enough. The button follows the promise it returns. */
  action?: () => unknown
  onStatusChange?: (status: HoldButtonStatus) => void
  onError?: (error: unknown) => void
  /** Stands before the text. */
  icon?: React.ReactNode
  /** How long to hold, in milliseconds. */
  duration?: number
  /** How long the result stays before the button is ready again, in milliseconds. Without it, it stays for good. */
  successDuration?: number
  /** `danger` is for what cannot be undone. */
  tone?: "danger" | "default"
  /** For people who cannot hold a button down: a short press by keyboard or screen reader asks for a second one. */
  fallback?: boolean
  /** `sm` is as high as a normal button. */
  size?: "sm" | "default"
  disabled?: boolean
  labels?: Partial<(typeof holdButtonLabels)["en"]>
}

const faces = ["idle", "armed", "pending", "success", "error"] as const
/** A second press sooner than this belongs to the first: a double tap is no answer. */
const TWICE = 300

const seconds = (ms: number) => (Math.ceil(ms / 100 - 1e-6) / 10).toFixed(1)

/** The outline of the water: `level` from 0 to 1, its surface `swell` px high. */
function surfaceAt(level: number, swell: number, phase: number) {
  const points = ["0% 101%"]
  for (let i = 0; i <= 28; i++) {
    const wave = Math.sin(i * 0.42 + phase) * 0.65 + Math.sin(i * 0.23 - phase * 0.7) * 0.35
    // Empty is empty and full is full, whatever the waves do.
    points.push(`${((i / 28) * 100).toFixed(2)}% calc(${((1 - level) * 100).toFixed(2)}% + ${((wave + 1 - 2 * level) * swell).toFixed(2)}px)`)
  }
  return `polygon(${points.join()},100% 101%)`
}
const DRY = surfaceAt(0, 0, 0)

export function HoldButton({ action, onStatusChange, onError, icon, duration = 1200, successDuration, tone = "danger", fallback = true, size = "default", disabled = false, labels, className, children, type = "button", ref, "aria-describedby": describedBy, onPointerDown, onPointerUp, onContextMenu, onKeyDown, onKeyUp, onBlur, ...props }: HoldButtonProps) {
  const t = useLabels(holdButtonLabels, labels)
  const how = React.useId()
  const [status, setStatus] = React.useState<HoldButtonStatus>("idle")
  const [runs, setRuns] = React.useState(0)
  const button = React.useRef<HTMLButtonElement>(null)
  // Whoever passes a ref, a tooltip for example, gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => button.current!, [])
  const water = React.useRef<HTMLSpanElement>(null)
  const foam = React.useRef<HTMLSpanElement>(null)
  const running = React.useRef(false)
  const tide = React.useRef({ level: 0, goal: 0, held: false, swell: 0, phase: 0, last: 0, frame: 0 })
  const letGo = React.useRef<() => void>(undefined)
  const since = React.useRef(0)
  const touched = React.useRef(-Infinity)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const mounted = React.useRef(false)
  /** The water runs on over many pictures, and work takes its time. Both have to end with what the page says by then. */
  const latest = React.useRef({ action, onStatusChange, onError, duration, successDuration, disabled, t })
  React.useLayoutEffect(() => { latest.current = { action, onStatusChange, onError, duration, successDuration, disabled, t } })

  React.useLayoutEffect(() => {
    mounted.current = true
    const { current } = tide
    return () => {
      mounted.current = false
      letGo.current?.()
      clearTimeout(timer.current)
      cancelAnimationFrame(current.frame)
      current.frame = 0
    }
  }, [])
  // Ready again only once the end of the last run is on the screen. Before that, the
  // button still looks the way it did, and a press would do the work a second time.
  React.useLayoutEffect(() => { running.current = false }, [runs])

  const change = (next: HoldButtonStatus) => {
    if (!mounted.current) return
    setStatus(next)
    latest.current.onStatusChange?.(next)
  }

  /** Lets the water go to `goal`. While the button is held it rises at the pace of the clock. */
  const flow = (goal: number, held = false) => {
    const w = tide.current
    w.goal = goal
    w.held = held
    if (w.frame) return
    w.last = 0
    const step = (now: number) => {
      const past = w.last ? now - w.last : 0, calm = still(), { duration, disabled, t } = latest.current
      if (w.held && disabled) back()
      w.last = now
      // It falls much faster than it rises.
      if (w.held) w.level = Math.min(1, w.level + past / duration)
      else w.level = calm || Math.abs(w.goal - w.level) < 0.004 ? w.goal : w.level + (w.goal - w.level) * (1 - Math.exp(-past / 75))
      const moving = w.held || w.level !== w.goal
      w.swell += ((moving && !calm ? 2.6 : 0) - w.swell) * (1 - Math.exp(-past / (moving ? 160 : 260)))
      w.phase += past / 130
      const full = w.held && w.level === 1
      if (!moving && w.swell < 0.05) w.swell = 0
      water.current!.style.clipPath = surfaceAt(w.level, w.swell, w.phase)
      foam.current!.style.clipPath = surfaceAt(w.level, w.swell * 1.9, w.phase * 0.8 + 2)
      for (const time of button.current!.querySelectorAll("[data-time]")) time.textContent = t.seconds(seconds(duration * (1 - w.level)))
      if (full) {
        letGo.current?.()
        w.held = false
        void run()
      }
      w.frame = moving || w.swell ? requestAnimationFrame(step) : 0
    }
    w.frame = requestAnimationFrame(step)
  }

  const run = async () => {
    if (running.current) return
    running.current = true
    clearTimeout(timer.current)
    change("pending")
    flow(1)
    // Full: one small knock, in the hand and on the screen.
    try { navigator.vibrate?.(12) } catch { /* Not everybody may. */ }
    if (!still()) button.current?.animate([{ translate: "0 0" }, { translate: "0 2px", scale: "0.985" }, { translate: "0 -1.5px", scale: "1.012" }, { translate: "0 0.5px" }, { translate: "0 0" }], { duration: 300, easing: "ease-out" })
    try {
      await latest.current.action?.()
      if (!mounted.current) return
      change("success")
      const { successDuration } = latest.current
      if (successDuration !== undefined) timer.current = setTimeout(() => { change("idle"); flow(0) }, successDuration)
    } catch (error) {
      if (!mounted.current) return
      change("error")
      flow(0)
      latest.current.onError?.(error)
    } finally {
      setRuns((n) => n + 1)
    }
  }

  const back = (next: HoldButtonStatus = "idle") => {
    letGo.current?.()
    clearTimeout(timer.current)
    flow(next === "armed" ? 0.16 : 0)
    change(next)
  }
  /** One short press without a hand on it. The second one does the work. */
  const tap = () => {
    if (running.current || !fallback || status === "success") return
    const now = performance.now()
    if (status !== "armed") {
      since.current = now
      back("armed")
      timer.current = setTimeout(() => back(), 5000)
    } else if (now - since.current > TWICE) void run()
  }

  const hold = (inside?: (event: PointerEvent) => boolean) => {
    if (disabled || running.current || letGo.current || status === "success") return
    clearTimeout(timer.current)
    since.current = performance.now()
    const quit = () => back()
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      back()
    }
    const move = (event: PointerEvent) => { if (inside && !inside(event)) back() }
    letGo.current = () => {
      letGo.current = undefined
      window.removeEventListener("blur", quit)
      window.removeEventListener("keydown", key, true)
      window.removeEventListener("pointermove", move)
      if (inside) for (const end of ["pointerup", "pointercancel"]) window.removeEventListener(end, quit)
    }
    window.addEventListener("blur", quit)
    window.addEventListener("keydown", key, true)
    window.addEventListener("pointermove", move)
    if (inside) for (const end of ["pointerup", "pointercancel"]) window.addEventListener(end, quit)
    change("holding")
    flow(1, true)
  }

  // Not among our own props, but a tooltip hands one over.
  const { onClick } = props as Pick<React.ComponentProps<typeof Button>, "onClick">
  const busy = status === "pending", face = status === "holding" ? "idle" : status
  const words: Record<(typeof faces)[number], React.ReactNode> = {
    idle: <>{icon}<span>{children}</span></>,
    armed: <>{icon}<span>{t.again}</span></>,
    pending: <><Arc /><span>{t.pending}</span></>,
    success: <><Tick draw={status === "success"} /><span>{t.success}</span></>,
    error: <><RotateCcwIcon aria-hidden /><span>{t.error}</span></>,
  }
  /** Drawn twice, exactly on top of itself: once dry, once under water. */
  const picture = (
    <span className={cn("grid w-full items-center", size === "sm" ? "grid-cols-[1fr_auto] gap-3 px-2.5 py-1" : "grid-cols-[1fr_auto_1fr] gap-2 px-3 py-2")}>
      {size !== "sm" && <span />}
      <span className="grid min-w-0">
        {faces.map((name) => (
          <span key={name} className={cn("col-start-1 row-start-1 flex min-w-0 items-center justify-center gap-2 text-balance transition-[opacity,translate,filter,visibility] ease-hf-glide wrap-anywhere motion-reduce:transition-none", name === face ? "duration-400" : cn("invisible opacity-0 blur-xs duration-150", faces.indexOf(name) < faces.indexOf(face) ? "-translate-y-[0.8em]" : "translate-y-[0.8em]"))}>
            {words[name]}
          </span>
        ))}
      </span>
      <span aria-hidden data-time="" className={cn("text-right text-xs whitespace-nowrap tabular-nums transition-opacity duration-200 motion-reduce:transition-none", face === "idle" ? "opacity-70" : "opacity-0")}>
        {t.seconds(seconds(duration))}
      </span>
    </span>
  )

  return (
    <>
      <Button
        ref={button}
        data-slot="hold-button"
        data-status={status}
        type={type}
        variant="outline"
        disabled={disabled}
        // Not `disabled`: a disabled button drops the keyboard focus.
        aria-disabled={busy || undefined}
        aria-busy={busy || undefined}
        aria-describedby={describedBy ? `${describedBy} ${how}` : how}
        {...props}
        // Whoever listens as well is told first.
        onPointerDown={(event) => {
          onPointerDown?.(event)
          if (event.button || !event.isPrimary) return
          const target = event.currentTarget
          // A little beyond the edge still counts: hands are not that steady.
          hold(({ clientX: x, clientY: y }) => { const box = target.getBoundingClientRect(); return x > box.left - 12 && x < box.right + 12 && y > box.top - 12 && y < box.bottom + 12 })
        }}
        onPointerUp={(event) => { onPointerUp?.(event); touched.current = performance.now() }}
        onContextMenu={(event) => { onContextMenu?.(event); if (letGo.current) event.preventDefault() }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.key === "Escape" && status === "armed") { event.stopPropagation(); return back() }
          if (event.key !== "Enter" && event.key !== " ") return
          event.preventDefault()
          if (event.repeat) return
          if (status === "armed") tap()
          else hold()
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event)
          if (event.key !== "Enter" && event.key !== " ") return
          event.preventDefault()
          if (!letGo.current) return
          if (fallback && performance.now() - since.current < 400) tap()
          else back()
        }}
        // Screen readers press without a hand and without a key.
        onClick={(event) => { onClick?.(event); if (performance.now() - touched.current > 400) tap() }}
        onBlur={(event) => { onBlur?.(event); if (letGo.current || status === "armed") back() }}
        className={cn(
          "relative isolate max-w-full touch-manipulation overflow-hidden rounded-lg bg-card p-0 text-sm whitespace-normal select-none [-webkit-touch-callout:none] hover:bg-card dark:bg-foreground/8 dark:hover:bg-foreground/10",
          size === "sm" ? "h-auto min-h-8" : "h-auto min-h-11",
          tone === "danger" ? "text-destructive hover:text-destructive" : "text-foreground",
          "aria-disabled:cursor-progress",
          // Full to the brim: nothing pale is left around it.
          (busy || status === "success") && (tone === "danger" ? "border-destructive dark:border-destructive" : "border-primary dark:border-primary"),
          status === "error" && "animate-hf-nudge motion-reduce:animate-none",
          className
        )}
      >
        {picture}
        <span ref={foam} aria-hidden style={{ clipPath: DRY }} className={cn("absolute inset-0", tone === "danger" ? "bg-destructive/30" : "bg-primary/30")} />
        <span ref={water} aria-hidden data-water="" style={{ clipPath: DRY }} className={cn("absolute inset-0 grid items-center bg-[image:linear-gradient(to_bottom,var(--hf-sheen,transparent),transparent)]", tone === "danger" ? "bg-destructive text-background" : "bg-primary text-primary-foreground")}>
          {picture}
        </span>
      </Button>
      <span id={how} className="sr-only">{t.how(seconds(duration), fallback)}</span>
      <LiveRegion message={status === "armed" ? t.again : status === "success" ? t.success : status === "error" ? t.failed : ""} />
    </>
  )
}
```
