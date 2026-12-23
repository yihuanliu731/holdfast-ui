"use client"

import * as React from "react"
import { BanIcon, CheckIcon, LoaderCircleIcon, ShieldAlertIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/registry/base-nova/ui/card"
import { Input } from "@/registry/base-nova/ui/input"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { LiveRegion } from "@/registry/base-nova/lib/holdfast-ui/live-region"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

export const approvalCardLabels = {
  en: {
    waiting: "Needs your approval",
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

/** How long the buttons stay inert after the card appears or moves. */
const SETTLE_MS = 500

interface ListHandle {
  setTitle: (id: string, element: HTMLElement | null) => void
  /** Called before the answer is sent; the returned function is called once it is accepted. */
  begin: (id: string) => (mayMoveFocus: boolean) => void
}
const ListContext = React.createContext<ListHandle | null>(null)

/**
 * A pointer press aimed at something else must not land on a button that has only just
 * arrived under the pointer. `check` also looks at the position at the moment of
 * the press, because a layout shift can happen between two frames.
 */
function useSettled(target: React.RefObject<HTMLElement | null>, active: boolean) {
  const [settled, setSettled] = React.useState(false)
  const seen = React.useRef<{ top: number; left: number; since: number }>(null)

  const check = React.useCallback(() => {
    const element = target.current
    if (!element) return false
    const { top, left } = element.getBoundingClientRect()
    const last = seen.current
    const now = performance.now()
    if (!last || Math.abs(top - last.top) > 1 || Math.abs(left - last.left) > 1) seen.current = { top, left, since: now }
    const ready = now - seen.current!.since >= SETTLE_MS
    setSettled(ready)
    return ready
  }, [target])

  React.useEffect(() => {
    if (!active) return
    let frame = 0
    const watch = () => {
      check()
      frame = requestAnimationFrame(watch)
    }
    watch()
    return () => cancelAnimationFrame(frame)
  }, [active, check])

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
  const record = React.useRef<HTMLDivElement>(null)
  const toggle = React.useRef<HTMLButtonElement>(null)
  const busy = React.useRef(false)
  const focusRecord = React.useRef(false)
  const [pending, setPending] = React.useState<ApprovalDecision | null>(null)
  const [answer, setAnswer] = React.useState<{ decision: ApprovalDecision; note: string } | null>(null)
  const [failed, setFailed] = React.useState(false)
  const [noteOpen, setNoteOpen] = React.useState(false)
  const [note, setNote] = React.useState("")
  const { settled, check } = useSettled(actions, !answer)

  React.useLayoutEffect(() => {
    if (answer && focusRecord.current) record.current?.focus()
  }, [answer])

  // A key press is always meant for the button that has the focus, also when
  // moving the focus there has just scrolled the page.
  const decide = async (decision: ApprovalDecision, byKey = false) => {
    if (busy.current || !(byKey || check())) return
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
    const Icon = denied ? BanIcon : CheckIcon
    return (
      <Card
        ref={record}
        size="sm"
        tabIndex={-1}
        data-slot="approval-record"
        data-decision={answer.decision}
        className={cn("w-full min-w-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className)}
      >
        <CardContent className="flex items-start gap-2">
          <span aria-hidden className={cn("grid size-5 shrink-0 animate-in place-items-center rounded-full duration-200 zoom-in-50 motion-reduce:animate-none", denied ? "bg-destructive/12 text-destructive" : "bg-success/12 text-success")}>
            <Icon className="size-3" />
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
      className={cn(touch, "h-auto min-h-8 max-w-full shrink px-3 py-1 text-left whitespace-normal transition-colors aria-disabled:opacity-60", pending === decision && "aria-disabled:cursor-progress")}
    >
      {pending === decision && <LoaderCircleIcon aria-hidden className="animate-spin motion-reduce:animate-none" />}
      <span className="min-w-0 wrap-anywhere">{pending === decision ? t.sending : text}</span>
    </Button>
  )

  return (
    <Card
      ref={root}
      data-slot="approval-card"
      role="group"
      aria-labelledby={titleId}
      className={cn("w-full min-w-0", className)}
      // A key held down repeats; only the first press is a decision.
      onKeyDownCapture={(event) => {
        if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault()
      }}
    >
      <CardHeader className="flex items-start gap-3">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg border border-warning-vivid/30 bg-warning-vivid/12 text-warning">
          <ShieldAlertIcon className="size-4.5" />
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
            <span aria-hidden className="size-1.5 shrink-0 animate-pulse rounded-full bg-warning-vivid motion-reduce:animate-none" />
            {t.waiting}
          </p>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-3">
        {/* Always dark, like the terminal it will run in. */}
        <pre
          role="region"
          aria-label={`${t.command}: ${request.title}`}
          // Focusable so the arrow keys can scroll a long command.
          tabIndex={0}
          className="dark flex max-h-40 gap-2 overflow-auto rounded-lg bg-background px-3 py-2.5 font-mono text-xs leading-5 text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring"
        >
          <span aria-hidden className="text-success select-none">$</span>
          <code>{request.command}</code>
        </pre>
        {request.reason && <p className="text-muted-foreground wrap-anywhere">{request.reason}</p>}
        {!!request.risks?.length && (
          <ul aria-label={t.risks} className="flex flex-col gap-1.5 rounded-lg bg-warning-vivid/12 px-3 py-2 text-warning">
            {request.risks.map((risk, index) => (
              <li key={index} className="flex items-start gap-2">
                <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span className="min-w-0 wrap-anywhere">{risk}</span>
              </li>
            ))}
          </ul>
        )}
        <div ref={actions} className="flex flex-wrap items-center gap-2 pt-1">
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
            className="bg-background"
          />
        )}
        {failed && <p role="alert" className="text-destructive">{t.failed}</p>}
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
