# Ghost text (`ghost-text`)

A text field that offers the rest of the sentence in grey when the hand rests. Tab takes it, and the grey turns solid from left to right.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/ghost-text
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/ghost-text
```

## Use

```tsx
import { GhostText } from "@/components/holdfast-ui/ghost-text"
import { FormRow } from "@/components/holdfast-ui/form-row"

const [text, setText] = useState("")

<FormRow label="Reply">
  {(control) => (
    <GhostText
      {...control}
      value={text}
      onValueChange={setText}
      // Answer with the new part only, or null.
      suggest={async (text, { signal }) => {
        const res = await fetch("/api/continue", { method: "POST", body: text, signal })
        return res.ok ? res.text() : null
      }}
    />
  )}
</FormRow>
```

## When to use it

- Replies, notes and descriptions where many sentences end in a way that can be guessed.
- You have something that can continue a text: a model, or your own list of stock phrases.

## When to use something else

- A choice from a fixed list. Use `search-select`.
- A chat box with attachments and commands. Use `prompt-box`.

## Props

### GhostText

| Name | Type | Default | What it does |
|---|---|---|---|
| `suggest` | `(text: string, { signal }) => Promise<string \| null>` |  | What could follow `text`: only the new part. `null` when there is nothing to offer. A rejection is ignored. |
| `value` | `string` |  | The text, when you keep it yourself. |
| `defaultValue` | `string` | `""` | Where it starts otherwise. |
| `onValueChange` | `(value: string) => void` |  | On every change, also when a suggestion is taken. |
| `delay` | `number` | `350` | How long the hand has to rest before `suggest` is asked, in ms. |
| `label` | `string` |  | The name of the field for screen readers. Inside a `form-row`, which has a name already, leave it out. |
| `rows` | `number` | `3` | Lines at rest. With 1 it is as high as an input, and grows from there. |
| `maxRows` | `number` | `8` | From this many lines on it scrolls. |
| `labels` | `{ offer, accept, tap }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | Takes the suggestion. With no suggestion it moves on, as usual. |
| Ctrl / ⌘ + → | Takes the next word. In right-to-left text it is the left arrow. |
| Escape | Puts the suggestion away until you write on. |

## Reduced motion

Taken words are solid at once, and the key does not move.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `kbd`
- shadcn/ui `textarea`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Textarea } from "@/components/ui/textarea"
import { still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease } from "@/lib/holdfast-ui/motion"

export const ghostTextLabels = {
  en: { offer: (text: string) => `Suggestion available, press Tab to accept: ${text}`, accept: "Accept suggestion", tap: "Accept" },
  zh: { offer: (text: string) => `有续写建议，按 Tab 收下：${text}`, accept: "收下建议", tap: "收下" },
}

export interface GhostTextProps extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "onChange" | "children" | "rows"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** What could follow `text`: only the new part. `null` when there is nothing to offer. */
  suggest: (text: string, options: { signal: AbortSignal }) => PromiseLike<string | null | undefined> | string | null | undefined
  /** How long the hand has to rest before `suggest` is asked, in ms. */
  delay?: number
  /** The name of the field for screen readers. Inside a `form-row`, which has a name already, leave it out. */
  label?: string
  /** Lines at rest. With 1 it is as high as an input, and grows from there. */
  rows?: number
  /** From this many lines on it scrolls. */
  maxRows?: number
  labels?: Partial<(typeof ghostTextLabels)["en"]>
}

/** Up to here the next word goes: the space before it, the word, and the marks that stick to it. */
function firstWord(text: string) {
  let end = 0, word = false
  for (const part of new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)) {
    if (word && (part.isWordLike || /^\s/.test(part.segment))) break
    word ||= !!part.isWordLike
    end = part.index + part.segment.length
  }
  return end
}

/** How long the taken words need to turn solid, from the first letter to the last. */
const SWEEP = 220

export function GhostText({ value: controlled, defaultValue = "", onValueChange, suggest, delay = 350, label, rows = 3, maxRows = 8, labels, className, ref, disabled, readOnly, dir, onFocus, onBlur, onSelect, onKeyDown, onCompositionStart, onCompositionEnd, "aria-label": ariaLabel = label, "aria-invalid": invalid, ...props }: GhostTextProps) {
  const t = useLabels(ghostTextLabels, labels)
  const [own, setOwn] = React.useState(defaultValue)
  const text = controlled ?? own
  /** What was offered: the text it was asked for, and that text with the answer behind it. */
  const [offer, setOffer] = React.useState<{ base: string; full: string }>()
  const [inside, setInside] = React.useState(false)
  const [composing, setComposing] = React.useState(false)
  // Kept as the text it was true for: a new value from outside puts the caret at the end again.
  const [away, setAway] = React.useState<string>()
  const [dismissed, setDismissed] = React.useState<string>()
  /** Words just taken, while they turn solid: the text with them in it, and where they begin. */
  const [taken, setTaken] = React.useState<{ full: string; from: number }>()
  const field = React.useRef<HTMLTextAreaElement>(null), scroller = React.useRef<HTMLDivElement>(null), solid = React.useRef<HTMLSpanElement>(null)
  const taking = React.useRef(false)
  React.useImperativeHandle(ref, () => field.current!, [])

  const continues = (next: string) => !!offer && next.length >= offer.base.length && next !== offer.full && offer.full.startsWith(next)
  const covered = continues(text)
  const able = inside && !composing && !disabled && !readOnly && away !== text && dismissed !== text
  const ghost = able && covered ? offer!.full.slice(text.length) : ""
  const sweeping = taken && text.startsWith(taken.full) ? taken : undefined
  // Both layers read the direction off the words themselves. Left to the page, a right-to-left one would put the grey half on the wrong side.
  const way = dir ?? (text ? "auto" : undefined)

  const ask = React.useEffectEvent(async (asked: string, signal: AbortSignal) => {
    const { selectionStart, selectionEnd, value } = field.current!
    if (selectionStart !== value.length || selectionEnd !== value.length) return setAway(asked)
    try {
      const more = await suggest(asked, { signal })
      // An answer to an older text is nobody's answer.
      if (!signal.aborted && more) setOffer({ base: asked, full: asked + more })
    } catch {
      // No suggestion is no harm: the person is writing, not waiting.
    }
  })
  const wanted = able && !covered && !!text.trim()
  React.useLayoutEffect(() => {
    if (!wanted) return
    const stop = new AbortController()
    const rest = setTimeout(() => void ask(text, stop.signal), delay)
    return () => { clearTimeout(rest); stop.abort() }
  }, [text, wanted, delay])

  // The caret is at the end while something is offered or taken, so the end has to be in sight.
  React.useLayoutEffect(() => {
    const box = scroller.current!
    if ((ghost || sweeping) && box.scrollHeight > box.clientHeight) box.scrollTop = box.scrollHeight
  }, [ghost, sweeping])

  React.useLayoutEffect(() => {
    if (!taken) return
    const letters = [...(solid.current?.children ?? [])] as HTMLElement[]
    if (!still() && letters.length) {
      const faint = getComputedStyle(letters[0]!).getPropertyValue("--muted-foreground")
      letters.forEach((letter, i) => letter.animate([{ color: faint }, { color: getComputedStyle(letter).color }], { delay: (i / letters.length) * (SWEEP - 60), duration: 60, fill: "backwards" }))
    }
    const done = setTimeout(() => setTaken(undefined), still() ? 0 : SWEEP + 20)
    return () => clearTimeout(done)
  }, [taken])

  const change = (next: string) => {
    setOwn(next)
    onValueChange?.(next)
  }
  const accept = (length: number) => {
    if (!ghost) return
    const input = field.current!, full = text + ghost.slice(0, length)
    setTaken({ full, from: text.length })
    if (full === offer!.full) setOffer(undefined)
    // Through the browser where it can be done, so that its own undo takes the words back.
    taking.current = true
    input.setSelectionRange(text.length, text.length)
    if (document.activeElement !== input || !document.execCommand("insertText", false, full.slice(text.length))) change(full)
    taking.current = false
  }

  const onKey = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !ghost || event.nativeEvent.isComposing || event.keyCode === 229) return
    const { key, shiftKey, altKey, ctrlKey, metaKey } = event
    const ahead = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight"
    if (key === "Tab" && !shiftKey && !altKey && !ctrlKey && !metaKey) accept(ghost.length)
    else if (key === ahead && (ctrlKey || metaKey) && !shiftKey && !altKey) accept(firstWord(ghost))
    else if (key === "Escape") {
      // This one is for the suggestion, not for a dialog around the field.
      event.stopPropagation()
      setDismissed(text)
      setOffer(undefined)
    } else return
    event.preventDefault()
  }

  const single = rows === 1
  // The field and the drawing over it have to be set alike, or the grey words leave their place.
  const type = cn("px-3 text-start text-base leading-6 break-words whitespace-pre-wrap md:text-sm md:leading-6 pointer-coarse:text-base pointer-coarse:leading-6", single ? "py-1 pointer-coarse:py-2.5" : "py-2")

  return (
    <div
      data-slot="ghost-text"
      className={cn(
        "w-full min-w-0 cursor-text overflow-hidden rounded-lg bg-card text-foreground shadow-sm ring-1 ring-foreground/12 transition-shadow duration-150 has-[textarea:focus-visible]:ring-2 has-[textarea:focus-visible]:ring-ring motion-reduce:transition-none dark:bg-input/30",
        String(invalid ?? "false") !== "false" && "ring-destructive outline-3 outline-destructive/20 dark:outline-destructive/40",
        disabled && "cursor-not-allowed bg-muted opacity-50",
        className
      )}
    >
      {/* One scroll bar for both layers: the field itself never scrolls, so the two cannot drift apart. */}
      <div ref={scroller} className="overflow-y-auto" style={{ maxHeight: `calc(${Math.max(maxRows, rows) + 0.5} * 1.5rem + 0.5rem)` }}>
        <div className="relative">
          <Textarea
            ref={field}
            {...props}
            dir={way}
            {...{ disabled, readOnly }}
            rows={rows}
            value={text}
            aria-label={ariaLabel}
            aria-invalid={invalid}
            onChange={(event) => {
              const next = event.target.value
              if (!taking.current) {
                setTaken(undefined)
                setDismissed(undefined)
                if (!continues(next)) setOffer(undefined)
              }
              change(next)
            }}
            onFocus={(event) => { onFocus?.(event); setInside(true) }}
            onBlur={(event) => { onBlur?.(event); setInside(false) }}
            onSelect={(event) => {
              onSelect?.(event)
              const { selectionStart, selectionEnd, value } = event.currentTarget
              setAway(selectionStart === value.length && selectionEnd === value.length ? undefined : value)
            }}
            onCompositionStart={(event) => { onCompositionStart?.(event); setComposing(true) }}
            onCompositionEnd={(event) => { onCompositionEnd?.(event); setComposing(false) }}
            onKeyDown={onKey}
            className={cn(type, "absolute inset-0 field-sizing-fixed size-full min-h-0 resize-none overflow-hidden rounded-none border-0 bg-transparent bg-none shadow-none transition-none focus-visible:ring-0 disabled:bg-transparent disabled:opacity-100 aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent", sweeping && "text-transparent")}
          />
          {/* The same text once more, over the field: it gives the height, and the words that are not written yet. */}
          <div dir={way} className={cn(type, "pointer-events-none relative text-transparent select-none")} style={{ minHeight: `calc(${rows} * 1.5rem + ${single ? "0.5rem" : "1rem"})` }}>
            {sweeping ? (
              <span aria-hidden className="text-foreground">
                {text.slice(0, sweeping.from)}
                <span ref={solid}>{Array.from(sweeping.full.slice(sweeping.from), (letter, i) => <span key={i}>{letter}</span>)}</span>
                {text.slice(sweeping.full.length)}
              </span>
            ) : (
              // Hidden, not only clear: it is there for its size alone.
              <span aria-hidden className="invisible">{text}</span>
            )}
            {ghost && (
              <>
                {/* A place to break, so that the grey half of a word can never pull the written half to the next line. */}
                <wbr />
                <span aria-hidden data-ghost="" className="text-muted-foreground">{ghost}</span>
                <Button
                  type="button"
                  variant="ghost"
                  tabIndex={-1}
                  aria-label={t.accept}
                  // The keyboard of a phone stays up.
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => accept(ghost.length)}
                  className="group/key pointer-events-auto relative ms-1.5 inline-flex h-5 min-w-0 rounded-sm p-0 align-top mt-0.5 font-normal after:absolute after:-inset-x-2 after:-inset-y-1 hover:bg-transparent dark:hover:bg-transparent pointer-coarse:min-h-0! pointer-coarse:min-w-0! pointer-coarse:after:-inset-y-3"
                >
                  <Key><span className="pointer-coarse:hidden">Tab</span><span className="hidden pointer-coarse:inline">{t.tap}</span></Key>
                </Button>
              </>
            )}
            {/* The key that was pressed goes down and away, where the words now end. */}
            {sweeping && sweeping.full === text && (
              <span aria-hidden className="relative inline-block h-5 w-0 align-top">
                <Key ref={(key: HTMLElement | null) => { if (key && !still()) key.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 2px", opacity: 1, borderBottomWidth: "1px", offset: 0.35 }, { translate: "0 2px", opacity: 0 }], { duration: SWEEP, easing: ease.glide, fill: "forwards" }) }} className="absolute start-1.5 top-0.5 motion-reduce:hidden"><span className="pointer-coarse:hidden">Tab</span><span className="hidden pointer-coarse:inline">{t.tap}</span></Key>
              </span>
            )}
            {"\u200b"}
          </div>
        </div>
      </div>
      {/* Said once for each offer, not again for every letter typed along it. */}
      <LiveRegion message={ghost ? t.offer(offer!.full.slice(offer!.base.length)) : ""} />
    </div>
  )
}

/** A key cap with a lower edge, so that it can be seen to go down. */
function Key({ className, ...props }: React.ComponentProps<"kbd">) {
  return <Kbd {...props} className={cn("border border-b-2 border-foreground/15 bg-card text-muted-foreground shadow-xs transition-[translate,border-width] duration-120 group-hover/key:border-foreground/35 group-hover/key:text-foreground group-active/key:translate-y-px group-active/key:border-b motion-reduce:transition-none dark:bg-foreground/10", className)} />
}
```
