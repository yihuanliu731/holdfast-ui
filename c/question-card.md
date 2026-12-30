# Question card (`question-card`)

A card for an agent that stops to let you choose. Number keys answer, each answered question slides up into a one-line record that can be reopened, and there is room for an answer of your own.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/question-card
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/question-card
```

## Use

```tsx
import { QuestionCard } from "@/components/holdfast-ui/question-card"

<QuestionCard
  questions={[{ id: "db", ask: "Which database?", other: true, options: [
    { value: "pg", label: "Postgres", recommended: "the project already runs it." },
    { value: "sqlite", label: "SQLite", detail: "One file, no server." },
  ] }]}
  onAnswer={(answers) => agent.reply(answers)}
  onLater={() => agent.park()}
/>
```

## When to use it

- An agent cannot go on until a person picks between a few ways.
- Two to five related questions that are quicker to answer one after the other than to type out.

## When to use something else

- Yes or no to a command or a change. Use `approval-card`.
- A setting the person opened themselves. Use `segmented` or a form.

## Props

### QuestionCard

| Name | Type | Default | What it does |
|---|---|---|---|
| `questions` | `{ id, ask, why?, options: { value, label, detail?, recommended? }[], many?, other? }[]` |  | Asked one after the other. `recommended` is the sentence that says why. `many` allows several choices, `other` adds a field for one's own words. |
| `onAnswer` | `(answers: Record<id, { values, other? }>) => unknown` |  | Called once all are answered. Return a promise to show the answer on its way; reject it to allow a retry. |
| `onLater` | `() => void` |  | Shows “Answer later”, which folds the card into one line. What was chosen or typed stays. |
| `labels` | `Partial<labels>` |  | Replace any of the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| 1 – 9 | Chooses that option, while the focus is in the card. In the text field they are just digits. |
| ↑ ↓ | Between the options and the text field. |
| Space | Where several may be chosen: ticks an option. |
| Enter | Chooses. Where several may be chosen, or in the text field: hands in. |
| Tab | Through the records, options and buttons. A new card never takes focus by itself. |

## Reduced motion

Records, questions and the folded line are simply there. The waiting dot stands still.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `card`
- shadcn/ui `input`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ClockIcon, CornerDownLeftIcon, MessageCircleQuestionMarkIcon, PencilIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Arc, Ripple, Tick, still, useGrow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

export const questionCardLabels = {
  en: {
    waiting: "Waiting for your choice",
    step: (at: number, of: number) => `Question ${at} of ${of}`,
    many: "Choose any that apply",
    recommended: "Suggested: ",
    other: "Something else…",
    useOther: "Answer with this",
    next: "Done choosing",
    keys: "Number keys choose",
    later: "Answer later",
    resume: "Answer now",
    sending: "Sending…",
    failed: "Your answer did not go through.",
    retry: "Try again",
    answered: "Answered",
    change: (ask: string, answer: string) => `Change the answer to “${ask}”, now: ${answer}`,
    join: ", ",
  },
  zh: {
    waiting: "等你选",
    step: (at: number, of: number) => `第 ${at} 题，共 ${of} 题`,
    many: "可以选几个",
    recommended: "建议选这个：",
    other: "其它…",
    useOther: "就用这个回答",
    next: "选好了",
    keys: "按数字键直接选",
    later: "稍后回答",
    resume: "现在回答",
    sending: "正在提交…",
    failed: "提交失败。",
    retry: "重试",
    answered: "已回答",
    change: (ask: string, answer: string) => `改「${ask}」的答案，现在是：${answer}`,
    join: "、",
  },
}

export interface QuestionOption {
  value: string
  label: string
  detail?: string
  /** One sentence on why this one is suggested. */
  recommended?: string
}

export interface Question {
  id: string
  ask: string
  why?: string
  options: QuestionOption[]
  /** More than one may be chosen. */
  many?: boolean
  /** Adds a field for an answer of one's own. */
  other?: boolean
}

/** By question id: the chosen values, and the words that were typed instead of or besides them. */
export type QuestionAnswers = Record<string, { values: string[]; other?: string }>

export interface QuestionCardProps extends Omit<React.ComponentProps<"div">, "children"> {
  questions: Question[]
  /** Called once all are answered. Return a promise to show the answer on its way; reject it to let the person retry. */
  onAnswer: (answers: QuestionAnswers) => unknown
  /** Shows “Answer later”, which folds the card into one line. */
  onLater?: () => void
  labels?: Partial<(typeof questionCardLabels)["en"]>
}

export function QuestionCard(props: QuestionCardProps) {
  // Other questions are another card: nothing chosen carries over.
  return <Asked key={props.questions.map((q) => q.id).join()} {...props} />
}

/** A pointer that pressed something a moment ago must not land on the next question's option. */
const SETTLE_MS = 350

const keycap = "grid size-6 shrink-0 place-items-center rounded-md border text-xs font-medium tabular-nums transition-[translate,border-width,background-color] duration-100 motion-reduce:transition-none"
const keyUp = "border-foreground/14 border-b-3 bg-card text-muted-foreground group-active/option:translate-y-0.5 group-active/option:border-b dark:bg-foreground/10"
const keyDown = "translate-y-0.5 border-primary bg-primary text-primary-foreground"

function Asked({ questions, onAnswer, onLater, labels, className, ref, onKeyDown, ...props }: QuestionCardProps) {
  const t = useLabels(questionCardLabels, labels), id = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const [answers, setAnswers] = React.useState<QuestionAnswers>({})
  /** What is ticked or typed and not yet given. It survives going to another question and putting the card away. */
  const [drafts, setDrafts] = React.useState<QuestionAnswers>({})
  const [current, setCurrent] = React.useState<number | null>(0)
  const [phase, setPhase] = React.useState<"asking" | "sending" | "failed" | "done">("asking")
  const [later, setLater] = React.useState(false)
  // Counts the changes made with a pointer. Only those are shown as movement.
  const [moves, setMoves] = React.useState(0)
  const busy = React.useRef(false)
  const changedAt = React.useRef(-Infinity)
  const flight = React.useRef<{ id: string; top: number; moves: number } | null>(null)
  const focusNext = React.useRef<"question" | "resume" | "record" | null>(null)
  useGrow(root, moves)
  React.useLayoutEffect(() => { if (moves) changedAt.current = performance.now() }, [moves])

  const question = current === null ? undefined : questions[current]
  const draft = question ? drafts[question.id] ?? { values: [] } : { values: [] }
  const words = (q: Question, answer: QuestionAnswers[string]) =>
    [...q.options.filter((o) => answer.values.includes(o.value)).map((o) => o.label), ...(answer.other ? [answer.other] : [])].join(t.join)

  React.useLayoutEffect(() => {
    const where = focusNext.current
    if (!where) return
    focusNext.current = null
    const here = document.activeElement
    // Someone who has gone on to type elsewhere keeps their place.
    if (here && here !== document.body && !root.current!.contains(here)) return
    const target = where === "record" ? root.current : root.current!.querySelector<HTMLElement>(where === "resume" ? "[data-resume]" : "[data-ask]")
    target?.focus({ preventScroll: where !== "question" })
  })

  // The chosen option travels up and becomes the line of the record; the next question comes from below.
  React.useLayoutEffect(() => {
    const from = flight.current
    if (!from || from.moves !== moves) return
    flight.current = null
    if (still()) return
    const row = root.current!.querySelector<HTMLElement>(`[data-record="${CSS.escape(from.id)}"]`)
    if (row) {
      const by = from.top - row.getBoundingClientRect().top
      row.animate([{ translate: `0 ${by}px`, backgroundColor: "var(--muted)" }, { backgroundColor: "var(--muted)", offset: 0.6 }, { translate: "0 0", backgroundColor: "transparent" }], { duration: 480, easing: ease.glide })
    }
    root.current!.querySelector("[data-current]")?.animate([{ opacity: 0, translate: "0 20px" }, { opacity: 1, translate: "0 0" }], { duration: 380, delay: 40, easing: ease.glide, fill: "backwards" })
  }, [moves])

  const send = async (all: QuestionAnswers, pointer: boolean) => {
    if (busy.current) return
    busy.current = true
    setPhase("sending")
    try {
      await onAnswer(all)
      const here = document.activeElement
      if (!here || here === document.body || root.current?.contains(here)) focusNext.current = "record"
      if (pointer) setMoves((n) => n + 1)
      setPhase("done")
    } catch {
      setPhase("failed")
      busy.current = false
    }
  }

  const give = (answer: QuestionAnswers[string], pointer: boolean, chosen?: Element | null) => {
    if (!question || busy.current) return
    const all = { ...answers, [question.id]: answer }
    // The next one without an answer, looking on from here first.
    const order = questions.map((_, i) => (current! + 1 + i) % questions.length)
    const next = order.find((i) => !all[questions[i]!.id]) ?? null
    setAnswers(all)
    setDrafts((d) => ({ ...d, [question.id]: answer }))
    setCurrent(next)
    setPhase("asking")
    focusNext.current = "question"
    if (pointer) {
      flight.current = chosen ? { id: question.id, top: chosen.getBoundingClientRect().top, moves: moves + 1 } : null
      setMoves(moves + 1)
    }
    if (next === null) void send(all, pointer)
  }

  /** A pointer press that comes right after the card has changed was meant for what stood there before. */
  const stray = (event: React.MouseEvent) => event.detail > 0 && event.timeStamp - changedAt.current < SETTLE_MS
  const revisit = (index: number, pointer: boolean) => {
    if (busy.current) return
    setCurrent(index)
    setPhase("asking")
    focusNext.current = "question"
    if (pointer) setMoves((n) => n + 1)
  }

  const toggle = (value: string) => setDrafts((d) => {
    const was = d[question!.id] ?? { values: [] }
    return { ...d, [question!.id]: { ...was, values: was.values.includes(value) ? was.values.filter((v) => v !== value) : [...was.values, value] } }
  })
  const typed = draft.other?.trim()
  const ready = draft.values.length > 0 || !!typed
  const confirm = (pointer: boolean) => { if (ready) give({ values: draft.values, ...(typed && { other: typed }) }, pointer, root.current?.querySelector("[aria-checked=true]")) }
  const answerOther = (pointer: boolean) => {
    if (!typed) return
    if (question!.many) confirm(pointer)
    else give({ values: [], other: typed }, pointer, root.current?.querySelector("[data-other]"))
  }
  const press = (option: QuestionOption, pointer: boolean, element: Element) => {
    if (question!.many) toggle(option.value)
    else give({ values: [option.value] }, pointer, element)
  }

  const keys = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !question || later || phase === "sending" || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return
    const target = event.target as HTMLElement, inField = target.tagName === "INPUT"
    const choices = [...root.current!.querySelectorAll<HTMLElement>("[data-choice]")]
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const at = choices.indexOf(target), by = event.key === "ArrowDown" ? 1 : -1
      event.preventDefault()
      choices[at < 0 ? (by > 0 ? 0 : choices.length - 1) : (at + by + choices.length) % choices.length]?.focus()
      return
    }
    if (inField || !/^[1-9]$/.test(event.key)) return
    const choice = choices[Number(event.key) - 1]
    if (!choice) return
    event.preventDefault()
    if (event.repeat) return
    choice.focus()
    const option = question.options[Number(event.key) - 1]
    if (option) press(option, false, choice)
  }

  const record = (q: Question, index: number) => (
    <span className="grid min-w-0 flex-1 gap-x-4 @md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" data-index={index}>
      <span className="min-w-0 text-muted-foreground wrap-anywhere">{q.ask}</span>
      <span className="min-w-0 font-medium wrap-anywhere">{words(q, answers[q.id]!)}</span>
    </span>
  )

  let body: React.ReactNode
  if (phase === "done") {
    body = (
      <div className="@container flex items-start gap-2.5 px-3 text-sm">
        <span aria-hidden className="relative grid size-5 shrink-0 animate-hf-pop place-items-center rounded-full bg-success-vivid text-background motion-reduce:animate-none">
          <Ripple className="bg-success-vivid/60" />
          <Tick draw className="size-3.5" />
        </span>
        <span className="sr-only">{t.answered}</span>
        <ul className="flex min-w-0 flex-1 flex-col gap-2">
          {questions.map((q, i) => <li key={q.id} data-record={q.id} className="relative flex rounded-md">{record(q, i)}</li>)}
        </ul>
      </div>
    )
  } else if (later) {
    body = (
      <Button
        type="button"
        variant="ghost"
        data-resume=""
        onClick={(event) => { setLater(false); focusNext.current = "question"; if (event.detail > 0) setMoves((n) => n + 1) }}
        className={cn(touch, "h-auto w-full justify-start gap-2.5 px-3 py-1 text-left font-normal whitespace-normal hover:bg-transparent")}
      >
        <ClockIcon aria-hidden className="text-muted-foreground" />
        <span className="min-w-0 flex-1 wrap-anywhere">
          <span className="text-muted-foreground">{t.later} </span>
          {(question ?? questions[0]!).ask}
        </span>
        <span className="shrink-0 rounded-md bg-foreground/6 px-2 py-1 text-xs font-medium">{t.resume}</span>
      </Button>
    )
  } else {
    const sending = phase === "sending"
    body = (
      <>
        <div className={cn(surface.sheet, "@container gap-0 p-2 text-sm")}>
          <ol className="flex flex-col">
            {questions.map((q, i) => {
              if (i !== current) {
                const answer = answers[q.id]
                return answer && (
                  <li key={q.id} className="border-b border-foreground/8 py-0.5 last:border-b-0">
                    <Button
                      type="button"
                      variant="ghost"
                      data-record={q.id}
                      aria-label={t.change(q.ask, words(q, answer))}
                      aria-disabled={sending || undefined}
                      onClick={(event) => { if (!stray(event)) revisit(i, event.detail > 0) }}
                      className={cn(touch, "group/record relative z-10 h-auto w-full justify-start gap-3 px-2 py-1.5 text-left font-normal whitespace-normal")}
                    >
                      <span aria-hidden className="grid w-6 shrink-0 place-items-center self-start pt-0.5 text-success"><Tick className="size-3.5" /></span>
                      {record(q, i)}
                      <PencilIcon aria-hidden className={cn("size-3.5 text-muted-foreground opacity-60 group-hover/record:opacity-100", sending && "invisible")} />
                    </Button>
                  </li>
                )
              }
              const askId = `${id}-ask`
              return (
                <li key={q.id} data-current="" className="flex flex-col gap-2 border-b border-foreground/8 py-1 last:border-b-0">
                  <div className="flex items-start gap-2 px-1 pt-1.5 in-[[data-slot=question-card]:has([data-record])]:pt-3">
                    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg border border-warning-vivid/35 bg-linear-to-b from-warning-vivid/10 to-warning-vivid/25 text-warning">
                      <MessageCircleQuestionMarkIcon className="size-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 id={askId} data-ask="" tabIndex={-1} className="-mx-1 w-fit max-w-[calc(100%+0.5rem)] rounded-sm px-1 text-base leading-6 font-medium text-pretty wrap-anywhere outline-none focus-visible:ring-3 focus-visible:ring-ring/50">{q.ask}</h2>
                      <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-warning-vivid" />
                          {t.waiting}
                        </span>
                        {questions.length > 1 && <span className="tabular-nums">{t.step(i + 1, questions.length)}</span>}
                        {q.many && <span>{t.many}</span>}
                      </p>
                    </div>
                  </div>
                  {q.why && <p className="px-2 text-muted-foreground text-pretty wrap-anywhere">{q.why}</p>}
                  <div role="group" aria-labelledby={askId} className="flex flex-col gap-0.5">
                    {q.options.map((option, n) => {
                      const on = draft.values.includes(option.value)
                      return (
                        <Button
                          key={option.value}
                          type="button"
                          variant="ghost"
                          data-choice=""
                          role={q.many ? "checkbox" : undefined}
                          aria-checked={q.many ? on : undefined}
                          aria-current={!q.many && on ? "true" : undefined}
                          aria-keyshortcuts={n < 9 ? String(n + 1) : undefined}
                          onClick={(event) => { if (!stray(event)) press(option, event.detail > 0, event.currentTarget) }}
                          onKeyDown={(event) => {
                            if (event.key !== "Enter" && event.key !== " ") return
                            // A key held down repeats; only the first press is an answer.
                            if (event.repeat) return event.preventDefault()
                            if (q.many && event.key === "Enter") { event.preventDefault(); confirm(false) }
                          }}
                          className={cn(touch, "group/option h-auto w-full items-start justify-start gap-3 px-2 py-2 text-left font-normal whitespace-normal active:not-aria-[haspopup]:translate-y-0", on && "bg-muted dark:bg-muted/50")}
                        >
                          <span aria-hidden className={cn(keycap, on ? keyDown : keyUp)}>{on ? <Tick draw={q.many} className="size-3.5" /> : n < 9 ? n + 1 : ""}</span>
                          <span className="flex min-w-0 flex-1 flex-col pt-0.5 leading-5">
                            <span className="font-medium wrap-anywhere">{option.label}</span>
                            {option.detail && <span className="text-muted-foreground text-pretty wrap-anywhere">{option.detail}</span>}
                            {option.recommended && <span className="mt-0.5 text-xs leading-4 text-info text-pretty wrap-anywhere">{t.recommended}{option.recommended}</span>}
                          </span>
                        </Button>
                      )
                    })}
                    {q.other && (
                      <div className="flex cursor-text items-center gap-3 rounded-lg px-2 py-1 has-[input:focus-visible]:bg-muted/60 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring/50">
                        <span aria-hidden className={cn(keycap, typed ? keyDown : keyUp)}>{q.options.length < 9 ? q.options.length + 1 : <PencilIcon className="size-3" />}</span>
                        <Input
                          data-choice=""
                          data-other=""
                          aria-label={t.other}
                          placeholder={t.other}
                          enterKeyHint="send"
                          value={draft.other ?? ""}
                          readOnly={sending}
                          onChange={(event) => setDrafts((d) => ({ ...d, [q.id]: { values: d[q.id]?.values ?? [], other: event.target.value } }))}
                          onKeyDown={(event) => {
                            if (event.key !== "Enter" || event.nativeEvent.isComposing || event.repeat) return
                            event.preventDefault()
                            answerOther(false)
                          }}
                          className={cn(touch, "h-7 min-w-0 flex-1 rounded-none border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent")}
                        />
                        {typed && !q.many && (
                          <Button type="button" size="icon-sm" aria-label={t.useOther} onClick={(event) => answerOther(event.detail > 0)} className={touch}>
                            <CornerDownLeftIcon aria-hidden className="rtl:-scale-x-100" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
        <div className={cn(surface.controls, "min-h-12 py-2 text-sm")}>
          {question?.many && (
            <Button type="button" aria-disabled={!ready || undefined} onClick={(event) => { if (!stray(event)) confirm(event.detail > 0) }} className={cn(touch, "aria-disabled:opacity-50")}>{t.next}</Button>
          )}
          {question && !question.many && <span className="text-xs text-muted-foreground pointer-coarse:hidden">{t.keys}</span>}
          {sending && <span className="flex items-center gap-2 text-muted-foreground"><Arc className="size-4" />{t.sending}</span>}
          {phase === "failed" && (
            <>
              <p role="alert" className="flex animate-hf-nudge items-center gap-1.5 text-destructive motion-reduce:animate-none"><TriangleAlertIcon aria-hidden className="size-4 shrink-0" />{t.failed}</p>
              <Button type="button" variant="outline" onClick={(event) => { focusNext.current = "question"; void send(answers, event.detail > 0) }} className={touch}>{t.retry}</Button>
            </>
          )}
          {onLater && question && (
            <Button type="button" variant="ghost" onClick={(event) => {
              if (stray(event)) return
              setLater(true)
              focusNext.current = "resume"
              if (event.detail > 0) setMoves((n) => n + 1)
              onLater()
            }} className={cn(touch, "ms-auto text-muted-foreground")}>
              {t.later}
            </Button>
          )}
        </div>
      </>
    )
  }

  const small = phase === "done" || later
  return (
    <Card
      ref={root}
      size={small ? "sm" : "default"}
      data-slot="question-card"
      data-phase={later && phase !== "done" ? "later" : phase}
      tabIndex={-1}
      role="group"
      aria-label={phase === "done" ? t.answered : (question ?? questions[0])?.ask}
      className={cn(small ? "gap-0" : surface.tray, "relative w-full min-w-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className)}
      onKeyDown={keys}
      {...props}
    >
      {body}
      <LiveRegion message={phase === "done" ? t.answered : later ? t.later : phase === "sending" ? t.sending : ""} />
    </Card>
  )
}
```
