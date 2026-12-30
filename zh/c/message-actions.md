# 回答操作栏 (`message-actions`)

回答下面那一排：复制、重写、带原因的好评差评、前后版本切换。指着切换箭头，不一样的词会先铺上底色；切过去以后，新词的底色像退潮一样从左到右退掉。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/message-actions
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/message-actions
```

## 用法

```tsx
import { MessageActions, VersionText } from "@/components/holdfast-ui/message-actions"

<div className="group/message">
  <VersionText versions={versions} version={at} />
  <MessageActions
    versions={versions}
    version={at}
    onVersionChange={setAt}
    onRegenerate={() => chat.again(id)}
    onRate={(rating, reason) => chat.rate(id, rating, reason)}
  />
</div>
```

## 什么时候用

- 对话里模型的每条回答下面。
- 同一个问题可以重新回答，而且人想知道改了哪里。

## 什么时候别用

- `answer-stream` 自带复制、重写和评价。回答由你自己画、或者要多版本时才用这个。
- 逐行对比两份文件，用 `diff-review`。

## 参数

### MessageActions

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `text` | `string` | `versions[version]` | 复制键复制的内容。 |
| `versions` | `string[]` |  | 这条回答的所有版本，旧的在前。两版起出现切换器。把同一份列表也交给 `VersionText`。 |
| `version` | `number` |  | 自己管理时传当前第几版，从 0 数。 |
| `defaultVersion` | `number` | `newest` | 不自己管理时从哪一版开始。 |
| `onVersionChange` | `(version: number) => void` |  | 按了切换箭头时调用。 |
| `onRegenerate` | `() => unknown` |  | 传了才有重写键。返回 promise 会显示正在重写，结束前再按不算。 |
| `onRate` | `(rating: "up" \| "down" \| null, reason?: string) => unknown` |  | 传了才有好评差评。先回调投票，选了原因再回调一次；`null` 是撤回。 |
| `defaultRating` | `"up" \| "down" \| null` | `null` | 已经投过的票。 |
| `reasons` | `string[]` | `four reasons` | 差评可选的原因，后面总跟着一个自己打字的框。 |
| `past` | `boolean` | `false` | 给旧消息用：操作栏退淡，指到或聚焦这条消息时回来。消息外层要加 `group/message`。触屏上不变淡。 |
| `labels` | `Partial<labels>` |  | 换掉自带的文字。 |

### VersionText

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `versions` | `string[]` |  | 和操作栏同一份列表。 |
| `version` | `number` |  | 显示第几版。 |
| `render` | `(text: string) => ReactNode` |  | 把文字变成要显示的内容，比如渲染 Markdown。底色铺在画出来的内容后面。 |

### MessageAction

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 自己加的按钮的名字，指着时也显示。作为 `MessageActions` 的子元素传入。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Tab | 整排只占一个 Tab 位。 |
| ← → | 在栏里移动。停在切换箭头上时，不同的词会铺上底色。 |
| Enter / Space | 按下按钮。按「回答得不好」会走到原因上。 |
| Escape | 收起原因，回到差评键。 |

## 减少动画时

新词的底色停一下就直接消失，不展开也不滑动。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `input`
- shadcn/ui `tooltip`

## 更新记录

- 0.3.0, 2026-12-28: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { Toolbar } from "@base-ui/react/toolbar"
import { ChevronLeftIcon, ChevronRightIcon, CircleAlertIcon, CopyIcon, CornerDownLeftIcon, RotateCwIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Arc, Roll, Tick, still, useFlow, useGrow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { scaleOf } from "@/lib/holdfast-ui/use-drag"

export const messageActionsLabels = {
  en: {
    toolbar: "Message actions",
    copy: "Copy",
    copied: "Copied",
    notCopied: "Could not copy",
    regenerate: "Write it again",
    regenerating: "Writing again…",
    notRegenerated: "Could not write it again",
    versions: "Versions",
    previous: "Previous version",
    next: "Next version",
    version: (at: number, of: number) => `Version ${at} of ${of}`,
    good: "Good answer",
    bad: "Bad answer",
    why: "What was wrong?",
    reasons: ["Not correct", "Too long", "Not what I asked", "Hard to follow"],
    other: "Something else",
    send: "Send",
    thanks: "Thanks, noted",
    notRated: "Your rating did not go through",
  },
  zh: {
    toolbar: "回答的操作",
    copy: "复制",
    copied: "已复制",
    notCopied: "没能复制",
    regenerate: "重写",
    regenerating: "正在重写…",
    notRegenerated: "没能重写",
    versions: "版本",
    previous: "上一版",
    next: "下一版",
    version: (at: number, of: number) => `第 ${at} 版，共 ${of} 版`,
    good: "回答得好",
    bad: "回答得不好",
    why: "哪里不好？",
    reasons: ["内容不对", "太长了", "答非所问", "看不明白"],
    other: "其它",
    send: "发送",
    thanks: "谢谢，已记下",
    notRated: "评价没有提交上去",
  },
}

export type MessageRating = "up" | "down"

export interface MessageActionsProps extends Omit<React.ComponentProps<"div">, "onCopy"> {
  /** What the copy button copies. Without it, the version that is shown. */
  text?: string
  /** Every version of the answer, oldest first. From two on there is a switcher. Give `VersionText` the same list. */
  versions?: string[]
  /** The version shown, counted from 0, when you keep it yourself. */
  version?: number
  /** Where an uncontrolled switcher starts. Without it, and after a new version arrives, the newest. */
  defaultVersion?: number
  onVersionChange?: (version: number) => void
  /** Shows the button. Return a promise to show that a new answer is being written. */
  onRegenerate?: () => unknown
  /** Shows the thumbs. Called with the vote, with `null` when it is taken back, and again with the reason. */
  onRate?: (rating: MessageRating | null, reason?: string) => unknown
  /** The vote that is already there. */
  defaultRating?: MessageRating | null
  /** What can be wrong with an answer. A field for other words follows them. */
  reasons?: string[]
  /** For an older message: the bar steps back until the message is pointed at or focused. Put `group/message` on the message. */
  past?: boolean
  labels?: Partial<(typeof messageActionsLabels)["en"]>
}

export interface VersionTextProps extends React.ComponentProps<"div"> {
  versions: string[]
  version: number
  /** Turns the words into what is shown, for example Markdown. Without it they are shown as they are. */
  render?: (text: string) => React.ReactNode
}

export interface MessageActionProps extends React.ComponentProps<"button"> {
  /** The name of the button, also shown when it is pointed at. */
  label: string
}

/*
 * The bar and the text are two places on the page. What one points at, the other shows:
 * they find each other by the list of versions both were given, so nothing has to be wired up.
 */
type Look = { peek: number | null; byKey: boolean }
const looks = new Map<string, Look>()
const listeners = new Set<() => void>()
const keyOf = (versions?: string[]) => versions?.join("\u001f") ?? ""
const look = (key: string, patch: Partial<Look>) => {
  looks.set(key, { peek: null, byKey: false, ...looks.get(key), ...patch })
  listeners.forEach((tell) => tell())
}
const subscribe = (tell: () => void) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}

type Word = { word: string; node: Text; start: number; end: number }
const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "word" }) : null
/** Words as a reader sees them, also in languages that write without spaces. Signs and spaces do not count. */
function split(text: string): { word: string; start: number }[] {
  if (!segmenter) return [...text.matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ word: m[0], start: m.index }))
  return [...segmenter.segment(text)].filter((part) => part.isWordLike).map((part) => ({ word: part.segment, start: part.index }))
}

/** For each of `here`, whether it is missing from `there`: what is not in the longest run of words both share, in order. */
function changed(here: string[], there: string[]) {
  const out = here.map(() => true)
  let from = 0, a = here.length, b = there.length
  while (from < a && from < b && here[from] === there[from]) out[from++] = false
  while (a > from && b > from && here[a - 1] === there[b - 1]) { out[--a] = false; b-- }
  const n = a - from, m = b - from
  // Two long texts with nothing alike at either end: rather mark the middle than freeze the page.
  if (!n || !m || n * m > 4e6) return out
  const width = m + 1, length = new Uint16Array((n + 1) * width)
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) length[i * width + j] = here[from + i] === there[from + j] ? length[(i + 1) * width + j + 1]! + 1 : Math.max(length[(i + 1) * width + j]!, length[i * width + j + 1]!)
  for (let i = 0, j = 0; i < n && j < m;) {
    if (here[from + i] === there[from + j]) { out[from + i] = false; i++; j++ }
    else if (length[(i + 1) * width + j]! >= length[i * width + j + 1]!) i++
    else j++
  }
  return out
}

/** How long the water stands, and how long it takes to run off. Together under 1.2 s. */
const STAND = 250, EBB = 850

/**
 * Lays a tint behind the words of `content` that `other` does not have. The text itself is not
 * touched: the tint lies on a layer of its own, so it works with whatever drew the text.
 */
function paint(layer: HTMLElement, content: HTMLElement, other: string, ebb: boolean) {
  const words: Word[] = []
  const walk = document.createTreeWalker(content, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const node = walk.currentNode as Text
    for (const { word, start } of split(node.data)) words.push({ word, node, start, end: start + word.length })
  }
  const marked = changed(words.map((w) => w.word), split(other).map((w) => w.word))
  const home = layer.getBoundingClientRect(), scale = scaleOf(layer), wide = home.width / scale
  const rtl = getComputedStyle(content).direction === "rtl"
  const marks: HTMLElement[] = [], going: Promise<unknown>[] = []
  const range = document.createRange()
  for (let i = 0; i < words.length; i++) {
    if (!marked[i]) continue
    let last = i
    // Neighbours become one stretch, with the space between them.
    while (marked[last + 1] && words[last + 1]!.node === words[i]!.node) last++
    range.setStart(words[i]!.node, words[i]!.start)
    range.setEnd(words[i]!.node, words[last]!.end)
    for (const box of range.getClientRects()) {
      const mark = document.createElement("span")
      mark.className = "absolute rounded-sm bg-info-vivid/18 dark:bg-info-vivid/30"
      const left = (box.left - home.left) / scale - 1, width = box.width / scale + 2
      Object.assign(mark.style, { left: `${left}px`, top: `${(box.top - home.top) / scale}px`, width: `${width}px`, height: `${box.height / scale}px` })
      marks.push(mark)
      layer.append(mark)
      if (!ebb) continue
      // One edge of water crosses the whole text, the way it is read: each mark goes when the edge passes it.
      const at = Math.max(0, rtl ? wide - left - width : left)
      going.push(mark.animate([{ clipPath: "inset(0 0 0 0)" }, { clipPath: rtl ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }], { delay: STAND + (at / wide) * EBB, duration: Math.max((width / wide) * EBB, 40), fill: "forwards" }).finished)
    }
    i = last
  }
  const clear = () => marks.forEach((mark) => mark.remove())
  if (ebb) Promise.all(going).then(clear, () => {})
  return clear
}

/** The words of an answer that has more than one version. It shows what differs between them. */
export function VersionText({ versions, version, render, className, ref, ...props }: VersionTextProps) {
  const key = keyOf(versions)
  const peek = React.useSyncExternalStore(subscribe, () => looks.get(key)?.peek ?? null, () => null)
  const text = versions[version] ?? ""
  const root = React.useRef<HTMLDivElement>(null), layer = React.useRef<HTMLSpanElement>(null), content = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const before = React.useRef({ version, text })
  // The height follows a press of the pointer. A key puts the new text there at once.
  const [turn, setTurn] = React.useState({ version, moves: 0 })
  if (turn.version !== version) setTurn({ version, moves: turn.moves + (looks.get(key)?.byKey ? 0 : 1) })
  useGrow(root, turn.moves)

  React.useLayoutEffect(() => {
    const was = before.current
    before.current = { version, text }
    const under = layer.current!, words = content.current!
    const other = peek === null ? undefined : versions[peek]
    if (other !== undefined && peek !== version) {
      let clear = paint(under, words, other, false)
      const sizes = new ResizeObserver(() => { clear(); clear = paint(under, words, other, false) })
      sizes.observe(words)
      return () => { sizes.disconnect(); clear() }
    }
    // More of the same version, as while it is being written, is no news.
    if (was.version === version) return
    const ebb = !looks.get(key)?.byKey && !still()
    const clear = paint(under, words, was.text, ebb)
    // Without movement it stands for a moment and is gone. With it, the marks go when the water has.
    const done = ebb ? undefined : setTimeout(clear, 900)
    return () => { clearTimeout(done); clear() }
    // `versions` is only read at a peek, and a list written out anew on every drawing must not start over.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, text, peek, key])

  return (
    <div ref={root} data-slot="version-text" className={cn("relative isolate min-w-0 text-sm leading-6 wrap-anywhere", className)} {...props}>
      <span ref={layer} aria-hidden data-slot="version-marks" className="pointer-events-none absolute inset-0 -z-10" />
      <div ref={content} dir="auto" className={cn(!render && "whitespace-pre-wrap")}>{render ? render(text) : text}</div>
    </div>
  )
}

const icon = "relative text-inherit hover:bg-foreground/8 aria-pressed:bg-foreground/8 aria-disabled:opacity-40 aria-disabled:hover:bg-transparent dark:hover:bg-foreground/12"

/** One button in the bar, for what only you have: read aloud, share, open in an editor. */
export function MessageAction({ label, className, children, ...props }: MessageActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger render={<Toolbar.Button render={<Button type="button" variant="ghost" size="icon-sm" />} />} aria-label={label} className={cn(touch, icon, className)} {...props}>
        {children}
      </TooltipTrigger>
      {/* Below: above it would lie over the words it is about. */}
      <TooltipContent side="bottom" className="motion-reduce:animate-none">{label}</TooltipContent>
    </Tooltip>
  )
}

type Note = "asking" | "thanks" | null

export function MessageActions({ text, versions, version: controlled, defaultVersion, onVersionChange, onRegenerate, onRate, defaultRating = null, reasons, past = false, labels, children, className, ref, ...props }: MessageActionsProps) {
  const t = useLabels(messageActionsLabels, labels)
  const key = keyOf(versions), count = versions?.length ?? 0
  const root = React.useRef<HTMLDivElement>(null), bar = React.useRef<HTMLDivElement>(null), down = React.useRef<HTMLButtonElement>(null), panel = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const [own, setOwn] = React.useState({ count, at: defaultVersion ?? count - 1 })
  // A new version has arrived: it is the one to look at.
  if (own.count !== count) setOwn({ count, at: count > own.count ? count - 1 : Math.min(own.at, count - 1) })
  const at = Math.min(Math.max(controlled ?? own.at, 0), Math.max(count - 1, 0))
  const [byKey, setByKey] = React.useState(false)
  const [votes, setVotes] = React.useState<Record<number, MessageRating | null>>({})
  const vote = at in votes ? votes[at]! : defaultRating
  const [note, setNote] = React.useState<Note>(null)
  const [other, setOther] = React.useState("")
  const [copy, setCopy] = React.useState<{ ok: boolean; turn: number } | null>(null)
  const [writing, setWriting] = React.useState(false)
  const [problem, setProblem] = React.useState("")
  const [dir, setDir] = React.useState<"ltr" | "rtl">("ltr")
  const [shownFor, setShownFor] = React.useState(at)
  // Each version is an answer of its own: what was asked about the last one closes.
  if (shownFor !== at) { setShownFor(at); setNote(null); setOther("") }
  // The arrow keys go the way the page is read.
  React.useLayoutEffect(() => { setDir(getComputedStyle(root.current!).direction === "rtl" ? "rtl" : "ltr") }, [])
  React.useLayoutEffect(() => () => {
    if (!key) return
    // Nothing stays tinted for a bar that is gone.
    look(key, { peek: null })
    looks.delete(key)
  }, [key])
  useFlow(bar)

  React.useLayoutEffect(() => {
    if (!copy) return
    const done = setTimeout(() => setCopy(null), 1400)
    return () => clearTimeout(done)
  }, [copy])
  React.useLayoutEffect(() => {
    if (note !== "thanks") return
    const done = setTimeout(() => setNote(null), 3000)
    return () => clearTimeout(done)
  }, [note])

  const copyText = async () => {
    let ok = true
    try {
      await navigator.clipboard.writeText(text ?? versions?.[at] ?? "")
    } catch {
      ok = false
    }
    setCopy((was) => ({ ok, turn: (was?.turn ?? 0) + 1 }))
  }

  const busy = React.useRef(false)
  const regenerate = async () => {
    if (busy.current) return
    busy.current = true
    setProblem("")
    setWriting(true)
    try {
      await onRegenerate!()
    } catch {
      setProblem(t.notRegenerated)
    } finally {
      busy.current = false
      setWriting(false)
    }
  }

  /** One after the other: the reason must never arrive before the vote it belongs to. */
  const sent = React.useRef<Promise<unknown>>(Promise.resolve())
  const send = (rating: MessageRating | null, reason?: string) => {
    const run = sent.current.then(async () => { await onRate!(...((reason === undefined ? [rating] : [rating, reason]) as [MessageRating | null, string?])) })
    sent.current = run.catch(() => {})
    return run
  }
  const rate = async (rating: MessageRating, pointer: boolean) => {
    const next = vote === rating ? null : rating, was = vote, version = at
    setProblem("")
    setVotes((all) => ({ ...all, [version]: next }))
    setNote(next === "down" ? "asking" : null)
    opening.current = next === "down" ? (pointer ? "pointer" : "key") : null
    try {
      await send(next)
    } catch {
      setVotes((all) => ({ ...all, [version]: was }))
      setNote(null)
      setProblem(t.notRated)
    }
  }

  const opening = React.useRef<"pointer" | "key" | null>(null)
  React.useLayoutEffect(() => {
    const how = opening.current, box = panel.current
    if (note !== "asking" || !how || !box) return
    opening.current = null
    // By key the focus goes to the first reason. A pointer keeps its place, and sees them unroll.
    if (how === "key") box.querySelector<HTMLElement>("button")?.focus()
    else if (!still()) box.animate([{ clipPath: "inset(-4px 100% -4px -4px)", opacity: 0.4 }, { clipPath: "inset(-4px -4px -4px -4px)", opacity: 1 }], { duration: 320, easing: ease.glide })
  }, [note])

  const answering = React.useRef(false)
  const explain = async (reason: string) => {
    if (answering.current || !reason.trim()) return
    answering.current = true
    setProblem("")
    const inside = panel.current?.contains(document.activeElement)
    try {
      await send("down", reason.trim())
      if (inside) down.current?.focus()
      setOther("")
      setNote("thanks")
    } catch {
      // The reasons stay, so that the same one can be sent again.
      setProblem(t.notRated)
    } finally {
      answering.current = false
    }
  }

  const go = (to: number, key_: boolean) => {
    if (to < 0 || to >= count) return
    setByKey(key_)
    if (key) look(key, { peek: null, byKey: key_ })
    if (controlled === undefined) setOwn({ count, at: to })
    onVersionChange?.(to)
  }
  /** A pointer on an arrow, or the focus, shows what would be different there. */
  const peekAt = (to: number) => ({
    onPointerEnter: (event: React.PointerEvent) => { if (event.pointerType !== "touch" && to >= 0 && to < count) look(key, { peek: to }) },
    onPointerLeave: () => look(key, { peek: null }),
    onFocus: (event: React.FocusEvent) => { if (event.target.matches(":focus-visible") && to >= 0 && to < count) look(key, { peek: to }) },
    onBlur: () => look(key, { peek: null }),
  })
  const step = (by: -1 | 1) => {
    const to = at + by
    return (
      <MessageAction label={by < 0 ? t.previous : t.next} aria-disabled={to < 0 || to >= count || undefined} className="w-6 pointer-coarse:w-11" onClick={(event) => go(to, event.detail === 0)} {...peekAt(to)}>
        {by < 0 ? <ChevronLeftIcon aria-hidden className="rtl:-scale-x-100" /> : <ChevronRightIcon aria-hidden className="rtl:-scale-x-100" />}
      </MessageAction>
    )
  }

  const thumb = (rating: MessageRating) => {
    const Thumb = rating === "up" ? ThumbsUpIcon : ThumbsDownIcon, on = vote === rating
    return (
      <MessageAction ref={rating === "down" ? down : undefined} label={rating === "up" ? t.good : t.bad} aria-pressed={on} onClick={(event) => void rate(rating, event.detail > 0)}>
        <Thumb aria-hidden className={cn(on && "fill-current/20 stroke-[2.25]")} />
      </MessageAction>
    )
  }

  const status = problem || (copy ? (copy.ok ? t.copied : t.notCopied) : writing ? t.regenerating : note === "thanks" ? t.thanks : "")

  return (
    <DirectionProvider direction={dir}>
      <TooltipProvider delay={500}>
        <div
          ref={root}
          data-slot="message-actions"
          data-past={past ? "" : undefined}
          className={cn(
            "flex w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 transition-opacity duration-200 motion-reduce:transition-none",
            past ? "text-foreground opacity-60 group-focus-within/message:opacity-100 group-hover/message:opacity-100 focus-within:opacity-100 hover:opacity-100 pointer-coarse:opacity-100" : "text-foreground/80",
            note && "opacity-100",
            className
          )}
          {...props}
          onKeyDown={(event) => {
            props.onKeyDown?.(event)
            if (event.key === "Escape" && note === "asking") {
              event.stopPropagation()
              down.current?.focus()
              setNote(null)
            }
          }}
        >
          {/* The first icon stands in line with the text above, not its button. */}
          <Toolbar.Root ref={bar} aria-label={t.toolbar} className="relative -ms-1.5 flex max-w-full flex-wrap items-center gap-0.5">
            <span data-flow="copy" className="flex">
              <MessageAction label={copy ? (copy.ok ? t.copied : t.notCopied) : t.copy} onClick={() => void copyText()}>
                {!copy ? <CopyIcon aria-hidden /> : copy.ok ? <Tick key={copy.turn} draw className="size-4 text-success" /> : <CircleAlertIcon aria-hidden className="text-destructive" />}
              </MessageAction>
            </span>
            {onRegenerate && (
              <span data-flow="again" className="flex">
                <MessageAction label={writing ? t.regenerating : t.regenerate} aria-disabled={writing || undefined} aria-busy={writing || undefined} className="aria-disabled:opacity-100" onClick={() => void regenerate()}>
                  {writing ? <Arc className="size-4" /> : <RotateCwIcon aria-hidden />}
                </MessageAction>
              </span>
            )}
            {count > 1 && (
              <Toolbar.Group data-flow="versions" aria-label={t.versions} className="flex items-center">
                {step(-1)}
                <span className="min-w-9 text-center text-xs tabular-nums select-none">
                  <span aria-hidden dir="ltr">{byKey ? at + 1 : <Roll text={String(at + 1)} />} <span className="opacity-60">/</span> {count}</span>
                  <span className="sr-only">{t.version(at + 1, count)}</span>
                </span>
                {step(1)}
              </Toolbar.Group>
            )}
            {(onRate || children) && (
              <span data-flow="rest" className="flex flex-wrap items-center gap-0.5">
                {onRate && thumb("up")}
                {onRate && thumb("down")}
                {children}
              </span>
            )}
          </Toolbar.Root>
          {note === "asking" && (
            <div ref={panel} role="group" aria-label={t.why} data-slot="message-reasons" className="flex max-w-full flex-wrap items-center gap-1 rounded-lg bg-secondary p-1 text-foreground ring-1 ring-foreground/6">
              {(reasons ?? t.reasons).map((reason) => (
                <Button key={reason} type="button" variant="ghost" size="sm" onClick={() => void explain(reason)} className={cn(touch, "h-auto min-h-7 max-w-full shrink py-1 text-left whitespace-normal hover:bg-card hover:shadow-xs dark:hover:bg-foreground/12")}>{reason}</Button>
              ))}
              <Input
                value={other}
                aria-label={t.other}
                placeholder={t.other}
                enterKeyHint="send"
                onChange={(event) => setOther(event.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter" && !event.nativeEvent.isComposing && !event.repeat) { event.preventDefault(); void explain(other) } }}
                className={cn(touch, "h-7 w-32 flex-1 border-0 bg-card shadow-xs ring-foreground/8 dark:bg-foreground/12")}
              />
              {other.trim() && <Button type="button" size="icon-sm" aria-label={t.send} onClick={() => void explain(other)} className={touch}><CornerDownLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>}
            </div>
          )}
          {note === "thanks" && (
            <span aria-hidden className="flex min-h-7 items-center gap-1.5 text-xs text-muted-foreground">
              <Tick draw className="size-3.5 text-success" />
              {t.thanks}
            </span>
          )}
          {problem && <span aria-hidden className="flex min-h-7 items-center gap-1.5 text-xs text-destructive"><CircleAlertIcon className="size-3.5 shrink-0" />{problem}</span>}
          <LiveRegion message={status} />
        </div>
      </TooltipProvider>
    </DirectionProvider>
  )
}
```
