# Action bar (`action-bar`)

A row of buttons for what is open. When room runs out, the words go first, then the buttons slide one by one into a menu, and come back out when there is room again. The main button always stays.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/action-bar
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/action-bar
```

## Use

```tsx
import { DownloadIcon, PlusIcon, Trash2Icon, UploadIcon } from "lucide-react"
import { ActionBar } from "@/components/holdfast-ui/action-bar"

<ActionBar
  label="Folder"
  groups={[
    { id: "add", items: [{ id: "upload", label: "Upload", icon: <UploadIcon />, shortcut: "⌘U", onSelect: upload }] },
    { id: "folder", items: [
      // A promise: the button shows the work, and says why it failed.
      { id: "get", label: "Download", icon: <DownloadIcon />, onSelect: () => download(folder) },
      { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, onSelect: askToDelete },
    ] },
  ]}
  primary={{ label: "Share", icon: <Share2Icon />, onSelect: share }}
/>
```

## When to use it

- Above a list, a document or a folder: what can be done with it.
- In a side panel or on a phone, where the same buttons have a third of the room.

## When to use something else

- Actions for rows that have been ticked. Use `selection-bar`.
- Only something new to make, nothing else. Use `main-action`.
- To search or filter. Use `filter-bar`.

## Props

### ActionBar

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What the bar is for, for screen readers: "Folder". |
| `groups` | `ActionBarGroup[]` |  | At most three groups, the most used first: `{ id, label?, items }`. The label is the heading over the group in the menu. Each item has `id`, `label`, `onSelect`, and if you like `icon`, `shortcut` (shown, not listened to), `iconOnly`, `danger` (red, and last in a group of its own), `disabled`, `pressed` (makes it a switch). When `onSelect` returns a promise, the button shows the work, its end, and the message of the error. |
| `primary` | `{ label, icon?, onSelect }` |  | The one that matters most. It stands at the far end and never goes into the menu. |
| `labels` | `{ more, doing, done, failed, why, retry, close }` |  | Replace the built-in text. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | Into the bar, to the button that was used last, and out again. |
| ← → | To the next button, the way the page is read. |
| Home / End | To the first button, and to the main button at the end. |
| Enter / Space / ↓ | On “More”: opens the menu, where the rest is. |

## Reduced motion

Words and buttons are there or in the menu at once, without sliding.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `dropdown-menu`
- shadcn/ui `popover`
- holdfast-ui `tip-group`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Popover as PopoverParts } from "@base-ui/react/popover"
import { CircleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Popover, PopoverDescription, PopoverTitle } from "@/components/ui/popover"
import { Tip, TipGroup } from "@/components/holdfast-ui/tip-group"
import { Arc, still, Tick } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, motion, touch } from "@/lib/holdfast-ui/motion"

export const actionBarLabels = {
  en: {
    more: "More",
    doing: (action: string) => `${action}: working…`,
    done: (action: string) => `${action}: done`,
    failed: (action: string) => `${action} did not work`,
    why: "You can try again.",
    retry: "Try again",
    close: "Close",
  },
  zh: {
    more: "更多",
    doing: (action: string) => `${action}：正在处理…`,
    done: (action: string) => `${action}：完成`,
    failed: (action: string) => `「${action}」没有成功`,
    why: "可以再试一次。",
    retry: "重试",
    close: "关闭",
  },
}

export interface ActionBarItem {
  id: string
  /** One or two words. It is drawn while there is room, and is always the name for screen readers. */
  label: string
  /** Without an icon the words stay until the button goes into the menu. */
  icon?: React.ReactNode
  /** Return a promise, or anything else with a `then`, and the button shows the work, its end, and what went wrong. */
  onSelect: () => unknown
  /** Shown next to the name, `⌘U`. The key itself is for your app to listen to. */
  shortcut?: string
  /** Never shows its words in the bar. For icons everybody knows. */
  iconOnly?: boolean
  /** Something is lost by it: it turns red, and stands last, in a group of its own. */
  danger?: boolean
  disabled?: boolean
  /** Makes it a switch: bold, or the view as a list. */
  pressed?: boolean
}

export interface ActionBarGroup {
  id: string
  /** The heading over this group in the menu, and its name for screen readers. */
  label?: string
  items: ActionBarItem[]
}

export interface ActionBarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What the bar is for, for screen readers: "File". */
  label: string
  /** At most three groups, the most used first. */
  groups: ActionBarGroup[]
  /** The one that matters most. It stands at the far end and never goes into the menu. */
  primary?: Pick<ActionBarItem, "label" | "icon" | "onSelect">
  labels?: Partial<(typeof actionBarLabels)["en"]>
}

type Work = { state: "busy" | "done" | "failed"; why?: string }
/** `words`: so many groups, from the front, show their words. `shown`: so many buttons are in the bar. */
interface Fit { words: number; shown: number; moves: boolean }

const MORE = "*more", PRIMARY = "*primary"

/** Not only promises: a query that is sent when somebody waits for it has a `then` as well. */
const waits = (answer: unknown) => typeof (answer as PromiseLike<unknown> | undefined | null)?.then === "function"
/** The width without any scaling around it, a dialog that is just opening for example, and to a fraction of a pixel. */
const wide = (element: Element | null | undefined) => (element ? parseFloat(getComputedStyle(element).width) || 0 : 0)

/**
 * What has room, worked out from the widths of the parts. They are the same at every moment, also in the
 * middle of a movement, so the answer depends on the room alone: nothing is tried out, nothing can flicker.
 */
function fitting(row: HTMLElement): Omit<Fit, "moves"> {
  const style = getComputedStyle(row), room = parseFloat(style.width) - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) + 0.5
  // Told to each part as well: from nothing to a known width it can grow, from nothing to "as wide as it is" it cannot.
  const size = (part: HTMLElement) => {
    const drawn = part.querySelector("[data-words]"), box = wide(part.querySelector("[data-box]")) - wide(drawn), words = wide(drawn?.firstElementChild)
    part.style.setProperty("--box", `${box}px`)
    part.style.setProperty("--words", `${words}px`)
    return { group: Number(part.dataset.group), box, words }
  }
  const parts = (kind: string) => [...row.querySelectorAll<HTMLElement>(kind)].map(size)
  const items = parts("[data-item]"), line = parts("[data-line]")[0]?.box ?? 0, more = parts("[data-more]")[0]!.box
  const groups = (items.at(-1)?.group ?? -1) + 1
  const long = (words: number, shown: number) =>
    items.slice(0, shown).reduce((sum, item, i) => sum + item.box + (item.group < words ? item.words : 0) + (i && item.group !== items[i - 1]!.group ? line : 0), 0) + (shown < items.length ? more : 0)
  // First the words go, a whole group at a time, so that no group is ever half words and half icons.
  for (let words = groups; words >= 0; words--) if (long(words, items.length) <= room) return { words, shown: items.length }
  let shown = items.length - 1
  while (shown > 0 && long(0, shown) > room) shown--
  return { words: 0, shown: Math.max(shown, 0) }
}

export function ActionBar({ label, groups, primary, labels, className, ref, onFocus, onBlur, onKeyDown, ...props }: ActionBarProps) {
  const t = useLabels(actionBarLabels, labels)
  const bar = React.useRef<HTMLDivElement>(null), row = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => bar.current!, [])
  const [fit, setFit] = React.useState<Fit>()
  const [work, setWork] = React.useState<Record<string, Work>>({})
  const [stop, setStop] = React.useState("")
  const [open, setOpen] = React.useState(false)

  const danger = groups.flatMap((group) => group.items.filter((item) => item.danger))
  const all = [...groups.map((group) => ({ ...group, items: group.items.filter((item) => !item.danger) })), { id: "*danger", label: undefined, items: danger }].filter((group) => group.items.length)
  const items = all.flatMap((group, g) => group.items.map((item) => ({ ...item, group: g })))
  const shown = fit?.shown ?? items.length, tucked = items.slice(shown), moves = !!fit?.moves

  // Before the first picture, and again before the next one whenever the room changes.
  const now = React.useRef<Fit>(undefined)
  const measure = React.useCallback(() => {
    // Out of sight, in a tab that is not open, there is nothing to measure.
    if (!row.current!.getClientRects().length) return
    const next = fitting(row.current!), old = now.current
    if (old && old.words === next.words && old.shown === next.shown) return
    // A font that arrives late is no reason to move.
    now.current = { ...next, moves: !!old && document.fonts.status !== "loading" }
    setFit(now.current)
  }, [])
  React.useLayoutEffect(measure)
  React.useLayoutEffect(() => {
    const room = new ResizeObserver(() => flushSync(measure))
    room.observe(row.current!)
    document.fonts.addEventListener("loadingdone", measure)
    return () => {
      room.disconnect()
      document.fonts.removeEventListener("loadingdone", measure)
    }
  }, [measure])

  // --- Focus: one stop for Tab, and it is never lost when a button goes into the menu.
  const holds = React.useRef(""), lent = React.useRef("")
  const at = (id: string) => bar.current?.querySelector<HTMLElement>(`[data-stop="${CSS.escape(id)}"]:not([inert] *)`)
  const stops = () => [...bar.current!.querySelectorAll<HTMLElement>("[data-stop]:not([inert] *)")]
  React.useLayoutEffect(() => {
    if (!holds.current) return
    const back = holds.current === MORE && lent.current && at(lent.current)
    if (back) return back.focus({ preventScroll: true })
    if (at(holds.current)) return
    lent.current = holds.current
    ;(at(MORE) ?? stops().at(-1))?.focus({ preventScroll: true })
  })
  const order = [...items.slice(0, shown).map((item) => item.id), ...(tucked.length ? [MORE] : []), ...(primary ? [PRIMARY] : [])]
  const tab = order.includes(stop) ? stop : order[0]

  // --- Work that takes a while.
  const running = React.useRef(new Set<string>()), timers = React.useRef(new Map<string, ReturnType<typeof setTimeout>>())
  React.useEffect(() => { const pending = timers.current; return () => pending.forEach(clearTimeout) }, [])
  const mark = (id: string, next?: Work) => setWork(({ [id]: _, ...rest }) => (void _, next ? { ...rest, [id]: next } : rest))
  const run = async ({ id, onSelect }: Pick<ActionBarItem, "id" | "onSelect">) => {
    if (running.current.has(id)) return
    running.current.add(id)
    clearTimeout(timers.current.get(id))
    try {
      const answer = onSelect()
      if (!waits(answer)) return mark(id)
      mark(id, { state: "busy" })
      await answer
      mark(id, { state: "done" })
      timers.current.set(id, setTimeout(() => mark(id), 1400))
    } catch (error) {
      mark(id, { state: "failed", why: (error instanceof Error ? error.message : typeof error === "string" ? error : "") || undefined })
    } finally {
      running.current.delete(id)
    }
  }
  const named = [...items, ...(primary ? [{ ...primary, id: PRIMARY }] : [])]
  const bad = named.find((item) => work[item.id]?.state === "failed"), news = bad ?? named.find((item) => work[item.id])
  const inMenu = tucked.map((item) => work[item.id]?.state).find(Boolean)
  // Closing, the bubble still says what it said.
  const [told, setTold] = React.useState(bad)
  if (bad && told !== bad && (told?.id !== bad.id || told.onSelect !== bad.onSelect)) setTold(bad)
  const [why, setWhy] = React.useState("")
  const reason = bad && (work[bad.id]!.why ?? t.why)
  if (reason && why !== reason) setWhy(reason)
  const anchor = () => (told && (at(told.id) ?? at(MORE))) || bar.current
  const retry = React.useRef<HTMLButtonElement>(null)

  /** What every button of the bar has in common. */
  const button = (item: Pick<ActionBarItem, "id" | "onSelect">) => ({
    type: "button" as const,
    "data-stop": item.id,
    tabIndex: tab === item.id ? 0 : -1,
    "aria-busy": work[item.id]?.state === "busy" || undefined,
    onClick: () => void run(item),
  })
  const glide = moves && "duration-280 ease-hf-glide motion-reduce:transition-none"
  /** A part of the row that can close up to nothing. What follows closes the gap, and so runs over it like a lid. */
  const lid = (gone: boolean, words = false) => cn("block shrink-0 overflow-x-clip has-focus-visible:overflow-visible", glide, gone ? cn("invisible w-0 opacity-0", moves && "transition-[width,opacity,visibility]") : cn(fit && (words ? "w-[calc(var(--box)+var(--words))]" : "w-(--box)"), moves && "transition-[width,opacity]"))
  /** Under the lid the button goes on a little, towards the menu. */
  const under = (gone: boolean) => cn("flex w-max items-center", moves && "transition-[translate]", glide, gone && "translate-x-4 rtl:-translate-x-4")

  return (
    <>
      <div
        ref={bar}
        role="toolbar"
        aria-label={label}
        data-slot="action-bar"
        {...props}
        onFocus={(event) => {
          onFocus?.(event)
          const id = event.target.dataset.stop
          if (!id) return
          holds.current = id
          if (id !== MORE) lent.current = ""
          setStop(id)
        }}
        onBlur={(event) => { onBlur?.(event); holds.current = "" }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          const list = stops(), i = list.indexOf(event.target as HTMLElement)
          if (i < 0 || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
          const on = getComputedStyle(bar.current!).direction === "rtl" ? -1 : 1
          const to = { ArrowRight: i + on, ArrowLeft: i - on, Home: 0, End: -1 }[event.key]
          if (to === undefined) return
          event.preventDefault()
          list.at(to % list.length)!.focus()
        }}
        className={cn("flex w-full min-w-0 items-center gap-1 rounded-xl bg-secondary p-1 ring-1 ring-foreground/6 dark:ring-foreground/10", className)}
      >
        <TipGroup side="bottom">
          <Row ref={row} measured={!!fit}>
            {all.map((group, g) => (
              <div key={group.id} role="group" aria-label={group.label} className="contents">
                {g > 0 && (
                  <span aria-hidden data-line className={lid(items.findIndex((item) => item.group === g) >= shown)}>
                    <span data-box className="flex h-8 w-max items-center px-1.5"><span className="h-4 w-px bg-foreground/14" /></span>
                  </span>
                )}
                {group.items.map((item) => {
                  const i = items.findIndex(({ id }) => id === item.id), gone = i >= shown, bare = !item.icon
                  const words = bare || (!item.iconOnly && g < (fit?.words ?? Infinity)), { state } = work[item.id] ?? {}
                  return (
                    <span key={item.id} data-item={item.id} data-group={g} inert={gone} className={lid(gone, words)}>
                      <span data-box className={cn("px-px", under(gone))}>
                        {/* A tip that only repeats the words is in the way. */}
                        <Tip content={item.label} keys={item.shortcut} disabled={words && !item.shortcut}>
                          <Button
                            variant="ghost"
                            {...button(item)}
                            // The keyboard still finds it, and it can say what it is.
                            disabled={item.disabled}
                            focusableWhenDisabled
                            aria-pressed={item.pressed}
                            className={cn(face, item.danger ? "text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/15" : tray, bare && "px-2.5")}
                          >
                            {!bare && <Glyph icon={item.icon} state={state} />}
                            {bare ? <Words over={state}>{item.label}</Words> : item.iconOnly ? <span className="sr-only">{item.label}</span> : (
                              <span data-words className={cn("block overflow-clip", glide, moves && "transition-[width,opacity]", words ? fit && "w-(--words)" : "w-0 opacity-0")}>
                                <span className="block w-max ps-1.5 pe-0.5">{item.label}</span>
                              </span>
                            )}
                          </Button>
                        </Tip>
                      </span>
                    </span>
                  )
                })}
              </div>
            ))}
            <span data-more inert={!tucked.length} className={lid(!tucked.length)}>
              <span data-box className="flex w-max px-px">
                <DropdownMenu modal={false} open={open && tucked.length > 0} onOpenChange={setOpen}>
                  <DropdownMenuTrigger render={<Button variant="ghost" className={cn(face, tray)} />} data-stop={MORE} tabIndex={tab === MORE ? 0 : -1} aria-label={t.more} aria-busy={inMenu === "busy" || undefined}>
                    <Glyph icon={<Dots count={tucked.length} quiet={!moves} />} state={inMenu} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" sideOffset={8} className={cn("w-max min-w-44 max-w-[min(20rem,calc(100vw-1rem))]", motion.popup)}>
                    {all.map((group, g) => {
                      const inside = tucked.filter((item) => item.group === g)
                      if (!inside.length) return null
                      return (
                        <React.Fragment key={group.id}>
                          {inside[0] !== tucked[0] && <DropdownMenuSeparator />}
                          <DropdownMenuGroup>
                            {group.label && <DropdownMenuLabel>{group.label}</DropdownMenuLabel>}
                            {inside.map((item) => {
                              const line = cn("gap-2 px-2 py-1.5 pointer-coarse:min-h-11", tucked.some((one) => one.pressed !== undefined) && "pe-8"), said = <>{item.icon}<span className="min-w-0 wrap-anywhere">{item.label}</span>{item.shortcut && <DropdownMenuShortcut dir="ltr" className="ms-auto ps-4 tracking-normal">{item.shortcut}</DropdownMenuShortcut>}</>
                              return item.pressed === undefined
                                ? <DropdownMenuItem key={item.id} disabled={item.disabled} variant={item.danger ? "destructive" : "default"} onClick={() => void run(item)} className={line}>{said}</DropdownMenuItem>
                                : <DropdownMenuCheckboxItem key={item.id} disabled={item.disabled} checked={item.pressed} onCheckedChange={() => void run(item)} className={line}>{said}</DropdownMenuCheckboxItem>
                            })}
                          </DropdownMenuGroup>
                        </React.Fragment>
                      )
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </span>
            </span>
          </Row>
        </TipGroup>
        {primary && (
          <Button {...button({ ...primary, id: PRIMARY })} title={primary.label}
            // However long its words are, one more button and the menu have room next to it.
            className={cn("min-w-0 shrink-0 border-0 px-3", touch, items.length ? "max-w-[calc(100%-4.75rem)] pointer-coarse:max-w-[calc(100%-6.25rem)]" : "max-w-full")}
          >
            {primary.icon && <Glyph icon={primary.icon} state={work[PRIMARY]?.state} />}
            <Words over={primary.icon ? undefined : work[PRIMARY]?.state}>{primary.label}</Words>
          </Button>
        )}
      </div>
      <Popover open={!!bad} onOpenChange={(next) => { if (!next && bad) mark(bad.id) }}>
        <PopoverParts.Portal>
          <PopoverParts.Positioner anchor={anchor} side="bottom" align="center" sideOffset={8} collisionPadding={8} className="isolate z-50">
            <PopoverParts.Popup
              // Whoever is still here can go on with one key. Somebody who has gone on to something else stays there.
              initialFocus={() => (bar.current?.contains(document.activeElement) || document.activeElement === document.body ? retry.current : false)}
              finalFocus={() => anchor()?.closest<HTMLElement>("[data-stop]") ?? true}
              className={cn("w-72 max-w-[calc(100vw-1rem)] origin-(--transform-origin) rounded-xl bg-secondary p-1 text-sm shadow-lg ring-1 ring-foreground/10 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0", motion.popup)}
            >
              <div className="flex gap-2.5 rounded-lg bg-card p-3 shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10">
                <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-destructive" />
                <div className="flex min-w-0 flex-col gap-1 wrap-anywhere">
                  <PopoverTitle>{told && t.failed(told.label)}</PopoverTitle>
                  <PopoverDescription className="text-pretty">{why}</PopoverDescription>
                </div>
              </div>
              <div className="flex justify-end gap-1 pt-1">
                <PopoverParts.Close render={<Button variant="ghost" className={cn(tray, touch)} />}>{t.close}</PopoverParts.Close>
                <Button ref={retry} className={touch} onClick={() => { if (told) void run(told) }}>{t.retry}</Button>
              </div>
            </PopoverParts.Popup>
          </PopoverParts.Positioner>
        </PopoverParts.Portal>
      </Popover>
      <LiveRegion message={news ? { busy: t.doing(news.label), done: t.done(news.label), failed: `${t.failed(news.label)}. ${why}` }[work[news.id]!.state] : ""} />
    </>
  )
}

/** A quiet button that shows on the grey of the tray. Switched on, it is a sheet that lies on it. */
const tray = "hover:bg-foreground/7 aria-expanded:bg-foreground/7 dark:hover:bg-foreground/10 aria-pressed:bg-card aria-pressed:shadow-sm aria-pressed:ring-1 aria-pressed:ring-foreground/8 dark:aria-pressed:bg-foreground/14"
/** The same room around the icon on all sides, so that it is a square without its words. What moves is named: a button that is still on its way to being visible cannot take the focus. */
const face = "relative gap-0 border-0 px-2 transition-[color,background-color,box-shadow,scale] focus-visible:z-10 aria-busy:cursor-progress data-disabled:cursor-default data-disabled:opacity-45 data-disabled:hover:bg-transparent pointer-coarse:min-h-11 pointer-coarse:px-3"

function Row({ ref, measured, children }: { ref: React.RefObject<HTMLDivElement | null>; measured: boolean; children: React.ReactNode }) {
  // Until it has been measured, on a page that comes from a server, what does not fit wraps out of sight as a whole.
  return <div ref={ref} className={cn("-mx-1 flex min-w-0 flex-1 items-center px-1", measured ? "overflow-x-clip" : "h-8 flex-wrap overflow-clip pointer-coarse:h-11")}>{children}</div>
}

/** The state of the work, in the place of the icon, so that nothing changes its size. */
function Glyph({ icon, state }: { icon?: React.ReactNode; state?: Work["state"] }) {
  return (
    <span aria-hidden className="grid size-4 shrink-0 place-items-center *:[grid-area:1/1] pointer-coarse:w-5">
      {icon && <span className={cn("grid transition-opacity duration-150 motion-reduce:transition-none", state && "opacity-0", state === "busy" && "delay-150")}>{icon}</span>}
      {/* Work that is done in no time does not flash a ring. */}
      {state === "busy" && <span className="grid opacity-100 transition-opacity delay-150 duration-150 starting:opacity-0 motion-reduce:transition-none"><Arc className="size-4" /></span>}
      {state === "done" && <Tick draw className="size-4 text-success in-[.bg-primary]:text-current" />}
      {state === "failed" && <CircleAlertIcon className="size-4 text-destructive in-[.bg-primary]:text-current" />}
    </span>
  )
}

/** Words without an icon make room for the state themselves, and stay readable for screen readers. */
function Words({ over, children }: { over?: Work["state"]; children: React.ReactNode }) {
  return (
    <>
      <span className={cn("min-w-0 truncate transition-opacity duration-150 motion-reduce:transition-none", over && "opacity-0", over === "busy" && "delay-150")}>{children}</span>
      {over && <span className="absolute inset-0 grid place-items-center"><Glyph state={over} /></span>}
    </>
  )
}

/** Three dots that make room for a moment when something slips in between them. */
function Dots({ count, quiet }: { count: number; quiet: boolean }) {
  const dots = React.useRef<SVGSVGElement>(null), last = React.useRef(count)
  React.useLayoutEffect(() => {
    const more = count > last.current
    last.current = count
    if (!more || quiet || still()) return
    const [first, , third] = dots.current!.children
    first!.animate([{ translate: "0" }, { translate: "-3px", offset: 0.35 }, { translate: "0" }], { duration: 420, delay: 80, easing: ease.glide })
    third!.animate([{ translate: "0" }, { translate: "3px", offset: 0.35 }, { translate: "0" }], { duration: 420, delay: 80, easing: ease.glide })
  }, [count, quiet])
  return <svg ref={dots} viewBox="0 0 24 24" fill="currentColor" className="size-4 overflow-visible"><circle cx={4.5} cy={12} r={1.75} /><circle cx={12} cy={12} r={1.75} /><circle cx={19.5} cy={12} r={1.75} /></svg>
}
```
