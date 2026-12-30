# Context meter (`context-meter`)

How much room a conversation has left, as a small tank beside the input. Open it for the parts. Point at Remove and the water shows where it would fall to before anything is gone.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/context-meter
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/context-meter
```

## Use

```tsx
import { ContextMeter } from "@/components/holdfast-ui/context-meter"

<ContextMeter
  total={200000}
  compactAt={160000}
  parts={[
    { id: "system", label: "Instructions", tokens: 4200, fixed: true },
    { id: "files", label: "Files", tokens: 30700, items: [{ id: "billing", label: "billing.ts", tokens: 21300 }, { id: "schema", label: "schema.sql", tokens: 9400 }] },
    { id: "talk", label: "Conversation", tokens: 61400, compacts: true, fixed: true },
  ]}
  onRemove={(id) => console.log("remove", id)}
  onCompact={() => console.log("compact")}
/>
```

## When to use it

- A chat or an agent where files, tool results and history fill up a window of fixed size.
- When people can do something about it: take a file out, or compact the conversation.

## When to use something else

- Storage, seats or credits that people pay for. Use `usage-meter`.
- Something that comes to its end, such as an upload. Use a progress bar.

## Props

### ContextMeter

| Name | Type | Default | What it does |
|---|---|---|---|
| `total` | `number` |  | The most the conversation can hold, in tokens. |
| `parts` | `{ id; label; tokens; items?; fixed?; compacts? }[]` |  | What fills it. The largest is listed first. `fixed` has no Remove button; `compacts` marks what compacting squeezes. |
| `compactAt` | `number` |  | Where it compacts by itself, in tokens. From here on it warns, and halfway to full it turns red. Without it: at 80% and 93%. |
| `onRemove` | `(id: string) => unknown` |  | Gives every part and item that is not `fixed` a button. Take it out of `parts` yourself. Return a promise if it takes a while. |
| `onCompact` | `() => unknown` |  | Gives it a button that compacts. Update `parts` when it is done. |
| `open` | `boolean` |  | Whether the panel is open, when you keep it yourself. |
| `defaultOpen` | `boolean` | `false` | Open at first. |
| `onOpenChange` | `(open: boolean) => void` |  | When the panel opens or closes. |
| `labels` | `{ title, of, state, … }` |  | Replace the built-in text. |

### ContextPanel

| Name | Type | Default | What it does |
|---|---|---|---|
| `total` | `number` |  | As above. `ContextPanel` is what the tank opens, for a side bar. |
| `parts` | `ContextPart[]` |  | As above. |
| `compactAt` | `number` |  | As above. |
| `onRemove` | `(id: string) => unknown` |  | As above. |
| `onCompact` | `() => unknown` |  | As above. |
| `labels` | `{ title, of, state, … }` |  | As above. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter / Space | On the tank: opens the panel. On a button in it: does it. |
| Tab | Through the rows and buttons. A focused Remove shows where the level would fall to. |
| Escape | Closes the panel. The focus goes back to the tank. |

## Reduced motion

The water, the band and the numbers change at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `popover`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ChevronRightIcon, FoldHorizontalIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Arc, Roll, still, unfold } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

export const contextMeterLabels = {
  en: {
    title: "Context", of: (total: string) => `of ${total}`, state: (share: string, left: string) => `${share} used, ${left} left`, over: (much: string) => `${much} over the limit`, left: (rest: string) => `${rest} left`,
    low: (rest: string) => `Running low, ${rest} left`, full: "Full", line: (at: string) => `Compacts at ${at}`, past: "Past the compaction line",
    remove: "Remove", removeOne: (name: string) => `Remove ${name}`, would: (used: string) => `Leaves ${used} used`, removed: (name: string, used: string) => `Removed ${name}. ${used} used.`,
    compact: "Compact now", compacting: "Compacting…", compacted: (used: string) => `Compacted. ${used} used.`, failed: "That did not work. Try again.", empty: "Nothing in the context yet.",
  },
  zh: {
    title: "上下文", of: (total: string) => `/ ${total}`, state: (share: string, left: string) => `用了 ${share}，还剩 ${left}`, over: (much: string) => `超出 ${much}`, left: (rest: string) => `还剩 ${rest}`,
    low: (rest: string) => `快满了，还剩 ${rest}`, full: "已经满了", line: (at: string) => `到 ${at} 自动压缩`, past: "已过自动压缩线",
    remove: "拿掉", removeOne: (name: string) => `拿掉 ${name}`, would: (used: string) => `拿掉后用 ${used}`, removed: (name: string, used: string) => `已拿掉 ${name}，现在用了 ${used}`,
    compact: "现在压缩", compacting: "正在压缩…", compacted: (used: string) => `压缩好了，现在用了 ${used}`, failed: "没有成功，请再试一次。", empty: "上下文里还没有东西。",
  },
}

export interface ContextItem {
  id: string
  label: string
  tokens: number
  /** Cannot be taken out: there is no button for it. */
  fixed?: boolean
}
export interface ContextPart extends ContextItem {
  /** What it is made of, shown when the row is opened. */
  items?: ContextItem[]
  /** Compacting squeezes this one. When no part says so, all that are not fixed do. */
  compacts?: boolean
}

export interface ContextPanelProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The most the conversation can hold, in tokens. */
  total: number
  parts: ContextPart[]
  /** At how many tokens the conversation is compacted by itself. */
  compactAt?: number
  /** Gives every part and item that is not `fixed` a button. Return a promise if it takes a while. */
  onRemove?: (id: string) => unknown
  /** Gives the panel a button that compacts. */
  onCompact?: () => unknown
  labels?: Partial<(typeof contextMeterLabels)["en"]>
}

export interface ContextMeterProps extends ContextPanelProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

const inks = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]
/** Past five parts the colours come round again, paler, so that no two look the same. */
const inkOf = (i: number) => (i < 5 ? inks[i]! : `color-mix(in oklab, ${inks[i % 5]} ${i < 10 ? 55 : 30}%, var(--card))`)
const stripes = (ink: string) => `repeating-linear-gradient(-45deg, ${ink} 0 2px, color-mix(in oklab, ${ink} 18%, transparent) 2px 5px)`

/** The numbers and the state that the small tank and the panel both speak of. */
function useContext_({ total, parts, compactAt, labels }: ContextPanelProps) {
  const t = useLabels(contextMeterLabels, labels), locale = useLocale()
  const tag = locale === "zh" ? "zh-CN" : "en-US"
  const short = React.useMemo(() => new Intl.NumberFormat(tag, { notation: "compact", maximumFractionDigits: 1 }), [tag])
  const percent = React.useMemo(() => new Intl.NumberFormat(tag, { style: "percent", maximumFractionDigits: 0 }), [tag])
  const write = (n: number) => short.format(n)
  const used = parts.reduce((sum, part) => sum + part.tokens, 0)
  const level = (n: number) => (total > 0 ? n / total : 0)
  const stateOf = (n: number) => {
    const line = compactAt ?? total * 0.8, high = compactAt === undefined ? total * 0.93 : compactAt + (total - compactAt) / 2
    return n >= total || n >= high ? "full" : n >= line ? "low" : "ok"
  }
  // 99.6% is not "100% used" while there is room left.
  const share = (n: number) => percent.format(n < total ? Math.min(level(n), 0.99) : level(n))
  const spoken = used > total ? t.over(write(used - total)) : t.state(share(used), write(total - used))
  return { t, write, used, level, stateOf, share, spoken }
}

/** A 20 px tank. The water moves when the level changes, and then lies still. */
function Tank({ level, tide, state, className }: { level: number; tide?: number; state: string; className?: string }) {
  const wave = React.useRef<SVGSVGElement>(null)
  const last = React.useRef(level)
  React.useLayoutEffect(() => {
    if (last.current === level) return
    last.current = level
    if (still() || !wave.current) return
    const slosh = wave.current.animate([{ scale: "1 0", translate: "0 0" }, { scale: "1 1", offset: 0.2 }, { scale: "1 0.45", offset: 0.6 }, { scale: "1 0", translate: "-50% 0" }], { duration: 900, easing: "ease-out" })
    return () => slosh.cancel()
  }, [level])
  // A drop still shows, and nearly full does not look full.
  const seen = level <= 0 ? 0 : level >= 1 ? 1 : Math.min(Math.max(level, 0.1), 0.9)
  const water = state === "full" ? "text-destructive" : state === "low" ? "text-warning-vivid" : "text-foreground/70"
  return (
    <span aria-hidden data-slot="context-tank" data-level={Math.round(level * 100)} dir="ltr" className={cn("relative block size-5 shrink-0", className)}>
      <span className="absolute inset-0 overflow-hidden rounded-md bg-foreground/6 ring-[1.5px] ring-foreground/35 ring-inset dark:bg-foreground/10">
        <span className={cn("absolute inset-0 transition-[translate,color] duration-500 ease-hf-glide motion-reduce:transition-none", water)} style={{ translate: `0 ${(1 - seen) * 100}%` }}>
          <span className="absolute inset-0 bg-current" />
          <svg ref={wave} viewBox="0 0 40 4" className="absolute bottom-full left-0 h-0.75 w-10 origin-bottom fill-current" style={{ scale: "1 0" }}><path d="M0 4V2Q5 -1 10 2T20 2T30 2T40 2V4Z" /></svg>
        </span>
      </span>
      {/* The tide mark: where it compacts by itself. It only matters once the water comes near. */}
      {tide !== undefined && <span data-tide className={cn("absolute -right-1 h-px w-2.5 bg-foreground transition-opacity duration-300 motion-reduce:transition-none", level <= 0.7 && "opacity-0")} style={{ bottom: `${tide * 100}%` }} />}
    </span>
  )
}

export function ContextMeter({ open, defaultOpen, onOpenChange, className, ref, total, parts, compactAt, onRemove, onCompact, labels, ...props }: ContextMeterProps) {
  const { t, used, level, stateOf, spoken } = useContext_({ total, parts, compactAt, labels })
  const [would, setWould] = React.useState(0)
  const popup = React.useRef<HTMLDivElement>(null)
  return (
    <Popover open={open} defaultOpen={defaultOpen} onOpenChange={(next) => { if (!next) setWould(0); onOpenChange?.(next) }}>
      <PopoverTrigger
        render={<Button type="button" variant="ghost" size="icon" />}
        data-slot="context-meter"
        data-state={stateOf(used)}
        aria-label={`${props["aria-label"] ?? t.title}: ${spoken}`}
        className={cn(touch, "overflow-visible", className)}
      >
        <Tank level={level(used - would)} tide={compactAt === undefined ? undefined : level(compactAt)} state={stateOf(used - would)} />
      </PopoverTrigger>
      <PopoverContent ref={popup} side="top" align="end" sideOffset={8} initialFocus={popup} aria-label={t.title} className="max-h-(--available-height) w-88 max-w-(--available-width) overflow-y-auto rounded-xl bg-transparent p-0 shadow-lg ring-0">
        <ContextPanel ref={ref} {...{ total, parts, compactAt, onRemove, onCompact, labels }} {...props} onPreview={setWould} />
      </PopoverContent>
    </Popover>
  )
}

/** What the small tank opens, also usable on its own in a side bar. */
export function ContextPanel({ total, parts, compactAt, onRemove, onCompact, labels, className, ref, onPreview, ...props }: ContextPanelProps & { /** @internal */ onPreview?: (tokens: number) => void }) {
  const { t, write, used, level, stateOf, share, spoken } = useContext_({ total, parts, compactAt, labels })
  const root = React.useRef<HTMLDivElement>(null)
  // The list keeps its height after something is taken out. A popover above its button would otherwise
  // shrink downwards, and put the next Remove right under the hand.
  const list = React.useRef<HTMLUListElement>(null)
  React.useImperativeHandle(ref, () => root.current!, [])
  const [aim, setAim] = React.useState<{ id: string; byKey: boolean } | null>(null)
  const [on, setOn] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [failed, setFailed] = React.useState<string | null>(null)
  const [said, setSaid] = React.useState<{ id: string; name: string } | null>(null)
  const [opened, setOpened] = React.useState<string[]>([])
  const lock = React.useRef(false)

  // Largest first as it was when this came up. Rows do not change places under a hand; new ones go to the end.
  const [order, setOrder] = React.useState(() => [...parts].sort((a, b) => b.tokens - a.tokens).map((p) => p.id))
  const unknown = parts.filter((p) => !order.includes(p.id))
  if (unknown.length) setOrder([...order, ...unknown.sort((a, b) => b.tokens - a.tokens).map((p) => p.id)])
  const rows = order.flatMap((id, i) => { const part = parts.find((p) => p.id === id); return part ? [{ part, ink: inkOf(i) }] : [] })

  const everything = parts.flatMap((p) => [p as ContextItem, ...(p.items ?? [])])
  const aimed = everything.find((e) => e.id === (busy && busy !== "compact" ? busy : aim?.id))
  const would = aimed?.tokens ?? 0, after = used - would
  React.useLayoutEffect(() => { onPreview?.(would) }, [would, onPreview])
  const state = stateOf(after), over = after > total

  // The band: what stays is packed to the left, and what would go lies striped behind it.
  const scale = Math.max(total, used, 1), at = (n: number) => `${(n / scale) * 100}%`
  const compacting = busy === "compact", marked = parts.some((p) => p.compacts)
  const squeezed = (p: ContextPart) => compacting && (marked ? !!p.compacts : !p.fixed)
  const first = rows.findIndex(({ part }) => squeezed(part))
  const band = first < 0 ? rows : [...rows.slice(0, first), ...rows.filter(({ part }) => squeezed(part)), ...rows.slice(first).filter(({ part }) => !squeezed(part))]
  const pieces = band.map(({ part, ink }, i) => {
    const cut = (p: ContextPart) => (aimed && (p.id === aimed.id || p.items?.some((item) => item.id === aimed.id)) ? aimed.tokens : 0)
    const from = band.slice(0, i).reduce((sum, b) => sum + b.part.tokens - cut(b.part), 0)
    return { part, ink, from, size: Math.max(part.tokens - cut(part), 0), thin: squeezed(part), joined: squeezed(part) && !!band[i + 1] && squeezed(band[i + 1]!.part) }
  })
  // The striped piece keeps its colour while it drains away.
  const aimedInk = rows.find(({ part }) => part.id === aimed?.id || part.items?.some((i) => i.id === aimed?.id))?.ink
  const [ghost, setGhost] = React.useState(inks[0]!)
  if (aimedInk && aimedInk !== ghost) setGhost(aimedInk)
  const quick = aim?.byKey ? "duration-100" : "duration-400"

  const mark = compactAt !== undefined && <span>{used - would >= compactAt ? t.past : t.line(write(compactAt))}</span>
  const run = async (id: string, name: string, job: () => unknown) => {
    if (lock.current) return
    lock.current = true
    setBusy(id)
    setFailed(null)
    setSaid(null)
    try {
      await job()
      setSaid({ id, name })
    } catch (error) {
      setFailed((error instanceof Error && error.message) || t.failed)
    }
    lock.current = false
    setBusy(null)
    setAim(null)
  }
  // Said from what the page shows once it has answered: what is still there was not removed.
  const news = !said ? "" : said.id === "compact" ? t.compacted(write(used)) : everything.some((e) => e.id === said.id) ? "" : t.removed(said.name, write(used))

  // The row that had the focus is gone: on to the button that took its place.
  const held = React.useRef<{ node: Element; at: number; byKey: boolean } | null>(null)
  React.useLayoutEffect(() => {
    const was = held.current
    if (!was || was.node.isConnected) return
    held.current = null
    if (document.activeElement && document.activeElement !== document.body && !document.activeElement.contains(root.current)) return
    const buttons = [...root.current!.querySelectorAll<HTMLElement>("[data-remove]")]
    // After a click the panel takes it: a focused button would start showing what it would do.
    ;((was.byKey && buttons[Math.min(was.at, buttons.length - 1)]) || root.current!).focus({ preventScroll: true })
  })

  const remove = (item: ContextItem) => onRemove && !item.fixed && (
    <Button
      type="button" variant="ghost" size="xs" data-remove={item.id}
      aria-label={t.removeOne(item.label)}
      aria-description={t.would(write(used - item.tokens))}
      aria-disabled={busy !== null || undefined}
      aria-busy={busy === item.id || undefined}
      onPointerEnter={() => setAim({ id: item.id, byKey: false })}
      onPointerLeave={() => setAim(null)}
      onFocus={(event) => { if (event.target.matches(":focus-visible")) setAim({ id: item.id, byKey: true }) }}
      onBlur={() => setAim(null)}
      onClick={(event) => {
        list.current!.style.minHeight = `${list.current!.offsetHeight}px`
        held.current = { node: event.currentTarget, at: [...root.current!.querySelectorAll("[data-remove]")].indexOf(event.currentTarget), byKey: event.detail === 0 }
        void run(item.id, item.label, () => onRemove(item.id))
      }}
      className={cn(touch, "shrink-0 text-muted-foreground hover:bg-foreground/8 hover:text-foreground aria-disabled:opacity-50 aria-busy:opacity-100")}
    >
      {busy === item.id ? <Arc className="size-3.5" /> : t.remove}
    </Button>
  )
  // Everything in a column of its own, so the numbers stand in one line whether there is a button or not.
  const cell = cn("flex w-14 shrink-0 justify-end pointer-coarse:w-16", !onRemove && "hidden")
  const number = (item: ContextItem, className?: string) => <span className={cn("shrink-0 text-end tabular-nums", aimed?.id === item.id && "text-muted-foreground line-through", className)}>{write(item.tokens)}</span>

  return (
    <div
      data-slot="context-panel"
      data-state={state}
      role="group"
      aria-label={t.title}
      tabIndex={-1}
      {...props}
      ref={root}
      className={cn(surface.tray, "flex w-full min-w-0 flex-col rounded-xl text-sm text-foreground ring-1 outline-none", className)}
    >
      <div className={cn(surface.sheet, "gap-0 px-3 pt-2.5 pb-1.5")}>
        <div className="flex items-baseline gap-x-1.5 tabular-nums">
          <Roll text={write(after)} className="text-2xl font-semibold tracking-tight" />
          <span className="min-w-0 truncate text-muted-foreground">{t.of(write(total))}</span>
          <span className="ms-auto flex items-center gap-2 self-center">
            <Tank level={level(after)} tide={compactAt === undefined ? undefined : level(compactAt)} state={state} />
            <Roll text={share(after)} className={cn("min-w-9 text-end font-medium", state === "low" && "text-warning", state === "full" && "text-destructive")} />
          </span>
        </div>

        {/* It fills from the left on every page, like the tank from below. */}
        <div role="meter" aria-label={t.title} aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(used, total)} aria-valuetext={spoken} dir="ltr" className="relative mt-2.5 h-4">
          <span className="absolute inset-x-0 inset-y-0.5 overflow-hidden rounded-sm bg-foreground/6 dark:bg-foreground/10">
            {pieces.map(({ part, ink, from, size, thin, joined }) => (
              <span
                key={part.id}
                data-piece={part.id}
                style={{ left: at(from), width: size > 0 ? `max(calc(${at(size)} - ${joined ? 0 : 1.5}px), 2px)` : "0px", background: thin ? inks[0] : ink }}
                className={cn("absolute inset-y-0 transition-[left,width,top,bottom,opacity,background-color] ease-hf-glide motion-reduce:transition-none", compacting ? "duration-500" : quick, thin && "inset-y-1 animate-pulse motion-reduce:animate-none", !would && on && on !== part.id && "opacity-30")}
              />
            ))}
            <span data-ghost style={{ left: at(after), width: at(would), backgroundImage: stripes(ghost) }} className={cn("absolute inset-y-0 transition-[left,width] ease-hf-glide motion-reduce:transition-none", quick)} />
          </span>
          {/* The water's edge. */}
          <span aria-hidden data-edge style={{ left: at(after) }} className={cn("absolute inset-y-0 -ml-px w-0.5 rounded-full bg-foreground transition-[left,opacity] ease-hf-glide motion-reduce:transition-none", quick, (!would || after <= 0) && "opacity-0")} />
          {compactAt !== undefined && <span aria-hidden data-tide style={{ left: at(compactAt) }} className="absolute -inset-y-0.5 w-px bg-foreground/60" />}
          {used > total && <span aria-hidden style={{ left: at(total) }} className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-destructive" />}
        </div>

        <p className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 text-xs text-muted-foreground tabular-nums">
          <span className={cn("inline-flex items-center gap-1", state === "low" && "font-medium text-warning", state === "full" && "font-medium text-destructive")}>
            {state !== "ok" && <TriangleAlertIcon aria-hidden className="size-3.5 shrink-0" />}
            <Roll text={over ? t.over(write(after - total)) : after === total ? t.full : state === "ok" ? t.left(write(total - after)) : t.low(write(total - after))} />
          </span>
          {!onCompact && mark}
        </p>

        {rows.length ? (
          <ul ref={list} className="-mx-1.5 mt-2 flex flex-col border-t border-foreground/8 pt-1" onPointerLeave={() => setOn(null)}>
            {rows.map(({ part, ink }) => {
              const open = opened.includes(part.id), items = part.items ? [...part.items].sort((a, b) => b.tokens - a.tokens) : []
              const name = (
                <>
                  <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: ink }} />
                  <span className="min-w-0 wrap-anywhere">{part.label}</span>
                  {items.length > 0 && <ChevronRightIcon aria-hidden className={cn("size-3.5 shrink-0 text-muted-foreground transition-[rotate] duration-200 motion-reduce:transition-none rtl:-scale-x-100", open && "rotate-90 rtl:-rotate-90")} />}
                </>
              )
              return (
                <li key={part.id} data-part={part.id} onPointerEnter={() => setOn(part.id)} className="shrink-0">
                  <div className={cn("flex min-h-8 items-center gap-2 rounded-md ps-1.5 pe-0.5 transition-[background-color] duration-150 motion-reduce:transition-none", on === part.id && "bg-foreground/4")}>
                    {items.length ? (
                      <Button type="button" variant="ghost" size="sm" aria-expanded={open} onClick={() => { list.current!.style.minHeight = ""; setOpened(open ? opened.filter((id) => id !== part.id) : [...opened, part.id]) }} className={cn(touch, "-ms-1.5 h-auto min-h-8 min-w-0 shrink justify-start gap-2 px-1.5 py-1 text-start text-sm font-normal whitespace-normal hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent")}>{name}</Button>
                    ) : <span className="flex min-w-0 items-center gap-2 py-1">{name}</span>}
                    {number(part, "ms-auto")}
                    <span className={cell}>{remove(part)}</span>
                  </div>
                  {open && (
                    <ul ref={unfold} className="flex flex-col">
                      {items.map((item) => (
                        <li key={item.id} data-part={item.id} className="flex min-h-7 items-center gap-2 ps-6 pe-0.5 text-muted-foreground">
                          <span dir="auto" className="min-w-0 py-1 wrap-anywhere">{item.label}</span>
                          {number(item, "ms-auto")}
                          <span className={cell}>{remove(item)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        ) : <p className="mt-2 border-t border-foreground/8 pt-2 pb-1.5 text-muted-foreground">{t.empty}</p>}
      </div>

      {(onCompact || failed) && (
        <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 py-1.5 ps-3 pe-1.5">
          {failed && <p role="alert" className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-destructive"><TriangleAlertIcon aria-hidden className="size-3.5 shrink-0" /><span className="min-w-0 wrap-anywhere">{failed}</span></p>}
          {onCompact && !failed && <p className="min-w-0 text-xs text-muted-foreground tabular-nums">{mark}</p>}
          {onCompact && (
            <Button type="button" variant="outline" size="sm" data-compact aria-disabled={busy !== null || !used || undefined} aria-busy={compacting || undefined} onClick={() => { if (used) void run("compact", "", onCompact) }} className={cn(touch, "ms-auto aria-disabled:opacity-60 aria-busy:opacity-100")}>
              {compacting ? <Arc className="size-3.5" /> : <FoldHorizontalIcon aria-hidden />}
              {compacting ? t.compacting : t.compact}
            </Button>
          )}
        </div>
      )}
      <LiveRegion message={news} />
    </div>
  )
}
```
