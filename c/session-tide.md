# Session tide (`session-tide`)

A card that comes up shortly before something runs out. Water rises over the time left, and goes out again when it is renewed.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/session-tide
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/session-tide
```

## Use

```tsx
import { SessionTide } from "@/components/holdfast-ui/session-tide"

<SessionTide
  endsAt={session.expiresAt}
  warnAt={120_000}
  detail="What you have not saved will be lost."
  onExtend={async () => {
    const res = await fetch("/api/session", { method: "POST" })
    if (!res.ok) throw new Error("The server said no.")
    return (await res.json()).expiresAt
  }}
  onLeave={signOut}
  onEnd={signOut}
  labels={{ ended: "You have been signed out" }}
/>
```

## When to use it

- A sign-in that expires, seats held for a few minutes, an edit lock with a time limit.
- There is something the person can do about it, with one press.

## When to use something else

- News that needs no answer. Use `toast-stack`.
- A decision that has to be made before anything else. Use a dialog, or `confirm`.

## Props

### SessionTide

| Name | Type | Default | What it does |
|---|---|---|---|
| `endsAt` | `Date \| number` |  | When it ends, on the clock of `Date.now()`. Move it later and the water goes out. |
| `onExtend` | `() => Promise<Date \| number \| void>` |  | Renews. Resolve with the new end, or change `endsAt` yourself. Reject to say why not. |
| `warnAt` | `number` | `120000` | How long before the end the card comes up, in ms. |
| `onEnd` | `() => void` |  | Once, when the time has run out. A renewal still on its way is waited for, up to 10 s. |
| `title` | `ReactNode` | `labels.title` | What is about to end. |
| `detail` | `ReactNode` |  | What is lost or let go when the time runs out. |
| `leaveLabel` | `string` | `labels.leave` | The words of the second button. |
| `onLeave` | `() => unknown` |  | Ends it now. Without it there is no second button. |
| `labels` | `{ title, extend, ended, endedDetail, … }` |  | Replace the built-in texts. `ended` and `endedDetail` are what stands there afterwards. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | Into the card and on to its buttons. It never takes the focus by itself. |
| Enter / Space | Presses the button. |

## Reduced motion

The card and the water are simply there, and the level jumps once a second.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `card`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { CircleAlertIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Arc, still, Tick } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

export const sessionTideLabels = {
  en: {
    title: "Your session is about to end",
    extend: "Continue", extending: "Extending…", extended: "Extended", retry: "Try again",
    until: (time: string) => `Extended to ${time}`,
    failed: (why: string) => `Not extended. ${why}`,
    last: "Last seconds",
    ended: "Time is up", endedDetail: "", ok: "OK", leave: "Leave",
    timer: "Time left",
    left: (time: string) => `${time} left.`,
    duration: (h: number, m: number, s: number) => [h && `${h} ${h === 1 ? "hour" : "hours"}`, m && `${m} ${m === 1 ? "minute" : "minutes"}`, s && `${s} ${s === 1 ? "second" : "seconds"}`].filter(Boolean).join(" "),
  },
  zh: {
    title: "登录快过期了",
    extend: "继续", extending: "正在续…", extended: "已续上", retry: "再试一次",
    until: (time: string) => `已续到 ${time}`,
    failed: (why: string) => `没续上。${why}`,
    last: "马上到点",
    ended: "时间到了", endedDetail: "", ok: "知道了", leave: "退出",
    timer: "剩余时间",
    left: (time: string) => `还剩 ${time}。`,
    duration: (h: number, m: number, s: number) => [h && `${h} 小时`, m && `${m} 分`, s && `${s} 秒`].filter(Boolean).join(" "),
  },
}

export interface SessionTideProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** When it ends, on the clock of `Date.now()`. Move it later and the water goes out. */
  endsAt: Date | number
  /** How long before the end the card comes up, in ms. */
  warnAt?: number
  /** Renews. Resolve with the new end, or change `endsAt` yourself. Reject to say why not. */
  onExtend: () => unknown
  /** Once, when the time has run out. */
  onEnd?: () => void
  title?: React.ReactNode
  /** What is lost or let go when the time runs out. */
  detail?: React.ReactNode
  /** The words of the second button. */
  leaveLabel?: string
  /** Ends it now. Without it there is no second button. */
  onLeave?: () => unknown
  labels?: Partial<(typeof sessionTideLabels)["en"]>
}

/** How long "extended to …" stays before the card goes. */
const PAUSE = 2400
/** A renewal that is still on its way at the end is waited for this long. */
const GRACE = 10_000

const parts = (seconds: number) => [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60] as const
function digits(seconds: number) {
  const [h, m, s] = parts(seconds), two = (n: number) => String(n).padStart(2, "0")
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`
}
const why = (error: unknown) => (error instanceof Error ? error.message : typeof error === "string" ? error : "")

/** The clock, read again at every full second of what is left, and whenever the page comes back. */
function useNow(end: number) {
  const [now, setNow] = React.useState<number>()
  React.useLayoutEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      clearTimeout(timer)
      const at = Date.now(), left = end - at
      setNow(at)
      // Never longer than a second: timers stand still while a computer sleeps.
      if (left > -GRACE - 1000) timer = setTimeout(tick, left > 0 ? left % 1000 || 1000 : 1000)
    }
    timer = setTimeout(tick)
    const back = ["visibilitychange", "focus", "pageshow"] as const
    for (const name of back) window.addEventListener(name, tick, true)
    return () => { clearTimeout(timer); for (const name of back) window.removeEventListener(name, tick, true) }
  }, [end])
  return now
}

export function SessionTide({ endsAt, warnAt = 120_000, onExtend, onEnd, title, detail, leaveLabel, onLeave, labels, ...props }: SessionTideProps) {
  const t = useLabels(sessionTideLabels, labels), locale = useLocale()
  const given = +endsAt
  /** The end that `onExtend` answered with. It holds until `endsAt` says something else. */
  const [answer, setAnswer] = React.useState<{ from: number; to: number }>()
  const end = answer?.from === given ? answer.to : given
  const now = useNow(end)
  const [pending, setPending] = React.useState<"extend" | "leave">()
  const [error, setError] = React.useState<string>()
  const [renewed, setRenewed] = React.useState<number>()
  const [seen, setSeen] = React.useState(end)
  const [dismissed, setDismissed] = React.useState<number>()
  /** Already in the last stretch when the page opened: then it is simply there. */
  const [quiet, setQuiet] = React.useState<boolean>()
  const busy = React.useRef(false), latest = React.useRef(given), told = React.useRef<number>(undefined)
  React.useLayoutEffect(() => { latest.current = given })

  if (end !== seen) {
    setSeen(end)
    setError(undefined)
    // Later than before, while the card was up: that is a renewal, whoever made it. One so short that
    // the card has to stay is not stopped for: the water goes down, and the button is there at once.
    setRenewed(now !== undefined && end > seen && seen - now <= warnAt && end - now > warnAt ? end : undefined)
  }

  const left = now === undefined ? undefined : end - now
  const over = left !== undefined && left <= 0 && !(pending === "extend" && left > -GRACE)
  const kind = renewed !== undefined ? "renewed" as const : left === undefined || left > warnAt ? null : over ? (dismissed === end ? null : "ended" as const) : "counting" as const
  const seconds = Math.max(0, Math.ceil((left ?? 0) / 1000))
  if (left !== undefined && quiet === undefined) setQuiet(left <= warnAt)

  // What the card shows stays on it while it sinks away.
  const [last, setLast] = React.useState<{ kind: "counting" | "renewed" | "ended"; seconds: number; end: number }>()
  if (kind && (last?.kind !== kind || last.seconds !== seconds || last.end !== end)) setLast({ kind, seconds, end })
  const gone = React.useCallback(() => { setLast(undefined); setQuiet(false) }, [])

  // Said when it appears, and again with a minute and with ten seconds to go.
  const stage = kind !== "counting" ? kind : seconds <= 10 ? "ten" : seconds <= 60 ? "minute" : "far"
  const [said, setSaid] = React.useState<{ stage: typeof stage; seconds: number }>({ stage: null, seconds: 0 })
  if (stage !== said.stage) setSaid({ stage, seconds })

  React.useEffect(() => {
    if (!over || told.current === end) return
    told.current = end
    onEnd?.()
  }, [over, end, onEnd])
  React.useEffect(() => {
    if (renewed === undefined) return
    const done = setTimeout(() => setRenewed(undefined), PAUSE)
    return () => clearTimeout(done)
  }, [renewed])

  const run = async (what: "extend" | "leave") => {
    if (busy.current) return
    busy.current = true
    setPending(what)
    setError(undefined)
    try {
      const next = await (what === "extend" ? onExtend() : onLeave?.())
      if (what === "extend" && (typeof next === "number" || next instanceof Date)) setAnswer({ from: latest.current, to: +next })
    } catch (reason) {
      setError(why(reason))
    } finally {
      busy.current = false
      setPending(undefined)
    }
  }

  const clock = (at: number) => {
    const day = now !== undefined && new Date(at).toDateString() !== new Date(now).toDateString()
    return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...(day && { month: "short", day: "numeric" }) }).format(at)
  }
  const name = title ?? t.title
  const spoken = said.stage === null ? "" : said.stage === "renewed" ? t.until(clock(end)) : said.stage === "ended" ? t.ended : `${typeof name === "string" ? `${name}. ` : ""}${t.left(t.duration(...parts(said.stage === "minute" ? Math.min(said.seconds, 60) : said.seconds)))}`

  return (
    <>
      <LiveRegion message={spoken} />
      {last && (
        <Tide
          {...props}
          view={last}
          leaving={!kind}
          arrive={!quiet}
          onGone={gone}
          level={Math.min(1, Math.max(0, 1 - (last.seconds * 1000) / warnAt))}
          {...{ t, pending, error }}
          title={name}
          detail={detail}
          until={clock(last.end)}
          leave={onLeave ? leaveLabel ?? t.leave : undefined}
          onExtend={() => void run("extend")}
          onLeave={() => void run("leave")}
          onClose={() => setDismissed(end)}
        />
      )}
    </>
  )
}

interface TideProps extends Omit<React.ComponentProps<"div">, "title"> {
  view: { kind: "counting" | "renewed" | "ended"; seconds: number }
  leaving: boolean
  arrive: boolean
  onGone: () => void
  level: number
  t: (typeof sessionTideLabels)["en"]
  pending?: "extend" | "leave"
  error?: string
  title: React.ReactNode
  detail?: React.ReactNode
  until: string
  leave?: string
  onExtend: () => void
  onLeave: () => void
  onClose: () => void
}

function Tide({ view: { kind, seconds }, leaving, arrive, onGone, level, t, pending, error, title, detail, until, leave, onExtend, onLeave, onClose, className, ref, onFocus, ...props }: TideProps) {
  const id = React.useId()
  const card = React.useRef<HTMLDivElement>(null), main = React.useRef<HTMLButtonElement>(null)
  /** Where the keyboard was before it came here. */
  const from = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(ref, () => card.current!, [])
  const rose = React.useRef(arrive)
  React.useLayoutEffect(() => {
    if (rose.current && !still()) card.current!.animate([{ translate: "0 calc(100% + 1rem)", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 520, easing: ease.spring })
    rose.current = false
  }, [])
  React.useLayoutEffect(() => {
    if (!leaving) return
    const box = card.current!
    if (box.contains(document.activeElement) && from.current?.isConnected) from.current.focus({ preventScroll: true })
    if (still()) {
      const soon = setTimeout(onGone)
      return () => clearTimeout(soon)
    }
    const sink = box.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 40%", opacity: 0 }], { duration: 240, easing: "ease-in", fill: "forwards" })
    sink.onfinish = onGone
    return () => { sink.onfinish = null; sink.cancel() }
  }, [leaving, onGone])
  // A button that has just gone leaves the keyboard on the one that stays.
  const held = React.useRef(false)
  React.useLayoutEffect(() => {
    if (held.current && document.activeElement === document.body) main.current?.focus({ preventScroll: true })
  }, [kind])

  const ended = kind === "ended", out = kind === "renewed"
  const urgent = ended || (!out && seconds <= 10)
  const time = digits(seconds)
  // holdfast-ui-ignore H6: the time left is the one big thing on the card, and it has to be seen from across a desk
  const size = time.length > 5 ? "text-5xl" : "text-6xl"
  /** Drawn twice, on the ground and on the water, so both have to stand on the same spot. */
  const figure = (
    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
      <span dir="ltr" className={cn("leading-none font-semibold tracking-tight tabular-nums", size)}>{time}</span>
      {urgent && !ended && (
        <span className="flex items-center gap-1 text-xs font-medium">
          <TriangleAlertIcon aria-hidden className="size-3.5" />
          {t.last}
        </span>
      )}
    </span>
  )

  return (
    <Card
      ref={card}
      data-slot="session-tide"
      data-state={kind}
      role="region"
      aria-labelledby={id}
      inert={leaving}
      {...props}
      onFocus={(event) => {
        onFocus?.(event)
        held.current = true
        if (!event.currentTarget.contains(event.relatedTarget)) from.current = event.relatedTarget as HTMLElement | null
      }}
      onBlur={(event) => { props.onBlur?.(event); if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) held.current = false }}
      className={cn(surface.tray, "fixed inset-x-4 bottom-4 z-50 mx-auto max-h-[calc(100dvh-2rem)] max-w-80 overflow-y-auto text-start shadow-lg", className)}
    >
      <div className={cn(surface.sheet, "gap-2.5")}>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id={id} className="font-medium text-pretty wrap-anywhere">{ended ? t.ended : title}</h2>
          {(ended ? t.endedDetail : detail) && <p className="text-muted-foreground text-pretty wrap-anywhere">{ended ? t.endedDetail : detail}</p>}
        </div>
        <div data-slot="session-tide-tank" className="relative isolate h-28 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-foreground/6 ring-inset dark:bg-foreground/6">
          {out ? (
            <p className="absolute inset-0 flex items-center justify-center gap-2 px-3 text-center text-xl font-medium tabular-nums">
              <Tick draw className="size-5 shrink-0 text-success" />
              {t.until(until)}
            </p>
          ) : (
            // Not live: a number that is read out every second helps nobody.
            <div role="timer" aria-label={t.timer} className={cn("absolute inset-0", urgent && "text-destructive")}>{figure}</div>
          )}
          <Water level={out ? 0 : level} beat={seconds} still={pending === "extend"} urgent={urgent}>
            {!out && figure}
          </Water>
        </div>
        {error !== undefined && !out && (
          <p role="alert" className="flex animate-hf-nudge items-start gap-1.5 text-destructive motion-reduce:animate-none">
            <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span className="min-w-0 wrap-anywhere">{t.failed(error)}</span>
          </p>
        )}
      </div>
      <div className={cn(surface.controls, "flex-row-reverse justify-center px-2 pt-2 pb-1")}>
        <Button
          ref={main}
          type="button"
          aria-disabled={pending !== undefined || out || undefined}
          aria-busy={pending === "extend" || undefined}
          onClick={() => { if (ended) onClose(); else if (!out) onExtend() }}
          onKeyDown={(event) => { if (event.repeat) event.preventDefault() }}
          className={cn(touch, "min-w-24 flex-1 aria-disabled:opacity-100", pending !== undefined && "aria-disabled:cursor-progress")}
        >
          {pending === "extend" && <Arc />}
          {out && <Tick draw className="size-4" />}
          {ended ? t.ok : out ? t.extended : pending === "extend" ? t.extending : error !== undefined ? t.retry : t.extend}
        </Button>
        {leave !== undefined && !ended && (
          <Button type="button" variant="ghost" aria-disabled={pending !== undefined || out || undefined} onClick={() => { if (!out) onLeave() }} className={cn(touch, "h-auto min-h-8 max-w-full shrink whitespace-normal text-muted-foreground")}>
            {pending === "leave" && <Arc />}
            {leave}
          </Button>
        )}
      </div>
    </Card>
  )
}

/**
 * The water in the tank, with the same number on it in the colour of the ground. It rests
 * in the shape of two quiet waves, swells a little when a second goes by, and then is still.
 */
function Water({ level, beat, still: stopped, urgent, children }: { level: number; beat: number; still: boolean; urgent: boolean; children: React.ReactNode }) {
  const front = React.useRef<HTMLDivElement>(null), back = React.useRef<HTMLDivElement>(null)
  const at = React.useRef<number>(null)

  React.useLayoutEffect(() => {
    if (stopped) return
    // Never quite dry while time is running, so that there is water to watch.
    const to = level && 0.08 + level * 0.92
    const draw = (high: number, swell: number) => {
      at.current = high
      const shape = (turn: number, lift: number) => {
        const wave = Math.min(1, high * 8, (1 - high) * 8)
        const top = Array.from({ length: 17 }, (_, i) => `${(i / 16) * 100}% calc(${(1 - high) * 100}% + ${(Math.sin((i / 16) * Math.PI * 2.5 + turn) * (3 + swell) * wave - lift * wave).toFixed(2)}px)`)
        return `polygon(${top.join()},100% 100%,0 100%)`
      }
      front.current!.style.clipPath = shape(0.6 + swell * 0.25, 0)
      back.current!.style.clipPath = shape(3.2 - swell * 0.25, 4)
    }
    const start = at.current
    if (start === null || still()) return draw(to, 0)
    const long = Math.abs(to - start) > 0.2 ? 600 : 700, began = performance.now()
    let frame = requestAnimationFrame(function step(time) {
      const k = Math.min(Math.max((time - began) / long, 0), 1)
      draw(start + (to - start) * (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2), Math.sin(Math.PI * k) * 2.5)
      if (k < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [level, beat, stopped])

  return (
    <div aria-hidden>
      <div ref={back} className={cn("absolute inset-0", urgent ? "bg-destructive/35" : "bg-info-vivid/35")} />
      <div ref={front} data-water="" className={cn("absolute inset-0 text-background", urgent ? "bg-destructive" : "bg-info-vivid")}>{children}</div>
    </div>
  )
}
```
