# Answer stream (`answer-stream`)

Shows a text that is still being written. It arrives in gusts and is read out of a small reserve, so it flows evenly; half-written Markdown never shows, and numbers in the text open their source.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/answer-stream
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/answer-stream
```

## Use

```tsx
import { AnswerStream } from "@/components/holdfast-ui/answer-stream"

<AnswerStream
  text={message.text}
  status={message.status}
  thinking={message.thinking}
  sources={message.sources}
  onStop={stop}
  onResume={() => ask({ continueFrom: message.id })}
/>
```

## When to use it

- Answers of a model, while they are written and afterwards.
- Texts that have to say where their claims come from.

## When to use something else

- The steps an agent works through. Use `run-timeline`.
- A finished article with pictures and its own layout.

## Props

### AnswerStream

| Name | Type | Default | What it does |
|---|---|---|---|
| `text` | `string` |  | Everything written so far. Hand over the whole text each time it grows. |
| `status` | `"thinking" \| "writing" \| "done" \| "stopped" \| "failed"` |  | Where the answer stands. |
| `sources` | `AnswerSource[]` |  | `{ title, url, quote }`. `[1]` in the text points to the first of them. A number and its sentence light up together, and a source lights every sentence that leans on it. What `quote` shares with the sentence stands out in the card. |
| `thinking` | `string` |  | The thoughts so far. Their last line is shown while they are going on, all of them when opened. |
| `thoughtFor` | `number` | `measured` | Seconds. Otherwise the time from "thinking" to "writing" is measured. |
| `error` | `string` |  | Why it failed, in words for the reader. |
| `onStop` | `() => void` |  | Shows a stop button while it is going on. |
| `onResume` | `() => void` |  | Goes on after a stop or a failure. What is written stays; add to `text`. |
| `onRewrite` | `() => void` |  | Shows a button that asks for another answer. |
| `onRate` | `(rating: "good" \| "bad" \| null) => void` |  | Shows two buttons to rate the answer. `null` when a rating is taken back. |
| `maxHeight` | `number \| string` |  | Scrolls inside itself from this height on. Without it, it follows in whatever it stands in. |
| `labels` | `Partial<typeof answerStreamLabels.en>` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | To a number in the text: its source opens beside it and its sentence lights up. The sources below are one stop. |
| ← → | In the sources: to the next or previous one. Home and End go to the first and the last. |
| Enter | Opens the source, or the thoughts. |
| Escape | Closes the source card. The focus is on its number again. |

## Reduced motion

Text appears as it arrives, without fading and without the point of light travelling. Sentences light up and go out at once.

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
import { Popover } from "@base-ui/react/popover"
import { ArrowDownIcon, ArrowUpRightIcon, ChevronRightIcon, CircleAlertIcon, CopyIcon, PauseIcon, PlayIcon, RefreshCwIcon, SquareIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { byKeys, still, Tick, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { motion, touch } from "@/lib/holdfast-ui/motion"

export const answerStreamLabels = {
  en: {
    answer: "Answer", thinking: "Thinking", thought: (s: number) => `Thought for ${s} ${s === 1 ? "second" : "seconds"}`, writing: "The answer is being written.", stop: "Stop", latest: "Back to the latest",
    copy: "Copy", copied: "Copied", copyCode: "Copy code", rewrite: "Write it again", good: "Good answer", bad: "Bad answer", sources: "Sources", source: (n: number, title: string) => `Source ${n}: ${title}`,
    stopped: "Stopped here.", failed: (why: string) => `It broke off here. ${why}`, resume: "Continue from here", code: "Code",
  },
  zh: {
    answer: "回答", thinking: "正在想", thought: (s: number) => `想了 ${s} 秒`, writing: "正在写回答。", stop: "停止", latest: "回到最新",
    copy: "复制", copied: "已复制", copyCode: "复制代码", rewrite: "重写一遍", good: "答得好", bad: "答得不好", sources: "来源", source: (n: number, title: string) => `来源 ${n}：${title}`,
    stopped: "停在这里了。", failed: (why: string) => `写到这里断了。${why}`, resume: "从断处继续", code: "代码",
  },
}

export type AnswerStatus = "thinking" | "writing" | "done" | "stopped" | "failed"
export interface AnswerSource { title: string; url: string; /** The words the answer leans on. What they share with the sentence stands out in them. */ quote?: string }

export interface AnswerStreamProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Everything written so far. Hand over the whole text each time it grows. */
  text: string
  status: AnswerStatus
  /** `[1]` in the text points to the first of them. */
  sources?: AnswerSource[]
  /** The thoughts so far. Their last line is shown while they are going on. */
  thinking?: string
  /** Seconds. Otherwise the time from "thinking" to "writing" is measured. */
  thoughtFor?: number
  /** Why it failed, in words for the reader. */
  error?: string
  onStop?: () => void
  /** Goes on after a stop or a failure. What is written stays; add to `text`. */
  onResume?: () => void
  onRewrite?: () => void
  onRate?: (rating: "good" | "bad" | null) => void
  /** Scrolls inside itself from this height on. Without it, it follows in whatever it stands in. */
  maxHeight?: number | string
  labels?: Partial<(typeof answerStreamLabels)["en"]>
}
type Labels = (typeof answerStreamLabels)["en"]

/* ---- Markdown: read into plain objects, drawn as elements. Text can never become markup. ---- */

type Block = { raw: string } & (
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; language: string; text: string }
  | { type: "quote"; blocks: Block[] }
  | { type: "list"; start?: number; items: Block[][] }
  | { type: "table"; head: string[]; align: ("left" | "right" | "center")[]; rows: string[][] }
  | { type: "rule" }
)
const item = /^(\s*)([-*+]|\d{1,4}[.)])\s+(.*)$/, fence = /^\s*(```+|~~~+)\s*([\w+#.-]*)/, special = /^\s*(#{1,6}\s|>|```|~~~|\|)|^\s*([-*_])(\s*\2){2,}\s*$/
/** The beginning of a line that does not yet say what it is going to be. */
const unclear = /^\s*([-*+_]{1,3}|\d{1,4}[.)]?|#{1,6}|`{1,2}|~{1,2}|>|\|)\s*$/
const cells = (line: string) => line.trim().replace(/^\||(?<!\\)\|$/g, "").split(/(?<!\\)\|/).map((cell) => cell.trim().replaceAll("\\|", "|"))

function read(text: string, live: boolean): Block[] {
  const lines = text.split("\n"), found: Block[] = []
  if (live && unclear.test(lines.at(-1)!)) lines.pop()
  let i = 0
  while (i < lines.length) {
    const from = i, line = lines[i++]!, add = (block: Omit<Block, "raw"> & { type: Block["type"] }) => found.push({ ...block, raw: lines.slice(from, i).join("\n") } as Block)
    let m: RegExpExecArray | null
    if (!line.trim()) continue
    if ((m = fence.exec(line))) {
      const mark = m[1]!, body: string[] = []
      while (i < lines.length && !lines[i]!.trim().startsWith(mark)) body.push(lines[i++]!)
      i++
      add({ type: "code", language: m[2]!, text: body.join("\n") } as Block)
    } else if ((m = /^\s*(#{1,6})\s+(.*?)\s*#*$/.exec(line))) add({ type: "heading", level: m[1]!.length, text: m[2]! } as Block)
    else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) add({ type: "rule" })
    else if (/^\s*>/.test(line)) {
      const body = [line]
      while (i < lines.length && /^\s*>/.test(lines[i]!)) body.push(lines[i++]!)
      add({ type: "quote", blocks: read(body.map((one) => one.replace(/^\s*> ?/, "")).join("\n"), live && i >= lines.length) } as Block)
    } else if (line.trim().startsWith("|") && i < lines.length && /^[\s|:-]*-[\s|:-]*$/.test(lines[i]!)) {
      const align = cells(lines[i++]!).map((cell) => (/^:-*:$/.test(cell) ? "center" : cell.endsWith(":") ? "right" : "left")), rows: string[][] = []
      while (i < lines.length && lines[i]!.includes("|")) rows.push(cells(lines[i++]!))
      add({ type: "table", head: cells(line), align, rows } as Block)
    } else if ((m = item.exec(line))) {
      const deep = m[1]!.length, numbered = /\d/.test(m[2]!), items: string[][] = [[m[3]!]], step = m[2]!.length + 1
      while (i < lines.length) {
        const next = lines[i]!, sub = item.exec(next)
        if (sub && sub[1]!.length <= deep) {
          if (/\d/.test(sub[2]!) !== numbered) break
          items.push([sub[3]!])
        } else if (/^\s+\S/.test(next)) items.at(-1)!.push(next.slice(Math.min(deep + step, next.length - next.trimStart().length)))
        else if (!next.trim() && i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]!) || item.test(lines[i + 1]!))) items.at(-1)!.push("")
        else break
        i++
      }
      add({ type: "list", start: numbered ? parseInt(m[2]!) : undefined, items: items.map((body, at) => read(body.join("\n"), live && i >= lines.length && at === items.length - 1)) } as Block)
    } else {
      while (i < lines.length && lines[i]!.trim() && !special.test(lines[i]!) && !item.test(lines[i]!)) i++
      add({ type: "paragraph", text: lines.slice(from, i).join("\n").trim() } as Block)
    }
  }
  return found
}

type Inline = string | { type: "strong" | "em" | "del"; parts: Inline[] } | { type: "code"; text: string } | { type: "link"; parts: Inline[]; href?: string } | { type: "cite"; n: number }

/** While a text is `live`, what has been opened counts as closed at its end: half a `**` is already bold and never seen. */
function inline(text: string, live: boolean, sources: number): Inline[] {
  const found: Inline[] = []
  let plain = "", i = 0
  const add = (part: Inline, length: number) => { if (plain) found.push(plain); plain = ""; found.push(part); i += length }
  while (i < text.length) {
    const rest = text.slice(i)
    let m: RegExpExecArray | null
    if ((m = /^\\([\\`*_{}[\]()#+\-.!|~>])/.exec(rest))) { plain += m[1]; i += 2 }
    else if ((m = /^`([^`]+)`/.exec(rest) ?? (live ? /^`([^`]*)$/.exec(rest) : null))) { if (m[1]) add({ type: "code", text: m[1] }, m[0].length); else break }
    else if ((m = /^\[(\d{1,3})\]/.exec(rest)) && Number(m[1]) >= 1 && Number(m[1]) <= sources) { plain = plain.replace(/ $/, "\u00a0"); add({ type: "cite", n: Number(m[1]) }, m[0].length) }
    else if ((m = /^!?\[([^\]\n]+)\]\(((?:[^()\s]|\([^()\s]*\))*)(?:\s[^)]*)?\)/.exec(rest))) add({ type: "link", parts: inline(m[1]!, false, 0), href: /^(https?:|mailto:|\/|#)/i.test(m[2]!) ? m[2] : undefined }, m[0].length)
    else if (live && (m = /^!?\[([^\]\n]+)\]\([^)\s]*$/.exec(rest))) add({ type: "link", parts: inline(m[1]!, false, 0) }, m[0].length)
    else if (live && /^!?\[[^\]\n]{0,80}\]?$/.test(rest)) break
    else if ((m = /^(\*\*|__|~~|\*|_)/.exec(rest)) && (live && rest === m[0] ? true : /^\S/.test(rest.slice(m[0].length)) && !(m[0].startsWith("_") && /\w$/.test(plain)))) {
      const mark = m[0], size = mark.length
      let end = i + size
      do { end = text.indexOf(mark, end + 1) } while (end > 0 && (/\s/.test(text[end - 1]!) || (size === 1 && (text[end + 1] === mark || text[end - 1] === mark))))
      if (end < 0 && !live) { plain += mark; i += size; continue }
      if (size === 2 && end > 0 && text[end + 2] === mark[0]) end++
      // `**bold*` is `**bold**` about to be closed.
      const body = end < 0 ? text.slice(i + size).replace(/[*_~]$/, "") : text.slice(i + size, end)
      if (!body) break
      add({ type: size === 1 ? "em" : mark === "~~" ? "del" : "strong", parts: inline(body, end < 0, sources) }, end < 0 ? rest.length : end + size - i)
    } else { plain += text[i]; i++ }
  }
  if (plain) found.push(plain)
  return found
}
/** What a voice should say. */
const plainText = (text: string) => text.replace(/^\s*(```.*|~~~.*|[|:\s-]+)$/gm, "").replace(/\s?\[\d+\]/g, "").replace(/!?\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/^\s*(#{1,6}|>|[-*+])\s/gm, "").replace(/[*`~]/g, "").replace(/\|/g, " ").replace(/[^\S\n]+/g, " ").replace(/\s*\n\s*/g, "\n").trim()

/* ---- Sentences, and what they stand on ---- */

const splitter = (granularity: "sentence" | "word") => (typeof Intl.Segmenter === "function" ? new Intl.Segmenter("en", { granularity }) : undefined)
const bySentence = splitter("sentence"), byWord = splitter("word")
const lettersOf = (part: Inline): string => (typeof part === "string" ? part : part.type === "cite" ? "" : part.type === "code" ? part.text : part.parts.map(lettersOf).join(""))
const citesOf = (part: Inline): number[] => (typeof part === "string" || part.type === "code" ? [] : part.type === "cite" ? [part.n] : part.parts.flatMap(citesOf))

interface Stretch { parts: Inline[]; text: string }
/** A number belongs to the sentence before it, whether it stands in front of the full stop or behind it. */
function sentencesOf(parts: Inline[]): Stretch[] {
  const all = parts.map(lettersOf).join(""), starts = bySentence ? [...bySentence.segment(all)].map((one) => one.index) : [0], found: Stretch[] = []
  let at = 0
  const put = (part: Inline, text: string) => {
    if (!found.length || (text && found.at(-1)!.text && starts.includes(at))) found.push({ parts: [], text: "" })
    const now = found.at(-1)!
    now.parts.push(part)
    now.text += text
    at += text.length
  }
  for (const part of parts) {
    if (typeof part !== "string") { put(part, lettersOf(part)); continue }
    const first = at, cuts = [...starts.filter((n) => n > first && n < first + part.length), first + part.length]
    for (const cut of cuts) { const piece = part.slice(at - first, cut - first); put(piece, piece) }
  }
  return found
}
/** One sentence may lean on several sources, one after the other. Each number stands for what comes before it, up to the number before that. */
function claimsOf(sentence: Stretch): Inline[][] {
  const found: Inline[][] = [[]]
  let ended = false
  for (const part of sentence.parts) {
    if (citesOf(part).length || !ended) {
      found.at(-1)!.push(part)
      ended ||= citesOf(part).length > 0
      continue
    }
    // A comma or a full stop right behind the number still belongs to it.
    const tail = typeof part === "string" ? /^[\s,.;:!?…，。；：！？、)\]"'”’」』）】]*/.exec(part)![0] : "", rest = typeof part === "string" ? part.slice(tail.length) : part
    if (tail) found.at(-1)!.push(tail)
    if (!rest) continue
    found.push([rest])
    ended = false
  }
  return found
}
/** Closed for certain. After `3.` there may still come a `5`, after `。` nothing. */
const closed = /[。！？]["'”’」』）)]*\s*$|[.!?…]["'”’」』）)]*\s+$/

const everyday = new Set("about after also because been before could does each from have into just more most only over should some such than that their them then there these they this those under very were what when which will with would your 一个 不是 不过 以及 但是 可以 因为 如果 它们 已经 就是 我们 所以 没有 还是 这个 那个".split(" "))
/** What a word is compared by: numbers without their commas and endings, words without their plural. Small words count for nothing. */
const keyOf = (word: string) => {
  if (/^\d/.test(word)) return word.replace(/,(?=\d{3})/g, "").match(/^\d+(\.\d+)?/)![0]
  const low = word.toLowerCase()
  return everyday.has(low) || low.length < (wide.test(low) ? 2 : 4) ? "" : low.replace(/s$/, "")
}
/** The quote, cut where words begin and end that the sentence has as well. */
function compare(quote: string, sentence: string): { text: string; hit: boolean }[] {
  if (!byWord) return [{ text: quote, hit: false }]
  const known = new Set([...byWord.segment(sentence)].map((one) => keyOf(one.segment))), words = [...byWord.segment(quote)].map(({ segment }) => ({ text: segment, hit: !!keyOf(segment) && known.has(keyOf(segment)) }))
  // “附加费” falls into two words, and the second is too short to count by itself.
  let run = ""
  for (const one of words) {
    if (!one.hit && run && /^\p{L}+$/u.test(one.text) && sentence.includes(run + one.text)) one.hit = true
    run = one.hit ? run + one.text : ""
  }
  // Nearly word for word the same: then only the numbers still say something.
  const much = words.reduce((sum, { text, hit }) => sum + (hit ? text.length : 0), 0) * 2 > quote.length
  return words.map((one) => ({ ...one, hit: one.hit && (!much || /^\d/.test(one.text)) }))
}

/* ---- Drawing ---- */

interface Shared { t: Labels; sources: AnswerSource[]; meet: (n: number | null, mark?: HTMLElement, now?: boolean) => void }
const SharedContext = React.createContext<Shared>(null!)
const pieces = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff00-\uffef]|[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff00-\uffef]+|\s+/gu

/** Every word is an element of its own. A new one comes up from nothing, and those that are there never do it again. */
const words = (text: string) => (text.match(pieces) ?? []).map((word, i) => /\S/.test(word) ? <span key={i} className="transition-opacity duration-500 ease-out group-data-live/answer:starting:opacity-0 motion-reduce:transition-none">{word}</span> : word)

function Line({ text, live }: { text: string; live: boolean }) {
  const { sources } = React.use(SharedContext)
  const draw = (parts: Inline[]): React.ReactNode[] => parts.map((part, i) => {
    if (typeof part === "string") return <React.Fragment key={i}>{words(part)}</React.Fragment>
    if (part.type === "code") return <code key={i} className="rounded-sm bg-foreground/7 box-decoration-clone px-1 py-0.5 font-mono text-xs wrap-anywhere">{words(part.text)}</code>
    if (part.type === "cite") return <Cite key={i} n={part.n} />
    if (part.type === "link") return <a key={i} {...(part.href && { href: part.href, target: "_blank", rel: "noreferrer" })} className="relative rounded-sm bg-foreground/6 box-decoration-clone px-1 py-0.5 font-medium transition-[background-color] duration-150 outline-none hover:bg-foreground/12 focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:after:absolute pointer-coarse:after:-inset-3">{draw(part.parts)}</a>
    const Tag = part.type
    return <Tag key={i} className={Tag === "strong" ? "font-semibold" : undefined}>{draw(part.parts)}</Tag>
  })
  // Each stretch is an element of its own from its first word on, so that nothing is drawn anew when a number arrives.
  // It counts as a claim when its sentence is finished: until then nothing is laid under it that would have to grow.
  const all = sentencesOf(inline(text, live, sources.length))
  return all.map((sentence, i) => {
    const done = !live || i < all.length - 1 || closed.test(sentence.text), stretches = claimsOf(sentence), look = "box-decoration-clone py-0.5 transition-[background-color,color] duration-200 ease-out group-data-quiet/text:not-data-lit:text-muted-foreground data-lit:bg-info-vivid/12 motion-reduce:transition-none dark:data-lit:bg-info-vivid/22"
    return stretches.map((parts, j) => {
      // What follows the last number goes with it.
      const more = (n: number) => n > 0 && n < stretches.length && !stretches[n]!.flatMap(citesOf).length, own = (more(j) ? stretches[j - 1]! : parts).flatMap(citesOf)
      const claim = own.length ? (done ? own.join(" ") : "") : undefined, last = parts.at(-1), gap = typeof last === "string" ? /\s*$/.exec(last)![0] : ""
      return (
        <React.Fragment key={`${i}-${j}`}>
          <span data-claim={claim} data-more={more(j) || undefined} className={cn(look, "rounded-sm", more(j) && "rounded-s-none", more(j + 1) && "rounded-e-none")}>{draw(gap ? [...parts.slice(0, -1), (last as string).slice(0, -gap.length)] : parts)}</span>
          {j < stretches.length - 1 ? <span data-claim={more(j + 1) ? claim : undefined} data-more={more(j + 1) || undefined} className={look}>{gap}</span> : gap}
        </React.Fragment>
      )
    })
  })
}

/** The little number behind a claim. */
function Cite({ n }: { n: number }) {
  const { t, sources, meet } = React.use(SharedContext), { title, url } = sources[n - 1]!
  return (
    <a
      href={url} target="_blank" rel="noreferrer" data-cite={n} aria-label={t.source(n, title)}
      onPointerEnter={(event) => event.pointerType === "mouse" && meet(n, event.currentTarget)}
      onPointerLeave={(event) => event.pointerType === "mouse" && meet(null)}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && meet(n, event.currentTarget, true)}
      onBlur={() => meet(null)}
      // A finger cannot hover. Its first touch opens the card, and the way on is in there.
      onClick={(event) => { if (window.matchMedia("(hover: none)").matches) { event.preventDefault(); meet(n, event.currentTarget, true) } }}
      className="relative mx-0.5 rounded-sm bg-foreground/7 px-1.5 py-0.5 align-[0.1em] text-xs leading-none font-medium text-foreground/80 tabular-nums transition-[background-color,color,opacity] duration-200 outline-none group-data-live/answer:starting:opacity-0 focus-visible:ring-3 focus-visible:ring-ring/50 data-lit:bg-foreground data-lit:text-background motion-reduce:transition-none pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5"
    >
      {/* It never stands at the beginning of a line without the word it belongs to. */}
      {"\u2060"}{n}
    </a>
  )
}

/** A button that turns into a tick for a moment. */
function CopyButton({ label, text, className }: { label: string; text: string; className?: string }) {
  const { t } = React.use(SharedContext)
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <Button type="button" variant="ghost" size="icon-sm" aria-label={copied ? t.copied : label} title={label} onClick={() => void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})} className={cn(touch, "text-muted-foreground", className)}>
      {copied ? <Tick draw className="text-success" /> : <CopyIcon aria-hidden />}
    </Button>
  )
}

const Blocks = ({ blocks, live, top, tight }: { blocks: Block[]; live: boolean; top: number; tight?: boolean }) => blocks.map((block, i) => <Drawn key={i} block={block} live={live && i === blocks.length - 1} top={top} tight={tight} />)

/** One block. Those that are finished are not drawn again while the last one grows. */
const Drawn = React.memo(function Drawn({ block, live, top, tight }: { block: Block; live: boolean; top: number; tight?: boolean }) {
  const { t } = React.use(SharedContext)
  switch (block.type) {
    case "heading": {
      // The first heading comes below the title of the page, whatever its number of signs.
      const Tag = `h${Math.min(Math.max(block.level - top + 2, 2), 6)}` as "h2"
      return <Tag className={cn("pt-2 font-semibold first:pt-0", block.level < 2 ? "text-xl leading-8" : block.level < 3 ? "text-base leading-7" : "text-sm leading-6")}><Line text={block.text} live={live} /></Tag>
    }
    case "paragraph": return tight ? <span className="block whitespace-pre-line"><Line text={block.text} live={live} /></span> : <p className="whitespace-pre-line"><Line text={block.text} live={live} /></p>
    case "rule": return <hr className="my-1 border-foreground/10" />
    case "quote": return <blockquote className="flex flex-col gap-2 border-l-2 border-foreground/15 pl-4 text-muted-foreground"><Blocks blocks={block.blocks} live={live} top={top} /></blockquote>
    case "list": {
      const Tag = block.start === undefined ? "ul" : "ol"
      return (
        <Tag start={block.start} className="flex list-none flex-col gap-1.5">
          {block.items.map((blocks, i) => (
            <li key={i} className="flex gap-2.5">
              <span aria-hidden className={cn("shrink-0 text-right text-muted-foreground tabular-nums select-none", block.start === undefined ? "w-3" : "min-w-4.5")}>{block.start === undefined ? "–" : `${block.start + i}.`}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5"><Blocks blocks={blocks} live={live && i === block.items.length - 1} top={top} tight /></div>
            </li>
          ))}
        </Tag>
      )
    }
    case "code": return (
      <div className="rounded-lg bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-background">
        <div className="flex min-h-7 items-center justify-between pl-2.5 text-xs text-muted-foreground">{block.language || t.code}<CopyButton label={t.copyCode} text={block.text} className="size-6" /></div>
        <pre tabIndex={0} role="region" aria-label={block.language || t.code} className="overflow-x-auto rounded-md bg-card px-3 py-2 font-mono text-xs leading-5 shadow-xs ring-1 ring-foreground/6 transition-[color] duration-200 outline-none group-data-quiet/text:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"><code>{words(block.text)}{!block.text && "\u200b"}</code></pre>
      </div>
    )
    case "table": return (
      <div tabIndex={0} role="region" aria-label={block.head.join(", ")} className="overflow-x-auto rounded-lg ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <table className="w-full text-left leading-6">
          <thead className="bg-muted/60 text-xs text-muted-foreground"><tr>{block.head.map((cell, i) => <th key={i} scope="col" style={{ textAlign: block.align[i] }} className="px-3 py-1.5 font-medium whitespace-nowrap"><Line text={cell} live={live && !block.rows.length} /></th>)}</tr></thead>
          <tbody>{block.rows.map((row, i) => <tr key={i} className="border-t border-foreground/8">{block.head.map((_, j) => <td key={j} style={{ textAlign: block.align[j] }} className="px-3 py-1.5 tabular-nums"><Line text={row[j] ?? ""} live={live && i === block.rows.length - 1} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    )
  }
}, (a, b) => a.block.raw === b.block.raw && a.live === b.live && a.top === b.top)

/* ---- The answer ---- */

const letter = /[\p{L}\p{N}_]/u, wide = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u
/** The last place before `at` where no word is cut in two. A word that may still grow waits, unless it is endless. */
function cut(text: string, at: number, ended: boolean) {
  if (at >= text.length && ended) return text.length
  let i = Math.min(Math.floor(at), text.length)
  const holds = (n: number) => n > 0 && letter.test(text[n - 1]!) && !wide.test(text[n - 1]!) && (n >= text.length || letter.test(text[n]!))
  while (i > at - 24 && holds(i)) i--
  // A table comes row by row, its head together with the line below, which says how the columns stand.
  const begin = (n: number) => (n > 0 ? text.lastIndexOf("\n", n - 1) + 1 : 0), row = begin(i), above = begin(row - 1)
  if (text[row] === "|") {
    const head = !row || text[above] !== "|", second = !head && (!above || text[begin(above - 1)] !== "|")
    if (head) i = row
    else if (text[i] !== "\n") i = second ? above : row
  }
  return Math.max(i, 0)
}

/** The last piece of text in an element that is not empty. */
function lastText(node: Node): Text | undefined {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue!.trim() ? (node as Text) : undefined
  for (let child = node.lastChild; child; child = child.previousSibling) {
    const found = lastText(child)
    if (found) return found
  }
}

/** All that a number stands for, in the order of the text. */
function claimAround(mark: Element) {
  const found: HTMLElement[] = []
  for (let one = mark.closest<HTMLElement>("[data-claim]"); one; one = one.nextElementSibling?.matches("[data-more]") ? (one.nextElementSibling as HTMLElement) : null) found.push(one)
  return found
}

function scrollerOf(element: HTMLElement) {
  for (let up = element.parentElement; up; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowY) && up !== document.body) return up
  return document.scrollingElement as HTMLElement
}

export function AnswerStream({ text, status, sources = [], thinking, thoughtFor, error = "", onStop, onResume, onRewrite, onRate, maxHeight, labels, className, ref, ...props }: AnswerStreamProps) {
  const t = useLabels(answerStreamLabels, labels), id = React.useId()
  const root = React.useRef<HTMLDivElement>(null), box = React.useRef<HTMLDivElement>(null), content = React.useRef<HTMLDivElement>(null), dot = React.useRef<HTMLSpanElement>(null)
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => root.current!, [])
  const active = status === "thinking" || status === "writing"
  const [shown, setShown] = React.useState(text.length)
  const [known, setKnown] = React.useState(text)
  const [round, setRound] = React.useState(0)
  const [began, setBegan] = React.useState(active)
  const [open, setOpen] = React.useState(false)
  const [took, setTook] = React.useState<number>()
  const [rating, setRating] = React.useState<"good" | "bad" | null>(null)
  const [away, setAway] = React.useState(false)
  if (known !== text) {
    setKnown(text)
    // Another text, and not more of the same one: it begins again.
    if (!text.startsWith(known.slice(0, shown))) { setShown(0); setRound(round + 1); setRating(null) }
  }
  if (active && !began) setBegan(true)
  const flowing = shown < text.length, going = active || flowing, over = !going
  const live = flowing || status === "writing"
  const blocks = React.useMemo(() => read(text.slice(0, shown), live), [text, shown, live])
  const first = blocks.find((block) => block.type === "heading"), top = first?.type === "heading" ? first.level : 1

  React.useEffect(() => {
    if (status !== "thinking") return
    const start = performance.now()
    return () => setTook(Math.max(1, Math.round((performance.now() - start) / 1000)))
  }, [status])

  /* ---- Flowing, following, and the point of light at the end ---- */
  const now = React.useRef({ pos: text.length, round: 0, speed: 0, pinned: true, last: 0, x: 0, y: 0, seen: false, scroll: 0 })
  const step = React.useEffectEvent((dt: number) => {
    const s = now.current, calm = still()
    if (s.round !== round) Object.assign(s, { round, pos: 0, speed: 0 })
    if (flowing) {
      // A second or so in reserve: what arrives in gusts goes out evenly. Once all is there, the rest follows quickly.
      const back = text.length - s.pos, wanted = back / (active ? 1000 : 420)
      s.speed += (wanted - s.speed) * (1 - Math.exp(-dt / (active ? 800 : 160)))
      s.pos = calm || document.hidden ? text.length : Math.min(text.length, Math.max(s.pos + Math.max(s.speed, 0.012) * dt, text.length - 2400))
      const next = cut(text, s.pos, !active)
      if (next > shown) setShown(next)
    }
    // Where the last word ends; while it thinks, that is the end of the line above.
    const light = dot.current!, home = root.current!.getBoundingClientRect(), place = shown ? content.current! : root.current!.querySelector<HTMLElement>("[data-thought]")
    const node = place && lastText(place)
    if (node) {
      const range = document.createRange(), end = node.data.trimEnd().length
      range.setStart(node, Math.max(end - 1, 0))
      range.setEnd(node, end)
      const at = range.getBoundingClientRect(), x = Math.min(at.right - home.left + 6, home.width - 9), y = at.top - home.top + at.height / 2
      // Along a line it glides. To a new line it goes at once, like an eye.
      const jump = !s.seen || Math.abs(y - s.y) > 3, near = 1 - Math.exp(-dt / 32)
      s.x = jump || calm ? x : s.x + (x - s.x) * near
      s.y = y
      s.seen = true
      light.style.translate = `${s.x}px ${s.y}px`
    }
    const list = maxHeight === undefined ? scrollerOf(root.current!) : box.current!, end = list.scrollHeight - list.clientHeight
    // Whoever scrolls up wants to read. It is left to them until they come back down.
    if (list.scrollTop < s.last - 1 && end - list.scrollTop > 1) s.pinned = false
    s.last = list.scrollTop
    if (!s.pinned && !away && end - list.scrollTop > 24) setAway(true)
    if (s.pinned && end - list.scrollTop > 0.5) {
      s.scroll = Math.abs(s.scroll - list.scrollTop) > 2 ? list.scrollTop : s.scroll
      s.scroll += (end - s.scroll) * (calm ? 1 : 1 - Math.exp(-dt / 110))
      list.scrollTop = end - s.scroll < 0.6 ? end : s.scroll
      s.last = list.scrollTop
    }
  })
  const [returning, setReturning] = React.useState(false)
  React.useLayoutEffect(() => {
    if (!going && !returning) return
    root.current!.dataset.live = ""
    const element = root.current!, state = now.current
    let frame = 0, before = performance.now()
    const run = (time: number) => {
      step(Math.min(time - before, 100))
      before = time
      frame = requestAnimationFrame(run)
    }
    frame = requestAnimationFrame(run)
    const rest = !going ? setTimeout(() => setReturning(false), 700) : undefined
    return () => { cancelAnimationFrame(frame); clearTimeout(rest); state.seen = false; delete element.dataset.live }
  }, [going, returning])
  React.useEffect(() => {
    const list = maxHeight === undefined ? scrollerOf(root.current!) : box.current!, target = list === document.scrollingElement ? window : list
    const state = now.current, below = () => list.scrollHeight - list.clientHeight - list.scrollTop
    state.pinned = below() < 40
    state.last = list.scrollTop
    const onWheel = (event: Event) => { if ((event as WheelEvent).deltaY < 0 && list.scrollTop > 0) state.pinned = false }
    const onScroll = () => {
      if (list.scrollTop > state.last && below() < 24) { state.pinned = true; setAway(false) }
      else if (list.scrollTop < state.last - 1 && below() > 1) state.pinned = false
      state.last = list.scrollTop
    }
    target.addEventListener("scroll", onScroll, { passive: true })
    target.addEventListener("wheel", onWheel, { passive: true })
    return () => { target.removeEventListener("scroll", onScroll); target.removeEventListener("wheel", onWheel) }
  }, [maxHeight])

  /* ---- Sources ---- */
  // It stays when it closes: while the card fades it still shows what it held.
  const [card, setCard] = React.useState<{ n: number; mark: HTMLElement; sentence: string; below: boolean; open: boolean; slides: boolean }>()
  const popup = React.useRef<HTMLDivElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const givenBack = React.useRef<HTMLElement>(null)
  const [meet] = React.useState((): Shared["meet"] => (n, mark, at_once) => {
    clearTimeout(timer.current)
    // The keyboard is only given back to it. The card has just been closed, and stays so.
    const back = !!mark && mark === givenBack.current
    givenBack.current = null
    if (back) return
    timer.current = setTimeout(() => {
      if (!n || !mark) return setCard((old) => old && { ...old, open: false })
      const claim = claimAround(mark), words = claim.map((one) => one.cloneNode(true) as HTMLElement)
      for (const one of words.flatMap((word) => [...word.querySelectorAll("[data-cite]")])) one.remove()
      const below = claim.length > 0 && mark.getBoundingClientRect().top - claim[0]!.getBoundingClientRect().top > 12
      setCard((old) => ({ n, mark, sentence: words.map((one) => one.textContent).join(""), below, open: true, slides: !!old?.open && !byKeys() }))
    }, n === null ? 160 : at_once ? 0 : 90)
  })
  React.useEffect(() => () => clearTimeout(timer.current), [])
  // Beside its number, but above or below the whole sentence: the card never lies on what it is about.
  const anchor = React.useMemo(() => card && {
    contextElement: card.mark,
    getBoundingClientRect: () => {
      const at = card.mark.getBoundingClientRect(), all = [at, ...claimAround(card.mark).map((one) => one.getBoundingClientRect())], top = Math.min(...all.map((one) => one.top))
      return new DOMRect(at.left, top, at.width, Math.max(...all.map((one) => one.bottom)) - top)
    },
  }, [card])
  const [picked, setPicked] = React.useState<number>()
  const [stop, setStop] = React.useState(0)
  const met = card?.open ? card : undefined, bright = met?.n ?? picked
  // From a number to its one sentence, and from a source to all that lean on it.
  React.useEffect(() => {
    if (!bright) return
    const text = content.current!, claims = met ? claimAround(met.mark).filter((one) => one.dataset.claim) : [...text.querySelectorAll<HTMLElement>(`[data-claim~="${bright}"]`)]
    const all = [...claims, ...(met ? [met.mark] : claims.flatMap((claim) => [...claim.querySelectorAll<HTMLElement>(`[data-cite="${bright}"]`)]))]
    for (const one of all) one.dataset.lit = ""
    // A source that nothing leans on leaves the text alone.
    if (!met && claims.length) text.dataset.quiet = ""
    return () => {
      for (const one of all) delete one.dataset.lit
      delete text.dataset.quiet
    }
  }, [bright, met, shown, live])
  const same = JSON.stringify(sources)
  const shared = React.useMemo((): Shared => ({ t, sources, meet }), [same, meet, t.source, t.copied]) // eslint-disable-line react-hooks/exhaustive-deps -- new arrays with the same sources are the same sources
  const last = card?.n ?? 1, source = sources[last - 1], site = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, "") } catch { return url } }

  // Stop, Continue and Write it again go away when they are pressed. The place they were in stays.
  const lastFocus = React.useRef<Element>(null)
  React.useLayoutEffect(() => {
    const gone = lastFocus.current
    if (gone && !gone.isConnected && document.activeElement === document.body) (maxHeight === undefined ? root.current : box.current)?.focus({ preventScroll: true })
  })

  const thoughts = thinking?.trim().split("\n").filter(Boolean) ?? [], seconds = thoughtFor ?? took
  const head = status === "thinking" ? (thoughts.at(-1) ?? t.thinking) : seconds ? t.thought(seconds) : t.thinking, turned = useChanged(head)
  // What was there from the start stands still. What comes at the end comes one after the other.
  const come = (i: number) => (began ? { className: "animate-hf-rise motion-reduce:animate-none", style: { animationDelay: `${120 + i * 55}ms` } } : {})
  const broken = over && (status === "stopped" || status === "failed")
  const act = (i: number, label: string, Icon: typeof CopyIcon, press: () => void, on?: boolean) => (
    <span {...come(i)}><Button type="button" variant="ghost" size="icon-sm" aria-label={label} title={label} aria-pressed={on} onClick={press} className={cn(touch, "text-muted-foreground aria-pressed:text-foreground")}><Icon key={String(on)} aria-hidden className={cn(on && "animate-hf-pop fill-current/20 motion-reduce:animate-none")} /></Button></span>
  )

  return (
    <SharedContext value={shared}>
      <div ref={box} onFocus={(event) => (lastFocus.current = event.target)} {...(maxHeight !== undefined && { role: "region", "aria-label": t.answer, tabIndex: 0, style: { maxHeight } })} className={cn("w-full min-w-0 text-sm", maxHeight !== undefined && "overflow-y-auto overscroll-contain rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50")}>
        <div data-slot="answer-stream" data-status={status} aria-busy={going || undefined} tabIndex={maxHeight === undefined ? -1 : undefined} {...props} ref={root} className={cn("group/answer relative isolate flex min-w-0 flex-col gap-3 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className)}>
          {(status === "thinking" || thoughts.length > 0 || seconds) && (
            <div className="min-w-0">
              <Button type="button" variant="ghost" size="sm" aria-expanded={thoughts.length ? open : undefined} aria-controls={open ? `${id}thoughts` : undefined} aria-disabled={!thoughts.length || undefined} onClick={() => thoughts.length && setOpen(!open)} className={cn(touch, "-ml-2 max-w-full gap-1.5 px-2 font-normal text-muted-foreground aria-expanded:bg-transparent aria-disabled:hover:bg-transparent")}>
                <ChevronRightIcon aria-hidden className={cn("transition-[rotate] duration-300 ease-hf-spring motion-reduce:transition-none", open && "rotate-90", !thoughts.length && "hidden")} />
                <span className={cn("min-w-0", status === "thinking" && cn(motion.shimmer, "pr-4"))}><span key={head} data-thought className={cn("block truncate", turned && "animate-hf-rise motion-reduce:animate-none")}>{head}</span></span>
              </Button>
              <div id={`${id}thoughts`} inert={!open} className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-hf-glide motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
                <div className="min-h-0 overflow-hidden"><div className="mt-1 ml-1.5 flex flex-col gap-1.5 border-l border-foreground/12 py-0.5 pl-4 leading-6 text-muted-foreground wrap-anywhere">{thoughts.map((one, i) => <p key={i}>{one}</p>)}</div></div>
              </div>
            </div>
          )}

          <div ref={content} data-content className="group/text flex min-w-0 flex-col gap-3 leading-7 wrap-anywhere empty:hidden"><Blocks blocks={blocks} live={live} top={top} /></div>
          <span ref={dot} aria-hidden className="pointer-events-none absolute top-0 left-0 z-10">
            <span className={cn("absolute -top-1 left-0 size-2 rounded-full bg-foreground transition-[scale,opacity] duration-300 ease-hf-glide motion-reduce:transition-none", !going && "scale-0 opacity-0")}>
              {going && !flowing && <span className="absolute inset-0 animate-hf-halo rounded-full bg-foreground/50 motion-reduce:hidden" />}
            </span>
          </span>

          {going && onStop && <div><Button type="button" variant="outline" size="sm" onClick={onStop} className={touch}><SquareIcon aria-hidden className="size-3 fill-current" />{t.stop}</Button></div>}
          {broken && (
            <div {...come(0)}>
              <div role={status === "failed" ? "alert" : undefined} className={cn("flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-lg px-3 py-2 ring-1", status === "failed" ? "bg-destructive/6 ring-destructive/20" : "bg-muted ring-foreground/6")}>
                {status === "failed" ? <CircleAlertIcon aria-hidden className="size-4 shrink-0 text-destructive" /> : <PauseIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />}
                <span className="min-w-0 flex-1 basis-40 wrap-anywhere">{status === "failed" ? t.failed(error) : t.stopped}</span>
                {onResume && <Button type="button" variant="outline" size="sm" onClick={onResume} className={touch}><PlayIcon aria-hidden className="size-3" />{t.resume}</Button>}
              </div>
            </div>
          )}
          {over && shown > 0 && sources.length > 0 && (
            // One stop for Tab, however many there are. Between two of them the light stays on.
            <div
              role="toolbar" aria-label={t.sources}
              onPointerLeave={() => setPicked(undefined)}
              onBlur={() => setPicked(undefined)}
              onKeyDown={(event) => {
                const all = [...event.currentTarget.querySelectorAll("a")], at = all.indexOf(event.target as HTMLAnchorElement), ahead = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1
                const next = { ArrowRight: at + ahead, ArrowLeft: at - ahead, Home: 0, End: all.length - 1 }[event.key]
                if (next === undefined || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
                event.preventDefault()
                all[Math.min(Math.max(next, 0), all.length - 1)]!.focus()
              }}
              className="mt-1 grid grid-cols-[repeat(auto-fill,minmax(min(10rem,100%),1fr))] gap-1.5"
            >
              {sources.map((one, i) => (
                <div key={i} {...come(i)}>
                  <a href={one.url} target="_blank" rel="noreferrer" tabIndex={i === Math.min(stop, sources.length - 1) ? 0 : -1} data-lit={bright === i + 1 || undefined} onPointerEnter={() => setPicked(i + 1)} onFocus={() => { setPicked(i + 1); setStop(i) }} className="group/source flex h-full items-start gap-1.5 rounded-lg bg-muted/70 py-2 pr-2.5 pl-1.5 ring-1 ring-foreground/6 transition-[background-color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-lit:bg-card data-lit:shadow-sm data-lit:not-focus-visible:ring-foreground/20 motion-reduce:transition-none">
                    {/* The same mark as in the text, lit in the same way. */}
                    <span aria-hidden className="mt-0.5 rounded-sm px-1 text-xs leading-4 text-muted-foreground tabular-nums transition-colors duration-150 group-data-lit/source:bg-foreground group-data-lit/source:text-background motion-reduce:transition-none">{i + 1}</span>
                    <span className="min-w-0"><span className="block truncate leading-5 font-medium">{one.title}</span><span className="block truncate text-xs leading-4 text-muted-foreground">{site(one.url)}</span></span>
                  </a>
                </div>
              ))}
            </div>
          )}
          {over && shown > 0 && (
            <div className="-ml-1.5 flex gap-0.5">
              <span {...come(1)}><CopyButton label={t.copy} text={text} /></span>
              {onRewrite && act(2, t.rewrite, RefreshCwIcon, onRewrite)}
              {onRate && act(3, t.good, ThumbsUpIcon, () => { const next = rating === "good" ? null : "good"; setRating(next); onRate(next) }, rating === "good")}
              {onRate && act(4, t.bad, ThumbsDownIcon, () => { const next = rating === "bad" ? null : "bad"; setRating(next); onRate(next) }, rating === "bad")}
            </div>
          )}
          {away && (
            <div className="pointer-events-none sticky bottom-3 z-20 flex h-0 items-end justify-center">
              <Button type="button" variant="outline" size="sm" onClick={() => { now.current.pinned = true; setAway(false); setReturning(true); (maxHeight === undefined ? root.current : box.current)?.focus({ preventScroll: true }) }} className={cn(touch, "pointer-events-auto animate-hf-pop bg-card shadow-md motion-reduce:animate-none dark:bg-card dark:hover:bg-muted")}><ArrowDownIcon aria-hidden />{t.latest}</Button>
            </div>
          )}
        </div>
      </div>

      <Popover.Root open={!!met} onOpenChange={(next) => { if (!next) { clearTimeout(timer.current); setCard((old) => old && { ...old, open: false }) } }}>
        <Popover.Portal>
          <Popover.Positioner anchor={anchor} side={card?.below ? "bottom" : "top"} sideOffset={8} collisionPadding={12} className={cn("isolate z-50", card?.slides && "transition-[top,left,right,bottom,transform,translate] duration-300 ease-hf-glide motion-reduce:transition-none")}>
            {/* The keyboard stays on the number. Only from inside the card, after a press on it, there is a way back to go. */}
            <Popover.Popup ref={popup} initialFocus={false} finalFocus={() => (popup.current?.contains(document.activeElement) && card ? (givenBack.current = card.mark) : false)} onFocus={() => clearTimeout(timer.current)} aria-label={source && t.source(last, source.title)} onPointerEnter={() => clearTimeout(timer.current)} onPointerLeave={() => meet(null)} className={cn(motion.popup, "w-72 max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-hidden data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-1 data-[side=bottom]:data-open:slide-in-from-top-1 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0")}>
              {source && (
                <a key={last} href={source.url} target="_blank" rel="noreferrer" tabIndex={-1} className={cn("group/source flex flex-col gap-1.5 p-3", card?.slides && "animate-hf-rise motion-reduce:animate-none")}>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="tabular-nums">{last}</span><span aria-hidden>·</span><span className="min-w-0 truncate">{site(source.url)}</span><ArrowUpRightIcon aria-hidden className="ml-auto size-3.5" /></span>
                  <span className="leading-5 font-medium wrap-anywhere">{source.title}</span>
                  {source.quote && <span className="line-clamp-3 leading-5 text-muted-foreground wrap-anywhere">{compare(source.quote, card?.sentence ?? "").map(({ text, hit }, i) => (hit ? <b key={i} className="font-semibold text-foreground">{text}</b> : text))}</span>}
                </a>
              )}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      <LiveRegion message={!began ? "" : going ? t.writing : status === "failed" ? "" : `${status === "stopped" ? `${t.stopped} ` : ""}${plainText(text)}`} />
    </SharedContext>
  )
}
```
