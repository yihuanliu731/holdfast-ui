# 翻页 (`pager`)

页码翻页或「加载更多」，忙碌、失败、重试都带着，翻完页键盘焦点还在原地。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/pager
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/pager
```

## 用法

```tsx
import { Pager } from "@/components/holdfast-ui/pager"

<Pager page={page} total={total} pageSize={20} onPageChange={setPage} busy={isFetching} />

<Pager hasMore={hasMore} loaded={items.length} onLoadMore={loadMore} busy={isFetching} error={error} auto />

// Two pagers on one page need different names:
<Pager labels={{ region: "Pages of comments" }} page={page} pageCount={8} onPageChange={setPage} />
```

## 什么时候用

- 需要跳页、或者下次还要找回某个位置时，用页码式。
- 从头往下看的动态流，用续载式。

## 什么时候别用

- 一屏能放下的短列表。
- 页面底部有要点的内容时，不要开 `auto`。

## 参数

### Pager

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `page` | `number` |  | 页码式：当前页，从 1 开始。 |
| `pageCount` | `number` |  | 页码式：总页数。也可以传 `total` 和 `pageSize`。 |
| `total` | `number` |  | 一共多少条。 |
| `pageSize` | `number` |  | 页码式：每页几条。 |
| `onPageChange` | `(page: number) => void` |  | 页码式：要换到哪一页。 |
| `pageSizeOptions` | `number[]` |  | 页码式：让人自己选每页条数。 |
| `onPageSizeChange` | `(pageSize: number) => void` |  | 和 `pageSizeOptions` 一起传。一般在这里回到第 1 页。 |
| `hasMore` | `boolean` |  | 续载式：后面还有没有。 |
| `onLoadMore` | `() => void` |  | 续载式：要下一批。请求期间把 `busy` 设为 true。 |
| `loaded` | `number` |  | 续载式：已经显示了几条。 |
| `auto` | `boolean` | `false` | 续载式：滚到附近就自动加载，按钮照样保留。 |
| `busy` | `boolean` | `false` | 请求中，这时按了不算。 |
| `error` | `unknown` |  | 上一次请求为什么失败。 |
| `onRetry` | `() => void` |  | 把失败的请求再发一次。 |
| `labels` | `Partial<typeof pagerLabels.en>` |  | 换掉自带的文字。 |
| `className` | `string` |  | 加在最外层元素上。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Tab | 依次经过上一页、页码、下一页、每页条数。 |
| Enter / Space | 翻页或加载更多，焦点留在翻页区。 |

## 减少动画时

高亮直接到新的一页，转圈图标停住不转。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `select`

## 更新记录

- 0.3.0, 2026-12-28: 高亮滑到你点的那一页，数字滚过去。
- 0.2.0, 2026-12-23: 当前页码不再抢眼。加载更多：手快多点一下不会再取两遍。
- 0.1.0, 2026-12-23: 第一版。

## 源码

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
