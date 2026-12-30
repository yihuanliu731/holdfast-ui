# Pager (`pager`)

Page numbers or “load more”, with busy, failure and retry built in, and keyboard focus that stays put after the page turns.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/pager
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/pager
```

## Use

```tsx
import { Pager } from "@/components/holdfast-ui/pager"

<Pager page={page} total={total} pageSize={20} onPageChange={setPage} busy={isFetching} />

<Pager hasMore={hasMore} loaded={items.length} onLoadMore={loadMore} busy={isFetching} error={error} auto />

// Two pagers on one page need different names:
<Pager labels={{ region: "Pages of comments" }} page={page} pageCount={8} onPageChange={setPage} />
```

## When to use it

- Page numbers when people jump around or come back to a spot.
- “Load more” for feeds that are read from the top.

## When to use something else

- A list short enough to show at once.
- `auto` on a page with a footer people need to reach. Leave it off.

## Props

### Pager

| Name | Type | Default | What it does |
|---|---|---|---|
| `page` | `number` |  | Page numbers: the current page, from 1. |
| `pageCount` | `number` |  | Page numbers: how many pages. Or give `total` and `pageSize`. |
| `total` | `number` |  | How many items there are in all. |
| `pageSize` | `number` |  | Page numbers: items on a page. |
| `onPageChange` | `(page: number) => void` |  | Page numbers: asks for another page. |
| `pageSizeOptions` | `number[]` |  | Page numbers: lets the reader choose the page size. |
| `onPageSizeChange` | `(pageSize: number) => void` |  | Required with `pageSizeOptions`. Go back to page 1 here. |
| `hasMore` | `boolean` |  | Load more: there is another batch. |
| `onLoadMore` | `() => void` |  | Load more: asks for the next batch. Set `busy` while it runs. |
| `loaded` | `number` |  | Load more: items on screen. |
| `auto` | `boolean` | `false` | Load more: loads when scrolled into view. The button stays. |
| `busy` | `boolean` | `false` | A request is running; presses are ignored. |
| `error` | `unknown` |  | Why the last request failed. |
| `onRetry` | `() => void` |  | Tries the failed request again. |
| `labels` | `Partial<typeof pagerLabels.en>` |  | Replace any of the built-in texts. |
| `className` | `string` |  | Added to the outer element. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | Moves through previous, the numbers, next and the page size. |
| Enter / Space | Turns the page or loads more. Focus stays in the pager. |

## Reduced motion

The highlight is on the new page at once, and the spinner stands still.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `select`

## Changes

- 0.3.0, 2026-12-28: The highlight slides to the page you pick, and the number rolls.
- 0.2.0, 2026-12-23: The current page is quieter. Load more: a fast second press no longer fetches a batch twice.
- 0.1.0, 2026-12-23: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Arc, Glide, Roll } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { touch } from "@/lib/holdfast-ui/motion"

export const pagerLabels = {
  en: {
    region: "Pagination",
    previous: "Previous",
    next: "Next",
    page: (page: number) => `Page ${page}`,
    position: (page: number, count: number) => `Page ${page} of ${count}`,
    perPage: "Per page",
    loadMore: "Load more",
    loading: "Loading…",
    shown: (loaded: number, total?: number) => (total === undefined ? `${loaded} shown` : `${loaded} of ${total} shown`),
    end: (loaded: number) => (loaded === 0 ? "Nothing to show" : `That’s all ${loaded}`),
    pageFailed: "Couldn’t load that page.",
    moreFailed: "Couldn’t load more.",
    retry: "Try again",
  },
  zh: {
    region: "翻页",
    previous: "上一页",
    next: "下一页",
    page: (page: number) => `第 ${page} 页`,
    position: (page: number, count: number) => `第 ${page} 页，共 ${count} 页`,
    perPage: "每页条数",
    loadMore: "加载更多",
    loading: "正在加载…",
    shown: (loaded: number, total?: number) => (total === undefined ? `已显示 ${loaded} 条` : `已显示 ${loaded} 条，共 ${total} 条`),
    end: (loaded: number) => (loaded === 0 ? "没有可显示的内容" : `共 ${loaded} 条，已全部显示`),
    pageFailed: "这一页加载失败。",
    moreFailed: "后面的内容加载失败。",
    retry: "重试",
  },
}

type Shared = {
  /** A request is running. Presses are ignored until it ends. */
  busy?: boolean
  error?: unknown
  onRetry?: () => void
  labels?: Partial<(typeof pagerLabels)["en"]>
  className?: string
}

type NoMore = { hasMore?: never; onLoadMore?: never; loaded?: never; auto?: never }
type NoPages = { page?: never; pageCount?: never; pageSize?: never; onPageChange?: never; pageSizeOptions?: never; onPageSizeChange?: never }

type Length =
  | { pageCount: number; total?: never; pageSize?: number }
  | { pageCount?: never; total: number; pageSize: number }

type Sizes =
  | { pageSizeOptions?: never; onPageSizeChange?: never }
  | { pageSizeOptions: number[]; pageSize: number; onPageSizeChange: (pageSize: number) => void }

type Numbered = { page: number; onPageChange: (page: number) => void } & Length & Sizes & NoMore

type Continued = {
  hasMore: boolean
  onLoadMore: () => void
  /** How many items are on screen. */
  loaded: number
  total?: number
  /** Loads the next batch when the pager scrolls into view. The button stays for the keyboard. */
  auto?: boolean
} & NoPages

export type PagerProps = Shared & (Numbered | Continued)

/** Seven slots at most, and always seven once there are more pages, so nothing shifts. */
function slots(page: number, count: number): (number | "before" | "after")[] {
  const range = (from: number, length: number) => Array.from({ length }, (_, i) => from + i)
  if (count <= 7) return range(1, count)
  if (page <= 4) return [...range(1, 5), "after", count]
  if (page >= count - 3) return [1, "before", ...range(count - 4, 5)]
  return [1, "before", page - 1, page, page + 1, "after", count]
}

const failedWith = (error: unknown) => error !== undefined && error !== null && error !== false

const pressable = cn(touch, "aria-disabled:cursor-default aria-disabled:opacity-50")

/** Keeps the keyboard inside the pager when the focused control is removed. */
function useKeptFocus() {
  const root = React.useRef<HTMLElement>(null)
  const focused = React.useRef<Element | null>(null)
  React.useLayoutEffect(() => {
    if (!focused.current || focused.current.isConnected) return
    focused.current = null
    if (document.activeElement !== document.body) return
    const current = root.current?.querySelector<HTMLElement>("[aria-current=page]")
    // In a narrow space the numbers are hidden, and hidden things cannot take focus.
    if (current?.offsetParent) current.focus()
    else root.current?.focus()
  })
  return {
    ref: root,
    tabIndex: -1,
    onFocus: (event: React.FocusEvent) => { focused.current = event.target },
    onBlur: (event: React.FocusEvent) => {
      const left = event.target
      // Removing a focused element also blurs it, so look again once the DOM has settled.
      queueMicrotask(() => {
        if (left.isConnected && !root.current?.contains(document.activeElement)) focused.current = null
      })
    },
  }
}

const frame = "@container flex w-full min-w-0 flex-col items-center gap-2 rounded-lg text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

function Failure({ message, children }: { message: string; children?: React.ReactNode }) {
  return (
    <div data-slot="pager-error" className="flex flex-wrap items-center justify-center gap-2 text-center">
      <TriangleAlertIcon aria-hidden className="size-4 shrink-0 text-warning" />
      <span className="min-w-0 wrap-anywhere">{message}</span>
      {children}
    </div>
  )
}

export function Pager(props: PagerProps) {
  return props.hasMore === undefined ? <PageNumbers {...props} /> : <LoadMore {...props} />
}

function PageNumbers({ page, pageCount, total, pageSize, onPageChange, pageSizeOptions, onPageSizeChange, busy = false, error, onRetry, labels, className }: Extract<PagerProps, { page: number }>) {
  const t = useLabels(pagerLabels, labels)
  const kept = useKeptFocus()
  const count = Math.max(0, pageCount ?? Math.ceil(total / Math.max(1, pageSize)))
  const current = Math.min(Math.max(1, page), Math.max(1, count))
  const failed = failedWith(error)
  if (count === 0 && !busy && !failed && !pageSizeOptions) return null

  const go = (next: number) => {
    if (busy || next === current || next < 1 || next > count) return
    onPageChange(next)
  }
  // Every slot is as wide as the longest number.
  const width = { minWidth: `calc(${String(count).length}ch + 1.5rem)` }
  const step = (to: number, label: string, icon: React.ReactNode, after = false) => (
    <Button variant="outline" className={pressable} aria-disabled={busy || to < 1 || to > count || undefined} onClick={() => go(to)}>
      {!after && icon}
      {label}
      {after && icon}
    </Button>
  )

  return (
    <nav {...kept} data-slot="pager" aria-label={t.region} aria-busy={busy || undefined} className={cn(frame, className)}>
      {failed && !busy && (
        <Failure message={t.pageFailed}>
          {onRetry && <Button variant="outline" size="sm" className={touch} onClick={onRetry}>{t.retry}</Button>}
        </Failure>
      )}
      <div className="flex max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <div className="relative isolate max-w-full">
        <Glide to="[aria-current=page]" className="rounded-lg bg-foreground/8" />
        <ul className="flex max-w-full flex-wrap items-center justify-center gap-1">
          <li>{step(current - 1, t.previous, <ChevronLeftIcon aria-hidden />)}</li>
          {slots(current, count).map((slot) =>
            typeof slot === "number" ? (
              <li key={slot} className="hidden @xl:block">
                <Button
                  variant="ghost"
                  className={cn(touch, "tabular-nums aria-disabled:cursor-default", slot === current ? "hover:bg-transparent dark:hover:bg-transparent" : "text-muted-foreground")}
                  style={width}
                  aria-label={t.page(slot)}
                  aria-current={slot === current ? "page" : undefined}
                  aria-disabled={(busy && slot !== current) || undefined}
                  onClick={() => go(slot)}
                >
                  {slot}
                </Button>
              </li>
            ) : (
              <li key={slot} aria-hidden className="hidden text-center text-muted-foreground @xl:block" style={width}>…</li>
            )
          )}
          <li className="min-w-16 px-1 text-center tabular-nums @xl:hidden">
            <span aria-hidden><Roll text={`${count ? current : 0} / ${count}`} /></span>
            <span className="sr-only">{t.position(count ? current : 0, count)}</span>
          </li>
          <li>{step(current + 1, t.next, <ChevronRightIcon aria-hidden />, true)}</li>
        </ul>
        </div>
        {pageSizeOptions && (
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{t.perPage}</span>
            <Select value={pageSize} onValueChange={(next) => { if (!busy && typeof next === "number") onPageSizeChange(next) }}>
              <SelectTrigger aria-label={t.perPage} aria-disabled={busy || undefined} className={cn(touch, "tabular-nums")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {pageSizeOptions.map((size) => <SelectItem key={size} value={size} className="tabular-nums pointer-coarse:min-h-11">{size}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      <LiveRegion message={busy ? "" : failed ? t.pageFailed : t.position(count ? current : 0, count)} />
    </nav>
  )
}

function LoadMore({ hasMore, onLoadMore, loaded, total, auto = false, busy = false, error, onRetry, labels, className }: Extract<PagerProps, { hasMore: boolean }>) {
  const t = useLabels(pagerLabels, labels)
  const kept = useKeptFocus()
  const failed = failedWith(error)

  // The observer and a click can both ask before the parent has had time to say it is busy.
  const asked = React.useRef(false)
  const [answers, setAnswers] = React.useState(0)
  React.useEffect(() => {
    asked.current = false
  }, [busy, loaded, error, hasMore, answers])
  const ask = (request: () => unknown) => {
    if (busy || asked.current) return
    asked.current = true
    const answer = request(), again = () => setAnswers((n) => n + 1)
    // Nothing above changes when `busy` is not passed and the same error comes back.
    if (answer instanceof Promise) answer.finally(again)
    else setTimeout(again, 500)
  }
  const more = React.useRef(() => {})
  React.useLayoutEffect(() => {
    more.current = () => ask(onLoadMore)
  })

  const { ref } = kept
  // Observing again after each batch keeps loading while the pager is still in view.
  React.useLayoutEffect(() => {
    const target = ref.current
    if (!auto || !hasMore || busy || failed || !target) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) more.current()
    }, { rootMargin: "200px" })
    observer.observe(target)
    return () => observer.disconnect()
  }, [auto, hasMore, busy, failed, loaded, ref])

  const summary = hasMore ? t.shown(loaded, total) : t.end(loaded)

  return (
    <nav {...kept} data-slot="pager" aria-label={t.region} aria-busy={busy || undefined} className={cn(frame, className)}>
      {failed && !busy && <Failure message={t.moreFailed} />}
      {hasMore && (
        // One button for all three states, so the keyboard never loses it.
        <Button
          variant="outline"
          className={cn(touch, "aria-disabled:cursor-progress aria-disabled:opacity-80")}
          aria-disabled={busy || undefined}
          onClick={() => ask(failed && onRetry ? onRetry : onLoadMore)}
        >
          {busy && <Arc />}
          {busy ? t.loading : failed ? t.retry : t.loadMore}
        </Button>
      )}
      <p className="text-center text-muted-foreground tabular-nums">{summary}</p>
      <LiveRegion message={busy ? "" : failed ? t.moreFailed : summary} />
    </nav>
  )
}
```
