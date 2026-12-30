# Step track (`step-track`)

Shows where somebody is in a form of several steps. Going on, the colour runs along the line and opens the next dot. Without room for a row it becomes one line that opens.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/step-track
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/step-track
```

## Use

```tsx
import { StepTrack } from "@/components/holdfast-ui/step-track"

<StepTrack
  current={step}
  onStepSelect={setStep}
  steps={[
    { id: "account", title: "Account" },
    { id: "papers", title: "Papers", description: "3 of 5 uploaded", progress: 0.6 },
    { id: "review", title: "Review" },
  ]}
/>
```

## When to use it

- Three to eight steps that people fill in one after the other: opening an account, an order, a request.
- When going back to change something is normal.

## When to use something else

- Work a machine does by itself. Use `run-timeline`.
- Pages that can be visited in any order. Those are tabs.

## Props

### StepTrack

| Name | Type | Default | What it does |
|---|---|---|---|
| `steps` | `Step[]` |  | Each has `id`, `title`, and if you like `description`, `status` (`error` or `skipped`) and `progress` from 0 to 1. |
| `current` | `string \| null` |  | The id of the step the person is in. `null` when all of them are done. An id that is none of the steps counts as not started. |
| `onStepSelect` | `(id: string) => void` |  | Makes steps pressable. Without it the track only shows the way. |
| `canSelect` | `(step: Step, index: number) => boolean` | `steps behind` | Which steps can be pressed. At first, the ones already behind. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | A row turns into one line that opens when there is no room for it. |
| `labels` | `{ steps, place, now, finished, ahead, done, current, todo, error, skipped }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | From one step that can be pressed to the next. |
| Enter / Space | Goes to that step. On a narrow screen: opens the list. |

## Reduced motion

Line, dot and tick are in their new place at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

-

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { Button as Press } from "@base-ui/react/button"
import { Collapsible } from "@base-ui/react/collapsible"
import { ChevronDownIcon, MinusIcon } from "lucide-react"
import { cn } from "cn"

import { Ripple, Roll, still, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { touch } from "@/lib/holdfast-ui/motion"
import { clamp } from "@/lib/holdfast-ui/use-drag"

export const stepTrackLabels = {
  en: {
    steps: "Steps",
    place: (at: number, of: number) => `Step ${at} of ${of}`,
    now: (place: string, title: string) => `${place}: ${title}`,
    finished: "All steps done",
    ahead: "Not started yet",
    done: "Done",
    current: "Current step",
    todo: "Still to come",
    error: "Needs attention",
    skipped: "Skipped",
  },
  zh: {
    steps: "步骤",
    place: (at: number, of: number) => `第 ${at} 步，共 ${of} 步`,
    now: (place: string, title: string) => `${place}：${title}`,
    finished: "全部完成",
    ahead: "还没开始",
    done: "已完成",
    current: "当前步骤",
    todo: "还没到",
    error: "需要处理",
    skipped: "已跳过",
  },
}

export interface Step {
  id: string
  title: string
  description?: string
  /** `error`: something in it has to be put right, and the description says what. `skipped`: passed by on purpose. */
  status?: "error" | "skipped"
  /** From 0 to 1, how far this step itself has come. The line runs on by as much. */
  progress?: number
}

export interface StepTrackProps extends Omit<React.ComponentProps<"div">, "children" | "onSelect"> {
  steps: Step[]
  /** The id of the step the person is in. `null` when all of them are done. An id that is none of the steps counts as not started. */
  current: string | null
  /** Makes steps pressable. Without it the track only shows the way. */
  onStepSelect?: (id: string) => void
  /** Which steps can be pressed. At first, the ones already behind. */
  canSelect?: (step: Step, index: number) => boolean
  /** A row turns into one line that opens when there is no room for it. */
  orientation?: "horizontal" | "vertical"
  labels?: Partial<(typeof stepTrackLabels)["en"]>
}

type State = "done" | "current" | "todo" | "error" | "skipped"
type Move = { at: number; from: number; turn: number }

// How wide a row of so many steps has to be. Written out, because Tailwind reads class names, not sums.
const room = [
  { row: "hidden @sm:flex", line: "@sm:hidden" },
  { row: "hidden @lg:flex", line: "@lg:hidden" },
  { row: "hidden @2xl:flex", line: "@2xl:hidden" },
  { row: "hidden @3xl:flex", line: "@3xl:hidden" },
  { row: "hidden @4xl:flex", line: "@4xl:hidden" },
  { row: "hidden @5xl:flex", line: "@5xl:hidden" },
]

export function StepTrack({ steps, current, onStepSelect, canSelect, orientation = "horizontal", labels, className, ...props }: StepTrackProps) {
  const t = useLabels(stepTrackLabels, labels)
  // An id that is not among them, a misspelled one or one that is still on its way, must never look finished: it is -1.
  const at = current === null ? steps.length : steps.findIndex((step) => step.id === current)
  const [move, setMove] = React.useState<Move>({ at, from: at, turn: 0 })
  if (move.at !== at) setMove({ at, from: move.at, turn: move.turn + 1 })
  // Once it has arrived, a later change, such as more progress, starts without waiting.
  React.useEffect(() => {
    if (move.from === move.at) return
    const timer = setTimeout(() => setMove((old) => (old === move ? { ...old, from: old.at } : old)), 1100)
    return () => clearTimeout(timer)
  }, [move])
  const [open, setOpen] = React.useState(false)
  const trigger = React.useRef<HTMLButtonElement>(null)

  const n = steps.length, here = steps[at]
  const place = here ? t.place(at + 1, n) : at < 0 ? t.ahead : t.finished
  const track = { steps, move, t, select: onStepSelect, canSelect: canSelect ?? ((_: Step, index: number) => index < at) }
  const fit = room[clamp(n - 3, 0, 5)]!
  return (
    <div data-slot="step-track" {...props} className={cn("@container w-full min-w-0 [--way:1] [&:dir(rtl)]:[--way:-1]", className)}>
      {orientation === "vertical" ? <Track {...track} vertical /> : (
        <>
          {n < 9 && <Track {...track} className={fit.row} />}
          <Collapsible.Root open={open} onOpenChange={setOpen} className={cn("rounded-xl bg-card p-1 shadow-sm ring-1 ring-foreground/8 dark:bg-foreground/6", n < 9 && fit.line)}>
            <Collapsible.Trigger ref={trigger} className={cn("group/line flex w-full flex-col gap-2.5 rounded-lg px-2.5 pt-2 pb-2.5 text-start transition-colors duration-120 outline-none hover:bg-foreground/3 focus-visible:ring-3 focus-visible:ring-ring/50", touch)}>
              <span className="flex w-full items-center gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted-foreground tabular-nums"><Roll text={place} /></span>
                  {here && <span className="block truncate text-sm font-medium"><Roll text={here.title} /></span>}
                </span>
                <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-hf-glide group-data-panel-open/line:rotate-180 motion-reduce:transition-none" />
              </span>
              <span aria-hidden className="flex w-full gap-1">
                {steps.map((step, i) => (
                  <span key={step.id} className="h-1 min-w-0 flex-1 overflow-clip rounded-full bg-foreground/10">
                    {/* What is still to come waits a little further away than it has to, or half a pixel of it would show. */}
                    <span className={cn("block size-full rounded-full transition-[translate,background-color] motion-reduce:transition-none", step.status === "error" ? "bg-destructive" : (step.status === "skipped" && i < at) || (i === at && step.progress === undefined) ? "bg-foreground/35" : "bg-foreground")} style={{ translate: along(i < at ? 1 : i === at ? clamp(step.progress ?? 1, 0.12, 1) : -0.03), ...timing(move, i) }} />
                  </span>
                ))}
              </span>
            </Collapsible.Trigger>
            <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-clip transition-[height,opacity] duration-300 ease-hf-glide data-ending-style:h-0 data-ending-style:opacity-0 data-ending-style:duration-180 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
              <Track
                {...track}
                vertical
                className="px-2.5 pt-3 pb-1.5"
                select={onStepSelect && ((id) => {
                  onStepSelect(id)
                  // The list folds up under the finger. The focus stays with the line it came from.
                  trigger.current?.focus({ preventScroll: true })
                  setOpen(false)
                })}
              />
            </Collapsible.Panel>
          </Collapsible.Root>
        </>
      )}
      <LiveRegion message={move.turn ? (here ? t.now(place, here.title) : place) : ""} />
    </div>
  )
}

/** How far the colour has come in a line, from 0 to 1. It begins where reading begins. */
const along = (part: number) => `calc(var(--way) * ${part * 100 - 100}%) 0`

const way = "cubic-bezier(0.45, 0, 0.25, 1)"
/** One step takes 380 ms. Several share a little more, one after the other. */
const pace = ({ at, from }: Move) => { const steps = Math.abs(at - from); return steps < 2 ? 380 : Math.max(620 / steps, 110) }

/** When the colour runs through line `i`: in the order in which it gets there. */
function timing(move: Move, i: number): React.CSSProperties {
  const { at, from } = move, each = pace(move), crossed = i >= Math.min(at, from) && i < Math.max(at, from)
  const wait = crossed ? (at > from ? i - from : from - 1 - i) : i === at ? Math.abs(at - from) : 0
  return { transitionDuration: `${crossed ? each : 300}ms`, transitionDelay: `${wait * each}ms`, transitionTimingFunction: Math.abs(at - from) > 1 ? "linear" : way }
}

type TrackProps = { steps: Step[]; move: Move; t: (typeof stepTrackLabels)["en"]; select?: (id: string) => void; canSelect: (step: Step, index: number) => boolean; vertical?: boolean; className?: string }

function Track({ steps, move, t, select, canSelect, vertical = false, className }: TrackProps) {
  const list = React.useRef<HTMLOListElement>(null)
  const { at, from, turn } = move, each = pace(move)

  // The drop at the head of the colour, which opens up into the next dot. It rides on the line's own
  // movement, so it stays at the head when somebody turns back halfway.
  React.useLayoutEffect(() => {
    if (!turn || at === from || still()) return
    const drops = list.current!.querySelectorAll<HTMLElement>("[data-drop]")
    for (let i = Math.min(at, from); i < Math.max(at, from); i++) {
      const run = drops[i]?.parentElement!.getAnimations()[0]?.effect?.getComputedTiming()
      if (run) drops[i]!.animate([{ opacity: 1, scale: 0.4 }, { opacity: 1, scale: 1, offset: 0.2 }, { opacity: 1, scale: 1, offset: 0.8 }, { opacity: 1, scale: 0.4 }], { duration: Number(run.duration), delay: run.delay })
    }
    // Only a new place sends it on its way.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn])

  return (
    <ol ref={list} aria-label={t.steps} className={cn("flex min-w-0", vertical && "flex-col", className)}>
      {steps.map((step, i) => {
        const state: State = step.status === "error" ? "error" : i > at ? "todo" : step.status === "skipped" ? "skipped" : i === at ? "current" : "done"
        const part = i < at ? 1 : i === at ? clamp(step.progress ?? 0, 0, 1) : 0
        const can = !!select && canSelect(step, i) && i !== at
        const passed = i >= Math.min(at, from) && i <= Math.max(at, from)
        const wait = passed ? Math.max(Math.abs(i - from) * each - 60, 0) : 0
        const line = { translate: vertical ? `0 ${part * 100 - 100}%` : along(part), ...timing(move, i) }
        const face = (
          <>
            <Dot state={state} number={i + 1} wait={wait} arrived={turn > 0 && i === at && at > from ? turn : 0} />
            <span className={cn("flex min-w-0 flex-col gap-0.5", vertical ? "pt-1" : "pt-2.5 pe-4")}>
              <span className={cn("text-sm wrap-anywhere transition-colors duration-200 motion-reduce:transition-none", state === "todo" || state === "skipped" ? "text-muted-foreground" : "font-medium text-foreground", state === "error" && "text-destructive", can && "group-hover/step:text-foreground")} style={{ transitionDelay: `${wait}ms` }}>
                <span className="sr-only">{`${t[state]}: `}</span>
                {step.title}
                {i === at && step.progress !== undefined && <span className="ms-2 inline-block text-xs font-normal text-muted-foreground tabular-nums"><Roll text={`${Math.round(step.progress * 100)}%`} /></span>}
              </span>
              {(step.description || state === "skipped") && <span className="text-xs text-pretty wrap-anywhere text-muted-foreground">{step.description ?? t.skipped}</span>}
            </span>
          </>
        )
        const look = cn("group/step flex min-w-0 max-w-full text-start", vertical ? "gap-3" : "flex-col")
        return (
          <li key={step.id} data-state={state} aria-current={i === at ? "step" : undefined} className={cn("relative min-w-0", vertical ? "not-last:pb-8" : "not-last:flex-1 last:max-w-40")}>
            {i < steps.length - 1 && (
              <span aria-hidden className={cn("absolute", vertical ? "top-8.5 bottom-1.5 start-3.25 w-0.75" : "top-3.25 end-1.5 start-8.5 h-0.75")}>
                <span className="absolute inset-0 overflow-clip rounded-full bg-foreground/10">
                  <span data-fill className="block size-full rounded-full bg-foreground transition-[translate] motion-reduce:transition-none" style={line} />
                </span>
                <span className="absolute inset-0 transition-[translate] motion-reduce:transition-none" style={line}>
                  <span data-drop className={cn("absolute rounded-full bg-foreground opacity-0", vertical ? "-bottom-1.5 -start-0.75 h-3 w-2.25" : "-top-0.75 -end-1.5 h-2.25 w-3")} />
                </span>
              </span>
            )}
            {select ? <Press disabled={!can} focusableWhenDisabled tabIndex={can ? 0 : -1} onClick={() => select(step.id)} className={cn(look, "relative outline-none focus-visible:*:data-[slot=step-dot]:ring-3 focus-visible:*:data-[slot=step-dot]:ring-ring/50", can && "cursor-pointer", vertical && touch, "pointer-coarse:min-h-11 pointer-coarse:min-w-11")}>{face}</Press> : <span className={look}>{face}</span>}
          </li>
        )
      })}
    </ol>
  )
}

/** Hollow at first. The drop opens it, and leaving it behind fills it and draws the tick. The way back is the same, backwards. */
function Dot({ state, number, wait, arrived }: { state: State; number: number; wait: number; arrived: number }) {
  const failed = useChanged(state) && state === "error"
  const later = { transitionDelay: `${wait}ms` }, full = state === "done", ring = state === "current" || state === "error"
  return (
    <span
      data-slot="step-dot"
      aria-hidden
      className={cn("relative grid size-7 shrink-0 place-items-center rounded-full bg-card text-xs font-medium tabular-nums shadow-xs dark:bg-secondary", state === "error" ? "text-destructive" : state === "current" ? "text-foreground" : "text-muted-foreground", failed && "animate-hf-nudge motion-reduce:animate-none")}
    >
      {arrived > 0 && <Ripple key={arrived} className="bg-foreground/40" style={{ animationDelay: `${wait + 60}ms` }} />}
      <span className={cn("absolute inset-0 rounded-full ring-1 ring-foreground/14 ring-inset", state === "skipped" && "border border-dashed border-foreground/30 ring-0", "group-enabled/step:group-hover/step:ring-foreground/40")} />
      <span style={later} className={cn("absolute inset-0 rounded-full border-2 transition-[scale,opacity,border-color] duration-440 ease-hf-bounce motion-reduce:transition-none", state === "error" ? "border-destructive bg-destructive/8" : "border-foreground", ring ? "opacity-100" : "scale-60 opacity-0 duration-150")} />
      <span style={later} className={cn("absolute inset-0 rounded-full bg-foreground transition-[scale,opacity] ease-hf-spring motion-reduce:transition-none", full ? "duration-320" : "scale-30 opacity-0 duration-180")} />
      {state === "skipped" ? <MinusIcon className="relative size-3.5" /> : <span style={later} className={cn("relative transition-[opacity,color] duration-150 motion-reduce:transition-none", full && "opacity-0")}>{state === "error" ? "!" : number}</span>}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="absolute size-4 text-background">
        <path d="M5 12.8 9.8 17.5 19 7.5" pathLength={1} className="transition-[stroke-dashoffset,opacity] ease-out [stroke-dasharray:1] motion-reduce:transition-none" style={{ strokeDashoffset: full ? 0 : 1, opacity: full ? 1 : 0, transitionDuration: full ? "260ms, 1ms" : "120ms, 120ms", transitionDelay: `${wait + (full ? 120 : 0)}ms` }} />
      </svg>
    </span>
  )
}
```
