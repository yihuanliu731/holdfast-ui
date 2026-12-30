# Search field (`search-field`)

One search field that says what it can find. Where there is no room it is an icon, and opens from there over what stands beside it. Results while typing, conditions as blocks, parts to search in, and what was searched for lately.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/search-field
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/search-field
```

## Use

```tsx
import { Button } from "@/components/ui/button"
import { SearchField } from "@/components/holdfast-ui/search-field"

<div className="flex items-center gap-2">
  <SearchField
    label="Search orders"
    placeholder="Order number, customer or city"
    scopes={[{ value: "all", label: "All orders", count: 1284 }, { value: "open", label: "To send", count: 12 }]}
    onSearch={async ({ text, tokens, scope }, signal) => {
      const found = await api.orders({ text, tokens, scope }, signal)
      if (signal.aborted) return // somebody has typed on
      setOrders(found)
      return found.length // shown in the field, and read out
    }}
    suggest={(text) => customers.filter((name) => name.includes(text)).map((name) => ({ id: name, field: "Customer", label: name }))}
    recent={recent}
    onRecentChange={setRecent}
    dock="bottom"
  />
  <Button variant="outline">Export</Button>
</div>
```

## When to use it

- Searching one list, one page or the whole product. Put it next to what it searches.
- Toolbars that get narrow: it steps back to an icon by itself.

## When to use something else

- Several filters stand beside it. `filter-bar` has a search field of its own.
- Going anywhere by keyboard. That is `command-menu`.
- Choosing one value for a form. Use `search-select`.

## Props

### SearchField

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What it searches: “Search orders”. Its name for screen readers, and for the icon it shrinks to. |
| `placeholder` | `string` |  | What it can find: “Order number, customer or city”. |
| `value` | `string` |  | The text, when you keep it yourself. |
| `defaultValue` | `string` | `""` | The text at the start. |
| `onValueChange` | `(text: string) => void` |  | With every letter, but not in the middle of composing a word. |
| `onSearch` | `({ text, tokens, scope }, signal) => unknown` |  | After a short pause, and at once with Enter or another condition. Return a promise, and the field shows the work, and what went wrong with a way to try again. A number is how many were found. The `signal` of an older search is aborted: check it before you show the result. |
| `scopes` | `{ value, label, count? }[]` | `[]` | Parts to search in, the widest first: that one is chosen at the start. They stand in a line below the field while somebody is in it. |
| `scope` | `string` |  | The chosen part, when you keep it yourself. |
| `onScopeChange` | `(scope: string) => void` |  | Another part was chosen. |
| `tokens` | `{ id, label, field? }[]` |  | The conditions in the field, when you keep them yourself. |
| `onTokensChange` | `(tokens: SearchToken[]) => void` |  | One was added or taken out. |
| `suggest` | `(text, signal) => SearchToken[] \| Promise<SearchToken[]>` |  | Conditions that fit what has been typed. Whoever picks one gets it as a block in the field. Asked with every letter. |
| `recent` | `string[]` | `[]` | What was searched for lately, the latest first. Shown while the field is empty. |
| `onRecentChange` | `(recent: string[]) => void` |  | The new list, up to eight, after Enter, or after one or all were taken out. Keep it where you like. |
| `collapse` | `"auto" \| false` | `"auto"` | `auto`: without room for a field, only its icon stands there. It needs a row that is a flex box, in which the others do not shrink. The last one in its row opens towards the start. |
| `dock` | `"bottom" \| "none"` | `"none"` | `bottom`: on a phone it stands on top of the keyboard while somebody types, and the results stay in sight above. |
| `shortcut` | `string \| null` | `"/"` | This key leads here from anywhere on the page, unless somebody is typing. `null` for none, for example for a second field on the same page. |
| `labels` | `{ clear, scopes, recent, forgetAll, offers, remove, token, held, found, failed, retry }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| / | From anywhere on the page into the field. |
| ↑ ↓ | Through the suggestions, or through what was searched for lately. The focus stays in the field. |
| Enter | Takes the marked one. Otherwise searches at once and closes the list. |
| Backspace | At the start of the text: marks the block before it, and takes it out the second time. |
| Delete | Takes the marked one out of what was searched for lately. |
| Tab, ← → | To the parts below the field, and from one to the next. |
| Escape | Clears first, then goes back to the widest part, then closes. |

## Reduced motion

The field is at once as wide as it will be, and stands at once on top of the keyboard.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `combobox`
- shadcn/ui `kbd`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { CircleAlertIcon, HistoryIcon, SearchIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Combobox, ComboboxChipsInput, ComboboxContent, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Kbd } from "@/components/ui/kbd"
import { Arc, byKeys, Glide, Roll, still, useGrow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, motion } from "@/lib/holdfast-ui/motion"
import { useLatestRequest } from "@/lib/holdfast-ui/use-latest-request"
import { useMediaQuery } from "@/lib/holdfast-ui/use-media-query"
import { useVisualViewport } from "@/lib/holdfast-ui/use-visual-viewport"

export const searchFieldLabels = {
  en: {
    clear: "Clear search", scopes: "Where to search", recent: "Searched lately", forgetAll: "Forget all of these", offers: "Narrow it down",
    remove: (token: string) => `Remove ${token}`, token: (field: string | undefined, label: string) => (field ? `${field} ${label}` : label), held: (token: string) => `${token} is marked. Backspace again removes it.`,
    found: (n: number) => (n ? `${n.toLocaleString("en-US")} found` : "Nothing found"), failed: "The search did not get through.", retry: "Try again",
  },
  zh: {
    clear: "清空搜索", scopes: "在哪里搜", recent: "最近搜过", forgetAll: "清空这些记录", offers: "加一个条件",
    remove: (token: string) => `去掉 ${token}`, token: (field: string | undefined, label: string) => (field ? `${field} ${label}` : label), held: (token: string) => `已选中 ${token}，再按一次退格去掉`,
    found: (n: number) => (n ? `${n.toLocaleString("en-US")} 条` : "没有找到"), failed: "没有连上，搜不了。", retry: "重试",
  },
}

/** A condition: "Customer: Alder Flowers". In the field it is one block. */
export interface SearchToken { id: string; label: string; field?: string }
export interface SearchScope { value: string; label: string; count?: number }
export interface SearchQuery { text: string; tokens: SearchToken[]; scope: string | undefined }

export interface SearchFieldProps extends Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "role"> {
  /** What it searches: "Search orders". Its name for screen readers, and for the button it shrinks to. */
  label: string
  /** What it can find: "Order number, customer or city". */
  placeholder?: string
  value?: string; defaultValue?: string
  /** With every letter, but not in the middle of composing a word. */
  onValueChange?: (text: string) => void
  /** After a short pause, and at once with Enter. Return a promise, and the field shows the work and what went wrong. If it gives a number, that is how many were found. The `signal` of an older search is aborted. */
  onSearch?: (query: SearchQuery, signal: AbortSignal) => unknown
  /** Parts to search in, the widest first. That one is chosen at the start. */
  scopes?: SearchScope[]
  scope?: string
  onScopeChange?: (scope: string) => void
  /** The conditions in the field, when you keep them yourself. */
  tokens?: SearchToken[]
  onTokensChange?: (tokens: SearchToken[]) => void
  /** Conditions that fit what has been typed. Whoever picks one gets it as a block in the field. */
  suggest?: (text: string, signal: AbortSignal) => SearchToken[] | PromiseLike<SearchToken[]>
  /** What was searched for lately, the latest first. Shown while the field is empty. */
  recent?: string[]
  /** The new list, after Enter, or after one or all of them were taken out. */
  onRecentChange?: (recent: string[]) => void
  /** `auto`: where there is no room for a field, only its icon stands there, and opens over what is beside it. */
  collapse?: "auto" | false
  /** `bottom`: on a phone the field stands on top of the keyboard while somebody types, and the results stay in sight above. */
  dock?: "bottom" | "none"
  /** This key leads here from anywhere on the page, unless somebody is typing. `null` for none. */
  shortcut?: string | null
  labels?: Partial<(typeof searchFieldLabels)["en"]>
}

type Entry = { id: string; recent?: string; token?: SearchToken }
/** In its place, as an icon, over its neighbours, in what room there is with something in it, or on top of the keyboard. */
type Mode = "plain" | "icon" | "over" | "kept" | "docked"
const FORGET = "\0forget", PAUSE = 250
/** Somebody is typing there, and a letter is a letter. */
const typing = "input:not([type=checkbox], [type=radio], [type=button], [type=range]), textarea, select, [contenteditable=''], [contenteditable=true]"

/** What was typed stands out in what it was found in. */
function Marked({ text, part }: { text: string; part: string }) {
  const at = part ? text.toLocaleLowerCase().indexOf(part.toLocaleLowerCase()) : -1
  return at < 0 ? text : <>{text.slice(0, at)}<mark className="rounded-sm bg-info-vivid/16 text-inherit">{text.slice(at, at + part.length)}</mark>{text.slice(at + part.length)}</>
}

export function SearchField({ label, placeholder, value: controlled, defaultValue = "", onValueChange, onSearch, scopes = [], scope: scopeProp, onScopeChange, tokens: tokensProp, onTokensChange, suggest, recent = [], onRecentChange, collapse = "auto", dock = "none", shortcut = "/", labels, className, ref, onFocus, onBlur, ...props }: SearchFieldProps) {
  const t = useLabels(searchFieldLabels, labels)
  const [ownText, setOwnText] = React.useState(defaultValue), [ownTokens, setOwnTokens] = React.useState<SearchToken[]>([]), [ownScope, setOwnScope] = React.useState(scopes[0]?.value)
  // A word that is still being composed is on the screen, and nowhere else.
  const [draft, setDraft] = React.useState<string>()
  const value = controlled ?? ownText, text = draft ?? value, tokens = tokensProp ?? ownTokens, scope = scopeProp ?? ownScope ?? scopes[0]?.value, part = scopes.find((one, i) => i && one.value === scope)
  const [inside, setInside] = React.useState(false), [shut, setShut] = React.useState(false), [narrow, setNarrow] = React.useState(false), [held, setHeld] = React.useState<string>(), [arriving, setArriving] = React.useState(false)
  const [offers, setOffers] = React.useState<SearchToken[]>([]), [state, setState] = React.useState<{ busy?: boolean; found?: number; failed?: string }>({})
  const small = useMediaQuery("(pointer: coarse) and (max-width: 639px)"), docked = dock === "bottom" && small && inside, area = useVisualViewport(docked)
  const root = React.useRef<HTMLDivElement>(null), box = React.useRef<HTMLDivElement>(null), sheet = React.useRef<HTMLDivElement>(null), input = React.useRef<HTMLInputElement>(null), glass = React.useRef<HTMLButtonElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const composing = React.useRef(false), lit = React.useRef<Entry>(undefined), timer = React.useRef<ReturnType<typeof setTimeout>>(undefined), born = React.useRef<string>(undefined)
  const search = useLatestRequest(), look = useLatestRequest()

  const full = !!text || tokens.length > 0
  // Somebody has to see what is being filtered by, so with anything in it, it does not go back to the icon.
  const open = !narrow || inside || full || !!part || !!state.failed
  const mode: Mode = docked ? "docked" : !narrow ? "plain" : inside ? "over" : open ? "kept" : "icon", over = mode === "over"

  const now = React.useRef({ query: { text: value, tokens, scope } as SearchQuery, onSearch, shortcut })
  React.useLayoutEffect(() => { now.current = { query: { text: value, tokens, scope }, onSearch, shortcut } })
  React.useLayoutEffect(() => () => clearTimeout(timer.current), [])
  const ask = async () => {
    clearTimeout(timer.current)
    const { query, onSearch } = now.current
    if (!onSearch) return
    // What was found before stays where it is until there is something newer.
    setState((old) => ({ busy: true, found: old.found }))
    try {
      const answer = await search.run(async (signal) => onSearch(query, signal))
      if (answer) setState({ found: typeof answer.value === "number" ? answer.value : undefined })
    } catch (error) {
      // What `fetch` says without a network is written for developers.
      setState({ failed: error instanceof Error && error.message && !(error instanceof TypeError) ? error.message : t.failed })
    }
  }
  /** Something about the question has changed. Letters come quickly, so those wait for a pause. */
  const change = (next: Partial<SearchQuery>, pause = 0) => {
    now.current.query = { ...now.current.query, ...next }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => void ask(), pause)
  }
  const write = (next: string, pause = PAUSE) => {
    setDraft(undefined)
    if (next === now.current.query.text) return
    setOwnText(next); onValueChange?.(next); setHeld(undefined); setShut(false)
    change({ text: next }, pause)
    if (!next.trim() || !suggest) { look.cancel(); return setOffers([]) }
    void look.run(async (signal) => suggest(next.trim(), signal)).then((answer) => { if (answer) setOffers(answer.value) }, () => setOffers([]))
  }
  const setTokens = (next: SearchToken[]) => { setOwnTokens(next); onTokensChange?.(next); setHeld(undefined); change({ tokens: next }) }
  const setScope = (next: string) => { if (next !== scope) { setOwnScope(next); onScopeChange?.(next); change({ scope: next }) } }
  const clear = () => { write("", 0); look.cancel(); if (tokens.length) setTokens([]); input.current?.focus() }
  const remember = (word: string) => { if (word.trim()) onRecentChange?.([word.trim(), ...recent.filter((one) => one !== word.trim())].slice(0, 8)) }
  const forget = (word: string) => onRecentChange?.(recent.filter((one) => one !== word))

  const chosen = new Set(tokens.map(({ id }) => id))
  const items: Entry[] = text.trim() ? offers.filter(({ id }) => !chosen.has(id)).map((token) => ({ id: token.id, token })) : tokens.length ? [] : [...recent.map((word) => ({ id: `\0${word}`, recent: word })), ...(recent.length && onRecentChange ? [{ id: FORGET }] : [])]
  const listed = inside && !shut && !arriving && items.length > 0
  const pick = (entry: Entry) => {
    if (entry.token) { born.current = entry.token.id; setTokens([...tokens, entry.token]); write("", 0) }
    else if (entry.recent !== undefined) { write(entry.recent, 0); remember(entry.recent); setShut(true) }
    else onRecentChange?.([])
  }

  // All of these places are measured, so that one can become the other.
  useGrow(sheet, `${inside}${!!state.failed}`)
  const last = React.useRef<{ mode: Mode; at: DOMRect }>(undefined)
  const lay = React.useCallback((mode: Mode, move: boolean) => {
    const slot = root.current!, element = box.current!, row = slot.parentElement!, size = slot.offsetHeight, was = last.current
    const from = was && was.mode !== mode && was.mode !== "docked" && mode !== "docked" ? element.getBoundingClientRect() : was?.at
    for (const animation of element.getAnimations()) if (!(animation instanceof CSSTransition)) animation.cancel()
    let start = "", width = "", top = ""
    if (mode !== "plain" && mode !== "docked") {
      const line = row.getBoundingClientRect(), own = slot.getBoundingClientRect(), pad = getComputedStyle(row), rtl = pad.direction === "rtl"
      const before = rtl ? line.right - parseFloat(pad.paddingRight) - own.right : own.left - line.left - parseFloat(pad.paddingLeft), room = row.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight)
      // The last one in its row stands at the end of it, and opens towards the start.
      const last = !slot.nextElementSibling && !!slot.previousElementSibling, wide = mode === "icon" ? size : Math.min(room, mode === "over" ? size * 13 : Math.max(own.width, size * 3))
      // Over its neighbours it is a little larger than they are, so that nothing of them looks out, not even a shadow.
      const rim = mode === "over" ? 2 : 0
      width = `${wide + rim * 2}px`
      start = `${Math.max(last ? own.width - wide : Math.min(0, room - before - wide), -before) - rim}px`
      top = `${-rim}px`
    }
    Object.assign(element.style, { insetInlineStart: start, width })
    if (mode !== "docked") element.style.top = top
    const at = element.getBoundingClientRect()
    last.current = { mode, at }
    if (!move || !from || was!.mode === mode || still() || byKeys()) return setArriving(false)
    const opens = was!.mode === "icon" || mode === "docked"
    // What hangs below it comes once there is something to hang from.
    const there = () => setArriving(false)
    element.animate(null, { duration: opens ? 180 : 0 }).finished.then(there, there)
    const right = getComputedStyle(slot).direction === "rtl"
    element.animate([{ transform: `translate(${right ? from.right - at.right : from.left - at.left}px, ${from.top - at.top}px)`, width: `${from.width}px` }, { transform: "none", width: `${at.width}px` }], { duration: opens ? 360 : 220, easing: ease.glide })
  }, [])
  React.useLayoutEffect(() => lay(mode, true), [lay, mode])
  React.useLayoutEffect(() => {
    const slot = root.current!
    const measure = () => { setNarrow(collapse === "auto" && slot.offsetWidth < slot.offsetHeight * 5); lay(last.current?.mode ?? "plain", false) }, sizes = new ResizeObserver(measure)
    measure()
    for (const element of [slot, slot.parentElement!]) sizes.observe(element)
    return () => sizes.disconnect()
  }, [collapse, lay])
  // With many blocks it scrolls inside, and the place to write in is at the end.
  React.useLayoutEffect(() => { const line = input.current!.parentElement!; line.scrollTop = inside ? line.scrollHeight : 0 }, [inside, tokens])
  React.useLayoutEffect(() => {
    const block = born.current === undefined ? undefined : sheet.current!.querySelector<HTMLElement>(`[data-token="${CSS.escape(born.current)}"]`)
    born.current = undefined
    if (block && !still() && !byKeys()) block.animate([{ opacity: 0, scale: "0.9" }, { opacity: 1, scale: "1" }], { duration: 280, easing: ease.spring })
  }, [tokens])

  React.useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const { shortcut } = now.current, target = event.target as Element, slot = root.current!
      if (!shortcut || event.key !== shortcut || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing || target.closest?.(typing) || !slot.getClientRects().length) return
      // While a dialog is open, the page behind it does not answer.
      if ([...document.querySelectorAll("[role=dialog], [role=alertdialog]")].some((one) => !one.contains(slot))) return
      event.preventDefault()
      input.current!.focus()
      input.current!.select()
    }
    window.addEventListener("keydown", press)
    return () => window.removeEventListener("keydown", press)
  }, [])

  const keyDown = (event: React.KeyboardEvent<HTMLInputElement> & { preventBaseUIHandler?: () => void }) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    const { key, currentTarget: field, repeat } = event, take = () => { event.preventDefault(); event.stopPropagation(); event.preventBaseUIHandler?.() }
    const ahead = getComputedStyle(field).direction === "rtl" ? "ArrowLeft" : "ArrowRight", back = ahead === "ArrowLeft" ? "ArrowRight" : "ArrowLeft"
    const at = tokens.findIndex(({ id }) => id === held), first = field.selectionStart === 0 && field.selectionEnd === 0
    if (key === "Escape") {
      if (full) { take(); clear() }
      else if (part) { take(); setScope(scopes[0]!.value) }
      else if (listed || narrow || docked) { take(); setShut(true); if (narrow || docked) { setInside(false); (narrow ? glass : input).current?.focus({ preventScroll: true }) } }
      else event.preventBaseUIHandler?.()
    } else if (key === "Enter") {
      if (lit.current && listed) return
      take(); setShut(true); remember(text); void ask()
    } else if (key === "Delete" && listed && lit.current?.recent !== undefined) { take(); forget(lit.current.recent) }
    else if (at >= 0 && (key === "Backspace" || key === "Delete")) { take(); if (!repeat) setTokens(tokens.filter(({ id }) => id !== held)) }
    // The first press marks the block, the second takes it out. A key that is held down stops in front of it.
    else if ((key === "Backspace" || key === back) && first && tokens.length) { take(); if (!repeat || key === back) setHeld(tokens[at < 0 ? tokens.length - 1 : Math.max(at - 1, 0)]!.id) }
    else if (key === ahead && at >= 0) { take(); setHeld(tokens[at + 1]?.id) }
    else if (key.length === 1) setHeld(undefined)
  }

  const marked = tokens.find(({ id }) => id === held), wants = shortcut && open && !full && !inside
  const said = marked ? t.held(t.token(marked.field, marked.label)) : state.failed ?? (state.found === undefined || state.busy ? "" : t.found(state.found))
  return (
    <div
      ref={root} data-slot="search-field" role="search" aria-label={label} data-mode={mode} {...props}
      onFocus={(event) => { onFocus?.(event); if ((event.target as Element) !== glass.current) { if (!inside) { setShut(false); setArriving((mode === "icon" || (dock === "bottom" && small)) && !still() && !byKeys()) } setInside(true) } }}
      onBlur={(event) => { onBlur?.(event); if (!root.current!.contains(event.relatedTarget) || event.relatedTarget === glass.current) { setInside(false); setHeld(undefined) } }}
      className={cn("relative h-8 max-w-72 min-w-8 flex-1 basis-72 text-sm pointer-coarse:h-11 pointer-coarse:min-w-11", className)}
    >
      <Combobox
        items={items} filter={null} value={null} open={listed} inputValue={text} itemToStringLabel={(entry: Entry) => entry.recent ?? entry.token?.label ?? t.forgetAll} isItemEqualToValue={(a: Entry, b: Entry) => a.id === b.id}
        onOpenChange={(next) => setShut(!next)}
        onInputValueChange={(next, { reason }) => { if (reason === "input-change") { if (composing.current) setDraft(next); else write(next) } }}
        onItemHighlighted={(entry) => { lit.current = entry }}
        onValueChange={(entry: Entry | null) => { if (entry) pick(entry) }}
      >
        <div
          ref={box}
          style={docked ? { top: area ? area.top + area.height - 8 : undefined, translate: area ? "0 -100%" : undefined } : undefined}
          className={cn(
            "rounded-lg bg-card ring-1 ring-foreground/12 transition-shadow duration-150 has-[[data-field]:focus-visible]:ring-ring has-[[data-field]:focus-visible]:outline-3 has-[[data-field]:focus-visible]:outline-ring/40 motion-reduce:transition-none dark:bg-[color-mix(in_oklab,var(--card),var(--foreground)_7%)]",
            docked ? cn("fixed inset-x-2 z-50 shadow-xl", !area && "bottom-[calc(env(safe-area-inset-bottom)+0.5rem)]") : "absolute inset-x-0 top-0", !docked && (inside || over ? "z-30 shadow-lg" : "z-10 shadow-xs"), state.failed && "ring-destructive/60"
          )}
        >
          <div ref={sheet} className={cn("flex overflow-clip rounded-[inherit]", docked ? "flex-col-reverse" : "flex-col")}>
            <div className={cn("flex min-w-0 items-start", over && "p-0.5")}>
              {/* The same button is the whole field while there is no room for more. */}
              <Button
                ref={glass} variant="ghost" size="icon" aria-label={label} aria-hidden={open || undefined} aria-expanded={open ? undefined : false} tabIndex={open ? -1 : undefined}
                onPointerDown={(event) => { if (open) event.preventDefault() }} onClick={() => { setShut(false); setInside(true); input.current!.focus() }}
                className="relative shrink-0 text-muted-foreground hover:bg-transparent active:translate-y-0 aria-expanded:bg-transparent aria-expanded:text-foreground aria-expanded:hover:bg-muted pointer-coarse:size-11 dark:hover:bg-transparent dark:aria-expanded:hover:bg-foreground/8"
              >
                {state.failed ? <CircleAlertIcon className="text-destructive" /> : <SearchIcon className={cn("transition-[opacity,scale] duration-150 motion-reduce:transition-none", state.busy && "scale-75 opacity-0 delay-120")} />}
                {state.busy && <Arc className="absolute inset-0 m-auto size-4 transition-opacity delay-120 duration-150 motion-reduce:transition-none starting:opacity-0" />}
              </Button>
              <div
                aria-hidden={!open || undefined}
                // Anywhere in the field is the field.
                onPointerDown={(event) => { if (!(event.target as Element).closest("button, input")) { event.preventDefault(); setShut(false); input.current!.focus() } }}
                className={cn("flex min-h-8 min-w-0 flex-1 cursor-text items-center gap-1 py-1 transition-opacity duration-150 pointer-coarse:min-h-11 motion-reduce:transition-none", inside && "max-h-32 flex-wrap overflow-y-auto [scrollbar-width:thin]", !open && "opacity-0")}
              >
                {/* While somebody is in it, the line below says so. */}
                {part && !inside && <span className="max-w-2/5 shrink-0 truncate text-muted-foreground">{part.label}</span>}
                {/* In use, the blocks take as many lines as they need. At rest there is one, and what was typed keeps its place on it. */}
                {tokens.length > 0 && <span className={inside ? "contents" : "flex min-w-0 flex-1 items-center gap-1 overflow-x-clip [mask-image:linear-gradient(to_right,black_calc(100%-1.5rem),transparent)] rtl:[mask-image:linear-gradient(to_left,black_calc(100%-1.5rem),transparent)]"}>{tokens.map((token) => (
                  <Button
                    key={token.id} data-token={token.id} data-held={held === token.id || undefined} variant="ghost" tabIndex={-1} aria-label={t.remove(t.token(token.field, token.label))}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={(event) => {
                      input.current!.focus()
                      // As with the keyboard: the first press marks it, the second takes it out. The cross needs only one.
                      if (held === token.id || (event.target as Element).closest("[data-cross]")) setTokens(tokens.filter(({ id }) => id !== token.id))
                      else setHeld(token.id)
                    }}
                    className="relative h-6 max-w-full min-w-0 shrink-0 cursor-default gap-1 rounded-md bg-foreground/7 ps-1.5 pe-0 text-sm font-normal hover:bg-foreground/7 active:translate-y-0 data-held:bg-primary data-held:text-primary-foreground pointer-coarse:h-9 pointer-coarse:ps-2 pointer-coarse:text-base pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1 pointer-coarse:after:inset-x-0 pointer-coarse:after:-z-1 dark:hover:bg-foreground/7"
                  >
                    {/* The spaces are for whoever hears it or copies it. */}
                    {token.field && <><span className="shrink-0 text-muted-foreground in-data-held:text-current">{token.field}</span>{" "}</>}
                    <span className="max-w-48 min-w-0 truncate">{token.label}</span>
                    <span data-cross="" className="grid h-full w-5 place-items-center opacity-50 hover:opacity-100 in-data-held:opacity-100 pointer-coarse:w-7"><XIcon className="size-3" /></span>
                  </Button>
                ))}</span>}
                <ComboboxChipsInput
                  ref={input} data-field="" aria-label={label} aria-keyshortcuts={shortcut ?? undefined} placeholder={tokens.length ? undefined : placeholder} tabIndex={open ? undefined : -1}
                  autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search"
                  onKeyDown={keyDown} onClick={() => setShut(false)}
                  onCompositionStart={() => { composing.current = true }} onCompositionEnd={(event) => { composing.current = false; write(event.currentTarget.value) }}
                  className={cn("h-6 bg-transparent text-sm text-ellipsis placeholder:text-muted-foreground pointer-coarse:-my-1 pointer-coarse:h-11 pointer-coarse:text-base", inside || !tokens.length ? "min-w-16 flex-1" : text ? "w-20 min-w-0 flex-none" : "w-0 min-w-0 flex-none", held && "caret-transparent")}
                />
              </div>
              {open && mode !== "kept" && state.found !== undefined && full && <span className="flex h-8 shrink-0 items-center ps-1 text-xs text-muted-foreground tabular-nums last:pe-2.5 pointer-coarse:h-11"><Roll text={t.found(state.found)} /></span>}
              {wants && <span aria-hidden className="flex h-8 shrink-0 items-center px-1.5 pointer-coarse:hidden"><Kbd>{shortcut}</Kbd></span>}
              {open && full && (
                <Button variant="ghost" size="icon" aria-label={t.clear} onPointerDown={(event) => event.preventDefault()} onClick={clear} className="shrink-0 text-muted-foreground hover:bg-transparent hover:text-foreground active:translate-y-0 pointer-coarse:size-11 dark:hover:bg-transparent"><XIcon /></Button>
              )}
            </div>
            {inside && scopes.length > 1 && <Scopes {...{ scopes, scope, label: t.scopes, docked }} onChoose={setScope} />}
            {state.failed && (
              <p className={cn("flex items-center gap-2 border-foreground/7 py-1 ps-3 pe-1 text-xs text-destructive", docked ? "border-b" : "border-t")}>
                <span className="min-w-0 flex-1 wrap-anywhere">{state.failed}</span>
                <Button variant="ghost" size="sm" className="text-xs text-foreground pointer-coarse:min-h-11" onClick={() => { input.current!.focus(); void ask() }}>{t.retry}</Button>
              </p>
            )}
          </div>
        </div>
        <ComboboxContent anchor={box} side={docked ? "top" : "bottom"} sideOffset={6} className={cn(motion.popup, "transition-none", !items.length && "hidden")}>
          <p aria-hidden className="px-2.5 pt-2 text-xs text-muted-foreground">{text.trim() ? t.offers : t.recent}</p>
          <div className="relative isolate overflow-hidden rounded-[inherit]">
            <Glide to="[data-highlighted]" watch="data-highlighted" className="rounded-md bg-accent" />
            <ComboboxList aria-label={text.trim() ? t.offers : t.recent}>
              {(entry: Entry) => (
                <ComboboxItem
                  key={entry.id} value={entry} onClick={(event) => { if (entry.recent !== undefined && (event.target as Element).closest("[data-forget]")) { event.preventBaseUIHandler(); forget(entry.recent) } }}
                  className={cn("group/entry min-h-8 gap-2 px-1.5 data-highlighted:bg-transparent pointer-coarse:min-h-11", entry.id === FORGET && "text-muted-foreground")}
                >
                  {entry.token ? <><span className="shrink-0 text-muted-foreground">{entry.token.field}</span>{" "}<span className="min-w-0 wrap-anywhere"><Marked text={entry.token.label} part={text.trim()} /></span></> : entry.recent === undefined ? <><XIcon />{t.forgetAll}</> : (
                    <>
                      <HistoryIcon className="text-muted-foreground" /><span className="min-w-0 flex-1 truncate">{entry.recent}</span>
                      {/* For the hand. On the keyboard it is Delete, and an option cannot hold a button. */}
                      {onRecentChange && <span aria-hidden data-forget="" className="-my-1 -me-1.5 grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground opacity-0 group-data-highlighted/entry:opacity-100 hover:text-foreground pointer-coarse:size-11 pointer-coarse:opacity-100"><XIcon className="size-3.5" /></span>}
                    </>
                  )}
                </ComboboxItem>
              )}
            </ComboboxList>
          </div>
        </ComboboxContent>
      </Combobox>
      <LiveRegion message={said} />
    </div>
  )
}

/** One line below the field: where to look. The arrow keys walk along it, and the mouse leaves the focus in the field. */
function Scopes({ scopes, scope, label, docked, onChoose }: { scopes: SearchScope[]; scope?: string; label: string; docked: boolean; onChoose: (scope: string) => void }) {
  const line = React.useRef<HTMLDivElement>(null), at = Math.max(scopes.findIndex(({ value }) => value === scope), 0)
  // With many of them, the chosen one is where it can be seen.
  React.useLayoutEffect(() => { line.current!.querySelector("[aria-checked=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" }) }, [at])
  return (
    <div ref={line} className={cn("overflow-x-auto border-foreground/7 px-1 py-1 [scrollbar-width:none]", docked ? "border-b" : "border-t")}>
      <div
        role="radiogroup" aria-label={label} className="relative isolate flex w-max gap-0.5"
        onKeyDown={(event) => {
          const way = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1, step = { ArrowLeft: -way, ArrowRight: way, ArrowUp: -1, ArrowDown: 1 }[event.key]
          if (!step) return
          event.preventDefault()
          const next = (at + step + scopes.length) % scopes.length
          onChoose(scopes[next]!.value)
          event.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[next]!.focus()
        }}
      >
        <Glide to="[aria-checked=true] > span" className="rounded-md bg-foreground/8" />
        {scopes.map(({ value, label, count }, i) => (
          <Button key={value} role="radio" aria-checked={i === at} tabIndex={i === at ? 0 : -1} variant="ghost" size="sm" onPointerDown={(event) => event.preventDefault()} onClick={() => onChoose(value)} className="rounded-md px-0 text-xs font-normal text-muted-foreground hover:bg-transparent aria-checked:text-foreground pointer-coarse:h-11 pointer-coarse:min-w-11 dark:hover:bg-transparent">
            <span className="flex h-7 items-center gap-1.5 rounded-md px-2 pointer-coarse:h-8">{label}{" "}{count !== undefined && <span className="tabular-nums opacity-80">{count.toLocaleString("en-US")}</span>}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}
```
