# Data view (`data-view`)

A region that shows fetched data through loading, refreshing, failing and being empty, and never clears what you were reading because a later request failed.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/data-view
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/data-view
```

## Use

```tsx
import { DataView, useAsyncData } from "@/components/holdfast-ui/data-view"

const members = useAsyncData((signal) => api.members(query, { signal }), [query])

<DataView {...members} filtered={query !== ""} onClearFilters={() => setQuery("")}>
  {(list) => <MemberList list={list} />}
</DataView>

// Polling shows no sign of itself:
useEffect(() => {
  const timer = setInterval(() => void members.reload({ background: true }), 30_000)
  return () => clearInterval(timer)
}, [members.reload])

// With TanStack Query:
// it has no "failures in a row", so count them where the request is made.
const failures = useRef(0)
const q = useQuery({
  queryKey: ["members", query],
  queryFn: async ({ signal }) => {
    try {
      const list = await api.members(query, { signal })
      failures.current = 0
      return list
    } catch (error) {
      failures.current += 1
      throw error
    }
  },
  placeholderData: keepPreviousData,
  retry: false,
})

<DataView
  status={q.isPending ? "loading" : q.isError ? "error" : "ready"}
  data={q.data}
  // If you also set refetchInterval, leave those fetches out of this flag.
  refreshing={q.isFetching}
  error={q.error}
  attempt={failures.current}
  failedAt={q.errorUpdatedAt}
  onRetry={() => void q.refetch()}
>
  {(list) => <MemberList list={list} />}
</DataView>
```

## When to use it

- Lists, tables and panels that wait on a server.
- Screens that refresh or poll while someone is reading them.

## When to use something else

- One click that saves or sends. Use `async-button`.
- Data that is already on the page. Render it directly.

## Props

### DataView

| Name | Type | Default | What it does |
|---|---|---|---|
| `status` | `"loading" \| "ready" \| "error"` |  | Where the first load stands. |
| `data` | `T \| undefined` |  | Once defined, it stays on screen. |
| `children` | `(data: T) => ReactNode` |  | Draws the data. |
| `isEmpty` | `boolean \| (data: T) => boolean` |  | Without it, an empty array counts as empty. |
| `filtered` | `boolean` | `false` | A filter is narrowing the result, so an empty one means “no matches”. |
| `onClearFilters` | `() => void` |  | Offers a way out of “no matches”. |
| `refreshing` | `boolean` | `false` | A request the reader should know about is running. |
| `error` | `unknown` |  | Why the last request failed. |
| `attempt` | `number` | `0` | Failures in a row. From two on, the message says so. |
| `failedAt` | `number` |  | When the last one failed, in milliseconds. |
| `onRetry` | `() => void` |  | Shows a retry button next to the failure. |
| `skeleton` | `ReactNode` |  | Stands in for the content during the first load. |
| `empty` | `ReactNode` |  | Replaces “nothing here yet”, for example with the next step. |
| `labels` | `Partial<typeof dataViewLabels.en>` |  | Replace any of the built-in texts. |
| `className` | `string` |  | Added to the outer element. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter / Space | Retries or clears the filters. When the button goes away, focus stays on the data region. |

## Reduced motion

No light passes, and the content is simply there.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `skeleton`

## Changes

- 0.3.0, 2026-12-28: A light passes over the placeholder and the refresh line, and an answer that was waited for comes in. The retry button keeps its width.
- 0.2.0, 2026-12-23: New look for the notice above old data.
- 0.1.0, 2026-12-23: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { CircleAlertIcon, InboxIcon, SearchXIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Arc } from "@/lib/holdfast-ui/animate"
import { useLabels, useLocale } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { motion, touch } from "@/lib/holdfast-ui/motion"
import { useLatestRequest } from "@/lib/holdfast-ui/use-latest-request"

export const dataViewLabels = {
  en: {
    region: "Results",
    loading: "Loading…",
    slow: "Still loading. This is taking longer than usual.",
    loaded: "Loaded",
    recovered: "Up to date again",
    failed: "Couldn’t load this.",
    stale: "Couldn’t refresh. You’re seeing what loaded earlier.",
    repeated: (attempt: number, time: string) => `Still failing: attempt ${attempt} failed${time && ` at ${time}`}.`,
    retry: "Try again",
    retrying: "Trying again…",
    empty: "Nothing here yet",
    noMatches: "Nothing matches these filters",
    clearFilters: "Clear filters",
  },
  zh: {
    region: "内容",
    loading: "正在加载…",
    slow: "仍在加载，用时比平时长。",
    loaded: "加载完成",
    recovered: "已更新到最新",
    failed: "加载失败，请重试。",
    stale: "刷新失败，现在看到的是之前的内容。",
    repeated: (attempt: number, time: string) => `仍然失败：已经试了 ${attempt} 次${time && `（${time}）`}。`,
    retry: "重试",
    retrying: "正在重试…",
    empty: "暂时没有内容",
    noMatches: "没有符合筛选条件的内容",
    clearFilters: "清除筛选",
  },
}

export type DataViewStatus = "loading" | "ready" | "error"

export interface DataViewProps<T> {
  status: DataViewStatus
  /** Once this is defined it stays on screen, whatever happens to later requests. */
  data: T | undefined
  children: (data: T) => React.ReactNode
  /** Without it, an empty array counts as empty. */
  isEmpty?: boolean | ((data: T) => boolean)
  /** A filter or a search is narrowing the result. */
  filtered?: boolean
  onClearFilters?: () => void
  /** A request is running that the reader should know about. Leave background polling out. */
  refreshing?: boolean
  error?: unknown
  /** How many requests in a row have failed. */
  attempt?: number
  /** When the last one failed, in milliseconds since 1970. */
  failedAt?: number
  onRetry?: () => void
  /** Stands in for the content during the first load. */
  skeleton?: React.ReactNode
  /** Replaces the built-in "nothing here yet", for example to offer the next step. */
  empty?: React.ReactNode
  labels?: Partial<(typeof dataViewLabels)["en"]>
  className?: string
}

export function DataView<T>({ status, data, children, isEmpty, filtered = false, onClearFilters, refreshing = false, error, attempt = 0, failedAt, onRetry, skeleton, empty, labels, className }: DataViewProps<T>) {
  const t = useLabels(dataViewLabels, labels)
  const locale = useLocale()
  const failed = status === "error" || (error !== undefined && error !== null && error !== false)
  const waiting = data === undefined && !failed

  // 0: show nothing yet, 1: placeholder, 2: also say what is going on.
  const [stage, setStage] = React.useState(0)
  React.useEffect(() => {
    if (!waiting) return
    const placeholder = setTimeout(() => setStage(1), 400)
    const explain = setTimeout(() => setStage(2), 3000)
    return () => {
      clearTimeout(placeholder)
      clearTimeout(explain)
      setStage(0)
    }
  }, [waiting])

  const nothing = data !== undefined && (typeof isEmpty === "function" ? isEmpty(data) : (isEmpty ?? (Array.isArray(data) && data.length === 0)))
  // While a request runs, `data` still answers the previous question. Judge an empty
  // result by the filters it was fetched with, or clearing them flashes "nothing yet".
  const [answeredFiltered, setAnsweredFiltered] = React.useState(filtered)
  if (!refreshing && answeredFiltered !== filtered) setAnsweredFiltered(filtered)
  const narrowed = refreshing ? answeredFiltered : filtered

  const time = failedAt ? new Date(failedAt).toLocaleTimeString(locale === "zh" ? "zh-CN" : "en-US") : ""
  const problem = attempt > 1 ? t.repeated(attempt, time) : data === undefined ? t.failed : t.stale

  const [past, setPast] = React.useState({ failed: false, waited: false })
  if ((failed && !past.failed) || (stage > 0 && !past.waited)) setPast({ failed: past.failed || failed, waited: past.waited || stage > 0 })

  const announcement = failed ? problem
    : data === undefined ? (stage === 2 ? t.slow : "")
    : nothing ? (narrowed ? t.noMatches : t.empty)
    : past.failed ? t.recovered
    : past.waited ? t.loaded
    : ""
  // An ordinary refresh says nothing: hold the last message until there is an outcome.
  const [spoken, setSpoken] = React.useState(announcement)
  if (!(refreshing && data !== undefined && !failed) && spoken !== announcement) setSpoken(announcement)

  const root = React.useRef<HTMLDivElement>(null)
  const focused = React.useRef<Element | null>(null)
  // Retry and "clear filters" vanish when they work. Keep the keyboard here, not on <body>.
  React.useLayoutEffect(() => {
    if (!focused.current || focused.current.isConnected) return
    focused.current = null
    if (document.activeElement === document.body) root.current?.focus()
  })

  const retry = onRetry && (
    <Button
      variant="outline"
      size="sm"
      aria-disabled={refreshing || undefined}
      className={cn(touch, "aria-disabled:cursor-progress aria-disabled:opacity-80")}
      onClick={() => { if (!refreshing) onRetry() }}
    >
      {/* As wide as the longer of the two, so that the notice does not break differently half way. */}
      <span className="grid *:col-start-1 *:row-start-1 *:inline-flex *:items-center *:justify-center *:gap-1.5">
        <span className={cn(refreshing && "invisible")}>{t.retry}</span>
        <span className={cn(!refreshing && "invisible")}>{refreshing && <Arc />}{t.retrying}</span>
      </span>
    </Button>
  )
  const Alarm = attempt > 1 ? CircleAlertIcon : TriangleAlertIcon
  const alarm = <Alarm aria-hidden className={cn("size-4 shrink-0", attempt > 1 ? "text-destructive" : "text-warning")} />

  let body: React.ReactNode
  if (data === undefined && failed) {
    body = (
      <div data-slot="data-view-error" className={cn("flex flex-col items-center gap-3 rounded-xl border p-8 text-center text-sm", attempt > 1 && "border-destructive/40")}>
        {alarm}
        <p className="max-w-full wrap-anywhere">{problem}</p>
        {retry}
      </div>
    )
  } else if (data === undefined) {
    body = stage > 0 && (
      <div data-slot="data-view-loading" className="flex flex-col gap-3">
        {stage === 2 && <p className="text-sm text-muted-foreground">{t.slow}</p>}
        <div aria-hidden className={cn("flex flex-col gap-3 **:data-[slot=skeleton]:animate-none", motion.shimmer)}>
          {skeleton ?? ["w-full", "w-5/6", "w-2/3"].map((width) => <Skeleton key={width} className={cn("h-9", width)} />)}
        </div>
        <span className="sr-only">{t.loading}</span>
      </div>
    )
  } else {
    const Blank = narrowed ? SearchXIcon : InboxIcon
    body = (
      <>
        {failed ? (
          <div data-slot="data-view-notice" className={cn("flex animate-hf-rise flex-wrap items-center gap-2 rounded-lg py-1.5 pr-1.5 pl-3 text-sm motion-reduce:animate-none", attempt > 1 ? "bg-destructive/8 text-destructive" : "bg-warning-vivid/12 text-warning")}>
            {alarm}
            <p className="min-w-32 flex-1 py-1 leading-5 wrap-anywhere">{problem}</p>
            {retry}
          </div>
        ) : (
          // On top of the gap above, so nothing moves and no room is kept for it.
          refreshing && <div data-slot="data-view-refreshing" aria-hidden className="absolute inset-x-0 -top-1.5 h-0.5 overflow-hidden rounded-full bg-primary/15">
            <div className="size-full animate-hf-sweep bg-linear-to-r from-transparent via-primary to-transparent motion-reduce:animate-none" />
          </div>
        )}
        {!nothing ? (
          // After a wait the answer comes in; without one it is simply there.
          <div data-slot="data-view-content" className={cn("min-w-0", (past.waited || past.failed) && "animate-hf-rise motion-reduce:animate-none")}>{children(data)}</div>
        ) : !narrowed && empty !== undefined ? (
          empty
        ) : (
          <div data-slot="data-view-empty" className="flex animate-hf-rise flex-col items-center gap-3 rounded-xl border border-dashed p-8 motion-reduce:animate-none text-center text-sm">
            <span aria-hidden className="grid size-10 place-items-center rounded-xl border bg-linear-to-b from-card to-muted text-muted-foreground shadow-xs"><Blank className="size-5" /></span>
            <p className="max-w-full wrap-anywhere">{narrowed ? t.noMatches : t.empty}</p>
            {narrowed && onClearFilters && (
              <Button variant="outline" size="sm" className={touch} aria-disabled={refreshing || undefined} onClick={() => { if (!refreshing) onClearFilters() }}>
                {t.clearFilters}
              </Button>
            )}
          </div>
        )}
      </>
    )
  }

  return (
    <div
      ref={root}
      data-slot="data-view"
      role="group"
      aria-label={t.region}
      aria-busy={refreshing || waiting || undefined}
      tabIndex={-1}
      className={cn("relative flex w-full min-w-0 flex-col gap-2 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className)}
      onFocus={(event) => { focused.current = event.target }}
      onBlur={(event) => {
        const left = event.target
        // Removing a focused element also blurs it, so look again once the DOM has settled.
        queueMicrotask(() => {
          if (left.isConnected && !root.current?.contains(document.activeElement)) focused.current = null
        })
      }}
    >
      {body}
      <LiveRegion message={spoken} />
    </div>
  )
}

interface AsyncState<T> {
  deps: React.DependencyList
  data?: T
  error?: unknown
  attempt: number
  failedAt?: number
  pending: boolean
}

const sameDeps = (a: React.DependencyList, b: React.DependencyList) => a.length === b.length && a.every((value, i) => Object.is(value, b[i]))

/**
 * Fetches on mount and whenever `deps` change, keeping the last answer while the
 * next one is on its way. Spread the result into `<DataView>`.
 *
 * `reload({ background: true })` is for polling: it shows no sign of itself, a
 * failure changes nothing, and it is skipped while another request is running.
 */
export function useAsyncData<T>(fetcher: (signal: AbortSignal) => Promise<T>, deps: React.DependencyList) {
  const { run } = useLatestRequest()
  const [state, setState] = React.useState<AsyncState<T>>({ deps, attempt: 0, pending: true })
  const latest = React.useRef({ fetcher, deps })
  React.useLayoutEffect(() => {
    latest.current = { fetcher, deps }
  })
  const running = React.useRef(false)

  const reload = React.useCallback(async (options?: { background?: boolean }) => {
    const background = options?.background === true
    if (background && running.current) return
    const asked = latest.current.deps
    running.current = true
    if (!background) {
      // A different question starts with a clean record; the same one keeps its error until it succeeds.
      setState((s) => (sameDeps(s.deps, asked) ? { ...s, pending: true } : { deps: asked, data: s.data, attempt: 0, pending: true }))
    }
    try {
      const answer = await run((signal) => latest.current.fetcher(signal))
      if (!answer) return
      running.current = false
      setState({ deps: asked, data: answer.value, attempt: 0, pending: false })
    } catch (cause) {
      running.current = false
      // `Promise.reject()` has no reason, and is a failure all the same.
      const error = cause || new Error()
      if (!background) setState((s) => ({ ...s, error, attempt: s.attempt + 1, failedAt: Date.now(), pending: false }))
    }
  }, [run])

  React.useEffect(() => {
    void reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the list is the caller's, like the one of useEffect
  }, deps)

  // Known during render, before the effect runs, so no frame shows old data as current.
  const outdated = !sameDeps(state.deps, deps)
  const error = outdated ? undefined : state.error
  const status: DataViewStatus = state.data !== undefined ? "ready" : error !== undefined ? "error" : "loading"
  return {
    status,
    data: state.data,
    error,
    attempt: outdated ? 0 : state.attempt,
    failedAt: outdated ? undefined : state.failedAt,
    refreshing: outdated || state.pending,
    onRetry: () => void reload(),
    reload,
  }
}
```
