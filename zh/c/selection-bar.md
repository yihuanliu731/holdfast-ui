# 批量操作条 (`selection-bar`)

列表里一勾选就从底部浮出来，写着选了几项、能做什么。点删除，整条原地变成确认、处理中、完成，宽度跟着内容伸缩。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/selection-bar
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/selection-bar
```

## 用法

```tsx
import { SelectionBar } from "@/components/holdfast-ui/selection-bar"

<div className="h-96 overflow-y-auto">
  <ul>…</ul>
  {/* Right after the list, in the box that scrolls: it makes its own room, and the last row stays free. */}
  <SelectionBar
    placement="list"
    count={selected.length}
    onClear={() => setSelected([])}
    actions={[
      { id: "move", label: "Move", icon: <FolderInputIcon />, onSelect: openMoveDialog },
      { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, confirm: true, done: "Deleted", onSelect: () => api.delete(selected) },
    ]}
  />
</div>

// At the bottom of the window, give the list room below while something is selected:
<ul className={selected.length ? "pb-20" : undefined}>…</ul>
<SelectionBar count={selected.length} onClear={clear} actions={actions} />
```

## 什么时候用

- 能勾选多项、对它们做同一件事的列表和表格。

## 什么时候别用

- 用了 `data-grid`：给它传 `bulkActions`，这条会自动带上。
- 只针对一行的操作，放在那一行里。
- 会永久丢掉一大批东西的，用 `confirm`，它会逐条写明失去什么。

## 参数

### SelectionBar

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `count` | `number` |  | 选了几项。选中第一项时浮出，清空后落下。 |
| `actions` | `SelectionAction[]` |  | 能做的操作，常用的放前面，放不下的进「更多」。每项有 `id`、`label`、`onSelect`，可选 `icon`、`confirm`（先在条里问一句）、`danger`（标红）、`tucked`（总在菜单里）、`keep`（做完保留选择）、`doing`、`done`（处理中、完成时的文字）、`failed`（按错误写出失败原因）。`onSelect` 返回 promise 时，处理过程和结果都显示在条里。 |
| `onClear` | `() => void` |  | 清空选择。点清除、按 Escape、操作一完成就会调用。处理期间又勾了别的，就不会清空，由你的操作自己去掉处理过的那几项。 |
| `placement` | `"window" \| "list" \| "tray"` | `"window"` | `window`：在屏幕底部。`list`：紧跟在列表后面、放在同一个滚动框里，它会自己占出位置，不会压住最后一行。`tray`：它就是列表下面那一条，不浮起来，`data-grid` 用的就是这种。 |
| `everything` | `{ page, total, on, onChange }` |  | 已加载的全勾上了、后面还有更多时传。操作条会问一句：只选这一页的 `page` 条，还是全部 `total` 条。`on` 是当前的回答，`count` 要跟着变。 |
| `labels` | `{ bar, selected, reach, more, clear, ask, cancel, doing, done, failed, retry, which, page, all }` |  | 换掉自带的文字。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| F6 | 从任何地方跳进操作条；有通知时再按一次到通知，最后回到原处。 |
| ← → | 在操作之间移动。 |
| Escape | 正在确认时取消确认，否则清除选择。 |

## 减少动画时

操作条直接出现和消失，宽度直接到位。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `dropdown-menu`

## 更新记录

- 0.3.0, 2026-12-28: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { Toolbar } from "@base-ui/react/toolbar"
import { CircleAlertIcon, EllipsisIcon, TriangleAlertIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button, buttonVariants } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Arc, byKeys, Glide, Roll, still, Tick, useFlow, useGrow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, motion, touch } from "@/lib/holdfast-ui/motion"

export const selectionBarLabels = {
  en: {
    bar: "Selected items",
    selected: (count: number) => `${count.toLocaleString("en-US")} selected`,
    reach: (text: string) => `${text}. Press F6 to choose an action.`,
    more: "More",
    clear: "Clear selection",
    ask: (action: string, count: number) => `${action} ${count === 1 ? "1 item" : `${count.toLocaleString("en-US")} items`}?`,
    cancel: "Cancel",
    doing: "Working…",
    done: "Done",
    failed: "That did not work",
    retry: "Try again",
    which: "Which ones",
    page: (count: number) => `${count.toLocaleString("en-US")} on this page`,
    all: (count: number) => `All ${count.toLocaleString("en-US")}`,
  },
  zh: {
    bar: "所选内容",
    selected: (count: number) => `已选 ${count.toLocaleString("en-US")} 项`,
    reach: (text: string) => `${text}，按 F6 选择操作`,
    more: "更多",
    clear: "清除选择",
    ask: (action: string, count: number) => `${action} ${count.toLocaleString("en-US")} 项？`,
    cancel: "取消",
    doing: "正在处理…",
    done: "完成",
    failed: "没有成功",
    retry: "重试",
    which: "选哪些",
    page: (count: number) => `这一页 ${count.toLocaleString("en-US")} 条`,
    all: (count: number) => `全部 ${count.toLocaleString("en-US")} 条`,
  },
}

export interface SelectionAction {
  id: string
  label: string
  icon?: React.ReactNode
  /** Return a promise, or anything else with a `then`, and the bar shows the work and its end by itself. Return nothing for what goes on elsewhere, such as a dialog. */
  onSelect: () => unknown
  /** Asks first, in the bar itself: `true`, or the question in your own words. */
  confirm?: boolean | string
  /** Something is lost by it: it turns red. */
  danger?: boolean
  /** Always in the menu, also when there is room. */
  tucked?: boolean
  /** The selection stays when it is done. Copying, for example. */
  keep?: boolean
  /** Shown while it runs, and when it is done: "Deleting 3 files", "3 files deleted". */
  doing?: string
  done?: string
  /** Says what went wrong, from the error. Without it: "That did not work". */
  failed?: (error: unknown) => string
}

export interface SelectionBarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** How many are selected. The bar comes up with the first, and drops after the last. */
  count: number
  /** What can be done with them, the most useful first. What does not fit goes into a menu. */
  actions: SelectionAction[]
  /** Clear your selection. Called by the button, by Escape, and the moment an action is done, unless more was selected while it ran. */
  onClear: () => void
  /** `window`: at the bottom of the screen. `list`: put it right after the list, in the box that scrolls. It then makes its own room, and never lies on the last row. `tray`: it is the line below the list, and floats nowhere. That is how `data-grid` uses it. */
  placement?: "window" | "list" | "tray"
  /** Give this once everything that is loaded is selected and there is more of it. The bar then asks which is meant: this page, or all. `count` follows your answer. */
  everything?: { page: number; total: number; on: boolean; onChange: (on: boolean) => void }
  labels?: Partial<(typeof selectionBarLabels)["en"]>
}

type Face = { kind: "idle" } | { kind: "ask" | "busy" | "done" | "failed"; action: SelectionAction; count: number; reason?: string }

/** Not only promises: a query that is sent when somebody waits for it has a `then` as well. */
const waits = (answer: unknown) => typeof (answer as PromiseLike<unknown> | undefined | null)?.then === "function"

const reachable = "button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex]:not([tabindex='-1'])"
const popup = "[role=dialog][data-open], [role=alertdialog][data-open], [role=menu][data-open], [role=listbox][data-open]"
const field = "input:not([type=checkbox], [type=radio]), textarea, [contenteditable=true]"

/** What the others need to know about a bar that is up. */
interface Up { root: HTMLElement; home: HTMLElement | null; working: boolean; from: HTMLElement[]; inside: () => boolean; enter: () => void; back: () => void; escape: () => void }
/** The bars that are up, the last to come at the end. One press of a key is for one of them. */
const up: Up[] = []
/** The way F6 takes through them, from the one it came to first. */
let tour: Up[] = []
let covered = false

/** The one with the focus, else the one beside it, else the last to come. */
function nearest(some: Up[]) {
  const late = [...some].reverse()
  return late.find((bar) => bar.inside()) ?? late.find((bar) => bar.home?.contains(document.activeElement)) ?? late[0]
}

/**
 * Heard twice. On its way down only to see what is open, and to be faster than the dialog around the bar,
 * which would close. Everything else waits until it is on its way up: whoever has a use for the key,
 * something that is being dragged or a field, has taken it by then, and the bar never hears of it.
 */
function heard(event: KeyboardEvent) {
  if (event.key !== "Escape" && event.key !== "F6") return
  const down = event.eventPhase === Event.CAPTURING_PHASE, target = event.target as Element
  const bar = nearest(event.key === "Escape" ? up.filter(({ working }) => !working) : up)
  if (!bar) return
  if (down) {
    const open = [...document.querySelectorAll(popup)]
    covered = open.some((one) => !one.contains(bar.root))
    if (event.key === "F6" || !open.length) return
  }
  const sheet = target.closest("[role=dialog], [role=alertdialog]")
  if (covered || event.defaultPrevented || (sheet && !sheet.contains(bar.root))) return
  const take = () => { event.preventDefault(); event.stopPropagation() }
  if (event.key === "Escape") {
    if (target.closest(field)) return
    take()
    return bar.escape()
  }
  const inside = bar.inside()
  if (!inside || !tour.includes(bar)) tour = [bar, ...up.filter((one) => one !== bar)]
  const next = inside ? tour.slice(tour.indexOf(bar) + 1).find((one) => up.includes(one)) : bar
  if (next) {
    take()
    next.enter()
    if (inside) next.from = bar.from
    return
  }
  // Back to the list, and then to whoever else answers to this key, such as the notifications: from there
  // the focus comes back to the list too. When nobody does, the browser must not take it.
  bar.back()
  window.addEventListener("keydown", (last) => { if (last === event) last.preventDefault() }, { once: true })
}

/** Puts a bar among those that are up. Returns how it leaves them. */
function raise(bar: Up) {
  const page = document.documentElement
  if (up.push(bar) === 1) for (const down of [true, false]) page.addEventListener("keydown", heard, down)
  return () => {
    up.splice(up.indexOf(bar), 1)
    if (!up.length) for (const down of [true, false]) page.removeEventListener("keydown", heard, down)
  }
}

export function SelectionBar({ count, actions: given, onClear, placement = "window", everything, labels, className, ...props }: SelectionBarProps) {
  const t = useLabels(selectionBarLabels, labels), flat = placement === "tray"
  const [face, setFace] = React.useState<Face>({ kind: "idle" })
  const [seen, setSeen] = React.useState(count)
  // Going down it still says what it said last.
  const [last, setLast] = React.useState(count)
  const [first, setFirst] = React.useState(count)
  // Counts how often it came up. Each time it comes as a whole: what changed while it was away does not move.
  const [round, setRound] = React.useState(0)
  const [turned, setTurned] = React.useState(false)
  // How many actions have room. Not known before it has been measured, and finding out is no reason to move.
  const [fits, setFits] = React.useState<number>()
  const [gone, setGone] = React.useState(false)
  // Below a table it comes and goes with every tick. By keyboard it is simply there.
  const [quick, setQuick] = React.useState(false)
  // Whoever asks for the actions of what is selected has none to give once nothing is. Going down it keeps those it had.
  const [kept, setKept] = React.useState(given)
  if (count && kept !== given) setKept(given)
  const actions = flat && !count ? kept : given
  if (seen !== count) {
    setSeen(count)
    if (!count || !seen) setQuick(byKeys())
    if (count) setLast(count)
    // Somebody goes on selecting: what was done has been seen, and the bar is there for the new ones.
    if (count > seen && face.kind === "done") setFace({ kind: "idle" })
    if (count && !seen) {
      setFirst(count)
      if (face.kind !== "busy") {
        setFace({ kind: "idle" })
        setRound(round + 1)
        setTurned(false)
      }
    }
    if (count && gone) setGone(false)
  }
  const working = face.kind === "busy" || face.kind === "done"
  const open = !gone && (count > 0 || working)

  const bar = React.useRef<HTMLDivElement>(null)
  const inner = React.useRef<HTMLDivElement>(null)
  const self = React.useRef({ from: [] } as unknown as Up)
  const enter = React.useRef(false)
  const busy = React.useRef(false)
  const asked = React.useRef(-Infinity)
  /** How it is right now, for work that began some time ago. `more`: something was selected since. */
  const now = React.useRef({ count, more: false, clear: onClear, rest: () => {} })

  // It leaves a picture of the old face, in which nothing may start moving again: see `in-[[inert]]` below.
  const leave = useGrow(inner, face.kind)
  useWidth(bar, inner, flat || fits === undefined ? NaN : round)

  const inside = () => !!bar.current?.contains(document.activeElement)
  const show = (next: Face, focus = inside()) => {
    leave()
    enter.current = focus
    setTurned(true)
    setFace(next)
  }
  // The button that was pressed is gone with its face. The focus goes on to the first of the next one.
  React.useLayoutEffect(() => {
    if (enter.current) bar.current?.querySelector<HTMLElement>("[data-first]")?.focus()
    enter.current = false
  }, [face])

  const remember = (element: Element | null) => {
    self.current.from = []
    for (let e = element; e instanceof HTMLElement && e !== document.body; e = e.parentElement) self.current.from.push(e)
  }
  /** Back to where the hand was. If that row was just deleted, to the nearest thing that is still there. */
  const back = React.useCallback(() => {
    const { from } = self.current, near = from.find((element) => element.isConnected)
    if (!near) return
    // In a table only one cell answers to Tab: that is the one it means.
    const target = near === from[0] ? near : (near.querySelector<HTMLElement>("[tabindex='0']") ?? near.querySelector<HTMLElement>(reachable) ?? near)
    if (target === near && !near.matches(reachable)) near.tabIndex = -1
    target.focus({ preventScroll: true })
  }, [])
  React.useLayoutEffect(() => {
    if (!open && inside()) back()
  }, [open, back])

  const run = async (picked: SelectionAction) => {
    if (busy.current) return
    // The selection may have changed since the question came up. What counts is what is selected when the answer is given.
    const action = actions.find(({ id }) => id === picked.id) ?? picked
    busy.current = true
    now.current.more = false
    const of = { action, count: last }
    try {
      const answer = action.onSelect()
      if (!waits(answer)) return face.kind === "idle" ? undefined : show({ kind: "idle" })
      show({ kind: "busy", ...of })
      await answer
      show({ kind: "done", ...of })
      // At once, and not when the bar goes: whatever is selected from now on is not for this action. What was
      // selected while it ran is not either, so then the selection stays.
      if (!action.keep && !now.current.more) now.current.clear()
    } catch (error) {
      show({ kind: "failed", ...of, reason: action.failed?.(error) })
    } finally {
      busy.current = false
    }
  }
  // Long enough to read it. Any other face ends the wait.
  React.useEffect(() => {
    if (face.kind !== "done") return
    const timer = setTimeout(() => now.current.rest(), 1300)
    return () => clearTimeout(timer)
  }, [face])
  React.useLayoutEffect(() => {
    now.current = {
      count, more: now.current.more || count > now.current.count, clear: onClear,
      // Going down it keeps the face it has.
      rest: () => (count ? show({ kind: "idle" }) : setGone(true)),
    }
  })
  const pick = (action: SelectionAction, when: number, focus?: boolean) => {
    if (!action.confirm) return void run(action)
    asked.current = when
    show({ kind: "ask", action, count: last }, focus)
  }

  React.useLayoutEffect(() => {
    const root = bar.current!.parentElement!.parentElement!
    Object.assign(self.current, {
      root, home: flat ? root.parentElement!.parentElement : root.parentElement, working, inside, back,
      enter: () => { remember(document.activeElement); bar.current?.querySelector<HTMLElement>("[data-first]")?.focus() },
      escape: () => (face.kind === "idle" ? onClear() : show({ kind: "idle" })),
    })
  })
  React.useEffect(() => (open ? raise(self.current) : undefined), [open])

  const action = face.kind === "idle" ? undefined : face.action
  const question = action && (typeof action.confirm === "string" ? action.confirm : t.ask(action.label, last))
  const said = { idle: t.selected(last), ask: question, busy: action?.doing ?? t.doing, done: action?.done ?? t.done, failed: (face.kind !== "idle" && face.reason) || t.failed }[face.kind] ?? ""
  const out = actions.filter((one) => !one.tucked).slice(0, fits), tucked = actions.filter((one) => !out.includes(one))
  // Below a table it has the height of its rows, less the edge of the tray.
  const tall = flat ? "h-[calc(var(--tall,2.5rem)-0.25rem)]" : "h-9", icon = cn(touch, flat && cn(tall, "w-9"))
  const press = cn(touch, tall, "px-3"), edge = flat ? "inset-x-0" : placement === "window" ? "inset-x-4 bottom-4" : "inset-x-2 bottom-3"

  return (
    <>
      <div
        data-slot="selection-bar"
        data-open={open || undefined}
        data-quick={quick || undefined}
        inert={!open}
        {...props}
        className={cn("group/bar", flat ? "relative min-w-0 text-foreground" : "pointer-events-none inset-x-0 bottom-0 z-40", placement === "window" && "fixed", placement === "list" && "sticky h-0 transition-[height] duration-300 ease-hf-glide data-open:h-15 motion-reduce:transition-none pointer-coarse:data-open:h-17", className)}
      >
        <Ruler actions={actions} selected={everything ? <Which {...everything} t={t} tall={press} /> : <span className="px-3 text-sm font-medium whitespace-nowrap tabular-nums">{t.selected(last)}</span>} className={edge} onFit={setFits} />
        <div className={cn("@container flex opacity-0 transition-[translate,opacity,visibility] ease-in group-not-data-open/bar:invisible group-data-open/bar:translate-y-0 group-data-open/bar:transition-[translate,opacity] group-data-open/bar:opacity-100 motion-reduce:transition-none", edge, flat ? "relative translate-y-1 duration-120 group-data-open/bar:duration-280 group-data-open/bar:ease-hf-glide group-data-quick/bar:transition-none!" : "absolute translate-y-[calc(100%+1.5rem)] justify-center duration-180 group-data-open/bar:duration-420 group-data-open/bar:ease-hf-spring")}>
          <div
            ref={bar}
            onFocus={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) remember(event.relatedTarget) }}
            className={cn(flat ? "w-full min-w-0" : "pointer-events-auto max-w-full overflow-clip rounded-xl bg-secondary p-1 shadow-xl ring-1 ring-foreground/10", face.kind === "failed" && "animate-hf-nudge motion-reduce:animate-none")}
          >
            <Toolbar.Root ref={inner} aria-label={t.bar} className={cn("relative flex items-center", flat ? "w-full" : "w-max max-w-[calc(100cqw-0.5rem)]")}>
              <div key={`${fits === undefined} ${round} ${face.kind}`} className={cn("flex min-w-0 items-center gap-1 in-[[inert]]:animate-none in-[[inert]]:**:animate-none", flat && "flex-1", turned && "animate-hf-rise motion-reduce:animate-none")}>
                {/* What is read lies on the sheet, what is pressed on the tray beside it. While it works there is nothing to press, and the words keep the focus. */}
                {face.kind === "idle" && everything ? <Which {...everything} t={t} tall={press} live /> : <span {...(working && { "data-first": true, tabIndex: -1 })} className={cn("flex min-w-0 items-center gap-2 rounded-lg px-3 text-sm font-medium tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:min-h-11", sheet, flat ? "min-h-[calc(var(--tall,2.5rem)-0.25rem)]" : "min-h-9", face.kind !== "idle" && "ps-2.5")}>
                  {face.kind === "ask" && <TriangleAlertIcon aria-hidden className={cn("size-4 shrink-0", action?.danger && "text-destructive")} />}
                  {face.kind === "busy" && <Arc className="size-4 shrink-0" />}
                  {face.kind === "done" && <Tick draw className="size-4 shrink-0 text-success" style={{ animationDelay: "120ms" }} />}
                  {face.kind === "failed" && <CircleAlertIcon aria-hidden className="size-4 shrink-0 text-destructive" />}
                  <span className={face.kind === "idle" ? "whitespace-nowrap" : "py-1 wrap-anywhere"}><Roll text={said} /></span>
                </span>}
                {face.kind === "idle" && (
                  <Row className={flat ? "min-w-0 flex-1" : undefined}>
                    {out.map((one, i) => (
                      <span key={one.id} data-flow={one.id}>
                        <Toolbar.Button data-first={i === 0 || undefined} render={<Button variant="ghost" className={cn(press, look(one))} />} onClick={(event) => pick(one, event.timeStamp)}>{one.icon}{one.label}</Toolbar.Button>
                      </span>
                    ))}
                    {tucked.length > 0 && (
                      <span data-flow="*more">
                        <DropdownMenu>
                          <Toolbar.Button data-first={!out.length || undefined} render={<DropdownMenuTrigger render={<Button variant="ghost" size="icon-lg" className={cn(icon, tray)} />} />} aria-label={t.more}><EllipsisIcon /></Toolbar.Button>
                          {/* Asking happens in the bar, so the focus goes there and not back to this button. */}
                          <DropdownMenuContent side="top" align="end" sideOffset={10} className={cn("w-auto min-w-40", motion.popup)} finalFocus={() => bar.current?.querySelector<HTMLElement>("[data-first]") ?? true}>
                            {tucked.map((one) => <DropdownMenuItem key={one.id} variant={one.danger ? "destructive" : "default"} className="px-2 py-1.5 pointer-coarse:min-h-11" onClick={(event) => pick(one, event.timeStamp, true)}>{one.icon}{one.label}</DropdownMenuItem>)}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </span>
                    )}
                    <span data-flow="*clear" className={flat ? "ms-auto" : undefined}><Toolbar.Button data-first={!actions.length || undefined} render={<Button variant="ghost" size="icon-lg" className={cn(icon, tray, "text-muted-foreground")} />} aria-label={t.clear} aria-keyshortcuts="Escape" onClick={onClear}><XIcon /></Toolbar.Button></span>
                  </Row>
                )}
                {(face.kind === "ask" || face.kind === "failed") && (
                  <span className={cn("flex shrink-0 items-center gap-1 ps-1", flat && "ms-auto")}>
                    <Toolbar.Button data-first={face.kind === "ask" || undefined} render={<Button variant="ghost" className={cn(press, tray)} />} onClick={() => show({ kind: "idle" })}>{t.cancel}</Toolbar.Button>
                    <Toolbar.Button
                      data-first={face.kind === "failed" || undefined}
                      render={<Button className={cn(press, action?.danger && "border-destructive bg-destructive text-background hover:bg-destructive/90 focus-visible:border-destructive/40 focus-visible:ring-destructive/30")} />}
                      // The second half of a double click meant the first button, not this one.
                      onClick={(event) => { if (event.timeStamp - asked.current > 350) void run(face.action) }}
                    >
                      {face.kind === "ask" ? action?.label : t.retry}
                    </Toolbar.Button>
                  </span>
                )}
              </div>
            </Toolbar.Root>
          </div>
        </div>
      </div>
      <LiveRegion message={!open ? "" : face.kind === "idle" && last === first ? t.reach(said) : said} />
    </>
  )
}

/** What is read lies on this. */
const sheet = "bg-card shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/12"
/** A quiet button that shows on the grey of the tray. */
const tray = "hover:bg-foreground/7 aria-expanded:bg-foreground/7 dark:hover:bg-foreground/10"
const look = (action: SelectionAction) => (action.danger ? "text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/15" : tray)

/** This page, or all of them: the sheet lies under the one that is meant, and slides to the other. */
function Which({ page, total, on, onChange, t, tall, live = false }: NonNullable<SelectionBarProps["everything"]> & { t: (typeof selectionBarLabels)["en"]; tall: string; live?: boolean }) {
  return (
    <span role={live ? "group" : undefined} aria-label={live ? t.which : undefined} className="relative isolate flex min-w-0 items-center rounded-lg bg-foreground/4 dark:bg-background/40">
      {live && <Glide to="[aria-pressed=true]" className={cn("rounded-lg", sheet)} />}
      {[false, true].map((all) => {
        const face = cn(tall, "min-w-0 shrink tabular-nums hover:bg-transparent aria-[pressed=false]:text-muted-foreground aria-[pressed=false]:hover:text-foreground dark:hover:bg-transparent"), words = <span className="truncate">{all ? t.all(total) : t.page(page)}</span>
        if (!live) return <span key={String(all)} className={cn(buttonVariants({ variant: "ghost" }), face)}>{words}</span>
        return <Toolbar.Button key={String(all)} data-first={on === all || undefined} aria-pressed={on === all} render={<Button variant="ghost" className={face} />} onClick={() => onChange(all)}>{words}</Toolbar.Button>
      })}
    </span>
  )
}

function Row({ className, children }: { className?: string; children: React.ReactNode }) {
  const box = React.useRef<HTMLDivElement>(null)
  useFlow(box)
  return <div ref={box} className={cn("relative flex items-center", className)}>{children}</div>
}

/** The bar becomes wider or narrower in one movement, from the width it has at this very moment. */
function useWidth(bar: React.RefObject<HTMLElement | null>, inner: React.RefObject<HTMLElement | null>, round: number) {
  const last = React.useRef({ width: 0, round })
  React.useLayoutEffect(() => {
    const element = bar.current, to = inner.current?.offsetWidth ?? 0, old = last.current
    last.current = { width: to, round }
    if (!element || !old.width || !to || old.round !== round || Math.abs(old.width - to) < 1 || still()) return
    const running = element.getAnimations().find((one) => one.id === "width")
    // 8 px are the edges of the tray.
    const now = running ? element.offsetWidth : old.width + 8
    running?.cancel()
    element.animate([{ width: `${now}px` }, { width: `${to + 8}px` }], { duration: 420, easing: ease.spring, id: "width" })
  })
}

/** Measures every action once, out of sight, and says how many have room. */
function Ruler({ actions, selected, className, onFit }: { actions: SelectionAction[]; selected: React.ReactNode; className: string; onFit: (fits: number) => void }) {
  const row = React.useRef<HTMLDivElement>(null)
  const measure = React.useCallback(() => {
    const box = row.current!, [text, more, ...rest] = [...box.children].map((one) => (one as HTMLElement).offsetWidth)
    // The tray's edges, the gap after the sheet, and the button that clears.
    let left = box.parentElement!.clientWidth - 12 - text! - more!, n = 0
    if (box.dataset.tucked !== "true" && rest.reduce((sum, width) => sum + width, 0) <= left) return onFit(Infinity)
    left -= more!
    while (n < rest.length && rest[n]! <= left) left -= rest[n++]!
    onFit(n)
  }, [onFit])
  // Other actions, other words: known before they are seen.
  React.useLayoutEffect(measure)
  React.useLayoutEffect(() => {
    const watch = new ResizeObserver(measure)
    watch.observe(row.current!.parentElement!)
    watch.observe(row.current!)
    return () => watch.disconnect()
  }, [measure])
  return (
    <div aria-hidden className={cn("invisible absolute h-0 overflow-clip", className)}>
      <div ref={row} data-tucked={actions.some((one) => one.tucked)} className="flex w-max">
        {selected}
        <span className={cn(buttonVariants({ size: "icon-lg" }), touch)} />
        {actions.filter((one) => !one.tucked).map((one) => <span key={one.id} className={cn(buttonVariants(), touch, "h-9 px-3")}>{one.icon}{one.label}</span>)}
      </div>
    </div>
  )
}
```
