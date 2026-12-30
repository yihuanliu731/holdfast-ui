# Command menu (`command-menu`)

Press ⌘K, type a few letters, press Enter. The list closes in on what matches, commands can open a page of their own, and one that takes a moment shows its work in its row.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/command-menu
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/command-menu
```

## Use

```tsx
import { CommandMenu } from "@/components/holdfast-ui/command-menu"

<CommandMenu
  commands={[
    { id: "new", label: "New document", group: "Create", shortcut: "mod+n", onSelect: createDocument },
    { id: "switch", label: "Switch project…", page: { title: "Switch project", commands: projects } },
  ]}
/>
```

## When to use it

- An app with more actions than fit into its menus, used every day by the same people.
- Jumping to a project, a person or a page by name.
- `CommandPanel` is the same thing inside a page, without the popup.

## When to use something else

- As the only way to do something. Every command needs a visible place as well.
- Choosing a value for a form. Use `search-select`.

## Props

### CommandMenu

| Name | Type | Default | What it does |
|---|---|---|---|
| `commands` | `Command[]` |  | `{ id, label, icon, detail, group, keywords, shortcut, disabled, page, onSelect }`. With `page` a command goes one level deeper; when `onSelect` returns a promise, or anything else that can be awaited, its row shows the work. |
| `onSearch` | `(query, signal) => Promise<Command[]>` |  | Asks your server as well. What it finds stands below the commands. Pass `signal` on to `fetch`. |
| `fallback` | `(query: string) => Command[]` |  | Offered when nothing matches, for example “Create ‘…’”. |
| `placeholder` | `string` |  | The words in the empty box. |
| `recent` | `string[]` |  | Ids of the commands used lately, newest first. The first three stand on top. |
| `onRecentChange` | `(ids: string[]) => void` |  | Keep them somewhere if they should survive a reload. |
| `labels` | `Partial<typeof commandMenuLabels.en>` |  | Replace the built-in texts. |
| `className` | `string` |  | For the outer element. |
| `hotkey` | `string \| false` | `"mod+k"` | Opens and closes it from anywhere on the page. `mod` is ⌘ on a Mac and Ctrl elsewhere. An editor that uses the key itself keeps it, and of several menus with one key only one opens. `false` switches it off. |
| `trigger` | `ReactElement` |  | The element that opens it. Focus returns to it on close. |
| `open` | `boolean` |  | Whether it is open, when you keep that yourself. |
| `defaultOpen` | `boolean` | `false` | Open from the start. |
| `onOpenChange` | `(open: boolean) => void` |  | It opened or closed. |

### CommandPanel

| Name | Type | Default | What it does |
|---|---|---|---|
| `commands` | `Command[]` |  | `{ id, label, icon, detail, group, keywords, shortcut, disabled, page, onSelect }`. With `page` a command goes one level deeper; when `onSelect` returns a promise, or anything else that can be awaited, its row shows the work. |
| `onSearch` | `(query, signal) => Promise<Command[]>` |  | Asks your server as well. What it finds stands below the commands. Pass `signal` on to `fetch`. |
| `fallback` | `(query: string) => Command[]` |  | Offered when nothing matches, for example “Create ‘…’”. |
| `placeholder` | `string` |  | The words in the empty box. |
| `recent` | `string[]` |  | Ids of the commands used lately, newest first. The first three stand on top. |
| `onRecentChange` | `(ids: string[]) => void` |  | Keep them somewhere if they should survive a reload. |
| `labels` | `Partial<typeof commandMenuLabels.en>` |  | Replace the built-in texts. |
| `className` | `string` |  | For the outer element. |
| `onDone` | `() => void` |  | A command has done its work. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ⌘K / Ctrl K | Opens and closes it. |
| ↑ ↓ | To the next or previous command, around the ends. |
| Enter | Runs the command, or opens its page. |
| Backspace | In an empty box: one level back. |
| Escape | One level back, then closes. |

## Reduced motion

The highlight, the rows, the height and the pages change at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `dialog`
- shadcn/ui `input`
- shadcn/ui `kbd`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ChevronRightIcon, CircleAlertIcon, SearchIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Arc, byKeys, Glide, Roll, still, Tick, useFlow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, motion } from "@/lib/holdfast-ui/motion"
import { useLatestRequest } from "@/lib/holdfast-ui/use-latest-request"
import { useVisualViewport } from "@/lib/holdfast-ui/use-visual-viewport"

export const commandMenuLabels = {
  en: {
    title: "Commands", placeholder: "Search commands…", recent: "Used lately", other: "Commands", results: "Results",
    count: (n: number) => (n === 1 ? "1 result" : `${n} results`), nothing: (query: string) => `Nothing called “${query}”`, hint: "Try another word, or clear the box to see everything.", none: "Nothing here yet",
    searching: "Searching…", searchFailed: "The search failed. Try again", running: "Working…", done: "Done", failed: "That did not work", retry: "Press Enter to try again",
    choose: "Choose", enter: "Open", run: "Run", back: "Back", leave: (page: string) => `Leave ${page}`,
  },
  zh: {
    title: "命令", placeholder: "搜索命令…", recent: "最近用过", other: "命令", results: "搜索结果",
    count: (n: number) => `${n} 项`, nothing: (query: string) => `没有「${query}」`, hint: "换个词，或者清空输入框看全部。", none: "这里还没有内容",
    searching: "正在查找…", searchFailed: "查找失败，重试", running: "处理中…", done: "完成", failed: "没成功", retry: "按回车重试",
    choose: "选择", enter: "进入", run: "执行", back: "返回", leave: (page: string) => `退出「${page}」`,
  },
}

export interface Command {
  id: string
  label: string
  icon?: React.ReactNode
  /** Quiet words after the name. */
  detail?: string
  /** Commands with the same group stand together under this heading. */
  group?: string
  /** Other words people may type for it. */
  keywords?: string[]
  /** Only shown, for example `mod+shift+p`. `mod` is ⌘ on a Mac and Ctrl elsewhere. */
  shortcut?: string
  disabled?: boolean
  /** Goes one level deeper instead of doing something. */
  page?: CommandPage
  /** May return a promise, or anything else that can be awaited: the row shows the work, and stays when it fails. Return `false` to keep the menu open. */
  onSelect?: () => unknown
}
export interface CommandPage {
  title: string
  placeholder?: string
  commands?: Command[]
  /** Asks your server. What it finds stands below the commands of this page. */
  onSearch?: (query: string, signal: AbortSignal) => Promise<Command[]>
}

export interface CommandPanelProps extends Omit<CommandPage, "title" | "commands"> {
  commands: Command[]
  /** Offered when nothing matches, for example “Create ‘…’”. */
  fallback?: (query: string) => Command[]
  /** Ids of the commands used lately, newest first. Keep them somewhere if they should survive a reload. */
  recent?: string[]
  onRecentChange?: (ids: string[]) => void
  /** A command has done its work. */
  onDone?: () => void
  labels?: Partial<(typeof commandMenuLabels)["en"]>
  className?: string
}

export interface CommandMenuProps extends Omit<CommandPanelProps, "onDone"> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Opens and closes it from anywhere on the page, unless something there has already used the key. `false` switches that off. */
  hotkey?: string | false
  /** The element that opens it. Focus returns to it on close. */
  trigger?: React.ReactElement<Record<string, unknown>>
}

const never = () => () => {}
const isMac = () => /mac|iphone|ipad/i.test(navigator.platform)
const signs: Record<string, [string, string]> = { mod: ["⌘", "Ctrl"], shift: ["⇧", "Shift"], alt: ["⌥", "Alt"], ctrl: ["⌃", "Ctrl"], enter: ["↵", "↵"] }
const cap = "bg-card shadow-xs ring-1 ring-foreground/8 dark:bg-foreground/8"

/** `mod+shift+p` as key caps, the way this computer writes them. */
function Keys({ keys }: { keys: string }) {
  const mac = React.useSyncExternalStore(never, isMac, () => false)
  return <KbdGroup aria-hidden className="shrink-0">{keys.split(/[+ ]/).map((key) => <Kbd key={key} className={cap}>{signs[key]?.[mac ? 0 : 1] ?? key.toUpperCase()}</Kbd>)}</KbdGroup>
}

type Row = Command & { marks?: [number, number][]; score: number; stale?: boolean }

/** Every word has to be found somewhere: best at the start of the name, then in it, then in its other words. */
function match(command: Command, words: string[]): Row | undefined {
  const label = command.label.toLocaleLowerCase(), marks: [number, number][] = []
  let score = 0
  for (const word of words) {
    const start = label.startsWith(word) ? 0 : label.indexOf(` ${word}`) + 1 || -1, at = start < 0 ? label.indexOf(word) : start
    if (at >= 0) marks.push([at, at + word.length])
    else if (![command.group, command.detail, ...(command.keywords ?? [])].some((text) => text?.toLocaleLowerCase().includes(word))) return
    score += at === 0 ? 4 : start > 0 ? 3 : at > 0 ? 2 : 1
  }
  return { ...command, marks, score }
}

/** What was typed keeps its full strength, the rest steps back. */
function Marked({ label, marks }: { label: string; marks?: [number, number][] }) {
  if (!marks) return label
  const hit = (i: number) => marks.some(([a, b]) => i >= a && i < b)
  const parts: string[] = []
  for (let i = 0; i < label.length; i++) {
    if (i && hit(i) === hit(i - 1)) parts[parts.length - 1] += label[i]!
    else parts.push(label[i]!)
  }
  return <span className="text-muted-foreground">{parts.map((part, i) => ((i % 2 === 0) === hit(0) ? <b key={i} className="font-semibold text-foreground">{part}</b> : part))}</span>
}

/**
 * After every change the rows that stay travel to their new place, in the same time as the
 * highlight. Only what is in a row moves: the row itself stands still, so the highlight can measure it.
 */
function useTravel(list: React.RefObject<HTMLElement | null>, page: string) {
  const before = React.useRef<{ page: string; tops: Map<string, number> }>(null)
  React.useLayoutEffect(() => {
    const tops = new Map<string, number>(), old = before.current
    for (const row of list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? []) {
      const key = row.dataset.row!, was = old?.tops.get(key), inner = row.firstElementChild as HTMLElement
      tops.set(key, row.offsetTop)
      if (old?.page !== page || was === row.offsetTop || still()) continue
      const under = parseFloat(getComputedStyle(inner).translate.split(" ")[1] ?? "0")
      for (const animation of inner.getAnimations()) animation.cancel()
      if (was === undefined) inner.animate([{ opacity: 0 }, { opacity: 1 }], { duration: byKeys() ? 90 : 180, easing: "ease-out" })
      else if (!byKeys()) inner.animate([{ translate: `0 ${was - row.offsetTop + under}px` }, { translate: "0 0" }], { duration: 200, easing: ease.glide })
    }
    before.current = { page, tops }
  })
}

function Panel({ commands, onSearch, fallback, placeholder, recent, onRecentChange, onDone, labels, className, inMenu = false }: CommandPanelProps & { inMenu?: boolean }) {
  const t = useLabels(commandMenuLabels, labels), id = React.useId()
  const [query, setQuery] = React.useState("")
  const [composing, setComposing] = React.useState(false)
  const [term, setTerm] = React.useState("")
  const [path, setPath] = React.useState<{ id: string; page: CommandPage }[]>([])
  const [active, setActive] = React.useState<string>()
  const [work, setWork] = React.useState<{ id: string; status: "running" | "done" | "failed"; message?: string }>()
  const [found, setFound] = React.useState<{ page: string; term: string; commands: Command[]; failed?: boolean }>()
  // The order in which it opened: what is used now moves up the next time.
  const [lately, setLately] = React.useState(recent ?? [])
  const [kept, setKept] = React.useState("")
  const { run: ask, cancel } = useLatestRequest()
  const input = React.useRef<HTMLInputElement>(null)
  const head = React.useRef<HTMLDivElement>(null)
  const view = React.useRef<HTMLDivElement>(null)
  const turned = React.useRef<{ copy: HTMLElement; deeper: boolean; top: number }>(null)
  const used = React.useRef(lately)
  const busy = React.useRef(false)
  const gone = React.useRef(false)
  React.useEffect(() => { gone.current = false; return () => { gone.current = true } }, [])

  // The commands may have been made anew since a page was opened: take the current ones.
  const levels = path.reduce<CommandPage[]>((all, step) => [...all, all.at(-1)!.commands?.find((c) => c.id === step.id)?.page ?? step.page], [{ title: t.title, commands, onSearch, placeholder }])
  const level = levels.at(-1)!, pages = path.map((step, i) => ({ id: step.id, title: levels[i + 1]!.title }))
  const here = pages.map((page) => page.id).join("/"), search = level.onSearch

  const wanted = !!search && (term !== "" || !level.commands), answer = found?.page === here ? found : undefined
  const loading = wanted && answer?.term !== term
  const asking = React.useRef(search)
  React.useLayoutEffect(() => { asking.current = search })
  React.useEffect(() => {
    if (!loading) return
    const timer = setTimeout(async () => {
      try {
        const result = await ask((signal) => asking.current!(term, signal))
        if (result) setFound({ page: here, term, commands: result.value })
      } catch { setFound({ page: here, term, commands: [], failed: true }) }
    }, term ? 180 : 0)
    return () => { clearTimeout(timer); cancel() }
  }, [loading, here, term, ask, cancel])

  const build = (term: string, stale: boolean) => {
    const words = term.toLocaleLowerCase().split(/\s+/).filter(Boolean)
    const local = (level.commands ?? []).flatMap((c): Row | Row[] => (words.length ? match(c, words) ?? [] : { ...c, score: 0 }))
    const first = !words.length && !here ? lately.flatMap((key) => local.find((c) => c.id === key) ?? []).slice(0, 3) : []
    const remote = (wanted ? answer?.commands ?? [] : []).filter((c) => !local.some((own) => own.id === c.id)).map((c): Row => ({ ...c, marks: words.length ? match(c, words)?.marks ?? [] : undefined, score: 0, stale: loading }))
    const groups = new Map<string, Row[]>()
    for (const row of local) if (!first.includes(row)) groups.set(row.group ?? "", [...(groups.get(row.group ?? "") ?? []), row])
    const sections = [...groups].map(([name, rows]) => ({ name: name || (groups.size > 1 || first.length ? t.other : ""), rows: words.length ? [...rows].sort((a, b) => b.score - a.score) : rows }))
    if (words.length) sections.sort((a, b) => b.rows[0]!.score - a.rows[0]!.score)
    if (first.length) sections.unshift({ name: t.recent, rows: first })
    if (remote.length) sections.push({ name: sections.length ? t.results : "", rows: remote })
    return stale ? sections.map((section) => ({ ...section, rows: section.rows.map((row) => ({ ...row, stale })) })) : sections
  }
  let sections = build(term, false)
  // Nothing yet, but somebody is still looking: what was there stays, only quieter.
  if (sections.length && kept !== term) setKept(term)
  if (!sections.length && loading) sections = build(kept, true)
  if (answer?.failed && !loading) sections.push({ name: "", rows: [{ id: "\0again", label: t.searchFailed, icon: <CircleAlertIcon className="text-destructive" />, score: 0, onSelect: () => { setFound(undefined); return false } }] })
  const empty = !sections.length && !loading
  if (empty && term && fallback) sections.push({ name: t.nothing(term), rows: fallback(term).map((c) => ({ ...c, score: 0 })) })
  const rows = sections.flatMap((section) => section.rows), can = rows.filter((row) => !row.disabled && !row.stale)
  const current = can.find((row) => row.id === active) ?? can[0]

  useFlow(head)
  useTravel(view, here)

  // A page pushes the other away. The old one is only a picture by now.
  React.useLayoutEffect(() => {
    const turn = turned.current, element = view.current
    turned.current = null
    if (!turn || !element || byKeys()) return
    const { copy, deeper } = turn, wide = element.offsetWidth
    Object.assign(copy.style, { position: "absolute", inset: `${-turn.top}px 0 auto`, zIndex: deeper ? "0" : "2" })
    element.parentElement!.append(copy)
    const away = [{ translate: "0 0", opacity: 1 }, { translate: "-30% 0", opacity: 0 }], over = [{ translate: `${wide}px 0` }, { translate: "0 0" }]
    element.animate(deeper ? over : [...away].reverse(), { duration: 340, easing: ease.glide })
    copy.animate(deeper ? away : [...over].reverse(), { duration: 340, easing: ease.glide }).finished.catch(() => {}).then(() => copy.remove())
  }, [here])

  const reset = (next: typeof path) => {
    if (view.current && !still() && next.length !== path.length) {
      const copy = view.current.cloneNode(true) as HTMLElement
      for (const element of [copy, ...copy.querySelectorAll("*")]) for (const name of ["id", "role", "aria-labelledby"]) element.removeAttribute(name)
      copy.inert = true
      turned.current = { copy, deeper: next.length > path.length, top: view.current.parentElement!.scrollTop }
    }
    setPath(next)
    write("")
    // Back where it was opened from.
    if (next.length < path.length) setActive(path[next.length]!.id)
  }
  const write = (text: string) => {
    setQuery(text)
    if (!composing) setTerm(text.trim())
    setActive(undefined)
    if (work?.status === "failed") setWork(undefined)
    view.current?.parentElement?.scrollTo({ top: 0 })
  }
  const finish = () => {
    onDone?.()
    // The menu is on its way out, and should not change once more while it goes.
    if (inMenu) return
    setWork(undefined)
    setLately(used.current)
    reset([])
  }
  const run = async (row: Row | undefined) => {
    if (!row || row.disabled || row.stale || busy.current) return
    setActive(row.id)
    if (!path.length && !row.id.startsWith("\0")) {
      used.current = [row.id, ...used.current.filter((key) => key !== row.id)].slice(0, 8)
      onRecentChange?.(used.current)
    }
    if (row.page) return reset([...path, { id: row.id, page: row.page }])
    // Set here and now: a second Enter may come before the row is drawn again.
    busy.current = true
    let value: unknown
    try {
      value = row.onSelect?.()
      // Not only promises: a database query has a `then` as well, and does nothing until somebody waits for it.
      if (typeof (value as PromiseLike<unknown> | null | undefined)?.then === "function") {
        setWork({ id: row.id, status: "running" })
        value = await value
        if (gone.current) return
        setWork(value === false ? undefined : { id: row.id, status: "done" })
        if (value !== false) await new Promise((done) => setTimeout(done, 600))
        if (gone.current) return
      }
    } catch (error) {
      // Closed by now: nobody would see it here, so it goes where other errors go.
      if (gone.current) return reportError(error)
      busy.current = false
      return setWork({ id: row.id, status: "failed", message: error instanceof Error ? error.message : "" })
    }
    busy.current = false
    if (value !== false) finish()
  }
  const back = () => reset(path.slice(0, -1))
  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // Enter ends a word that is being composed. It is not for us, and neither are the arrows.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key], leaves = path.length > 0 && !busy.current && (event.key === "Escape" || (event.key === "Backspace" && !query))
    if (!move && event.key !== "Enter" && !leaves) return
    event.preventDefault()
    if (leaves) { event.stopPropagation(); return back() }
    if (!move) return event.repeat ? undefined : void run(current)
    const next = can[(can.indexOf(current!) + move + can.length) % can.length]
    if (!next || busy.current) return
    setActive(next.id)
    view.current?.querySelector(`[data-row="${CSS.escape(next.id)}"]`)?.scrollIntoView({ block: "nearest" })
  }
  /** The list is as high as what is in it, and gets there in one movement. */
  const measure = React.useCallback((element: HTMLDivElement | null) => {
    view.current = element
    if (!element) return
    const box = element.parentElement!
    const more = () => { box.toggleAttribute("data-more", box.scrollTop + box.clientHeight < element.offsetHeight - 4) }
    const watch = new ResizeObserver(() => { box.style.height = `min(${element.offsetHeight}px, var(--most))`; more() })
    watch.observe(element)
    watch.observe(box)
    box.addEventListener("scroll", more, { passive: true })
    return () => { watch.disconnect(); box.removeEventListener("scroll", more) }
  }, [])
  const said = work ? { running: t.running, done: t.done, failed: `${work.message || t.failed}. ${t.retry}` }[work.status] : loading ? t.searching : term ? (rows.length && !empty ? t.count(rows.length) : t.nothing(term)) : ""

  return (
    <div data-slot="command-panel" className={cn("w-full min-w-0 text-sm", !inMenu && "rounded-xl bg-secondary p-1 ring-1 ring-foreground/8 dark:bg-background", className)}>
      <div ref={head} className="relative flex h-11 items-center gap-2.5 px-3">
        <SearchIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        {pages.map((page, i) => (
          <Button key={page.id} data-flow={page.id} variant="ghost" size="sm" aria-label={t.leave(page.title)} onClick={() => { reset(path.slice(0, i)); input.current?.focus() }} className={cn("relative max-w-32 shrink-0 rounded-md after:absolute after:-inset-1.5 pointer-coarse:min-h-8! bg-card pr-1.5 shadow-sm ring-1 ring-foreground/8 hover:bg-card dark:bg-foreground/12 dark:hover:bg-foreground/16")}>
            <span className="truncate">{page.title}</span>
            <XIcon aria-hidden className="size-3 text-muted-foreground" />
          </Button>
        ))}
        <div data-flow="input" className="min-w-0 flex-1">
          <Input
            ref={input}
            role="combobox"
            aria-expanded
            aria-autocomplete="list"
            aria-controls={`${id}list`}
            aria-activedescendant={current ? `${id}${rows.indexOf(current)}` : undefined}
            aria-label={level.placeholder ?? (pages.at(-1)?.title || t.placeholder)}
            placeholder={level.placeholder ?? t.placeholder}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => write(event.target.value)}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={(event) => { setComposing(false); setTerm(event.currentTarget.value.trim()) }}
            onKeyDown={onKeyDown}
            // holdfast-ui-ignore H12: it is always the one that has the keyboard, and the highlight below shows where
            className="h-11 border-0 bg-transparent bg-none px-0 text-base shadow-none focus-visible:ring-0 md:text-base dark:bg-transparent"
          />
        </div>
      </div>
      <div className="relative overflow-clip rounded-lg bg-card shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10">
        <span aria-hidden className={cn("absolute inset-x-0 top-0 z-10 h-px overflow-hidden bg-foreground/8 transition-opacity duration-200 motion-reduce:transition-none", !loading && "opacity-0")}>
          <span className={cn("absolute inset-y-0 w-2/5 bg-linear-to-r from-transparent via-foreground/70 to-transparent", loading && "animate-hf-sweep [--tw-translate-x:0] motion-reduce:animate-none")} />
        </span>
        <div id={`${id}list`} role="listbox" aria-label={pages.at(-1)?.title ?? t.title} aria-busy={loading || undefined} className="peer relative scroll-py-1 overflow-x-clip overflow-y-auto overscroll-contain transition-[height] duration-200 ease-hf-glide [--most:min(22rem,calc(var(--hf-height,100dvh)-11rem))] motion-reduce:transition-none">
          <div key={here} ref={measure} className="relative isolate z-1 bg-card p-1" onPointerDown={(event) => event.preventDefault()}>
            <Glide to="[data-active]" watch="data-active" className="rounded-md bg-secondary dark:bg-foreground/10" />
            {sections.map((section, s) => (
              <div key={section.name || s} role="group" aria-label={section.name || t.title}>
                {section.name && <div aria-hidden data-row={`\0${section.name}`} className={cn("px-2 pb-1 text-xs text-muted-foreground", s ? "pt-3" : "pt-2")}><span className="block truncate">{section.name}</span></div>}
                {section.rows.map((row) => <Item key={row.id} id={`${id}${rows.indexOf(row)}`} {...{ row, t }} work={work?.id === row.id ? work : undefined} dim={!!work && work.status !== "failed" && work.id !== row.id} active={row === current} onPoint={() => { if (row !== current && !busy.current) setActive(row.id) }} onRun={() => void run(row)} />)}
              </div>
            ))}
            {!rows.length && (
              <div role="option" aria-selected={false} aria-disabled className="flex min-h-24 flex-col items-center justify-center gap-1 px-6 py-5 text-center text-muted-foreground wrap-anywhere">
                {loading ? <span className={motion.shimmer}>{t.searching}</span> : <><span className="font-medium text-foreground">{term ? t.nothing(term) : t.none}</span>{term && t.hint}</>}
              </div>
            )}
          </div>
        </div>
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-linear-to-t from-card to-transparent opacity-0 transition-opacity duration-200 peer-data-more:opacity-100 motion-reduce:transition-none" />
      </div>
      <div aria-hidden className="flex h-9 items-center gap-4 px-3 text-xs text-muted-foreground pointer-coarse:hidden">
        <span className="flex items-center gap-1.5"><KbdGroup><Kbd className={cap}>↑</Kbd><Kbd className={cap}>↓</Kbd></KbdGroup>{t.choose}</span>
        <span className="flex items-center gap-1.5"><Kbd className={cap}>↵</Kbd>{current?.page ? t.enter : t.run}</span>
        {path.length > 0 && <span className="flex animate-hf-rise items-center gap-1.5 motion-reduce:animate-none"><Kbd className={cap}>⌫</Kbd>{t.back}</span>}
        {term && !empty && !loading && <span className="ml-auto tabular-nums"><Roll text={t.count(rows.length)} /></span>}
      </div>
      <LiveRegion message={said} />
    </div>
  )
}

function Item({ row, id, work, dim, active, onPoint, onRun, t }: { row: Row; id: string; work?: { status: string; message?: string }; dim: boolean; active: boolean; onPoint: () => void; onRun: () => void; t: (typeof commandMenuLabels)["en"] }) {
  const status = work?.status
  const act = { onPointerMove: onPoint, onClick: onRun }
  return (
    <div id={id} role="option" aria-selected={active} aria-disabled={row.disabled || row.stale || undefined} data-row={row.id} data-active={active || undefined} {...act} className={cn("group/item cursor-default rounded-md transition-opacity duration-150 select-none motion-reduce:transition-none", (row.disabled || row.stale || dim) && "opacity-50")}>
      <div className="flex min-h-9 items-center gap-2.5 px-2 py-1.5 pointer-coarse:min-h-11">
        {(row.icon || work) && (
          <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors duration-150 group-data-active/item:text-foreground motion-reduce:transition-none [&_svg]:size-4", status === "done" && "text-success group-data-active/item:text-success", status === "failed" && "text-destructive group-data-active/item:text-destructive")}>
            {status === "running" ? <Arc /> : status === "done" ? <Tick draw /> : status === "failed" ? <CircleAlertIcon /> : row.icon}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 wrap-anywhere">
          <span className={cn("min-w-0", status === "running" && motion.shimmer)}><Marked label={row.label} marks={row.marks} /></span>
          {status === "failed" ? <span className="text-xs text-destructive">{work?.message || t.failed}</span> : row.detail && <span className="min-w-0 truncate text-xs text-muted-foreground">{row.detail}</span>}
        </span>
        {work ? <span className="shrink-0 text-xs text-muted-foreground">{status === "running" ? t.running : status === "done" ? t.done : t.retry}</span>
          : row.page ? <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground transition-[translate] duration-200 ease-hf-glide group-data-active/item:translate-x-0.5 motion-reduce:transition-none" />
          : row.shortcut && <Keys keys={row.shortcut} />}
      </div>
    </div>
  )
}

interface Listener { open: boolean; means: (event: KeyboardEvent) => boolean }
/** Every menu on the page that listens for a key. */
const listening = new Set<Listener>()

/** The same thing in the page itself, always open. */
export function CommandPanel(props: CommandPanelProps) {
  return <Panel {...props} />
}

export function CommandMenu({ open: controlled, defaultOpen = false, onOpenChange, hotkey = "mod+k", trigger, recent, onRecentChange, labels, className, ...panel }: CommandMenuProps) {
  const t = useLabels(commandMenuLabels, labels)
  const [own, setOwn] = React.useState(defaultOpen)
  const [lately, setLately] = React.useState<string[]>([])
  const open = controlled ?? own, area = useVisualViewport(open)
  const change = (next: boolean) => { setOwn(next); onOpenChange?.(next) }
  const toggle = React.useEffectEvent(() => change(!open))
  const self = React.useRef<Listener>({ open, means: () => false })
  React.useLayoutEffect(() => { self.current.open = open })
  // As soon as it is there, not a moment later: the first thing somebody does on a page may be this key.
  React.useLayoutEffect(() => {
    if (!hotkey) return
    const me = self.current, parts = hotkey.toLowerCase().split("+"), key = parts.at(-1)!
    me.means = (event) => {
      const mac = isMac(), mod = parts.includes("mod")
      return (event.key.toLowerCase() === key || event.code === `Key${key.toUpperCase()}`) && event.metaKey === (mod && mac) && event.ctrlKey === ((mod && !mac) || parts.includes("ctrl")) && event.shiftKey === parts.includes("shift") && event.altKey === parts.includes("alt")
    }
    const listen = (event: KeyboardEvent) => {
      // Already used: by an editor that makes a link of it, or by another menu on this page.
      if (event.defaultPrevented || event.repeat || event.isComposing || !me.means(event)) return
      // Several with the same key: the open one is closed, and otherwise the first one opens.
      if (!me.open && [...listening].some((one) => one.open && one.means(event))) return
      event.preventDefault()
      toggle()
    }
    listening.add(me)
    window.addEventListener("keydown", listen)
    return () => { listening.delete(me); window.removeEventListener("keydown", listen) }
  }, [hotkey])
  return (
    <Dialog open={open} onOpenChange={change}>
      {trigger && <DialogTrigger render={trigger} />}
      {/* It hangs from the top: a list that gets shorter must not pull the box you type in down. */}
      <DialogContent showCloseButton={false} style={{ ...(area && { "--hf-height": `${area.height}px` }) } as React.CSSProperties} className={cn("top-[max(0.75rem,12dvh)] max-w-[calc(100%-1.5rem)] translate-y-0 gap-0 bg-secondary p-1 ring-foreground/8 pointer-coarse:top-3 sm:max-w-xl dark:bg-background dark:ring-foreground/12", motion.dialog, className)}>
        <DialogTitle className="sr-only">{t.title}</DialogTitle>
        <Panel {...panel} inMenu labels={labels} recent={recent ?? lately} onRecentChange={(ids) => { setLately(ids); onRecentChange?.(ids) }} onDone={() => change(false)} />
      </DialogContent>
    </Dialog>
  )
}
```
