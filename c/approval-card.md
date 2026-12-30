# Approval card (`approval-card`)

A card for an agent that stops to ask: the exact command, the reason and the risks, then approve once, always allow a stated scope, or deny with a reason. A stray press does not approve anything.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/approval-card
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/approval-card
```

## Use

```tsx
import { ApprovalList } from "@/components/holdfast-ui/approval-card"

<ApprovalList
  requests={requests}
  onDecide={(id, decision, note) => agent.answer(id, decision, note)}
/>
```

## When to use it

- An agent or automation waits for a person before it runs a command, writes a file or calls a service.
- Several requests can pile up: use `ApprovalList`, which moves focus on to the next one.

## When to use something else

- A person asked for the action themselves. Use `confirm`.
- Approving a whole list of planned steps. Use `plan-review`.

## Props

### ApprovalCard

| Name | Type | Default | What it does |
|---|---|---|---|
| `request` | `{ id, title, command, reason?, risks?, scope? }` |  | What is being asked. Without `scope` there is no “always allow”. |
| `onDecide` | `(decision: "once" \| "always" \| "deny", note: string) => unknown` |  | Return a promise to show the answer being sent; reject it to allow a retry. |
| `labels` | `Partial<labels>` |  | Replace any of the built-in texts. |
| `className` | `string` |  | Classes for the card. |

### ApprovalList

| Name | Type | Default | What it does |
|---|---|---|---|
| `requests` | `ApprovalRequest[]` |  | Keep answered ones in the array; they turn into one-line records. |
| `onDecide` | `(id, decision, note) => unknown` |  | Same as on the card, plus which request. |
| `labels` | `Partial<labels>` |  | Replace any of the built-in texts. |
| `className` | `string` |  | Classes for the list. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | Through the command box and the buttons. A new card never takes focus by itself. |
| ↑ ↓ ← → | Scroll the command box when it has focus. |
| Enter / Space | Presses a button. Held-down repeats are ignored, and so is any press within half a second of the card appearing or moving. |
| Enter (reason field) | Denies with that reason. Escape closes the field. |

## Reduced motion

The card changes into its record at once. The dot, the caret and the glow stand still.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `card`
- shadcn/ui `input`

## Changes

- 0.3.0, 2026-12-28: The answered card folds up into its record, with a tick that is drawn, and the cards below move up. Content on a sheet, buttons on the tray.
- 0.2.0, 2026-12-23: New look: the command in a terminal, risks set apart. A fast second press can no longer approve twice.
- 0.1.0, 2026-12-23: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { BanIcon, ShieldAlertIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Arc, Ripple, Tick, unfold, useGrow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

export const approvalCardLabels = {
  en: {
    waiting: "Needs your approval",
    missed: "The buttons had just moved, so that press did not count. Press again.",
    command: "Command",
    risks: "Risks",
    once: "Approve once",
    always: (scope: string) => `Always allow ${scope}`,
    deny: "Deny",
    addReason: "Add a reason",
    reason: "Why not? (optional)",
    sending: "Sending…",
    failed: "Your answer did not go through. Try again.",
    approved: "Approved once",
    approvedAlways: (scope: string) => `Always allowed ${scope}`,
    denied: "Denied",
    arrived: (title: string) => `Needs your approval: ${title}`,
    nothing: "Nothing is waiting for you.",
  },
  zh: {
    waiting: "待批准",
    missed: "按钮刚动过，那一下没有算数，再点一次",
    command: "命令",
    risks: "风险",
    once: "批准这一次",
    always: (scope: string) => `总是允许 ${scope}`,
    deny: "拒绝",
    addReason: "填写理由",
    reason: "拒绝的理由（选填）",
    sending: "正在提交…",
    failed: "提交失败，请重试。",
    approved: "已批准这一次",
    approvedAlways: (scope: string) => `已设为总是允许 ${scope}`,
    denied: "已拒绝",
    arrived: (title: string) => `等待批准：${title}`,
    nothing: "没有待处理的请求。",
  },
}

export type ApprovalDecision = "once" | "always" | "deny"

export interface ApprovalRequest {
  id: string
  title: string
  /** Shown exactly as given, never shortened. */
  command: string
  reason?: string
  risks?: string[]
  /** What "always allow" would cover. Without it there is no such button. */
  scope?: string
}

export interface ApprovalCardProps {
  request: ApprovalRequest
  /** Return a promise to show that the answer is on its way. Reject it to let the person retry. */
  onDecide: (decision: ApprovalDecision, note: string) => unknown
  labels?: Partial<(typeof approvalCardLabels)["en"]>
  className?: string
}

export interface ApprovalListProps {
  /** Keep answered requests in the array; each one turns into a one-line record. */
  requests: ApprovalRequest[]
  onDecide: (id: string, decision: ApprovalDecision, note: string) => unknown
  labels?: Partial<(typeof approvalCardLabels)["en"]>
  className?: string
}

/** The options of a command, which are what a person has to look at twice. */
const flags = /((?<=\s)--?[\w-]+)/

/** How long the buttons stay inert after the card appears or moves, and after somebody scrolled it there, who knows that it moved. */
const SETTLE_MS = 500, SCROLL_MS = 180

interface ListHandle {
  setTitle: (id: string, element: HTMLElement | null) => void
  /** Called before the answer is sent; the returned function is called once it is accepted. */
  begin: (id: string) => (mayMoveFocus: boolean) => void
  /** The list has been on the screen before now. */
  running: () => boolean
}
const ListContext = React.createContext<ListHandle | null>(null)

/**
 * A pointer press aimed at something else must not land on a button that has only just
 * arrived under the pointer. `check` also looks at the position at the moment of
 * the press, because a layout shift can happen between two frames.
 */
function useSettled(target: React.RefObject<HTMLElement | null>, active: boolean) {
  const [settled, setSettled] = React.useState(false)
  const seen = React.useRef<{ top: number; left: number; since: number; wait: number }>(null), rolled = React.useRef(-Infinity)

  const check = React.useCallback(() => {
    const element = target.current
    if (!element) return false
    const { top, left } = element.getBoundingClientRect()
    const last = seen.current
    const now = performance.now()
    if (!last || Math.abs(top - last.top) > 1 || Math.abs(left - last.left) > 1) seen.current = { top, left, since: now, wait: now - rolled.current < 120 ? SCROLL_MS : SETTLE_MS }
    const ready = now - seen.current!.since >= seen.current!.wait
    setSettled(ready)
    return ready
  }, [target])

  React.useLayoutEffect(() => {
    if (!active) return
    let frame = 0
    // By hand: a page that scrolls itself moves the card without anybody knowing.
    // And only what the card moves with: a log that is scrolled elsewhere says nothing about the card.
    const roll = (event: Event) => {
      let box = event.target instanceof Element ? event.target : null
      while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement
      if (!box || (target.current && box.contains(target.current))) rolled.current = performance.now()
    }
    window.addEventListener("wheel", roll, { passive: true, capture: true })
    window.addEventListener("touchmove", roll, { passive: true, capture: true })
    const watch = () => {
      check()
      frame = requestAnimationFrame(watch)
    }
    watch()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("wheel", roll, { capture: true })
      window.removeEventListener("touchmove", roll, { capture: true })
    }
  }, [active, check, target])

  return { settled, check }
}

export function ApprovalCard(props: ApprovalCardProps) {
  // A different request is a different question: no answer or note carries over.
  return <RequestCard key={props.request.id} {...props} />
}

function RequestCard({ request, onDecide, labels, className }: ApprovalCardProps) {
  const t = useLabels(approvalCardLabels, labels)
  const list = React.useContext(ListContext)
  const titleId = React.useId()
  const noteId = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  const actions = React.useRef<HTMLDivElement>(null)
  const toggle = React.useRef<HTMLButtonElement>(null)
  const busy = React.useRef(false)
  const focusRecord = React.useRef(false)
  const [pending, setPending] = React.useState<ApprovalDecision | null>(null)
  const [answer, setAnswer] = React.useState<{ decision: ApprovalDecision; note: string } | null>(null)
  const [failed, setFailed] = React.useState(false)
  const [noteOpen, setNoteOpen] = React.useState(false)
  const [note, setNote] = React.useState("")
  const { settled, check } = useSettled(actions, !answer)
  /** A press was not counted. Somebody who gets no answer thinks that the button is broken. */
  const [missed, setMissed] = React.useState(false)
  // The card folds up into its one-line record, and what was on it fades on the way.
  const leave = useGrow(root, answer === null)

  const arrived = React.useRef(false)
  React.useLayoutEffect(() => {
    // One that joins a list already on the screen opens up; the first ones are simply there, also when they are hidden and shown again.
    if (list?.running() && !arrived.current) unfold(root.current)
    arrived.current = true
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, [])

  React.useLayoutEffect(() => {
    if (answer && focusRecord.current) root.current?.focus()
  }, [answer])

  // A key press is always meant for the button that has the focus, also when
  // moving the focus there has just scrolled the page.
  const decide = async (decision: ApprovalDecision, byKey = false) => {
    if (busy.current) return
    if (!byKey && !check()) return setMissed(true)
    setMissed(false)
    busy.current = true
    setPending(decision)
    setFailed(false)
    const sent = decision === "deny" && noteOpen ? note.trim() : ""
    const accepted = list?.begin(request.id)
    try {
      await onDecide(decision, sent)
      // Someone who has gone on to type elsewhere keeps their place.
      const here = document.activeElement
      const mayMove = !here || here === document.body || !!root.current?.contains(here)
      // `busy` stays set for good: the buttons are still there until the next redraw, and one answer is enough.
      leave()
      setAnswer({ decision, note: sent })
      if (accepted) accepted(mayMove)
      else focusRecord.current = mayMove
    } catch {
      setFailed(true)
      setPending(null)
      busy.current = false
    }
  }

  if (answer) {
    const denied = answer.decision === "deny"
    return (
      <Card
        ref={root}
        size="sm"
        tabIndex={-1}
        data-slot="approval-record"
        data-decision={answer.decision}
        className={cn("relative w-full min-w-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className)}
      >
        <CardContent className="flex animate-hf-rise items-start gap-2 motion-reduce:animate-none">
          <span aria-hidden className={cn("relative grid size-5 shrink-0 animate-hf-pop place-items-center rounded-full motion-reduce:animate-none", denied ? "bg-destructive/12 text-destructive" : "bg-success-vivid text-background")}>
            <Ripple className={denied ? "bg-destructive/40" : "bg-success-vivid/60"} />
            {denied ? <BanIcon className="size-3" /> : <Tick draw className="size-3.5" />}
          </span>
          <p className="min-w-0 wrap-anywhere">
            <span className="font-medium">{answer.decision === "once" ? t.approved : answer.decision === "always" ? t.approvedAlways(request.scope ?? "") : t.denied}</span>
            <span className="text-muted-foreground"> · {request.title}{answer.note && ` · ${answer.note}`}</span>
          </p>
        </CardContent>
      </Card>
    )
  }

  const inert = !settled || pending !== null
  const button = (decision: ApprovalDecision, text: string, variant: "default" | "outline") => (
    <Button
      type="button"
      variant={variant}
      data-decision={decision}
      aria-disabled={inert || undefined}
      aria-busy={pending === decision || undefined}
      onClick={(event) => void decide(decision, event.detail === 0)}
      // `transition-colors`: a half-faded button must not be readable as ready.
      className={cn(touch, "relative h-auto min-h-8 max-w-full shrink px-3 py-1 text-left whitespace-normal transition-colors aria-disabled:opacity-60", pending === decision && "aria-disabled:cursor-progress aria-disabled:opacity-100")}
    >
      {/* It keeps its width, or the ones beside it would move while somebody looks at them. */}
      <span className={cn("min-w-0 wrap-anywhere", pending === decision && "opacity-0")} aria-hidden={pending === decision || undefined}>{text}</span>
      {pending === decision && <span className="absolute inset-0 grid place-items-center"><Arc /><span className="sr-only">{t.sending}</span></span>}
    </Button>
  )

  return (
    <Card
      ref={root}
      data-slot="approval-card"
      role="group"
      aria-labelledby={titleId}
      className={cn(surface.tray, "relative w-full min-w-0", className)}
      // A key held down repeats; only the first press is a decision.
      onKeyDownCapture={(event) => {
        if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault()
      }}
    >
      <div className={surface.sheet}>
      <CardHeader className="flex items-start gap-3 p-0">
        <span aria-hidden className="relative grid size-9 shrink-0 place-items-center rounded-lg border border-warning-vivid/35 bg-linear-to-b from-warning-vivid/10 to-warning-vivid/25 text-warning">
          <ShieldAlertIcon className="relative size-4.5" />
        </span>
        <CardTitle className="min-w-0 flex-1">
          <h2
            id={titleId}
            ref={(element) => list?.setTitle(request.id, element)}
            tabIndex={-1}
            className="rounded-sm wrap-anywhere outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {request.title}
          </h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-warning-vivid" />
            {missed ? <span role="alert" className="text-warning">{t.missed}</span> : t.waiting}
          </p>
        </CardTitle>
      </CardHeader>
        {/* Always dark, like the terminal it will run in. */}
        <pre
          role="region"
          aria-label={`${t.command}: ${request.title}`}
          // Focusable so the arrow keys can scroll a long command.
          tabIndex={0}
          className="dark relative flex max-h-40 gap-2 overflow-auto rounded-lg border border-border bg-background bg-linear-to-b from-foreground/10 to-transparent px-3 py-2.5 font-mono text-xs leading-5 text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          <span aria-hidden className="text-success select-none">$</span>
          <code>
            {request.command.split(flags).map((part, i) => (i % 2 ? <span key={i} className="text-info">{part}</span> : part))}
            <span aria-hidden className="ml-1 inline-block h-3.5 w-1.5 animate-hf-caret rounded-sm bg-foreground/70 align-[-0.15em] motion-reduce:hidden" />
          </code>
        </pre>
        {request.reason && <p className="text-muted-foreground wrap-anywhere">{request.reason}</p>}
        {!!request.risks?.length && (
          <ul aria-label={t.risks} className="flex flex-col gap-1.5 rounded-lg bg-linear-to-r from-warning-vivid/16 to-warning-vivid/8 px-3 py-2 text-warning">
            {request.risks.map((risk, index) => (
              <li key={index} className="flex items-start gap-2">
                <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0 wrap-anywhere">{risk}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <CardContent className="min-w-0 p-0">
        <div ref={actions} className={surface.controls}>
          {button("once", t.once, "default")}
          {request.scope && button("always", t.always(request.scope), "outline")}
          {button("deny", t.deny, "outline")}
          <Button
            ref={toggle}
            type="button"
            variant="ghost"
            aria-expanded={noteOpen}
            aria-controls={noteOpen ? noteId : undefined}
            onClick={() => setNoteOpen((open) => !open)}
            className={cn(touch, "text-muted-foreground")}
          >
            {t.addReason}
          </Button>
        </div>
        {/* Below the buttons, so that opening it does not move them. */}
        {noteOpen && (
          <Input
            id={noteId}
            autoFocus
            value={note}
            aria-label={t.reason}
            placeholder={t.reason}
            readOnly={pending !== null}
            onChange={(event) => setNote(event.target.value)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return
              if (event.key === "Enter" && !event.repeat) void decide("deny", true)
              if (event.key === "Escape") {
                setNoteOpen(false)
                toggle.current?.focus()
              }
            }}
            className="mx-3 mb-3 w-[calc(100%-1.5rem)] animate-hf-rise motion-reduce:animate-none"
          />
        )}
        {failed && <p role="alert" className="animate-hf-nudge px-3 pb-3 text-destructive motion-reduce:animate-none">{t.failed}</p>}
      </CardContent>
    </Card>
  )
}

export function ApprovalList({ requests, onDecide, labels, className }: ApprovalListProps) {
  const t = useLabels(approvalCardLabels, labels)
  const titles = React.useRef(new Map<string, HTMLElement>())
  const nothing = React.useRef<HTMLParagraphElement>(null)
  const next = React.useRef<{ from: string; order: string[] } | null>(null)
  const known = React.useRef<Set<string>>(null)
  const [answered, setAnswered] = React.useState<ReadonlySet<string>>(new Set())
  const [news, setNews] = React.useState("")
  const order = requests.map((request) => request.id)
  const waiting = order.filter((id) => !answered.has(id)).length

  React.useEffect(() => {
    const fresh = known.current && requests.filter((request) => !known.current!.has(request.id))
    known.current = new Set(requests.map((request) => request.id))
    const newest = fresh?.at(-1)
    if (newest) setNews(t.arrived(newest.title))
  }, [requests, t])

  React.useLayoutEffect(() => {
    const move = next.current
    if (!move) return
    next.current = null
    const at = move.order.indexOf(move.from)
    const target = [...move.order.slice(at + 1), ...move.order.slice(0, at)].find((id) => !answered.has(id) && titles.current.has(id))
    // The title, never a button: the next press must be a deliberate one.
    ;(target ? titles.current.get(target) : nothing.current)?.focus()
  }, [answered])

  const handle: ListHandle = {
    setTitle: (id, element) => {
      if (element) titles.current.set(id, element)
      else titles.current.delete(id)
    },
    begin: (id) => {
      // Taken now: the caller may drop the request from the array while sending.
      const snapshot = order
      return (mayMoveFocus) => {
        if (mayMoveFocus) next.current = { from: id, order: snapshot }
        setAnswered((done) => new Set(done).add(id))
      }
    },
    running: () => known.current !== null,
  }

  return (
    <ListContext value={handle}>
      <div data-slot="approval-list" className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
        {requests.map((request) => (
          <ApprovalCard key={request.id} request={request} labels={labels} onDecide={(decision, note) => onDecide(request.id, decision, note)} />
        ))}
        {waiting === 0 && (
          <p ref={nothing} tabIndex={-1} className="rounded-sm text-sm text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            {t.nothing}
          </p>
        )}
        <LiveRegion message={news} />
      </div>
    </ListContext>
  )
}
```
