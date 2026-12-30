# Selection bar (`selection-bar`)

Comes up when something in a list is selected, with the count and what can be done. Delete asks, works and reports in the same bar, which grows and shrinks with what it says.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/selection-bar
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/selection-bar
```

## Use

```tsx
import { SelectionBar } from "@/components/holdfast-ui/selection-bar"

<div className="h-96 overflow-y-auto">
  <ul>…</ul>
  {/* Right after the list, in the box that scrolls: it makes its own room, and the last row stays free. */}
  <SelectionBar
    placement="list"
    count={selected.length}
    onClear={() => setSelected([])}
    actions={[
      { id: "move", label: "Move", icon: <FolderInputIcon />, onSelect: openMoveDialog },
      { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, confirm: true, done: "Deleted", onSelect: () => api.delete(selected) },
    ]}
  />
</div>

// At the bottom of the window, give the list room below while something is selected:
<ul className={selected.length ? "pb-20" : undefined}>…</ul>
<SelectionBar count={selected.length} onClear={clear} actions={actions} />
```

## When to use it

- Lists and tables in which several items can be ticked, and the same thing done to all of them.

## When to use something else

- Below a `data-grid`. Give that `bulkActions`, and it brings this bar along.
- Actions for a single row. Put them in the row.
- Something large that is lost for good. Use `confirm`, which lists what goes.

## Props

### SelectionBar

| Name | Type | Default | What it does |
|---|---|---|---|
| `count` | `number` |  | How many are selected. The bar comes up with the first, and drops after the last. |
| `actions` | `SelectionAction[]` |  | What can be done with them, the most useful first. What does not fit goes into a menu. Each has `id`, `label`, `onSelect`, and if you like `icon`, `confirm`, `danger`, `tucked`, `keep`, `doing`, `done`, `failed`. When `onSelect` returns a promise, the bar shows the work and its end. |
| `onClear` | `() => void` |  | Clear your selection. Called by the button, by Escape, and the moment an action is done. When more was selected while it ran, the selection stays: take out what your action has dealt with. |
| `placement` | `"window" \| "list" \| "tray"` | `"window"` | `window`: at the bottom of the screen. `list`: put it right after the list, in the box that scrolls. It then makes its own room, and never lies on the last row. `tray`: it is the line below the list and does not float, as in `data-grid`. |
| `everything` | `{ page, total, on, onChange }` |  | Give it once everything that is loaded is selected and there is more. The bar then asks: the `page` ones, or all `total`? `on` says which, and `count` follows. |
| `labels` | `{ bar, selected, reach, more, clear, ask, cancel, doing, done, failed, retry, which, page, all }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| F6 | From anywhere into the bar, on to the notifications if there are any, and back to where you were. |
| ← → | From one action to the next. |
| Escape | Takes a question back. Otherwise clears the selection. |

## Reduced motion

The bar is there and gone at once, and changes its width without gliding.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `dropdown-menu`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { Toolbar } from "@base-ui/react/toolbar"
import { CircleAlertIcon, EllipsisIcon, TriangleAlertIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button, buttonVariants } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Arc, byKeys, Glide, Roll, still, Tick, useFlow, useGrow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, motion, touch } from "@/lib/holdfast-ui/motion"

export const selectionBarLabels = {
  en: {
    bar: "Selected items",
    selected: (count: number) => `${count.toLocaleString("en-US")} selected`,
    reach: (text: string) => `${text}. Press F6 to choose an action.`,
    more: "More",
    clear: "Clear selection",
    ask: (action: string, count: number) => `${action} ${count === 1 ? "1 item" : `${count.toLocaleString("en-US")} items`}?`,
    cancel: "Cancel",
    doing: "Working…",
    done: "Done",
    failed: "That did not work",
    retry: "Try again",
    which: "Which ones",
    page: (count: number) => `${count.toLocaleString("en-US")} on this page`,
    all: (count: number) => `All ${count.toLocaleString("en-US")}`,
  },
  zh: {
    bar: "所选内容",
    selected: (count: number) => `已选 ${count.toLocaleString("en-US")} 项`,
    reach: (text: string) => `${text}，按 F6 选择操作`,
    more: "更多",
    clear: "清除选择",
    ask: (action: string, count: number) => `${action} ${count.toLocaleString("en-US")} 项？`,
    cancel: "取消",
    doing: "正在处理…",
    done: "完成",
    failed: "没有成功",
    retry: "重试",
    which: "选哪些",
    page: (count: number) => `这一页 ${count.toLocaleString("en-US")} 条`,
    all: (count: number) => `全部 ${count.toLocaleString("en-US")} 条`,
  },
}

export interface SelectionAction {
  id: string
  label: string
  icon?: React.ReactNode
  /** Return a promise, or anything else with a `then`, and the bar shows the work and its end by itself. Return nothing for what goes on elsewhere, such as a dialog. */
  onSelect: () => unknown
  /** Asks first, in the bar itself: `true`, or the question in your own words. */
  confirm?: boolean | string
  /** Something is lost by it: it turns red. */
  danger?: boolean
  /** Always in the menu, also when there is room. */
  tucked?: boolean
  /** The selection stays when it is done. Copying, for example. */
  keep?: boolean
  /** Shown while it runs, and when it is done: "Deleting 3 files", "3 files deleted". */
  doing?: string
  done?: string
  /** Says what went wrong, from the error. Without it: "That did not work". */
  failed?: (error: unknown) => string
}

export interface SelectionBarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** How many are selected. The bar comes up with the first, and drops after the last. */
  count: number
  /** What can be done with them, the most useful first. What does not fit goes into a menu. */
  actions: SelectionAction[]
  /** Clear your selection. Called by the button, by Escape, and the moment an action is done, unless more was selected while it ran. */
  onClear: () => void
  /** `window`: at the bottom of the screen. `list`: put it right after the list, in the box that scrolls. It then makes its own room, and never lies on the last row. `tray`: it is the line below the list, and floats nowhere. That is how `data-grid` uses it. */
  placement?: "window" | "list" | "tray"
  /** Give this once everything that is loaded is selected and there is more of it. The bar then asks which is meant: this page, or all. `count` follows your answer. */
  everything?: { page: number; total: number; on: boolean; onChange: (on: boolean) => void }
  labels?: Partial<(typeof selectionBarLabels)["en"]>
}

type Face = { kind: "idle" } | { kind: "ask" | "busy" | "done" | "failed"; action: SelectionAction; count: number; reason?: string }

/** Not only promises: a query that is sent when somebody waits for it has a `then` as well. */
const waits = (answer: unknown) => typeof (answer as PromiseLike<unknown> | undefined | null)?.then === "function"

const reachable = "button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex]:not([tabindex='-1'])"
const popup = "[role=dialog][data-open], [role=alertdialog][data-open], [role=menu][data-open], [role=listbox][data-open]"
const field = "input:not([type=checkbox], [type=radio]), textarea, [contenteditable=true]"

/** What the others need to know about a bar that is up. */
interface Up { root: HTMLElement; home: HTMLElement | null; working: boolean; from: HTMLElement[]; inside: () => boolean; enter: () => void; back: () => void; escape: () => void }
/** The bars that are up, the last to come at the end. One press of a key is for one of them. */
const up: Up[] = []
/** The way F6 takes through them, from the one it came to first. */
let tour: Up[] = []
let covered = false

/** The one with the focus, else the one beside it, else the last to come. */
function nearest(some: Up[]) {
  const late = [...some].reverse()
  return late.find((bar) => bar.inside()) ?? late.find((bar) => bar.home?.contains(document.activeElement)) ?? late[0]
}

/**
 * Heard twice. On its way down only to see what is open, and to be faster than the dialog around the bar,
 * which would close. Everything else waits until it is on its way up: whoever has a use for the key,
 * something that is being dragged or a field, has taken it by then, and the bar never hears of it.
 */
function heard(event: KeyboardEvent) {
  if (event.key !== "Escape" && event.key !== "F6") return
  const down = event.eventPhase === Event.CAPTURING_PHASE, target = event.target as Element
  const bar = nearest(event.key === "Escape" ? up.filter(({ working }) => !working) : up)
  if (!bar) return
  if (down) {
    const open = [...document.querySelectorAll(popup)]
    covered = open.some((one) => !one.contains(bar.root))
    if (event.key === "F6" || !open.length) return
  }
  const sheet = target.closest("[role=dialog], [role=alertdialog]")
  if (covered || event.defaultPrevented || (sheet && !sheet.contains(bar.root))) return
  const take = () => { event.preventDefault(); event.stopPropagation() }
  if (event.key === "Escape") {
    if (target.closest(field)) return
    take()
    return bar.escape()
  }
  const inside = bar.inside()
  if (!inside || !tour.includes(bar)) tour = [bar, ...up.filter((one) => one !== bar)]
  const next = inside ? tour.slice(tour.indexOf(bar) + 1).find((one) => up.includes(one)) : bar
  if (next) {
    take()
    next.enter()
    if (inside) next.from = bar.from
    return
  }
  // Back to the list, and then to whoever else answers to this key, such as the notifications: from there
  // the focus comes back to the list too. When nobody does, the browser must not take it.
  bar.back()
  window.addEventListener("keydown", (last) => { if (last === event) last.preventDefault() }, { once: true })
}

/** Puts a bar among those that are up. Returns how it leaves them. */
function raise(bar: Up) {
  const page = document.documentElement
  if (up.push(bar) === 1) for (const down of [true, false]) page.addEventListener("keydown", heard, down)
  return () => {
    up.splice(up.indexOf(bar), 1)
    if (!up.length) for (const down of [true, false]) page.removeEventListener("keydown", heard, down)
  }
}

export function SelectionBar({ count, actions: given, onClear, placement = "window", everything, labels, className, ...props }: SelectionBarProps) {
  const t = useLabels(selectionBarLabels, labels), flat = placement === "tray"
  const [face, setFace] = React.useState<Face>({ kind: "idle" })
  const [seen, setSeen] = React.useState(count)
  // Going down it still says what it said last.
  const [last, setLast] = React.useState(count)
  const [first, setFirst] = React.useState(count)
  // Counts how often it came up. Each time it comes as a whole: what changed while it was away does not move.
  const [round, setRound] = React.useState(0)
  const [turned, setTurned] = React.useState(false)
  // How many actions have room. Not known before it has been measured, and finding out is no reason to move.
  const [fits, setFits] = React.useState<number>()
  const [gone, setGone] = React.useState(false)
  // Below a table it comes and goes with every tick. By keyboard it is simply there.
  const [quick, setQuick] = React.useState(false)
  // Whoever asks for the actions of what is selected has none to give once nothing is. Going down it keeps those it had.
  const [kept, setKept] = React.useState(given)
  if (count && kept !== given) setKept(given)
  const actions = flat && !count ? kept : given
  if (seen !== count) {
    setSeen(count)
    if (!count || !seen) setQuick(byKeys())
    if (count) setLast(count)
    // Somebody goes on selecting: what was done has been seen, and the bar is there for the new ones.
    if (count > seen && face.kind === "done") setFace({ kind: "idle" })
    if (count && !seen) {
      setFirst(count)
      if (face.kind !== "busy") {
        setFace({ kind: "idle" })
        setRound(round + 1)
        setTurned(false)
      }
    }
    if (count && gone) setGone(false)
  }
  const working = face.kind === "busy" || face.kind === "done"
  const open = !gone && (count > 0 || working)

  const bar = React.useRef<HTMLDivElement>(null)
  const inner = React.useRef<HTMLDivElement>(null)
  const self = React.useRef({ from: [] } as unknown as Up)
  const enter = React.useRef(false)
  const busy = React.useRef(false)
  const asked = React.useRef(-Infinity)
  /** How it is right now, for work that began some time ago. `more`: something was selected since. */
  const now = React.useRef({ count, more: false, clear: onClear, rest: () => {} })

  // It leaves a picture of the old face, in which nothing may start moving again: see `in-[[inert]]` below.
  const leave = useGrow(inner, face.kind)
  useWidth(bar, inner, flat || fits === undefined ? NaN : round)

  const inside = () => !!bar.current?.contains(document.activeElement)
  const show = (next: Face, focus = inside()) => {
    leave()
    enter.current = focus
    setTurned(true)
    setFace(next)
  }
  // The button that was pressed is gone with its face. The focus goes on to the first of the next one.
  React.useLayoutEffect(() => {
    if (enter.current) bar.current?.querySelector<HTMLElement>("[data-first]")?.focus()
    enter.current = false
  }, [face])

  const remember = (element: Element | null) => {
    self.current.from = []
    for (let e = element; e instanceof HTMLElement && e !== document.body; e = e.parentElement) self.current.from.push(e)
  }
  /** Back to where the hand was. If that row was just deleted, to the nearest thing that is still there. */
  const back = React.useCallback(() => {
    const { from } = self.current, near = from.find((element) => element.isConnected)
    if (!near) return
    // In a table only one cell answers to Tab: that is the one it means.
    const target = near === from[0] ? near : (near.querySelector<HTMLElement>("[tabindex='0']") ?? near.querySelector<HTMLElement>(reachable) ?? near)
    if (target === near && !near.matches(reachable)) near.tabIndex = -1
    target.focus({ preventScroll: true })
  }, [])
  React.useLayoutEffect(() => {
    if (!open && inside()) back()
  }, [open, back])

  const run = async (picked: SelectionAction) => {
    if (busy.current) return
    // The selection may have changed since the question came up. What counts is what is selected when the answer is given.
    const action = actions.find(({ id }) => id === picked.id) ?? picked
    busy.current = true
    now.current.more = false
    const of = { action, count: last }
    try {
      const answer = action.onSelect()
      if (!waits(answer)) return face.kind === "idle" ? undefined : show({ kind: "idle" })
      show({ kind: "busy", ...of })
      await answer
      show({ kind: "done", ...of })
      // At once, and not when the bar goes: whatever is selected from now on is not for this action. What was
      // selected while it ran is not either, so then the selection stays.
      if (!action.keep && !now.current.more) now.current.clear()
    } catch (error) {
      show({ kind: "failed", ...of, reason: action.failed?.(error) })
    } finally {
      busy.current = false
    }
  }
  // Long enough to read it. Any other face ends the wait.
  React.useEffect(() => {
    if (face.kind !== "done") return
    const timer = setTimeout(() => now.current.rest(), 1300)
    return () => clearTimeout(timer)
  }, [face])
  React.useLayoutEffect(() => {
    now.current = {
      count, more: now.current.more || count > now.current.count, clear: onClear,
      // Going down it keeps the face it has.
      rest: () => (count ? show({ kind: "idle" }) : setGone(true)),
    }
  })
  const pick = (action: SelectionAction, when: number, focus?: boolean) => {
    if (!action.confirm) return void run(action)
    asked.current = when
    show({ kind: "ask", action, count: last }, focus)
  }

  React.useLayoutEffect(() => {
    const root = bar.current!.parentElement!.parentElement!
    Object.assign(self.current, {
      root, home: flat ? root.parentElement!.parentElement : root.parentElement, working, inside, back,
      enter: () => { remember(document.activeElement); bar.current?.querySelector<HTMLElement>("[data-first]")?.focus() },
      escape: () => (face.kind === "idle" ? onClear() : show({ kind: "idle" })),
    })
  })
  React.useEffect(() => (open ? raise(self.current) : undefined), [open])

  const action = face.kind === "idle" ? undefined : face.action
  const question = action && (typeof action.confirm === "string" ? action.confirm : t.ask(action.label, last))
  const said = { idle: t.selected(last), ask: question, busy: action?.doing ?? t.doing, done: action?.done ?? t.done, failed: (face.kind !== "idle" && face.reason) || t.failed }[face.kind] ?? ""
  const out = actions.filter((one) => !one.tucked).slice(0, fits), tucked = actions.filter((one) => !out.includes(one))
  // Below a table it has the height of its rows, less the edge of the tray.
  const tall = flat ? "h-[calc(var(--tall,2.5rem)-0.25rem)]" : "h-9", icon = cn(touch, flat && cn(tall, "w-9"))
  const press = cn(touch, tall, "px-3"), edge = flat ? "inset-x-0" : placement === "window" ? "inset-x-4 bottom-4" : "inset-x-2 bottom-3"

  return (
    <>
      <div
        data-slot="selection-bar"
        data-open={open || undefined}
        data-quick={quick || undefined}
        inert={!open}
        {...props}
        className={cn("group/bar", flat ? "relative min-w-0 text-foreground" : "pointer-events-none inset-x-0 bottom-0 z-40", placement === "window" && "fixed", placement === "list" && "sticky h-0 transition-[height] duration-300 ease-hf-glide data-open:h-15 motion-reduce:transition-none pointer-coarse:data-open:h-17", className)}
      >
        <Ruler actions={actions} selected={everything ? <Which {...everything} t={t} tall={press} /> : <span className="px-3 text-sm font-medium whitespace-nowrap tabular-nums">{t.selected(last)}</span>} className={edge} onFit={setFits} />
        <div className={cn("@container flex opacity-0 transition-[translate,opacity,visibility] ease-in group-not-data-open/bar:invisible group-data-open/bar:translate-y-0 group-data-open/bar:transition-[translate,opacity] group-data-open/bar:opacity-100 motion-reduce:transition-none", edge, flat ? "relative translate-y-1 duration-120 group-data-open/bar:duration-280 group-data-open/bar:ease-hf-glide group-data-quick/bar:transition-none!" : "absolute translate-y-[calc(100%+1.5rem)] justify-center duration-180 group-data-open/bar:duration-420 group-data-open/bar:ease-hf-spring")}>
          <div
            ref={bar}
            onFocus={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) remember(event.relatedTarget) }}
            className={cn(flat ? "w-full min-w-0" : "pointer-events-auto max-w-full overflow-clip rounded-xl bg-secondary p-1 shadow-xl ring-1 ring-foreground/10", face.kind === "failed" && "animate-hf-nudge motion-reduce:animate-none")}
          >
            <Toolbar.Root ref={inner} aria-label={t.bar} className={cn("relative flex items-center", flat ? "w-full" : "w-max max-w-[calc(100cqw-0.5rem)]")}>
              <div key={`${fits === undefined} ${round} ${face.kind}`} className={cn("flex min-w-0 items-center gap-1 in-[[inert]]:animate-none in-[[inert]]:**:animate-none", flat && "flex-1", turned && "animate-hf-rise motion-reduce:animate-none")}>
                {/* What is read lies on the sheet, what is pressed on the tray beside it. While it works there is nothing to press, and the words keep the focus. */}
                {face.kind === "idle" && everything ? <Which {...everything} t={t} tall={press} live /> : <span {...(working && { "data-first": true, tabIndex: -1 })} className={cn("flex min-w-0 items-center gap-2 rounded-lg px-3 text-sm font-medium tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:min-h-11", sheet, flat ? "min-h-[calc(var(--tall,2.5rem)-0.25rem)]" : "min-h-9", face.kind !== "idle" && "ps-2.5")}>
                  {face.kind === "ask" && <TriangleAlertIcon aria-hidden className={cn("size-4 shrink-0", action?.danger && "text-destructive")} />}
                  {face.kind === "busy" && <Arc className="size-4 shrink-0" />}
                  {face.kind === "done" && <Tick draw className="size-4 shrink-0 text-success" style={{ animationDelay: "120ms" }} />}
                  {face.kind === "failed" && <CircleAlertIcon aria-hidden className="size-4 shrink-0 text-destructive" />}
                  <span className={face.kind === "idle" ? "whitespace-nowrap" : "py-1 wrap-anywhere"}><Roll text={said} /></span>
                </span>}
                {face.kind === "idle" && (
                  <Row className={flat ? "min-w-0 flex-1" : undefined}>
                    {out.map((one, i) => (
                      <span key={one.id} data-flow={one.id}>
                        <Toolbar.Button data-first={i === 0 || undefined} render={<Button variant="ghost" className={cn(press, look(one))} />} onClick={(event) => pick(one, event.timeStamp)}>{one.icon}{one.label}</Toolbar.Button>
                      </span>
                    ))}
                    {tucked.length > 0 && (
                      <span data-flow="*more">
                        <DropdownMenu>
                          <Toolbar.Button data-first={!out.length || undefined} render={<DropdownMenuTrigger render={<Button variant="ghost" size="icon-lg" className={cn(icon, tray)} />} />} aria-label={t.more}><EllipsisIcon /></Toolbar.Button>
                          {/* Asking happens in the bar, so the focus goes there and not back to this button. */}
                          <DropdownMenuContent side="top" align="end" sideOffset={10} className={cn("w-auto min-w-40", motion.popup)} finalFocus={() => bar.current?.querySelector<HTMLElement>("[data-first]") ?? true}>
                            {tucked.map((one) => <DropdownMenuItem key={one.id} variant={one.danger ? "destructive" : "default"} className="px-2 py-1.5 pointer-coarse:min-h-11" onClick={(event) => pick(one, event.timeStamp, true)}>{one.icon}{one.label}</DropdownMenuItem>)}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </span>
                    )}
                    <span data-flow="*clear" className={flat ? "ms-auto" : undefined}><Toolbar.Button data-first={!actions.length || undefined} render={<Button variant="ghost" size="icon-lg" className={cn(icon, tray, "text-muted-foreground")} />} aria-label={t.clear} aria-keyshortcuts="Escape" onClick={onClear}><XIcon /></Toolbar.Button></span>
                  </Row>
                )}
                {(face.kind === "ask" || face.kind === "failed") && (
                  <span className={cn("flex shrink-0 items-center gap-1 ps-1", flat && "ms-auto")}>
                    <Toolbar.Button data-first={face.kind === "ask" || undefined} render={<Button variant="ghost" className={cn(press, tray)} />} onClick={() => show({ kind: "idle" })}>{t.cancel}</Toolbar.Button>
                    <Toolbar.Button
                      data-first={face.kind === "failed" || undefined}
                      render={<Button className={cn(press, action?.danger && "border-destructive bg-destructive text-background hover:bg-destructive/90 focus-visible:border-destructive/40 focus-visible:ring-destructive/30")} />}
                      // The second half of a double click meant the first button, not this one.
                      onClick={(event) => { if (event.timeStamp - asked.current > 350) void run(face.action) }}
                    >
                      {face.kind === "ask" ? action?.label : t.retry}
                    </Toolbar.Button>
                  </span>
                )}
              </div>
            </Toolbar.Root>
          </div>
        </div>
      </div>
      <LiveRegion message={!open ? "" : face.kind === "idle" && last === first ? t.reach(said) : said} />
    </>
  )
}

/** What is read lies on this. */
const sheet = "bg-card shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/12"
/** A quiet button that shows on the grey of the tray. */
const tray = "hover:bg-foreground/7 aria-expanded:bg-foreground/7 dark:hover:bg-foreground/10"
const look = (action: SelectionAction) => (action.danger ? "text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/15" : tray)

/** This page, or all of them: the sheet lies under the one that is meant, and slides to the other. */
function Which({ page, total, on, onChange, t, tall, live = false }: NonNullable<SelectionBarProps["everything"]> & { t: (typeof selectionBarLabels)["en"]; tall: string; live?: boolean }) {
  return (
    <span role={live ? "group" : undefined} aria-label={live ? t.which : undefined} className="relative isolate flex min-w-0 items-center rounded-lg bg-foreground/4 dark:bg-background/40">
      {live && <Glide to="[aria-pressed=true]" className={cn("rounded-lg", sheet)} />}
      {[false, true].map((all) => {
        const face = cn(tall, "min-w-0 shrink tabular-nums hover:bg-transparent aria-[pressed=false]:text-muted-foreground aria-[pressed=false]:hover:text-foreground dark:hover:bg-transparent"), words = <span className="truncate">{all ? t.all(total) : t.page(page)}</span>
        if (!live) return <span key={String(all)} className={cn(buttonVariants({ variant: "ghost" }), face)}>{words}</span>
        return <Toolbar.Button key={String(all)} data-first={on === all || undefined} aria-pressed={on === all} render={<Button variant="ghost" className={face} />} onClick={() => onChange(all)}>{words}</Toolbar.Button>
      })}
    </span>
  )
}

function Row({ className, children }: { className?: string; children: React.ReactNode }) {
  const box = React.useRef<HTMLDivElement>(null)
  useFlow(box)
  return <div ref={box} className={cn("relative flex items-center", className)}>{children}</div>
}

/** The bar becomes wider or narrower in one movement, from the width it has at this very moment. */
function useWidth(bar: React.RefObject<HTMLElement | null>, inner: React.RefObject<HTMLElement | null>, round: number) {
  const last = React.useRef({ width: 0, round })
  React.useLayoutEffect(() => {
    const element = bar.current, to = inner.current?.offsetWidth ?? 0, old = last.current
    last.current = { width: to, round }
    if (!element || !old.width || !to || old.round !== round || Math.abs(old.width - to) < 1 || still()) return
    const running = element.getAnimations().find((one) => one.id === "width")
    // 8 px are the edges of the tray.
    const now = running ? element.offsetWidth : old.width + 8
    running?.cancel()
    element.animate([{ width: `${now}px` }, { width: `${to + 8}px` }], { duration: 420, easing: ease.spring, id: "width" })
  })
}

/** Measures every action once, out of sight, and says how many have room. */
function Ruler({ actions, selected, className, onFit }: { actions: SelectionAction[]; selected: React.ReactNode; className: string; onFit: (fits: number) => void }) {
  const row = React.useRef<HTMLDivElement>(null)
  const measure = React.useCallback(() => {
    const box = row.current!, [text, more, ...rest] = [...box.children].map((one) => (one as HTMLElement).offsetWidth)
    // The tray's edges, the gap after the sheet, and the button that clears.
    let left = box.parentElement!.clientWidth - 12 - text! - more!, n = 0
    if (box.dataset.tucked !== "true" && rest.reduce((sum, width) => sum + width, 0) <= left) return onFit(Infinity)
    left -= more!
    while (n < rest.length && rest[n]! <= left) left -= rest[n++]!
    onFit(n)
  }, [onFit])
  // Other actions, other words: known before they are seen.
  React.useLayoutEffect(measure)
  React.useLayoutEffect(() => {
    const watch = new ResizeObserver(measure)
    watch.observe(row.current!.parentElement!)
    watch.observe(row.current!)
    return () => watch.disconnect()
  }, [measure])
  return (
    <div aria-hidden className={cn("invisible absolute h-0 overflow-clip", className)}>
      <div ref={row} data-tucked={actions.some((one) => one.tucked)} className="flex w-max">
        {selected}
        <span className={cn(buttonVariants({ size: "icon-lg" }), touch)} />
        {actions.filter((one) => !one.tucked).map((one) => <span key={one.id} className={cn(buttonVariants(), touch, "h-9 px-3")}>{one.icon}{one.label}</span>)}
      </div>
    </div>
  )
}
```
