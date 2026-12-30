# Change log (`change-log`)

Who changed what, and what can be taken back. Point at Undo and the changes that would go with it are struck through first, the ones that cannot go back say why.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/change-log
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/change-log
```

## Use

```tsx
import { ChangeLog } from "@/components/holdfast-ui/change-log"

<ChangeLog
  changes={[
    { id: "price", at: "2026-12-24T14:02:00Z", by: "Release agent", what: "Price of the Team plan", from: "$29", to: "$34" },
    { id: "page", at: "2026-12-24T14:09:00Z", by: "Release agent", what: "Price on the pricing page", from: "$29", to: "$34", needs: ["price"] },
    { id: "mail", at: "2026-12-24T14:12:00Z", what: "Sent the price letter", undo: "no", why: "It has arrived", needs: ["price"] },
  ]}
  onUndo={async ([id]) => console.log("undo", id)}
/>
```

## When to use it

- An agent or a bulk edit has changed things in other systems, and somebody may want some of them back.
- An audit trail where changes are built on each other.

## When to use something else

- Changes to one text that are still to be accepted. Use `diff-review`.
- Rows that people sort and edit. Use `data-grid`.

## Props

### ChangeLog

| Name | Type | Default | What it does |
|---|---|---|---|
| `changes` | `{ id; at; what; by?; where?; from?; to?; undo?; why?; needs? }[]` |  | In any order; the newest is listed first. `undo` is `yes`, `no` or `done`; `why` says why not; `needs` lists the changes this one is built on. |
| `onUndo` | `(ids: string[]) => unknown` |  | Called once for each change, the newest first, with its id. Return a promise: a rejection stops there, and what was undone stays undone. Without it there are no buttons. |
| `title` | `ReactNode` | `"Changes"` | Over the list. |
| `maxHeight` | `number \| string` | `420` | The list scrolls inside from this height on. |
| `timeZone` | `string` | `the reader's` | For days and times. Set it when the page is drawn on a server. |
| `labels` | `{ title, undo, plan, … }` |  | Replace the built-in text. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | To the list and from Undo to Undo. A focused Undo shows what would go with it. |
| Enter / Space | Undoes it, and what is built on it. |
| ↑ ↓ Page Up Page Down Home End | On the line, after Back to a moment: moves it. |
| Escape | Puts the line away. During a drag: back to where it was. |

## Reduced motion

Lines, marks and values change at once, and rows are undone without pauses.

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
import { ArrowRightIcon, HistoryIcon, LockIcon, TriangleAlertIcon, Undo2Icon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Arc, still, Tick, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"
import { clamp, useDrag } from "@/lib/holdfast-ui/use-drag"

export const changeLogLabels = {
  en: {
    title: "Changes", count: (n: number) => (n === 1 ? "1 change" : `${n} changes`), empty: "Nothing has been changed yet.",
    undo: "Undo", undoOne: (what: string) => `Undo: ${what}`, undone: "Undone", cannot: "Can't undo", will: "Will undo", created: "New", removed: "Removed", by: (who: string) => `by ${who}`, from: "from", to: "to",
    plan: (n: number, stuck: number) => `Will undo ${n}${stuck ? `, ${stuck} can't be undone` : ""}`, nothing: (stuck: number) => (stuck ? `Nothing to undo, ${stuck} can't be undone` : "Nothing to undo"),
    confirm: (n: number) => `Undo ${n}`, cancel: "Cancel", running: (i: number, n: number) => `Undoing ${i} of ${n}`, done: (n: number) => (n === 1 ? "Undid 1 change" : `Undid ${n} changes`), retry: "Try again", failed: "This one could not be undone.",
    back: "Back to a moment", line: (time: string) => `Back to ${time}`, lineName: "How far back", lineValue: (time: string, n: number) => `Back to ${time}, ${n} newer changes`,
  },
  zh: {
    title: "改动记录", count: (n: number) => `${n} 项改动`, empty: "还没有任何改动。",
    undo: "撤销", undoOne: (what: string) => `撤销：${what}`, undone: "已撤销", cannot: "撤不回", will: "一起撤", created: "新建", removed: "已删除", by: (who: string) => `操作者 ${who}`, from: "原来是", to: "改成",
    plan: (n: number, stuck: number) => `会撤 ${n} 项${stuck ? `，${stuck} 项撤不回` : ""}`, nothing: (stuck: number) => (stuck ? `没有可撤的，${stuck} 项撤不回` : "没有可撤的"),
    confirm: (n: number) => `撤销这 ${n} 项`, cancel: "取消", running: (i: number, n: number) => `正在撤第 ${i} 项，共 ${n} 项`, done: (n: number) => `撤掉了 ${n} 项`, retry: "重试", failed: "这一项没有撤掉。",
    back: "回到某一刻", line: (time: string) => `回到 ${time}`, lineName: "回到哪一刻", lineValue: (time: string, n: number) => `回到 ${time}，之后有 ${n} 项改动`,
  },
}
type Labels = (typeof changeLogLabels)["en"]

export interface Change {
  id: string
  /** When it happened. */
  at: string | number | Date
  by?: string
  where?: string
  what: string
  /** The value before. Leave it out for something that was created. */
  from?: string
  /** The value after. Leave it out for something that was removed. */
  to?: string
  /** Without `onUndo`, or with `"no"`, there is no button. */
  undo?: "yes" | "no" | "done"
  /** Why it cannot be undone. */
  why?: string
  /** The ids of the changes this one is built on. Undoing one of those undoes this one too. */
  needs?: string[]
}

export interface ChangeLogProps extends Omit<React.ComponentProps<"section">, "children" | "title"> {
  changes: Change[]
  /** Called for one change at a time, the newest first. Return a promise; a rejection stops there. */
  onUndo?: (ids: string[]) => unknown
  title?: React.ReactNode
  /** The list scrolls inside from this height on, in px. */
  maxHeight?: number | string
  /** In which time zone days and times are written. Set it when the page is drawn on a server. */
  timeZone?: string
  labels?: Partial<Labels>
}

type Mark = "will" | "stuck" | "rest"
type Row = Change & { time: number; done: boolean }

/** What goes when these go: they, and everything built on them. */
function reach(rows: Row[], start: string[]) {
  const on = new Map<string, string[]>()
  for (const row of rows) for (const need of row.needs ?? []) on.set(need, [...(on.get(need) ?? []), row.id])
  const all = new Set(start), next = [...start]
  while (next.length) for (const id of on.get(next.pop()!) ?? []) if (!all.has(id)) { all.add(id); next.push(id) }
  // Newest first, which is also the order they are undone in.
  const hit = rows.filter((row) => all.has(row.id) && !row.done)
  return { ids: hit.filter((row) => row.undo !== "no").map((row) => row.id), stuck: hit.filter((row) => row.undo === "no").map((row) => row.id) }
}

/** The beginning both values share is cut short, so the part that differs can be seen. */
function differ(from: string, to: string) {
  const a = from.match(/[\p{Script=Han}]|[\p{L}\p{N}]+|./gu) ?? [], b = to.match(/[\p{Script=Han}]|[\p{L}\p{N}]+|./gu) ?? []
  let head = 0, tail = 0
  while (head < a.length && head < b.length && a[head] === b[head]) head++
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++
  const split = (all: string[]) => {
    const start = all.slice(0, head).join(""), middle = all.slice(head, all.length - tail).join(""), end = all.slice(all.length - tail).join("")
    return [start.length > 14 ? `…${start.slice(-10)}` : start, middle, end] as const
  }
  // Nothing in common: marking all of it says nothing.
  const same = head + tail > 0
  return { from: same ? split(a) : (["", from, ""] as const), to: same ? split(b) : (["", to, ""] as const), same }
}

export function ChangeLog({ changes, onUndo, title, maxHeight = 420, timeZone, labels, className, ref, onKeyDown, ...props }: ChangeLogProps) {
  const t = useLabels(changeLogLabels, labels), locale = useLocale()
  const tag = locale === "zh" ? "zh-CN" : "en-GB"
  const clock = React.useMemo(() => new Intl.DateTimeFormat(tag, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone }), [tag, timeZone])
  const short = React.useMemo(() => new Intl.DateTimeFormat(tag, { month: "short", day: "numeric", timeZone }), [tag, timeZone])
  // Put together here: browsers do not agree on what stands between the day and the weekday, and a page from a server has to match.
  const date = React.useMemo(() => {
    const day = new Intl.DateTimeFormat(tag, { month: "long", day: "numeric", timeZone }), week = new Intl.DateTimeFormat(tag, { weekday: "short", timeZone })
    return { format: (at: number) => (tag === "zh-CN" ? `${day.format(at)} ${week.format(at)}` : `${week.format(at)}, ${day.format(at)}`) }
  }, [tag, timeZone])

  const [gone, setGone] = React.useState<ReadonlySet<string>>(new Set())
  const rows = React.useMemo(() => changes.map((c): Row => ({ ...c, time: new Date(c.at).getTime(), done: c.undo === "done" || gone.has(c.id) })).sort((a, b) => b.time - a.time), [changes, gone])

  const [aim, setAim] = React.useState<{ id: string; byKey: boolean } | null>(null)
  /** A cascade met by a finger, which could not look first. */
  const [armed, setArmed] = React.useState<string | null>(null)
  /** How many rows lie above the line, while going back to a moment. */
  const [line, setLine] = React.useState<{ at: number; byKey: boolean } | null>(null)
  const [run, setRun] = React.useState<{ queue: string[]; next: number; error?: string } | null>(null)
  const [done, setDone] = React.useState(0)
  const busy = run !== null && run.error === undefined

  const source = line ? rows.slice(0, line.at).map((r) => r.id) : armed ? [armed] : aim ? [aim.id] : null
  const plan = source && !busy ? reach(rows, source) : null
  const will = plan ? new Set(plan.ids) : run ? new Set(run.queue.slice(run.next)) : null
  const stuck = plan ? new Set(plan.stuck) : null
  const byKey = line ? line.byKey : !!aim?.byKey

  const root = React.useRef<HTMLElement>(null), list = React.useRef<HTMLDivElement>(null), rule = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const alive = React.useRef(true), going = React.useRef(false), pointer = React.useRef("")
  React.useLayoutEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const undoRef = React.useRef(onUndo)
  React.useLayoutEffect(() => { undoRef.current = onUndo })

  /* ---- Undoing, one row after the other ---- */
  const start = async (queue: string[], quick: boolean) => {
    if (going.current || !queue.length || !undoRef.current) return
    going.current = true
    setAim(null)
    setArmed(null)
    setLine(null)
    setDone(0)
    for (let i = 0; i < queue.length; i++) {
      setRun({ queue, next: i })
      try {
        await undoRef.current([queue[i]!])
      } catch (error) {
        going.current = false
        if (alive.current) setRun({ queue, next: i, error: (error instanceof Error && error.message) || t.failed })
        return
      }
      if (!alive.current) return
      setGone((old) => new Set(old).add(queue[i]!))
      // Long enough to see each one turn back, and short enough for thirty.
      if (i < queue.length - 1 && !quick && !still()) await new Promise((next) => setTimeout(next, Math.min(180, 2400 / queue.length)))
      if (!alive.current) return
    }
    going.current = false
    setRun(null)
    setDone(queue.length)
  }

  const press = (id: string, event: React.MouseEvent) => {
    if (busy) return
    const found = reach(rows, [id])
    // A finger has not seen what else goes. The first press shows it.
    if (pointer.current === "touch" && event.detail && armed !== id && found.ids.length + found.stuck.length > 1) return setArmed(id)
    setRun(null)
    void start(found.ids, event.detail === 0)
  }

  // The button that had the focus is gone: on to the next one that can still be pressed.
  const held = React.useRef<Element | null>(null)
  React.useLayoutEffect(() => {
    const was = held.current
    if (!was || was.isConnected || busy) return
    held.current = null
    if (document.activeElement && document.activeElement !== document.body) return
    const id = (was as HTMLElement).dataset.undo, at = rows.findIndex((r) => r.id === id)
    const next = rows.slice(at + 1).find((r) => !r.done && r.undo !== "no")
    const find = (selector: string) => root.current!.querySelector<HTMLElement>(selector)
    ;((run ? find("[data-retry]") : null) ?? (next && find(`[data-undo="${CSS.escape(next.id)}"]`)) ?? find("[data-back]") ?? list.current)?.focus()
  })

  /* ---- The line that is pulled back in time ---- */
  const last = rows.length
  const timeAt = (at: number) => {
    const time = rows[at]?.time ?? (rows.at(-1)?.time ?? 60000) - 60000
    // On another day than the newest change, the time alone would mislead.
    return rows.length && date.format(time) !== date.format(rows[0]!.time) ? `${short.format(time)} ${clock.format(time)}` : clock.format(time)
  }
  const move = (at: number, keys: boolean) => setLine({ at: clamp(at, 1, last), byKey: keys })
  const drawn = React.useRef(false), toLine = React.useRef(false)
  React.useLayoutEffect(() => {
    const element = rule.current, box = list.current
    if (!element || !line || !box) { drawn.current = false; return }
    const row = box.querySelectorAll<HTMLElement>("[data-row]")[line.at - 1]
    if (!row) return
    const y = row.offsetTop + row.offsetHeight
    element.style.transitionDuration = !drawn.current || line.byKey || still() ? "0ms" : "160ms"
    element.style.translate = `0 ${y}px`
    drawn.current = true
    // Opened by a key: the line has the focus before the next key arrives.
    if (toLine.current) { toLine.current = false; element.querySelector<HTMLElement>("[role=slider]")?.focus({ preventScroll: true }) }
    // Kept in sight, without the page moving.
    if (line.byKey) box.scrollTop = clamp(box.scrollTop, y + 24 - box.clientHeight, y - row.offsetHeight - 28)
  }, [line])
  const from = React.useRef(1)
  const pointed = (y: number) => {
    const box = list.current!, edge = box.getBoundingClientRect()
    // At the edges the list comes along.
    if (y > edge.bottom - 24) box.scrollTop += 12
    else if (y < edge.top + 24) box.scrollTop -= 12
    const all = [...box.querySelectorAll<HTMLElement>("[data-row]")]
    move(all.filter((row) => { const r = row.getBoundingClientRect(); return r.top + r.height / 2 < y }).length, false)
  }
  const drag = useDrag({ onStart: (_, event) => { event.preventDefault(); from.current = line!.at; rule.current?.querySelector<HTMLElement>("[role=slider]")?.focus({ preventScroll: true }) }, onMove: ({ y }) => pointed(y), onEnd: (_, cancelled) => { if (cancelled) move(from.current, false) } })
  const back = React.useRef<HTMLButtonElement>(null), returns = React.useRef(false)
  React.useLayoutEffect(() => {
    if (!returns.current || line || busy) return
    returns.current = false
    back.current?.focus()
  })
  const close = () => { returns.current = true; setLine(null); setArmed(null) }
  const confirm = (event: { detail?: number }) => {
    if (!plan?.ids.length) return
    returns.current = true
    setRun(null)
    void start(plan.ids, !event.detail)
  }

  /* ---- Drawing ---- */
  const days: { day: string; rows: Row[] }[] = []
  for (const row of rows) {
    const day = date.format(row.time)
    if (days.at(-1)?.day !== day) days.push({ day, rows: [] })
    days.at(-1)!.rows.push(row)
  }
  const failedId = run?.error !== undefined ? run.queue[run.next] : undefined
  const planText = plan && (plan.ids.length ? t.plan(plan.ids.length, plan.stuck.length) : t.nothing(plan.stuck.length))
  const status = busy ? t.running(run.next + 1, run.queue.length) : run?.error !== undefined ? run.error : planText ?? (done ? t.done(done) : t.count(rows.length))
  // What is only looked at is not read out again and again; what was started, done or failed is.
  const news = busy ? t.running(1, run.queue.length) : run?.error ?? (line || armed ? planText ?? "" : done ? t.done(done) : "")
  let order = 0

  return (
    <section
      data-slot="change-log"
      {...props}
      ref={root}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== "Escape" || event.defaultPrevented || (!line && !armed)) return
        event.stopPropagation()
        close()
      }}
      className={cn(surface.tray, "@container relative flex w-full min-w-0 flex-col rounded-xl text-sm ring-1", className)}
    >
      <div className={cn(surface.sheet, "gap-0 overflow-hidden p-0")}>
        <div className="flex min-h-10 items-center justify-between gap-3 border-b border-foreground/8 ps-3 pe-1.5">
          <h2 className="min-w-0 truncate font-medium">{title ?? t.title}</h2>
          {onUndo && last > 1 && (
            <Button ref={back} type="button" data-back variant="ghost" size="sm" aria-pressed={!!line} aria-disabled={busy || undefined}
              onClick={(event) => { if (busy) return; if (line) return close(); setRun(null); setArmed(null); setDone(0); move(rows.findIndex((r) => !r.done && r.undo !== "no") + 1 || 1, event.detail === 0); toLine.current = !event.detail }}
              className={cn(touch, "shrink-0 text-muted-foreground aria-pressed:bg-foreground/8 aria-pressed:text-foreground aria-disabled:opacity-50")}><HistoryIcon aria-hidden />{t.back}</Button>
          )}
        </div>
        <div ref={list} role="group" aria-label={typeof title === "string" ? title : t.title} tabIndex={0} style={{ maxHeight }} className="relative overflow-x-clip overflow-y-auto rounded-b-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
          {days.map(({ day, rows }) => (
            <div key={day}>
              <h3 className="sticky top-0 z-10 bg-card px-3 pt-2.5 pb-1 text-xs font-medium text-muted-foreground dark:bg-[color-mix(in_oklab,var(--foreground)_4%,var(--card))]">{day}</h3>
              <ul>
                {rows.map((row) => {
                  const mark: Mark | undefined = will?.has(row.id) ? "will" : stuck?.has(row.id) ? "stuck" : plan ? "rest" : undefined
                  return (
                    <Item
                      key={row.id} row={row} mark={mark} quick={byKey} t={t} time={clock.format(row.time)} can={!!onUndo}
                      // The line is drawn through one row after the other.
                      wait={mark === "will" && plan && !byKey && !line ? Math.min(order++ * 45, 270) : 0}
                      source={!line && (aim?.id === row.id || armed === row.id)}
                      working={busy && run.queue[run.next] === row.id}
                      error={failedId === row.id ? run!.error : undefined}
                      busy={busy}
                      onAim={(on, keys) => setAim(on && !line && !going.current ? { id: row.id, byKey: keys } : null)}
                      onPress={(event) => { held.current = event.currentTarget; press(row.id, event) }}
                      onPointer={(type) => (pointer.current = type)}
                    />
                  )
                })}
              </ul>
            </div>
          ))}
          {!last && <p className="p-3 text-muted-foreground">{t.empty}</p>}
          {line && (
            <div ref={rule} {...drag} data-rule className="group/rule absolute inset-x-0 top-0 z-20 -mt-3 flex h-6 cursor-ns-resize touch-none items-center transition-[translate] ease-hf-glide select-none pointer-coarse:-mt-6 pointer-coarse:h-12">
              <span aria-hidden className="absolute inset-x-2 h-0.5 rounded-full bg-foreground" />
              <span
                role="slider" tabIndex={0} aria-label={t.lineName} aria-orientation="vertical" aria-valuemin={1} aria-valuemax={last} aria-valuenow={line.at} aria-valuetext={t.lineValue(timeAt(line.at), line.at)}
                onKeyDown={(event) => {
                  const to = { ArrowUp: line.at - 1, ArrowDown: line.at + 1, PageUp: line.at - 5, PageDown: line.at + 5, Home: 1, End: last }[event.key]
                  if (to !== undefined) { event.preventDefault(); move(to, true) }
                  if (event.key === "Enter") { event.preventDefault(); if (!event.repeat) confirm({}) }
                }}
                className="relative mx-auto flex h-6 items-center rounded-full bg-foreground px-3 text-xs font-medium text-background tabular-nums shadow-md outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                {t.line(timeAt(line.at))}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1.5 ps-3 pe-1.5 pointer-coarse:min-h-14">
        <p data-status className={cn("flex min-w-0 flex-1 items-center gap-1.5 text-xs text-muted-foreground tabular-nums", (plan || busy) && "font-medium text-foreground", run?.error !== undefined && "text-destructive")}>
          {busy ? <Arc className="size-3.5 shrink-0" /> : run?.error !== undefined ? <TriangleAlertIcon aria-hidden className="size-3.5 shrink-0" /> : done && !plan ? <Tick draw className="size-3.5 shrink-0 text-success" /> : null}
          <span className="min-w-0 wrap-anywhere">{status}</span>
        </p>
        {(line || armed) && (
          <span className="ms-auto flex gap-1.5">
            <Button type="button" variant="ghost" size="sm" onClick={close} className={touch}>{t.cancel}</Button>
            <Button type="button" size="sm" data-confirm aria-disabled={!plan?.ids.length || undefined} onClick={confirm} className={cn(touch, "aria-disabled:opacity-50")}>{t.confirm(plan?.ids.length ?? 0)}</Button>
          </span>
        )}
        {run?.error !== undefined && !line && !armed && (
          <Button type="button" variant="outline" size="sm" data-retry onClick={(event) => { returns.current = !!onUndo; void start(run.queue.slice(run.next), !event.detail) }} className={cn(touch, "ms-auto")}>{t.retry}</Button>
        )}
      </div>
      <LiveRegion message={news} />
    </section>
  )
}

interface ItemProps {
  row: Row; mark?: Mark; quick: boolean; wait: number; source: boolean; working: boolean; busy: boolean; error?: string; can: boolean; time: string; t: Labels
  onAim: (on: boolean, byKey: boolean) => void
  onPress: (event: React.MouseEvent) => void
  onPointer: (type: string) => void
}

/** Every row is as high as every other, whatever happens to it. */
function Item({ row, mark, quick, wait, source, working, busy, error, can, time, t, onAim, onPress, onPointer }: ItemProps) {
  const { from, to, done } = row
  const parts = React.useMemo(() => differ(from ?? "", to ?? ""), [from, to])
  const both = from !== undefined && to !== undefined
  const values = React.useRef<HTMLSpanElement>(null), was = React.useRef(done)
  // What was undone before the list came up is simply there.
  const news = useChanged(done)
  // Old and new change places.
  React.useLayoutEffect(() => {
    if (was.current === done) return
    was.current = done
    // `a` now stands where `b` did. On a page that runs from right to left their right edges are what stays.
    const [a, b] = [...(values.current?.querySelectorAll<HTMLElement>("[data-value]") ?? [])]
    if (!a || !b || still()) return
    const apart = b.getBoundingClientRect().left - a.getBoundingClientRect().left, wider = b.offsetWidth - a.offsetWidth
    const move = (node: HTMLElement, x: number, over: number) => node.animate([{ translate: `${x}px 0` }, { translate: `${x / 2}px ${over}px`, offset: 0.3 }, { translate: "0 0" }], { duration: 360, easing: ease.glide })
    move(a, apart > 0 ? apart + wider : apart, -7)
    move(b, apart > 0 ? -apart : -apart - wider, 7)
  }, [done])

  // What both share gives way first, so the part that differs stays in sight. The colour belongs to the place.
  const value = (cut: readonly [string, string, string], key: "old" | "new", now: boolean) => (
    <span key={key} dir="auto" data-value={key} className={cn("flex min-w-0 whitespace-pre", now ? "text-foreground" : "text-muted-foreground")}>
      {cut[0] && <span className="min-w-0 shrink-99 truncate">{cut[0]}</span>}
      {cut[1] && <span className={cn("rounded-sm px-0.5", cut[1].length > 14 ? "min-w-0 truncate" : "shrink-0", now ? "bg-success-vivid/18" : "bg-destructive/10")}>{cut[1]}</span>}
      {cut[2] && <span className="min-w-0 shrink-99 truncate">{cut[2]}</span>}
    </span>
  )
  // Undone, what was there before is what stands there now: it moves to the end.
  const first = done ? value(parts.to, "new", false) : value(parts.from, "old", false)
  const second = done ? value(parts.from, "old", true) : value(parts.to, "new", true)
  const lineThrough = cn(
    "bg-linear-to-r from-foreground/70 to-foreground/70 bg-[position:0_55%] bg-no-repeat transition-[background-size] ease-out rtl:bg-[position:100%_55%] motion-reduce:transition-none",
    mark === "will" ? "bg-[length:100%_1px]" : "bg-[length:0%_1px]",
    quick || done ? "duration-100" : "duration-300"
  )
  const note = error ?? (mark === "stuck" ? row.why : undefined)
  const able = can && !done && row.undo !== "no"

  return (
    <li
      data-row={row.id}
      data-mark={mark}
      data-done={done || undefined}
      className={cn(
        "group/row relative flex h-14 items-center gap-2.5 px-3 transition-[background-color] duration-200 [contain-intrinsic-size:auto_3.5rem] [content-visibility:auto] motion-reduce:transition-none",
        source && "bg-foreground/5", mark === "stuck" && "bg-warning-vivid/10", error && "bg-destructive/8", working && "bg-foreground/5"
      )}
    >
      <span aria-hidden title={row.by} className={cn("hidden size-7 shrink-0 place-items-center @sm:grid rounded-full bg-foreground/7 text-xs font-medium text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none", mark === "rest" && "opacity-40")}>
        {Array.from(row.by ?? row.where ?? row.what)[0]?.toUpperCase()}
      </span>
      {/* The rows that stay out of it step back. */}
      <div className={cn("min-w-0 flex-1 transition-opacity duration-200 motion-reduce:transition-none", mark === "rest" && "opacity-55")}>
        <p className="flex min-w-0 items-baseline gap-2">
          <span title={row.what} className={cn("min-w-0 truncate", done ? "text-muted-foreground" : "font-medium")}><span className={lineThrough} style={{ transitionDelay: `${wait}ms` }}>{row.what}</span></span>
          {row.where && <span className="max-w-32 shrink-0 truncate text-xs text-muted-foreground max-sm:hidden">{row.where}</span>}
          {row.by && <span className="sr-only">{t.by(row.by)}</span>}
          {/* Under a finger the button is always there, so the time goes up here. */}
          {able && <time dir="ltr" dateTime={new Date(row.time).toISOString()} className="ms-auto hidden shrink-0 text-xs text-muted-foreground tabular-nums pointer-coarse:inline">{time}</time>}
        </p>
        {note ? (
          <p title={note} className={cn("truncate text-xs leading-5", error ? "text-destructive" : "text-warning")}>{note}</p>
        ) : (
          <p className="flex min-w-0 text-xs leading-5">
            <span className={cn("flex min-w-0 items-center gap-1.5", lineThrough)} style={{ transitionDelay: `${wait}ms` }} title={both ? `${from} → ${to}` : (from ?? to)}>
              {both ? (
                <span ref={values} className="flex min-w-0 items-center gap-1.5">
                  <span className="sr-only">{t.from}</span>
                  {first}
                  <ArrowRightIcon role="img" aria-label={t.to} className="size-3 shrink-0 text-muted-foreground rtl:-scale-x-100" />
                  {second}
                </span>
              ) : from === undefined && to === undefined ? <span className="truncate text-muted-foreground">{row.by}</span> : (
                <>
                  <span className="shrink-0 text-muted-foreground">{to !== undefined ? t.created : t.removed}</span>
                  <span dir="auto" className={cn("min-w-0 truncate", done === (to !== undefined) && "text-muted-foreground", done && to !== undefined && "line-through")}>{to ?? from}</span>
                </>
              )}
            </span>
          </p>
        )}
      </div>

      {/* One place for the time, the button and the mark. */}
      <div className="grid w-22 shrink-0 @sm:w-24 items-center justify-items-end *:col-start-1 *:row-start-1">
        {working ? <Arc className="me-2 size-4 text-muted-foreground" />
          : done ? <span className={cn("flex items-center gap-1 pe-2 text-xs text-muted-foreground", news && "animate-hf-rise motion-reduce:animate-none")}><Tick draw={news} className="size-3.5" />{t.undone}</span>
            : mark === "stuck" ? <span className="flex items-center gap-1 pe-2 text-xs font-medium text-warning"><LockIcon aria-hidden className="size-3.5" />{t.cannot}</span>
              : mark === "will" && !source ? <span className="pe-2 text-xs font-medium">{t.will}</span>
                : (
                  <>
                    <span className={cn("flex items-center gap-1.5 pe-2 text-xs text-muted-foreground tabular-nums transition-opacity duration-100 motion-reduce:transition-none", able && "group-focus-within/row:opacity-0 group-hover/row:opacity-0 pointer-coarse:hidden", source && "opacity-0", mark === "rest" && "opacity-55")}>
                      {row.undo === "no" && <LockIcon role="img" aria-label={t.cannot} className="size-3" />}
                      <time dir="ltr" dateTime={new Date(row.time).toISOString()}>{time}</time>
                    </span>
                    {able && (
                      <Button
                        type="button" variant="outline" size="sm" data-undo={row.id}
                        aria-label={t.undoOne(row.what)}
                        aria-disabled={busy || undefined}
                        onPointerDown={(event) => onPointer(event.pointerType)}
                        onPointerEnter={(event) => { if (event.pointerType !== "touch") onAim(true, false) }}
                        onPointerLeave={() => onAim(false, false)}
                        onFocus={(event) => { if (event.target.matches(":focus-visible")) onAim(true, true) }}
                        onBlur={() => onAim(false, false)}
                        onClick={onPress}
                        className={cn(touch, "relative opacity-0 transition-[opacity,background-color] group-hover/row:opacity-100 focus-visible:opacity-100 aria-disabled:opacity-0 pointer-coarse:opacity-100", source && "opacity-100")}
                      >
                        <Undo2Icon aria-hidden />{t.undo}
                      </Button>
                    )}
                  </>
                )}
      </div>
    </li>
  )
}
```
