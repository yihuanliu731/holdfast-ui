# Prompt box (`prompt-box`)

A message box for AI products. What you wrote leaves upwards, the arrow turns into a stop button, and a message that fails comes back exactly as it was.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/prompt-box
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/prompt-box
```

## Use

```tsx
import { PromptBox } from "@/components/holdfast-ui/prompt-box"

<PromptBox
  busy={answering}
  onUpload={(file) => api.upload(file)}
  onSend={({ text, attachments }) => api.send(text, attachments.map((one) => one.result?.id))}
  onStop={() => api.stop()}
  commands={[{ value: "summarize", hint: "The main points" }]}
  mentions={files.map((file) => ({ value: file.name }))}
/>
```

## When to use it

- Conversations with a model: questions, instructions, files to look at.
- Any message with commands or mentions in it.

## When to use something else

- One field of a form. Use `form-row` with a textarea.
- Only uploading files. Use `file-drop`.

## Props

### PromptBox

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` | `"Message"` | The name of the field for screen readers. |
| `onSend` | `(message: PromptMessage) => unknown` |  | `{ text, attachments, commands, mentions, model }`. Return a promise that settles when the message has arrived. Reject it and the message goes back into the box, with the error's own words. |
| `busy` | `boolean` | `false` | An answer is being written: the button stops it. |
| `onStop` | `() => void` |  | The stop button was pressed. |
| `queue` | `boolean` | `false` | Messages written during an answer wait, and are sent after it. |
| `value` | `string` |  | The text, when you keep it yourself. |
| `defaultValue` | `string` |  | The text it starts with otherwise. |
| `onValueChange` | `(value: string) => void` |  | On every change of the text. |
| `commands` | `PromptWord[]` |  | Offered after a `/`. |
| `mentions` | `PromptWord[]` |  | Offered after an `@`. |
| `models` | `PromptModel[]` |  | Models or modes to choose from. Without them there is no picker. |
| `model` | `string` |  | The chosen one, when you keep it yourself. |
| `onModelChange` | `(model: string) => void` |  | Another one was chosen. |
| `files` | `boolean` | `true` | `false` takes no files. |
| `accept` | `string` |  | File types to pick from, as in `<input accept>`. |
| `defaultAttachments` | `PromptAttachment[]` |  | What is already attached, from a saved draft for example. The address of a picture stays yours: it is never revoked in here. |
| `onUpload` | `(file, report, signal) => Promise<Result>` |  | Uploads a file as soon as it is added. Call `report` with a share from 0 to 1. What it resolves with comes back in the message as `attachment.result`; put it before `onSend`, and its type is known there. Without it files are handed over with the message. |
| `longPaste` | `number` | `1000` | A pasted text from this length on becomes an attachment. |
| `history` | `string[]` |  | Earlier messages, oldest first. Without it the box remembers its own. |
| `maxRows` | `number` | `8` | How many rows it grows to before it scrolls. |
| `placeholder` | `string` |  | Shown while it is empty. |
| `disabled` | `boolean` | `false` | Nothing can be written, attached or removed. |
| `labels` | `Partial<typeof promptBoxLabels.en>` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter | Sends. In an input method it only ends the word. |
| Shift + Enter | A new line. |
| / @ | Offers commands and mentions. Arrow keys choose, Enter or Tab inserts, Escape closes. |
| ↑ ↓ | With the caret at the very beginning: earlier messages, and back. |
| Backspace | Behind a command or a mention: removes all of it. |

## Reduced motion

The text is gone at once, the box closes without gliding, and the arc stands still.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `dropdown-menu`
- shadcn/ui `textarea`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { Popover } from "@base-ui/react/popover"
import { ArrowUpIcon, ChevronDownIcon, CircleAlertIcon, CornerDownRightIcon, ListPlusIcon, PaperclipIcon, PlusIcon, RotateCwIcon, TextCursorInputIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { Glide, Roll, still, useFlow } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, motion, touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

export const promptBoxLabels = {
  en: {
    message: "Message", placeholder: "Ask anything", send: "Send", stop: "Stop", queue: "Send next", attach: "Attach files", model: "Model", drop: "Drop to attach",
    pasted: "Pasted text", characters: (n: string) => `${n} characters`, unpack: (name: string) => `Put ${name} back into the message`, remove: (name: string) => `Remove ${name}`,
    uploading: (name: string) => `Uploading ${name}`, uploadFailed: "Upload failed", retry: (name: string) => `Upload ${name} again`, wait: "The files are still on their way.", filesFailed: "A file did not upload. Try it again or remove it.",
    failed: (why: string) => `Not sent. ${why}`, back: "Your message is back in the box.", waiting: "Sent when this answer is done", takeBack: (text: string) => `Edit: ${text}`,
    found: (n: number) => `${n} ${n === 1 ? "suggestion" : "suggestions"}. Arrow keys choose, Enter inserts.`, commands: "Commands", mentions: "Mentions",
  },
  zh: {
    message: "消息", placeholder: "想问什么都可以", send: "发送", stop: "停止", queue: "排队发送", attach: "添加附件", model: "模型", drop: "松手就加上",
    pasted: "粘贴的文字", characters: (n: string) => `${n} 字`, unpack: (name: string) => `把${name}放回正文`, remove: (name: string) => `移除 ${name}`,
    uploading: (name: string) => `正在上传 ${name}`, uploadFailed: "上传失败", retry: (name: string) => `重新上传 ${name}`, wait: "附件还没传完。", filesFailed: "有附件没传上去，重试或移除它。",
    failed: (why: string) => `没有发出去。${why}`, back: "内容已放回输入框。", waiting: "这次答完就发", takeBack: (text: string) => `改一改：${text}`,
    found: (n: number) => `${n} 个可选，上下键选择，回车插入。`, commands: "命令", mentions: "引用",
  },
}

export interface PromptWord {
  /** What stands in the message after the `/` or the `@`. */
  value: string
  /** A few quiet words beside it in the list. */
  hint?: string
  icon?: React.ReactNode
}

export interface PromptModel { value: string; label: string; hint?: string }

export interface PromptAttachment<Result = unknown> {
  id: string
  name: string
  /** What was picked, dropped or pasted as a file. */
  file?: File
  /** A long text that was pasted. */
  text?: string
  /** A small picture of it. */
  url?: string
  /** What `onUpload` gave back, for example the id your server knows it by. */
  result?: Result
}

export interface PromptMessage<Result = unknown> {
  text: string
  attachments: PromptAttachment<Result>[]
  /** The `value` of every command and mention that is in the text. */
  commands: string[]
  mentions: string[]
  model?: string
}

/** `Result` is what `onUpload` resolves with. It is worked out from there, when `onUpload` stands before `onSend`. */
export interface PromptBoxProps<Result = unknown> extends Omit<React.ComponentProps<"form">, "onSubmit" | "defaultValue" | "onChange"> {
  /** The name of the field for screen readers. "Message" when it is left out. */
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Return a promise that settles when the message has arrived. Reject it and the message goes back into the box, with the error's own words. */
  onSend: (message: PromptMessage<Result>) => unknown
  /** An answer is being written: the button stops it. */
  busy?: boolean
  onStop?: () => void
  /** Messages written during an answer wait, and are sent after it. */
  queue?: boolean
  commands?: PromptWord[]
  mentions?: PromptWord[]
  models?: PromptModel[]
  model?: string
  onModelChange?: (model: string) => void
  /** Uploads a file as soon as it is added. What it resolves with is in the message as `result`. Without it files are handed over with the message. */
  onUpload?: (file: File, report: (share: number) => void, signal: AbortSignal) => PromiseLike<Result>
  /** File types to pick from, as in `<input accept>`. */
  accept?: string
  /** `false` takes no files. */
  files?: boolean
  /** What is already attached, from a saved draft for example. */
  defaultAttachments?: PromptAttachment<Result>[]
  /** A pasted text from this length on becomes an attachment. */
  longPaste?: number
  /** Earlier messages, oldest first. Without it the box remembers its own. */
  history?: string[]
  maxRows?: number
  placeholder?: string
  disabled?: boolean
  labels?: Partial<(typeof promptBoxLabels)["en"]>
}

interface Held<Result = unknown> extends PromptAttachment<Result> { share?: number; failed?: boolean; stop?: AbortController; /** The address of its picture was made in here, and is given back in here. */ made?: boolean }
interface Draft<Result = unknown> { text: string; held: Held<Result>[] }

const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`)
const literal = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
/** Its picture is still needed while the card shrinks away. */
const forget = (held: Held[]) => { for (const { url, made, stop } of held) { stop?.abort(); if (url && made) setTimeout(() => URL.revokeObjectURL(url), 1000) } }

export function PromptBox<Result = unknown>({ label, value: controlled, defaultValue = "", onValueChange, onSend, busy = false, onStop, queue = false, commands = [], mentions = [], models, model: chosen, onModelChange, onUpload, accept, files = true, defaultAttachments = [], longPaste = 1000, history, maxRows = 8, placeholder, disabled = false, labels, className, ...props }: PromptBoxProps<Result>) {
  const t = useLabels(promptBoxLabels, labels), locale = useLocale(), id = React.useId()
  const [own, setOwn] = React.useState(defaultValue)
  const text = controlled ?? own
  const [held, setHeld] = React.useState<Held<Result>[]>(defaultAttachments)
  const [waiting, setWaiting] = React.useState<(Draft<Result> & { id: number })[]>([])
  const [sending, setSending] = React.useState(false)
  const [error, setError] = React.useState("")
  const [over, setOver] = React.useState(false)
  const [ownModel, setOwnModel] = React.useState<string>()
  // The models may come later than the box, and others may take their place. Until somebody chooses it is the first.
  const picked = models?.find((one) => one.value === (chosen ?? ownModel)) ?? (chosen === undefined ? models?.[0] : undefined), model = chosen ?? picked?.value
  const [caret, setCaret] = React.useState<number>()
  const [closed, setClosed] = React.useState<number>()
  const [active, setActive] = React.useState(0)
  const field = React.useRef<HTMLTextAreaElement>(null), well = React.useRef<HTMLDivElement>(null), mirror = React.useRef<HTMLDivElement>(null)
  const sheet = React.useRef<HTMLDivElement>(null), content = React.useRef<HTMLDivElement>(null), picker = React.useRef<HTMLInputElement>(null), list = React.useRef<HTMLDivElement>(null)
  const latest = React.useRef<Draft<Result> & { going: boolean; caret?: { at: number; text: string }; count: number }>({ text, held, going: false, count: 0 })
  const past = React.useRef<{ sent: string[]; back: number; draft: string }>({ sent: [], back: 0, draft: "" })
  const working = busy || sending
  const empty = !text.trim() && !held.length

  const [, answer] = React.useReducer((n: number) => n + 1, 0)
  const change = (next: string, caretAt?: number) => {
    latest.current.text = next
    latest.current.caret = caretAt === undefined ? undefined : { at: caretAt, text: next }
    setOwn(next)
    onValueChange?.(next)
    // Drawn again in any case, also when the parent leaves everything as it was.
    answer()
  }
  const keep = (next: (held: Held<Result>[]) => Held<Result>[]) => {
    latest.current.held = next(latest.current.held)
    setHeld(latest.current.held)
  }

  // What lies further up or down fades out; the painted grounds scroll along with the text.
  const shade = () => {
    const box = well.current!, { scrollTop: top, scrollHeight, clientHeight } = field.current!
    box.style.setProperty("--above", `${Math.min(top, 20)}px`)
    box.style.setProperty("--below", `${Math.min(Math.max(scrollHeight - clientHeight - top, 0), 20)}px`)
    mirror.current!.style.translate = `0 ${-top}px`
  }
  // As high as what is written. The field has its height at once and is uncovered,
  // so it never scrolls for a moment while the box is still growing.
  const fit = React.useEffectEvent(() => {
    const box = well.current!, height = `${Math.min(mirror.current!.offsetHeight, parseFloat(getComputedStyle(box).maxHeight))}px`
    if (box.style.height !== height) box.style.height = field.current!.style.height = height
    shade()
  })
  React.useLayoutEffect(() => fit(), [text, maxRows])
  React.useLayoutEffect(() => {
    // What stands in the box is what counts, and what is sent. A parent may have taken less than was typed.
    latest.current.text = text
    const { caret } = latest.current
    if (caret?.text !== text) return
    field.current!.setSelectionRange(caret.at, caret.at)
    latest.current.caret = undefined
  })
  React.useLayoutEffect(() => {
    const again = new ResizeObserver(() => fit()), now = latest.current
    again.observe(mirror.current!)
    return () => { again.disconnect(); forget(now.held) }
  }, [])

  /* ---- Commands and mentions ---- */
  const known = [...commands.map((w) => `/${w.value}`), ...mentions.map((w) => `@${w.value}`)].sort((a, b) => b.length - a.length).map(literal).join("|")
  const inText = known ? [...text.matchAll(new RegExp(`(?<=^|\\s)(?:${known})(?=$|[\\s\\p{P}])`, "gu"))] : []
  const begun = caret === undefined || disabled ? null : /(?:^|\s)([/@])([^\s/@]*)$/.exec(text.slice(0, caret))
  const from = begun ? caret! - begun[2]!.length - 1 : -1
  const asked = begun?.[2]?.toLowerCase() ?? "", words = begun?.[1] === "/" ? commands : mentions
  const found = begun && closed !== from ? words.filter((w) => `${w.value} ${w.hint ?? ""}`.toLowerCase().includes(asked)).sort((a, b) => Number(b.value.toLowerCase().startsWith(asked)) - Number(a.value.toLowerCase().startsWith(asked))) : []
  const open = found.length > 0, at = Math.min(active, found.length - 1)
  // While it closes, the list still shows what it held.
  const [shown, setShown] = React.useState({ words: found, sign: "/" })
  if (open && shown.words.map((w) => w.value).join() !== found.map((w) => w.value).join()) setShown({ words: found, sign: begun![1]! })

  /** Through the browser where it can be done, so that its own undo goes on working. */
  const replace = (start: number, end: number, put: string) => {
    const input = field.current!
    input.setSelectionRange(start, end)
    if (document.activeElement !== input || !document.execCommand(put ? "insertText" : "delete", false, put)) change(text.slice(0, start) + put + text.slice(end), start + put.length)
  }
  const pick = (word: PromptWord) => {
    replace(from, caret!, `${begun![1]}${word.value} `)
    setCaret(from + word.value.length + 2)
    setActive(0)
  }
  const anchor = React.useCallback(() => ({
    getBoundingClientRect: () => {
      const walk = document.createTreeWalker(mirror.current!, NodeFilter.SHOW_TEXT), range = document.createRange()
      let node = walk.nextNode(), left = from
      while (node && left >= node.nodeValue!.length) { left -= node.nodeValue!.length; node = walk.nextNode() }
      if (!node) return mirror.current!.getBoundingClientRect()
      range.setStart(node, left)
      range.setEnd(node, left + 1)
      return range.getBoundingClientRect()
    },
  }), [from])
  React.useLayoutEffect(() => {
    const box = list.current, row = box?.querySelector<HTMLElement>("[aria-selected=true]")
    if (box && row) box.scrollTop = Math.min(Math.max(box.scrollTop, row.offsetTop + row.offsetHeight + 4 - box.clientHeight), row.offsetTop - 4)
  })

  /* ---- Attachments ---- */
  const upload = async (item: Held<Result>) => {
    if (!onUpload || !item.file) return
    const stop = new AbortController(), put = (news: Partial<Held<Result>>) => { if (!stop.signal.aborted) keep((all) => all.map((one) => (one.id === item.id ? { ...one, ...news } : one))) }
    put({ stop, share: 0, failed: false })
    try {
      const result = await onUpload(item.file, (share) => put({ share: Math.min(share, 1) }), stop.signal)
      put({ share: undefined, stop: undefined, result })
    } catch { put({ share: undefined, failed: true }) }
  }
  const add = (picked: Iterable<File>) => {
    const fresh = [...picked].map((file): Held<Result> => ({ id: `${id}${++latest.current.count}`, name: file.name, file, ...(file.type.startsWith("image/") && { url: URL.createObjectURL(file), made: true }) }))
    keep((all) => [...all, ...fresh])
    fresh.forEach((item) => void upload(item))
  }
  const remove = (item: Held<Result>) => {
    forget([item])
    keep((all) => all.filter((one) => one.id !== item.id))
    field.current?.focus()
  }
  const held_ = React.useRef<HTMLUListElement>(null), waiting_ = React.useRef<HTMLUListElement>(null)
  useFlow(held_)
  useFlow(waiting_)

  /* ---- Sending ---- */
  const deliver = async (draft: Draft<Result>) => {
    const { going } = latest.current
    if (going) return
    latest.current.going = true
    setSending(true)
    setError("")
    const names = (sign: string) => [...new Set([...draft.text.matchAll(new RegExp(`(?<=^|\\s)(?:${known || "$^"})(?=$|[\\s\\p{P}])`, "gu"))].map((m) => m[0]).filter((m) => m.startsWith(sign)).map((m) => m.slice(1)))]
    past.current = { sent: [...past.current.sent, draft.text].filter(Boolean), back: 0, draft: "" }
    try {
      await onSend({ text: draft.text.trim(), attachments: draft.held.map(({ id, name, file, text, result }) => ({ id, name, file, text, result })), commands: names("/"), mentions: names("@"), model })
      forget(draft.held)
    } catch (why) {
      // Exactly as it was. What has been written since then follows below it.
      const now = latest.current.text
      change(now.trim() ? `${draft.text}\n\n${now}` : draft.text, draft.text.length)
      keep((all) => [...draft.held, ...all])
      past.current.sent.pop()
      setError(`${t.failed(why instanceof Error ? why.message : "")} ${t.back}`)
      sheet.current?.querySelector("[data-leaving]")?.remove()
      if (!still()) content.current?.animate([{ translate: "0 -2rem", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 440, easing: ease.spring })
    } finally {
      latest.current.going = false
      setSending(false)
    }
  }
  /** What was written goes up and away, while the box closes behind it. */
  const lift = () => {
    if (still()) return
    const copy = content.current!.cloneNode(true) as HTMLElement
    copy.querySelector("textarea")!.remove()
    for (const element of copy.querySelectorAll("[id], [name], [aria-label]")) for (const name of ["id", "name", "aria-label"]) element.removeAttribute(name)
    copy.inert = true
    copy.ariaHidden = "true"
    copy.dataset.leaving = ""
    sheet.current!.append(copy)
    copy.animate([{ translate: "0 0", opacity: 1, filter: "blur(0)" }, { translate: "0 -3.5rem", opacity: 0, filter: "blur(3px)" }], { duration: 440, easing: ease.glide }).finished.catch(() => {}).then(() => copy.remove())
    // The empty box waits until the words are out of the way.
    field.current!.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 420 })
  }
  const send = () => {
    const now = latest.current, draft: Draft<Result> = { text: now.text, held: now.held }
    if (disabled || (!draft.text.trim() && !draft.held.length)) return
    if (draft.held.some((one) => one.share !== undefined)) return setError(t.wait)
    if (draft.held.some((one) => one.failed)) return setError(t.filesFailed)
    if ((busy || now.going) && !queue) return
    lift()
    change("")
    keep(() => [])
    setCaret(undefined)
    if (busy || now.going) setWaiting((all) => [...all, { ...draft, id: ++now.count }])
    else void deliver(draft)
  }
  const next = working || error ? undefined : waiting[0]
  const run = React.useEffectEvent((draft: Draft<Result> & { id: number }) => {
    setWaiting((all) => all.filter((one) => one.id !== draft.id))
    void deliver(draft)
  })
  React.useEffect(() => {
    if (!next) return
    const beat = setTimeout(() => run(next), 300)
    return () => clearTimeout(beat)
  }, [next])

  const browse = (by: 1 | -1) => {
    const { sent, back, draft } = past.current, all = history ?? sent, to = back + by
    if (to < 0 || to > all.length) return false
    past.current = { sent, back: to, draft: back ? draft : text }
    change(to ? all.at(-to)! : past.current.draft, 0)
    if (!still()) field.current!.animate([{ opacity: 0, translate: `0 ${by * -6}px` }, { opacity: 1, translate: "0 0" }], { duration: 180, easing: ease.glide })
    return true
  }
  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter that ends a word in an input method is not a message. Safari only tells by the code.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    const { selectionStart: start, selectionEnd: end } = event.currentTarget, plain = !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0
    if (open && plain) {
      if (step) setActive((at + step + found.length) % found.length)
      else if (event.key === "Enter" || event.key === "Tab") pick(found[at]!)
      else if (event.key === "Escape") setClosed(from)
      else return
      event.stopPropagation()
      return event.preventDefault()
    }
    if (event.key === "Enter" && plain) {
      event.preventDefault()
      if (!event.repeat) send()
    } else if (step && plain && start === 0 && end === 0) {
      if (browse(step === 1 ? -1 : 1)) event.preventDefault()
    } else if (event.key === "Backspace" && plain && start === end) {
      // A command or a mention is one thing, and goes as one.
      const mark = inText.find((m) => m.index + m[0].length === start)
      if (mark) { event.preventDefault(); replace(mark.index, start, "") }
    }
  }

  const pieces: React.ReactNode[] = []
  let done = 0
  for (const mark of inText) {
    pieces.push(text.slice(done, mark.index), <mark key={mark.index} className="-mx-px rounded-sm bg-foreground/9 box-decoration-clone px-px text-inherit dark:bg-foreground/16">{mark[0]}</mark>)
    done = mark.index + mark[0].length
  }
  const type = "px-3 py-3 text-base leading-6 md:text-sm md:leading-6 pointer-coarse:text-base pointer-coarse:leading-6"
  const inactive = !working && empty

  return (
    <form
      data-slot="prompt-box"
      data-busy={working || undefined}
      {...props}
      onSubmit={(event) => { event.preventDefault(); send(); field.current?.focus() }}
      onDragOver={(event) => {
        props.onDragOver?.(event)
        if (!files || disabled || !event.dataTransfer.types.includes("Files")) return
        event.preventDefault()
        event.dataTransfer.dropEffect = "copy"
        setOver(true)
      }}
      onDragLeave={(event) => { props.onDragLeave?.(event); if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false) }}
      onDrop={(event) => {
        props.onDrop?.(event)
        if (!over) return
        event.preventDefault()
        setOver(false)
        add(event.dataTransfer.files)
        field.current?.focus()
      }}
      className={cn(surface.tray, "relative w-full min-w-0 rounded-xl text-sm ring-1", disabled && "opacity-60", className)}
    >
      {/* What waits for its turn lies on the tray, above the sheet. */}
      <div className={cn("grid transition-[grid-template-rows] duration-300 ease-hf-glide motion-reduce:transition-none", waiting.length ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <ul ref={waiting_} aria-label={t.waiting} className="relative min-h-0 min-w-0 overflow-hidden px-2">
          {waiting.map((one, i) => (
            <li key={one.id} data-flow={one.id} className="flex h-8 min-w-0 items-center gap-2 pointer-coarse:h-11">
              <CornerDownRightIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
              <Button type="button" variant="ghost" size="xs" disabled={disabled} aria-label={t.takeBack(one.text)} onClick={() => { setWaiting((all) => all.filter((other) => other !== one)); change([one.text, text].filter(Boolean).join("\n\n"), one.text.length); keep((all) => [...one.held, ...all]); field.current?.focus() }} className="mr-auto -ml-1.5 min-w-0 shrink justify-start text-foreground disabled:opacity-100">
                <span className="truncate">{one.text || one.held[0]?.name}</span>
              </Button>
              {!i && <span className="shrink-0 text-xs text-muted-foreground max-sm:hidden">{t.waiting}</span>}
              <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} aria-label={t.remove(one.text)} onClick={() => { forget(one.held); setWaiting((all) => all.filter((other) => other !== one)); field.current?.focus() }} className="text-muted-foreground disabled:opacity-100"><XIcon aria-hidden /></Button>
            </li>
          ))}
        </ul>
      </div>

      <div ref={sheet} className="relative isolate min-w-0 rounded-lg bg-card shadow-sm ring-1 ring-foreground/6 transition-shadow duration-150 has-[textarea:focus-visible]:shadow-md has-[textarea:focus-visible]:ring-foreground/20 motion-reduce:transition-none dark:ring-foreground/10 dark:has-[textarea:focus-visible]:ring-foreground/30">
        <div ref={content} className="group/content data-leaving:pointer-events-none data-leaving:absolute data-leaving:inset-x-0 data-leaving:top-0">
          <div className={cn("grid transition-[grid-template-rows] duration-300 ease-hf-glide motion-reduce:transition-none", held.length ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
            <div className="@container min-h-0 min-w-0 overflow-hidden">
              <ul ref={held_} className="relative flex max-h-36 flex-wrap gap-2 overflow-y-auto p-2 [mask-image:linear-gradient(to_top,transparent,black_0.5rem)]">
                {held.map((item) => <Attached key={item.id} {...{ item, t, locale, disabled }} onRemove={() => remove(item)} onRetry={() => { void upload(item); field.current?.focus() }} onUnpack={() => { remove(item); change([text, item.text].filter(Boolean).join("\n"), text.length) }} />)}
              </ul>
            </div>
          </div>
          <div
            ref={well}
            // As many rows as allowed, and half of one more, which says that there is more.
            style={{ maxHeight: `calc(${maxRows + 0.5} * 1.5rem + 0.75rem)` }}
            className="relative overflow-clip transition-[height] duration-200 ease-hf-glide [mask-image:linear-gradient(to_bottom,transparent,black_var(--above,0px),black_calc(100%-var(--below,0px)),transparent)] motion-reduce:transition-none"
          >
            {/* The same text once more, unseen: it gives the height, and the grounds behind commands and mentions. */}
            <div ref={mirror} aria-hidden className={cn(type, "whitespace-pre-wrap text-transparent wrap-anywhere select-none group-data-leaving/content:text-foreground")}>{pieces}{text.slice(done)}{"\u200b"}</div>
            <Textarea
              ref={field}
              rows={1}
              value={text}
              disabled={disabled}
              enterKeyHint="send"
              aria-label={label ?? props["aria-label"] ?? t.message}
              placeholder={placeholder ?? t.placeholder}
              aria-describedby={error ? `${id}error` : undefined}
              {...(known && { "aria-autocomplete": "list", "aria-haspopup": "listbox" })}
              {...(open && { "aria-controls": `${id}list`, "aria-activedescendant": `${id}${at}` })}
              onChange={(event) => { past.current.back = 0; setError(""); setActive(0); setCaret(event.target.selectionStart); if (closed !== undefined && event.target.value.length < closed + 1) setClosed(undefined); change(event.target.value) }}
              onSelect={(event) => { const { selectionStart, selectionEnd } = event.currentTarget; setCaret(selectionStart === selectionEnd ? selectionStart : undefined) }}
              onBlur={() => setCaret(undefined)}
              onScroll={shade}
              onKeyDown={onKeyDown}
              onPaste={(event) => {
                const { files: pictures } = event.clipboardData, long = event.clipboardData.getData("text/plain")
                if (files && pictures.length) { event.preventDefault(); add(pictures) }
                else if (long.length >= longPaste) { event.preventDefault(); keep((all) => [...all, { id: `${id}${++latest.current.count}`, name: t.pasted, text: long }]) }
              }}
              className={cn(type, "absolute inset-x-0 top-0 field-sizing-fixed min-h-0 resize-none [scrollbar-width:none] rounded-none border-0 bg-transparent bg-none wrap-anywhere shadow-none focus-visible:ring-0 disabled:bg-transparent disabled:opacity-100 dark:bg-transparent dark:disabled:bg-transparent")}
            />
          </div>
        </div>
        <div aria-hidden className={cn("pointer-events-none absolute inset-0 grid place-items-center rounded-lg bg-card font-medium ring-2 ring-ring/60 transition-opacity duration-150 motion-reduce:transition-none", !over && "opacity-0")}>
          <span className={cn("flex items-center gap-2 transition-[scale] duration-300 ease-hf-spring motion-reduce:transition-none", !over && "scale-90")}><PaperclipIcon className="size-4" />{t.drop}</span>
        </div>
      </div>

      <div className={cn("grid transition-[grid-template-rows] duration-300 ease-hf-glide motion-reduce:transition-none", error ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <p id={`${id}error`} role="alert" className="flex min-h-0 items-start gap-2 overflow-hidden px-3 text-destructive">
          {error && <><CircleAlertIcon aria-hidden className="mt-3 size-4 shrink-0" /><span className="min-w-0 pt-2.5 wrap-anywhere">{error}</span></>}
        </p>
      </div>
      <div className="flex min-w-0 items-center gap-1 p-1.5">
        {files && (
          <>
            <input ref={picker} type="file" multiple hidden accept={accept} onChange={(event) => { add(event.target.files ?? []); event.target.value = ""; field.current?.focus() }} />
            <Button type="button" variant="ghost" size="icon" disabled={disabled} aria-label={t.attach} onClick={() => picker.current?.click()} className={cn(touch, "text-muted-foreground")}><PlusIcon aria-hidden /></Button>
          </>
        )}
        {!!models?.length && (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button type="button" variant="ghost" disabled={disabled} aria-label={picked ? `${t.model}: ${picked.label}` : t.model} className={cn(touch, "min-w-0 shrink gap-1 px-2 font-normal text-muted-foreground")} />}>
              <span className="truncate"><Roll text={picked?.label ?? t.model} /></span><ChevronDownIcon aria-hidden className="size-3.5 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" className="w-60">
              <DropdownMenuRadioGroup value={model} onValueChange={(next: string) => { setOwnModel(next); onModelChange?.(next) }}>
                {models.map((one) => (
                  <DropdownMenuRadioItem key={one.value} value={one.value} closeOnClick className="items-start py-1.5">
                    <span className="flex min-w-0 flex-col"><span>{one.label}</span>{one.hint && <span className="text-xs text-muted-foreground">{one.hint}</span>}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <span className="flex-1" />
        {working && queue && !empty && (
          <Button type="submit" variant="ghost" className={cn(touch, "animate-hf-rise text-muted-foreground motion-reduce:animate-none")}><ListPlusIcon aria-hidden />{t.queue}</Button>
        )}
        <SendButton working={working} inactive={inactive || disabled} label={working ? t.stop : t.send} onPress={() => { if (working) onStop?.(); else { send(); field.current?.focus() } }} />
      </div>

      <Popover.Root open={open} onOpenChange={(next, { reason }) => { if (!next && reason === "outside-press") setCaret(undefined) }}>
        <Popover.Portal>
          <Popover.Positioner anchor={anchor} side="top" align="start" sideOffset={8} alignOffset={-10} collisionPadding={8} className="isolate z-50">
            <Popover.Popup
              ref={list}
              id={`${id}list`}
              role="listbox"
              aria-label={shown.sign === "/" ? t.commands : t.mentions}
              initialFocus={false}
              finalFocus={false}
              onPointerDown={(event) => event.preventDefault()}
              onMouseDown={(event) => event.preventDefault()}
              className={cn(motion.popup, "relative isolate max-h-64 w-72 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-lg bg-popover p-1 text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-hidden data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-1 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0")}
            >
              <Glide to="[aria-selected=true]" watch="aria-selected" className="rounded-md bg-accent" />
              {shown.words.map((word, i) => (
                <Button key={word.value} id={`${id}${i}`} type="button" role="option" variant="ghost" tabIndex={-1} aria-selected={i === Math.max(at, 0)} onPointerMove={() => setActive(i)} onClick={() => pick(word)} className={cn(touch, "w-full justify-start gap-2.5 rounded-md px-2 font-normal hover:bg-transparent dark:hover:bg-transparent")}>
                  <span aria-hidden className="grid size-5 shrink-0 place-items-center text-muted-foreground">{word.icon ?? shown.sign}</span>
                  <span className="max-w-3/5 shrink-0 truncate font-medium">{word.value}</span>
                  {word.hint && <span className="min-w-0 truncate text-xs text-muted-foreground">{word.hint}</span>}
                </Button>
              ))}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      <LiveRegion message={open ? t.found(found.length) : ""} />
    </form>
  )
}

/** One file: its picture fills up from below while it is on its way. */
function Attached({ item, t, locale, disabled, onRemove, onRetry, onUnpack }: { item: Held; t: (typeof promptBoxLabels)["en"]; locale: string; disabled: boolean; onRemove: () => void; onRetry: () => void; onUnpack: () => void }) {
  const busy = item.share !== undefined, kind = /\.(\w{1,4})$/.exec(item.name)?.[1] ?? "·"
  const face = item.url ? <img src={item.url} alt="" className="size-full object-cover" /> : item.text !== undefined
    // The shape of the text itself: its first lines, as long as they are.
    ? <span className="flex size-full flex-col justify-center gap-0.5 bg-card px-1.5">{item.text.split("\n").filter(Boolean).slice(0, 6).map((line, i) => <span key={i} className="h-0.5 rounded-full bg-foreground/35" style={{ width: `${Math.min(100, 24 + line.length * 1.4)}%` }} />)}</span>
    : <span className="grid size-full place-items-center bg-foreground/80 text-xs font-semibold text-background uppercase"><span className={cn(kind.length > 3 && "scale-80")}>{kind}</span></span>
  return (
    <li data-flow={item.id} className="flex h-12 w-full @md:w-52 items-center gap-2.5 rounded-md bg-muted p-1 pr-1.5 ring-1 ring-foreground/6">
      <span aria-hidden className="relative size-10 shrink-0 overflow-hidden rounded-sm ring-1 ring-foreground/10">
        <span className={cn("absolute inset-0 transition-opacity duration-200 motion-reduce:transition-none", (busy || item.failed) && "opacity-25")}>{face}</span>
        {busy && <span className="absolute inset-0 transition-[clip-path] duration-200 ease-linear motion-reduce:transition-none" style={{ clipPath: `inset(${100 - item.share! * 100}% 0 0 0)` }}>{face}</span>}
      </span>
      <span className="flex min-w-0 flex-1 flex-col leading-5">
        <span className="truncate font-medium">{item.name}</span>
        <span className={cn("truncate text-xs leading-4 text-muted-foreground tabular-nums", item.failed && "text-destructive")}>
          {item.failed ? t.uploadFailed : busy ? `${Math.round(item.share! * 100)}%` : item.text !== undefined ? t.characters(new Intl.NumberFormat(locale).format([...item.text].length)) : item.file ? size(item.file.size) : ""}
        </span>
      </span>
      {item.failed && <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} aria-label={t.retry(item.name)} onClick={onRetry} className="disabled:opacity-100"><RotateCwIcon aria-hidden /></Button>}
      {item.text !== undefined && <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} aria-label={t.unpack(item.name)} title={t.unpack(item.name)} onClick={onUnpack} className="text-muted-foreground disabled:opacity-100"><TextCursorInputIcon aria-hidden /></Button>}
      <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} aria-label={t.remove(item.name)} onClick={onRemove} className="-ml-2 text-muted-foreground disabled:opacity-100"><XIcon aria-hidden /></Button>
    </li>
  )
}

/** The arrow leaves with the message, and the square that stops the answer comes up behind it. */
function SendButton({ working, inactive, label, onPress }: { working: boolean; inactive: boolean; label: string; onPress: () => void }) {
  const arrow = React.useRef<HTMLSpanElement>(null), square = React.useRef<HTMLSpanElement>(null), was = React.useRef(working)
  React.useLayoutEffect(() => {
    if (was.current === working) return
    was.current = working
    if (still()) return
    const [goes, comes] = working ? [arrow.current!, square.current!] : [square.current!, arrow.current!]
    goes.animate([{ translate: "0 0", scale: 1, opacity: 1 }, working ? { translate: "0 -1.5rem", opacity: 0 } : { scale: 0.2, opacity: 0 }], { duration: 180, easing: "ease-in" })
    comes.animate([{ translate: "0 1.25rem", scale: 0.4, opacity: 0 }, { translate: "0 0", scale: 1, opacity: 1 }], { duration: 440, delay: 60, easing: ease.spring, fill: "backwards" })
  }, [working])
  return (
    <span className="relative flex shrink-0">
      <svg aria-hidden className={cn("pointer-events-none absolute -inset-0.75 size-[calc(100%+6px)] overflow-visible transition-[opacity,scale] duration-300 ease-hf-glide motion-reduce:transition-none", !working && "scale-85 opacity-0")}>
        <rect width="100%" height="100%" rx="12.5" className="fill-none stroke-foreground/12" strokeWidth="1.5" />
        {working && <rect width="100%" height="100%" rx="12.5" pathLength={1} className="animate-hf-draw fill-none stroke-foreground [stroke-dasharray:0.26_0.74] [animation-duration:1.5s] [animation-iteration-count:infinite] [animation-timing-function:linear] motion-reduce:animate-none" strokeWidth="1.5" strokeLinecap="round" />}
      </svg>
      <Button type="button" size="icon" data-send aria-label={label} aria-disabled={inactive && !working ? true : undefined} onClick={onPress} className={cn(touch, "relative overflow-hidden transition-colors duration-200 aria-disabled:bg-foreground/8 aria-disabled:text-muted-foreground")}>
        <span ref={arrow} aria-hidden className={cn("absolute", working && "opacity-0")}><ArrowUpIcon className="stroke-[2.5]" /></span>
        <span ref={square} aria-hidden className={cn("absolute", !working && "opacity-0")}><svg viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" rx="2.5" fill="currentColor" /></svg></span>
      </Button>
    </span>
  )
}
```
