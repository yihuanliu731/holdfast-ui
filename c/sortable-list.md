# Sortable list (`sortable-list`)

Take a row by its grip and it lifts off the list. The others make room, and it lands flat where you let go. Or press the grip once, and buttons at the end of the row move it. Rows can also move between two lists.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/sortable-list
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/sortable-list
```

## Use

```tsx
import { SortableList } from "@/components/holdfast-ui/sortable-list"

<SortableList
  label="Priorities"
  items={tasks}
  itemKey={(task) => task.id}
  itemLabel={(task) => task.name}
  onReorder={async (next) => { await api.saveOrder(next); setTasks(next) }}
>
  {(task) => <TaskRow task={task} />}
</SortableList>
```

## When to use it

- An order that people decide: priorities, steps, menu entries, columns of a report.
- Moving things between a few short lists, such as this week and later.

## When to use something else

- The order follows from the data, such as a date or an amount. Use `data-grid` and sort by the column.
- Folders inside folders. Use `tree-view`.

## Props

### SortableList

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | Names the list for screen readers. |
| `items` | `Item[]` |  | The items, in order. Inside a `SortableGroup` they come from there. |
| `itemKey` | `(item: Item) => string` |  | What tells one item from another. |
| `itemLabel` | `(item: Item) => string` |  | The name of an item, read out while it moves. |
| `children` | `(item, { index, held }) => ReactNode` |  | Draws one item. The grip in front of it is already there. |
| `onReorder` | `(items, move) => void \| Promise` |  | Once, when something was put down in a new place. If the promise fails, everything slides back and the reason is shown. |
| `locked` | `(item: Item) => boolean` |  | Items that keep their number whatever moves around them. |
| `list` | `string` |  | Which of the group’s lists this one shows. |
| `empty` | `ReactNode` |  | Shown in a list without items. |
| `maxHeight` | `number \| string` |  | As high as this, then it scrolls inside. Dragging near an edge scrolls by itself. |
| `labels` | `{ grip, help, moveUp, moveDown, moveTo, locked, place, taken, down, back, failed, empty }` |  | Replace the built-in texts. |

### SortableGroup

| Name | Type | Default | What it does |
|---|---|---|---|
| `lists` | `Record<string, Item[]>` |  | All lists between which items can move, by name. |
| `onReorder` | `(lists, move) => void \| Promise` |  | Once, with all the lists as they are now. |
| `labels` | `{ grip, help, moveUp, moveDown, moveTo, locked, place, taken, down, back, failed, empty }` |  | Replace the built-in texts for all of them. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Space / Enter | On a grip: picks the item up, and puts it down again. |
| Click / tap | On a grip, without dragging: the same. While the item is picked up, buttons at the end of its row move it by one, or into the next list. Pressed somewhere else, it goes back. |
| Tab | While an item is picked up: to the buttons at the end of its row. |
| ↑ ↓ | Moves the item by one. |
| Home / End | Moves it to the first or last place. |
| ← → | In a group: moves it to the list beside. |
| Escape | Puts it back where it was, also in the middle of a drag. |

## Reduced motion

Rows change places at once. Nothing lifts, swings or springs.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowRightLeftIcon, ArrowUpIcon, CircleAlertIcon, GripVerticalIcon, LockIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Arc, still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease } from "@/lib/holdfast-ui/motion"
import { clamp, creeper, rubber, useDrag, useLongPress } from "@/lib/holdfast-ui/use-drag"

export const sortableListLabels = {
  en: {
    grip: (name: string) => `Move ${name}`,
    help: "Press it to pick it up, move it with the arrow keys or the buttons at the end of the row, press it again to put it down. Escape puts it back.",
    moveUp: "Move up",
    moveDown: "Move down",
    moveTo: (list: string) => `Move to ${list}`,
    locked: "Stays where it is",
    place: (n: number, total: number, list: string) => `${list && `${list}, `}item ${n} of ${total}`,
    taken: (name: string, place: string) => `${name} picked up: ${place}`,
    down: (name: string, place: string) => `${name} put down: ${place}`,
    back: (name: string, place: string) => `${name} put back: ${place}`,
    failed: "The new order wasn’t saved, so it is back as it was.",
    empty: "Drop something here",
  },
  zh: {
    grip: (name: string) => `移动「${name}」`,
    help: "按一下抓起，用方向键或行尾的按钮移动，再按一下放下，按 Escape 放回原处。",
    moveUp: "上移",
    moveDown: "下移",
    moveTo: (list: string) => `移到「${list}」`,
    locked: "位置固定",
    place: (n: number, total: number, list: string) => `${list && `${list}，`}第 ${n} 项，共 ${total} 项`,
    taken: (name: string, place: string) => `抓起了「${name}」，${place}`,
    down: (name: string, place: string) => `放下了「${name}」，${place}`,
    back: (name: string, place: string) => `「${name}」回到原处，${place}`,
    failed: "新顺序没有保存，已经恢复原样。",
    empty: "拖到这里",
  },
}
type Labels = (typeof sortableListLabels)["en"]

export interface SortableMove {
  key: string
  from: { list: string; index: number }
  to: { list: string; index: number }
}

export interface SortableListProps<Item> extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the list for screen readers. */
  label: string
  /** The items, in order. Inside a `SortableGroup` they come from there. */
  items?: Item[]
  /** Which of the lists of the surrounding `SortableGroup` this one shows. */
  list?: string
  itemKey: (item: Item) => string
  /** The name of one item, read out while it moves. */
  itemLabel: (item: Item) => string
  /** Draws one item. The grip in front of it is already there. */
  children: (item: Item, state: { index: number; held: boolean }) => React.ReactNode
  /** Items that keep their number whatever moves around them. */
  locked?: (item: Item) => boolean
  /** Called once, when something was put down in a new place. Return a promise: if it fails, everything slides back. Throwing at once does the same. */
  onReorder?: (items: Item[], move: SortableMove) => unknown
  /** Shown in a list without items. */
  empty?: React.ReactNode
  /** As high as this, then it scrolls inside. */
  maxHeight?: number | string
  labels?: Partial<Labels>
}

export interface SortableGroupProps<Item> {
  /** All lists between which items can move, by name. */
  lists: Record<string, Item[]>
  /** Called once with all the lists. Return a promise: if it fails, everything slides back. Throwing at once does the same. */
  onReorder: (lists: Record<string, Item[]>, move: SortableMove) => unknown
  children: React.ReactNode
  labels?: Partial<Labels>
}

type Lists = Record<string, unknown[]>
/** What the group knows about a list on the screen. */
interface Sheet { ul: HTMLUListElement; label: string; keyOf: (item: unknown) => string; nameOf: (item: unknown) => string; locked: (item: unknown) => boolean }
interface Row { li: HTMLElement; top: number; height: number; at: number; pinned: boolean }
/** A place in a list, counted without what is locked. `after` is the neighbour above, which says it better when others come or go. */
interface Spot { list: string; slot: number; after?: string }
/** Something that is shown where it is not yet. Only this is kept, never a list: the lists may change in the meantime. */
interface Moved { key: string; item: unknown; from: string; to: Spot }
/** One drag, from the press to letting go. */
interface Grab {
  key: string; li: HTMLElement; board: HTMLElement; probe: Element | null
  /** Where the board was on the screen, and where it is now. */
  box: DOMRect; x: number; y: number
  hand: { x: number; y: number; dx: number; dy: number; push: number }
  tilt: number; frame: number; seen: number
  /** How far the hand has been, and whether that still counts as a press on the grip. */
  far: number; pressed: boolean
  piles: Map<string, { ul: HTMLElement; rows: Row[] }>
  to: Spot
}
/** What is picked up. In the hand, or waiting for keys and buttons; then with the names of the lists it could go to. */
interface Held { key: string; byHand: boolean; names?: Record<string, string> }
type Way = "up" | "down" | "over"
interface Desk {
  lists: Lists; moved?: Moved; held?: Held; saving?: string; failed?: { list: string; reason: string }; t: Labels; several: boolean
  /** The ring is for whoever came by keyboard. Under a hand it would only be in the way. */
  quiet: boolean
  sheets: React.RefObject<Map<string, Sheet>>
  grip: { onPointerDown: (event: React.PointerEvent<HTMLElement>) => void }
  /** The same, on the grip itself, where a press that goes nowhere picks up as well. */
  press: (event: React.PointerEvent<HTMLElement>) => void
  click: (event: React.MouseEvent<HTMLElement>, key: string) => void
  go: (event: React.MouseEvent<HTMLElement>, key: string, way: Way) => void
  /** `way`: the button the key was pressed on, if it was not the grip. */
  keys: (event: React.KeyboardEvent<HTMLElement>, key: string, way?: Way) => void
  leave: (key: string) => void
}
/** As far as a hand may tremble, in px, and still have pressed instead of dragged. */
const CALM = 8

const DeskContext = React.createContext<Desk | null>(null)

/** Puts what is locked back to its own number, and the rest around it. */
function weave<T>(free: T[], pins: { it: T; at: number }[]) {
  const out: T[] = [], rest = [...free], left = [...pins]
  while (rest.length || left.length) out.push(left[0] && (left[0].at <= out.length || !rest.length) ? left.shift()!.it : rest.shift()!)
  return out
}

/** One list as it looks once `moved` is where it goes. */
function withMoved<Item>(items: Item[], list: string, { key, item, from, to }: Moved, keyOf: (item: Item) => string, locked: (item: Item) => boolean) {
  const own = items.find((other) => keyOf(other) === key), free = items.filter((other) => !locked(other) && keyOf(other) !== key)
  // Taken away while it was on its way within its own list: then it is gone.
  if (list === to.list && (own !== undefined || from !== list)) {
    const above = to.after === undefined ? -1 : free.findIndex((other) => keyOf(other) === to.after)
    free.splice(above < 0 ? to.slot : above + 1, 0, own ?? (item as Item))
  }
  return weave(free, items.flatMap((it, at) => (locked(it) ? [{ it, at }] : [])))
}
/** Not only promises: a query that is sent when somebody waits for it has a `then` as well. */
const waits = (answer: unknown) => typeof (answer as PromiseLike<unknown> | undefined | null)?.then === "function"

/** The nearest box around `element` that scrolls, or the page. */
function scrollerOf(element: HTMLElement) {
  for (let up = element.parentElement; up && up !== document.body; up = up.parentElement) if (up.scrollHeight > up.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(up).overflowY)) return up
  return document.scrollingElement as HTMLElement
}

/** Several lists between which items can be dragged. Put a `SortableList` with a `list` name inside for each. */
export function SortableGroup<Item>({ lists, onReorder, labels, children }: SortableGroupProps<Item>) {
  const t = useLabels(sortableListLabels, labels)
  // While keys move something, and while its new place is being saved, it is shown there already.
  const [moved, setMoved] = React.useState<Moved>()
  const [held, setHeld] = React.useState<Desk["held"]>(), [saving, setSaving] = React.useState<string>(), [failed, setFailed] = React.useState<Desk["failed"]>()
  const [said, say] = React.useState(""), [quiet, setQuiet] = React.useState(false)
  const sheets = React.useRef(new Map<string, Sheet>())
  const grab = React.useRef<Grab>(undefined)
  const [creep] = React.useState(() => creeper())
  const before = React.useRef<{ rows: Map<string, { left: number; top: number }>; heights: Map<string, number>; landing?: { key: string; from: Keyframe; origin: string } }>(undefined)
  const refocus = React.useRef<{ key: string; way?: Way }>(undefined)
  /** This press has been a drag from the first moment on, and the click after it says nothing new. */
  const dealt = React.useRef(false)
  /** Somewhere else was pressed, and that is where the focus belongs. */
  const elsewhere = React.useRef(false)
  /** The button that was pressed last, and where it stood. */
  const again = React.useRef<{ way: Way; at: DOMRect }>(undefined)
  const several = Object.keys(lists).length > 1
  /** The lists as they are given right now, for whatever began some time ago. */
  const given = React.useRef<Lists>(lists), holding = React.useRef(held)
  React.useLayoutEffect(() => { given.current = lists; holding.current = held })

  const rowsOf = (ul: HTMLElement) => [...ul.querySelectorAll<HTMLElement>(":scope > [data-key]")]
  const rowOf = (key: string) => [...sheets.current.values()].flatMap(({ ul }) => rowsOf(ul)).find((li) => li.dataset.key === key)
  const find = (all: Lists, key: string) => {
    for (const [list, items] of Object.entries(all)) {
      const sheet = sheets.current.get(list), index = sheet ? items.findIndex((item) => sheet.keyOf(item) === key) : -1
      if (sheet && index >= 0) return { list, index, item: items[index], sheet, slot: items.slice(0, index).filter((item) => !sheet.locked(item)).length }
    }
  }
  /** `key` on its way to `to`. Nothing, when it is no longer there. */
  const moveOf = (key: string, to: Spot): Moved | undefined => {
    const at = find(given.current, key)
    return at && { key, item: at.item, from: at.list, to }
  }
  const place = (it?: Moved): Lists => Object.fromEntries(Object.entries(given.current).map(([id, items]) => {
    const sheet = sheets.current.get(id)
    return [id, it && sheet ? withMoved(items, id, it, sheet.keyOf, sheet.locked) : items]
  }))
  const tell = (what: "taken" | "down" | "back" | "place", all: Lists, key: string) => {
    const at = find(all, key)
    if (!at) return
    const words = t.place(at.index + 1, all[at.list]!.length, several ? at.sheet.label : "")
    say(what === "place" ? words : t[what](at.sheet.nameOf(at.item), words))
  }

  /** Notes where everything is right now, also halfway through a movement. The next redraw moves it on from there. */
  const remember = () => {
    before.current = { rows: new Map(), heights: new Map() }
    for (const [id, { ul }] of sheets.current) {
      before.current.heights.set(id, ul.offsetHeight)
      for (const li of rowsOf(ul)) before.current.rows.set(li.dataset.key!, li.getBoundingClientRect())
    }
  }
  React.useLayoutEffect(() => {
    const was = before.current
    before.current = undefined
    if (was && !still()) for (const [id, { ul }] of sheets.current) {
      const high = was.heights.get(id) ?? 0, now = ul.offsetHeight
      const rows = rowsOf(ul).map((li) => ({ li, box: li.getBoundingClientRect(), old: was.rows.get(li.dataset.key!) }))
      if (Math.abs(high - now) > 1) ul.animate([{ height: `${high}px` }, { height: `${now}px` }], { duration: 320, easing: ease.glide })
      for (const { li, box, old } of rows) {
        if (!old) continue
        const landing = was.landing?.key === li.dataset.key ? was.landing : undefined, x = old.left - box.left, y = old.top - box.top
        if (!landing && Math.abs(x) + Math.abs(y) < 0.5) continue
        const over = landing ? { zIndex: 20 } : {}
        li.animate([{ translate: `${x}px ${y}px`, ...over }, { translate: "0 0", ...over }], { duration: 420, easing: ease.spring })
        // It comes down a little too far, and then lies flat.
        if (landing) (li.firstElementChild as HTMLElement).animate([{ ...landing.from, transformOrigin: landing.origin, borderRadius: "10px" }, { scale: 0.992, rotate: "0deg", offset: 0.5 }, { scale: 1, rotate: "0deg" }], { duration: 420, easing: "ease-out" })
      }
    }
    if (refocus.current) {
      const { key, way } = refocus.current, li = rowOf(key)
      refocus.current = undefined
      ;(li?.querySelector<HTMLElement>(`[data-go="${way}"]`) ?? li?.querySelector<HTMLElement>("[data-grip]"))?.focus({ preventScroll: true })
      if (held && !held.byHand) li?.scrollIntoView({ block: "nearest" })
    }
  })

  const commit = async (it: Moved | undefined) => {
    const key = it?.key ?? "", next = place(it), from = find(given.current, key), to = find(next, key)
    if (!from || !to || (from.list === to.list && from.index === to.index)) return void setMoved(undefined)
    setFailed(undefined)
    try {
      const answer = onReorder(next as Record<string, Item[]>, { key, from: { list: from.list, index: from.index }, to: { list: to.list, index: to.index } })
      if (!waits(answer)) return void setMoved(undefined)
      setMoved(it)
      setSaving(key)
      await answer
    } catch (error) {
      setFailed({ list: to.list, reason: error instanceof Error && error.message ? error.message : t.failed })
      tell("back", given.current, key)
    }
    // Refused at once, it goes back from where the hand let go of it, and that has been noted already.
    if (!before.current) remember()
    if (document.activeElement?.closest("[data-key]")?.getAttribute("data-key") === key) refocus.current = { key }
    setMoved(undefined)
    setSaving(undefined)
  }

  /** Puts the board under the hand, and opens a gap where it would go. */
  const draw = () => {
    const g = grab.current!, { hand, box } = g
    g.x = box.left + (several ? hand.dx : rubber(hand.dx, 16))
    g.y = box.top + hand.dy
    const mid = { x: g.x + box.width / 2, y: g.y + box.height / 2 }
    let list = g.to.list, near = Infinity, top = 0
    for (const [id, { ul }] of g.piles) {
      const at = ul.getBoundingClientRect(), far = Math.hypot(Math.max(at.left - mid.x, 0, mid.x - at.right), Math.max(at.top - mid.y, 0, mid.y - at.bottom))
      if (far < near) [near, list, top] = [far, id, at.top]
    }
    // Every place it could take in this list, and how far down that is.
    const rows = g.piles.get(list)!.rows, pins = rows.filter((row) => row.pinned), free = rows.filter((row) => !row.pinned && row.li !== g.li), tops: number[] = []
    let y = 0, n = 0
    for (let slot = 0; slot <= free.length; slot++) {
      while (pins[0] && pins[0].at <= n) { y += pins.shift()!.height; n++ }
      tops.push(y)
      y += free[slot]?.height ?? 0
      n++
    }
    let slot = 0
    tops.forEach((at, i) => { if (Math.abs(top + at - g.y) < Math.abs(top + tops[slot]! - g.y)) slot = i })
    // Alone, it cannot go further than its list. It only gives a little.
    if (!several) {
      const first = top + tops[0]!, last = top + tops.at(-1)!
      g.y = g.y < first ? first + rubber(g.y - first) : g.y > last ? last + rubber(g.y - last) : g.y
    }
    // Inside something that is transformed, `fixed` counts from there and not from the window.
    const zero = g.probe?.getBoundingClientRect()
    g.board.style.translate = `${g.x - (zero?.left ?? 0)}px ${g.y - (zero?.top ?? 0)}px`
    if (list === g.to.list && slot === g.to.slot) return
    g.to = { list, slot, after: free[slot - 1]?.li.dataset.key }
    arrange()
    tell("place", place(moveOf(g.key, g.to)), g.key)
  }
  /** Where every row lies in its list, whatever it has been moved aside by. */
  const measure = (): Grab["piles"] => new Map([...sheets.current].map(([id, { ul }]) => [id, { ul, rows: rowsOf(ul).map((li, at) => ({ li, at, top: li.offsetTop, height: li.offsetHeight, pinned: "pinned" in li.dataset })) }]))
  /** Takes the board out of the hand, and leaves nothing of the drag behind. */
  const letGo = (g: Grab) => {
    cancelAnimationFrame(g.frame)
    for (const name of ["position", "left", "top", "width", "height", "translate", "rotate", "transform-origin"]) g.board.style.removeProperty(name)
    for (const { ul, rows } of g.piles.values()) for (const { style } of [ul, ...rows.map(({ li }) => li)]) { style.removeProperty("translate"); style.removeProperty("height") }
    grab.current = undefined
  }
  const arrange = () => {
    const g = grab.current!
    for (const [id, { ul, rows }] of g.piles) {
      const free: (Row | null)[] = rows.filter((row) => !row.pinned && row.li !== g.li)
      if (id === g.to.list) free.splice(g.to.slot, 0, null)
      let y = 0, gap = 0
      for (const row of weave(free, rows.filter((row) => row.pinned).map((it) => ({ it, at: it.at })))) {
        if (row) row.li.style.translate = `0 ${y - row.top}px`
        else gap = y
        y += row?.height ?? g.box.height
      }
      ul.style.height = `${y}px`
      ul.style.setProperty("--gap", `${gap}px`)
      ul.style.setProperty("--tall", id === g.to.list ? `${g.box.height}px` : "0px")
    }
  }
  /** Runs while something is held: scrolls near an edge, and lets the board swing with the hand. */
  const tick = () => {
    const g = grab.current
    if (!g) return
    const ul = g.piles.get(g.to.list)!.ul, scroller = scrollerOf(ul), whole = scroller === document.scrollingElement, list = ul.getBoundingClientRect()
    const area = whole ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect()
    const up = list.top < area.top ? area.top + 44 - g.hand.y : 0, down = list.bottom > area.bottom ? g.hand.y - area.bottom + 44 : 0
    // A demonstration that nobody can touch must not scroll the page, and neither does a press.
    scroller.scrollTop += creep((whole && ul.closest("[inert]")) || (g.pressed && g.far < CALM) ? 0 : up > 0 ? -up : Math.max(down, 0))
    // Also when somebody turns the wheel meanwhile.
    if (ul.getBoundingClientRect().top !== g.seen) draw()
    g.seen = ul.getBoundingClientRect().top
    g.tilt += (clamp(g.hand.push, -2.4, 2.4) - g.tilt) * 0.16
    g.hand.push *= 0.9
    if (!still()) g.board.style.rotate = `${g.tilt.toFixed(3)}deg`
    g.frame = requestAnimationFrame(tick)
  }

  const hold = (key: string) => {
    again.current = undefined
    elsewhere.current = false
    setHeld({ key, byHand: false, names: Object.fromEntries([...sheets.current].map(([id, { label }]) => [id, label])) })
  }
  const grip = useDrag({
    disabled: Boolean(saving || (held && !held.byHand)),
    onStart: ({ x, y }, event) => {
      const li = (event.target as HTMLElement).closest<HTMLElement>("[data-key]"), key = li?.dataset.key, from = key ? find(lists, key) : undefined
      if (!li || !key || !from || from.sheet.locked(from.item)) return false
      const board = li.firstElementChild as HTMLElement, box = board.getBoundingClientRect()
      for (const animation of li.getAnimations({ subtree: true })) if (!(animation instanceof CSSAnimation)) animation.cancel()
      const piles = measure(), above = piles.get(from.list)!.rows.filter((row) => !row.pinned && row.li !== li)[from.slot - 1]
      li.querySelector<HTMLElement>("[data-grip]")?.focus({ preventScroll: true })
      li.style.height = `${li.offsetHeight}px`
      Object.assign(board.style, { position: "fixed", left: "0", top: "0", width: `${box.width}px`, height: `${box.height}px`, transformOrigin: `${x - box.left}px ${y - box.top}px` })
      grab.current = { key, li, board, box, x: box.left, y: box.top, probe: li.closest("[data-slot=sortable-list]")?.querySelector("[data-probe]") ?? null, hand: { x, y, dx: 0, dy: 0, push: 0 }, far: 0, pressed: Boolean((event.target as HTMLElement).closest("[data-grip]")), tilt: 0, frame: requestAnimationFrame(tick), seen: 0, piles, to: { list: from.list, slot: from.slot, after: above?.li.dataset.key } }
      for (const { ul } of piles.values()) ul.style.height = `${ul.offsetHeight}px`
      dealt.current = true
      setHeld({ key, byHand: true })
      setQuiet(true)
      setFailed(undefined)
      draw()
      tell("taken", lists, key)
    },
    onMove: ({ x, y, dx, dy, vx, vy }) => {
      if (!grab.current) return
      grab.current.hand = { x, y, dx, dy, push: vx * 5 + vy * 1.6 }
      grab.current.far = Math.max(grab.current.far, Math.hypot(dx, dy))
      draw()
    },
    onEnd: (_, cancelled) => {
      const g = grab.current
      if (!g) return
      remember()
      const { scale, rotate, boxShadow, transformOrigin: origin } = getComputedStyle(g.board)
      before.current!.rows.set(g.key, { left: g.x, top: g.y })
      refocus.current = { key: g.key }
      // Pressed and not dragged: it stays up, and waits for the buttons.
      if (!cancelled && g.pressed && g.far < CALM) {
        letGo(g)
        return hold(g.key)
      }
      before.current!.landing = { key: g.key, from: { scale, rotate, boxShadow }, origin }
      letGo(g)
      setHeld(undefined)
      const next = cancelled ? undefined : moveOf(g.key, g.to)
      tell(cancelled ? "back" : "down", place(next), g.key)
      if (!cancelled) void commit(next)
    },
  })
  // Rows may come and go while one of them is in the hand. The others make room as before; without itself, there is nothing left to put down.
  React.useLayoutEffect(() => {
    const g = grab.current
    if (g?.li.isConnected && [...sheets.current].some(([id, { ul }]) => { const old = g.piles.get(id)?.rows ?? [], now = rowsOf(ul); return now.length !== old.length || now.some((li, i) => li !== old[i]!.li) })) {
      g.piles = measure()
      arrange()
      draw()
    }
  })
  React.useEffect(() => {
    if (!held || find(lists, held.key)) return
    if (grab.current) letGo(grab.current)
    // Its grip had the focus, and the one it stood behind gets it.
    if (document.activeElement === document.body) refocus.current = { key: moved?.to.after ?? [...sheets.current.values()].flatMap(({ ul }) => rowsOf(ul)).find((li) => !("pinned" in li.dataset))?.dataset.key ?? "" }
    queueMicrotask(() => { setHeld(undefined); setMoved(undefined) })
  })

  const putBack = (key: string) => {
    const here = document.activeElement
    remember()
    // What was pressed instead keeps the focus.
    if (!elsewhere.current || here === document.body || rowOf(key)?.contains(here)) refocus.current = { key }
    setHeld(undefined)
    setMoved(undefined)
    tell("back", lists, key)
  }
  /** Picks it up, or puts it down where it is now. */
  const toggle = (key: string) => {
    const down = held?.key === key
    setFailed(undefined)
    tell(down ? "down" : "taken", place(down ? moved : undefined), key)
    refocus.current = { key }
    if (!down) {
      setMoved(undefined)
      return hold(key)
    }
    setHeld(undefined)
    void commit(moved)
  }
  /** Moves what is picked up, by so many places or into another list. The focus stays on the button that did it. */
  const shift = (key: string, step: number, into?: string, way?: Way) => {
    const shown = place(moved), at = find(shown, key), list = into ?? at?.list, sheet = sheets.current.get(list ?? "")
    if (!at || list === undefined || !sheet) return
    const free = shown[list]!.filter((item) => !sheet.locked(item) && sheet.keyOf(item) !== key), slot = clamp(at.slot + step, 0, free.length)
    const next = moveOf(key, { list, slot, after: slot ? sheet.keyOf(free[slot - 1]) : undefined })
    remember()
    refocus.current = { key, way }
    setMoved(next)
    tell("place", place(next), key)
  }
  const keys = (event: React.KeyboardEvent<HTMLElement>, key: string, way?: Way) => {
    setQuiet(false)
    elsewhere.current = false
    const at = find(place(moved), key), pick = event.key === " " || event.key === "Enter"
    // A button is pressed by the same keys, and does that by itself.
    if (!at || saving || held?.byHand || (!held && !pick) || event.key === "Tab" || (way && pick)) return
    event.preventDefault()
    if (event.key === "Escape") { event.stopPropagation(); return putBack(key) }
    if (pick) return void (event.repeat || toggle(key))
    const names = Object.keys(lists), step = { ArrowUp: -1, ArrowDown: 1, Home: -Infinity, End: Infinity }[event.key], side = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    // Lists stand beside each other in the direction in which the page is read.
    const list = side ? names[names.indexOf(at.list) + (getComputedStyle(event.currentTarget).direction === "rtl" ? -side : side)] : at.list
    if ((step !== undefined || side) && list !== undefined) shift(key, step ?? 0, list, way)
  }
  const press = (event: React.PointerEvent<HTMLElement>) => {
    dealt.current = false
    grip.onPointerDown(event)
  }
  // A mouse or a finger that did not go anywhere has been dealt with when it was let go. This is the second
  // press, and whatever presses without either: a voice, a switch, a screen reader.
  const click = (event: React.MouseEvent<HTMLElement>, key: string) => {
    if ((event.detail && dealt.current) || saving || held?.byHand) return
    setQuiet(event.detail > 0)
    toggle(key)
  }
  const step = (key: string, way: Way) => {
    const names = Object.keys(lists).filter((id) => held?.names?.[id] !== undefined), at = find(place(moved), key)
    if (way !== "over") shift(key, way === "up" ? -1 : 1, undefined, way)
    else if (at) shift(key, 0, names[(names.indexOf(at.list) + 1) % names.length], way)
  }
  const go = (event: React.MouseEvent<HTMLElement>, key: string, way: Way) => {
    setQuiet(event.detail > 0)
    again.current = event.detail ? { way, at: event.currentTarget.getBoundingClientRect() } : undefined
    if (event.currentTarget.ariaDisabled !== "true") step(key, way)
  }
  // Whoever goes on to something else has not decided: it goes back.
  const leave = (key: string) => {
    if (!held || held.byHand) return
    requestAnimationFrame(() => { if (holding.current?.key === key && !holding.current.byHand && !rowOf(key)?.contains(document.activeElement)) putBack(key) })
  }
  React.useEffect(() => {
    if (!held || held.byHand) return
    const { key } = held, over = new AbortController(), options = { capture: true, signal: over.signal }
    const outside = (event: Event) => !rowOf(key)?.contains(event.target as Node)
    // The row goes, and its button with it. A hand that stays where it is and presses once more means the same button.
    const same = ({ clientX: x, clientY: y }: MouseEvent) => { const at = again.current?.at; return at && x >= at.left && x <= at.right && y >= at.top && y <= at.bottom }
    document.addEventListener("pointerdown", (event) => { elsewhere.current = outside(event) && !same(event) }, options)
    document.addEventListener("mousedown", (event) => { if (outside(event) && same(event)) event.preventDefault() }, options)
    // Not at the press: a finger that scrolls to see where it should go ends in `pointercancel`.
    document.addEventListener("pointerup", (event) => {
      if (outside(event) && elsewhere.current) putBack(key)
      else if (outside(event) && same(event)) step(key, again.current!.way)
    }, options)
    document.addEventListener("click", (event) => { if (outside(event) && same(event)) { event.preventDefault(); event.stopPropagation() } }, options)
    return () => over.abort()
  })

  React.useLayoutEffect(() => () => cancelAnimationFrame(grab.current?.frame ?? 0), [])

  return (
    <DeskContext value={{ lists, moved, held, saving, failed, t, several, quiet, sheets, grip, press, click, go, keys, leave }}>
      {children}
      <LiveRegion message={said} />
    </DeskContext>
  )
}

function Sheets<Item>({ label, list = "", itemKey, itemLabel, children, locked, empty, maxHeight, className, ...props }: Omit<SortableListProps<Item>, "items" | "onReorder" | "labels">) {
  const desk = React.use(DeskContext)!, { sheets, held, t } = desk
  const ul = React.useRef<HTMLUListElement>(null), help = React.useId()
  const all = (desk.lists[list] ?? []) as Item[], items = desk.moved ? withMoved(all, list, desk.moved, itemKey, locked ?? (() => false)) : all
  React.useLayoutEffect(() => {
    const all = sheets.current
    all.set(list, { ul: ul.current!, label, keyOf: itemKey as Sheet["keyOf"], nameOf: itemLabel as Sheet["nameOf"], locked: (locked ?? (() => false)) as Sheet["locked"] })
    return () => void all.delete(list)
  }, [sheets, list, label, itemKey, itemLabel, locked])
  const press = useLongPress(ul, desk.grip.onPointerDown)
  // Where it stands among those that can move, and the list it would go to.
  const free = items.filter((item) => !locked?.(item)).map(itemKey), names = Object.keys(desk.lists).filter((id) => held?.names?.[id] !== undefined), other = names[(names.indexOf(list) + 1) % names.length]

  return (
    <div
      data-slot="sortable-list"
      {...props}
      className={cn("relative isolate w-full min-w-0 rounded-xl bg-(--tray) p-1 text-sm ring-1 ring-foreground/6 ring-inset has-data-held:z-10 [--sheet:var(--card)] [--tray:var(--secondary)] dark:[--sheet:color-mix(in_oklab,var(--card),var(--foreground)_9%)] dark:[--tray:color-mix(in_oklab,var(--card),var(--foreground)_3%)]", className)}
    >
      <span data-probe aria-hidden className="pointer-events-none fixed top-0 left-0 size-0" />
      <span id={help} hidden>{t.help}</span>
      <div className={cn("rounded-lg ring-1 ring-foreground/8", items.length > 0 && "shadow-sm", maxHeight !== undefined && "overflow-y-auto overscroll-contain")} style={{ maxHeight }}>
        <ul
          ref={ul}
          aria-label={label}
          data-sorting={held?.byHand || undefined}
          className={cn(
            "group/list relative isolate data-sorting:transition-[height] data-sorting:duration-300 data-sorting:ease-hf-glide motion-reduce:transition-none",
            // The place that is being kept free lies a little lower than the rest.
            "data-sorting:before:absolute data-sorting:before:inset-x-0 data-sorting:before:top-(--gap) data-sorting:before:-z-10 data-sorting:before:h-(--tall) data-sorting:before:bg-foreground/3 data-sorting:before:inset-shadow-sm"
          )}
        >
          {items.map((item, index) => {
            const key = itemKey(item), pinned = locked?.(item) ?? false, up = held?.key === key, waiting = up && !held?.byHand, busy = desk.saving === key
            const ways: [Way, React.ReactNode, string, boolean][] = waiting ? [["up", <ArrowUpIcon />, t.moveUp, free[0] === key], ["down", <ArrowDownIcon />, t.moveDown, free.at(-1) === key]] : []
            if (waiting && other !== undefined && other !== list) ways.push(["over", <ArrowRightLeftIcon />, t.moveTo(held!.names![other]!), false])
            return (
              <li
                key={key} data-key={key} data-pinned={pinned || undefined} data-held={up || undefined}
                // With a finger the whole row can be picked up. What can be pressed in it stays as it is.
              onPointerDown={(event) => { if (event.pointerType === "touch" && event.isPrimary && !pinned && !(event.target as HTMLElement).closest("button, a, input, textarea, select, [data-grip]")) press(event) }}
                onContextMenu={(event) => { if (up) event.preventDefault() }}
                // While it waits, the focus stays in the row, also when the hand misses a button by a little.
                onMouseDown={(event) => { const on = (event.target as HTMLElement).closest("button, a, input, textarea, select"); if (waiting && (!on || on.matches("[data-grip], [data-go]"))) event.preventDefault() }}
                onBlur={() => { if (up) desk.leave(key) }}
                className="group/row relative transition-none data-held:z-20 group-data-sorting/list:transition-[translate] group-data-sorting/list:duration-300 group-data-sorting/list:ease-hf-spring motion-reduce:transition-none"
              >
                <div className={cn(
                  "relative flex min-h-11 min-w-0 items-center bg-(--sheet) group-first/row:rounded-t-lg group-last/row:rounded-b-lg pointer-coarse:select-none",
                  "transition-[scale,box-shadow,background-color] duration-200 ease-hf-spring group-data-held/row:scale-102 group-data-held/row:rounded-lg group-data-held/row:shadow-xl group-data-held/row:ring-1 group-data-held/row:ring-foreground/10 dark:group-data-held/row:bg-[color-mix(in_oklab,var(--sheet),var(--foreground)_7%)] motion-reduce:transition-none",
                  "after:pointer-events-none after:absolute after:end-3 after:bottom-0 after:start-10 after:h-px pointer-coarse:after:start-11 after:bg-foreground/7 group-last/row:after:hidden group-data-held/row:after:hidden",
                )}>
                  {pinned ? (
                    <span className="grid w-10 shrink-0 place-items-center text-muted-foreground/70 pointer-coarse:w-11"><LockIcon aria-hidden className="size-3.5" /><span className="sr-only">{t.locked}</span></span>
                  ) : (
                    <Button
                      data-grip variant="ghost" size="icon-sm"
                      aria-label={t.grip(itemLabel(item))} aria-describedby={help} aria-pressed={up} aria-disabled={Boolean(desk.saving) || undefined}
                      onPointerDown={desk.press} onClick={(event) => desk.click(event, key)} onKeyDown={(event) => desk.keys(event, key)}
                      // Some browsers press a button when Space comes up, whatever was said when it went down.
                      onKeyUp={(event) => { if (event.key === " ") event.preventDefault() }}
                      className={cn("mx-1.5 touch-none group-hover/row:text-foreground pointer-coarse:mx-0", up ? "cursor-grabbing text-foreground hover:bg-transparent dark:hover:bg-transparent" : "cursor-grab text-muted-foreground/70 hover:bg-foreground/5 dark:hover:bg-foreground/8", desk.quiet && "focus-visible:border-transparent focus-visible:ring-0")}
                    >
                      {busy ? <Arc /> : <GripVerticalIcon />}
                    </Button>
                  )}
                  <div className="min-w-0 flex-1 py-2 pe-3">{children(item, { index, held: up })}</div>
                  {/* For whoever cannot drag, or would rather not. They lie on the end of the row, so nothing in it moves. */}
                  {waiting && (
                    <span className="absolute inset-y-0 end-0 flex max-w-[calc(100%-2.75rem)] items-center gap-0.5 rounded-e-lg bg-(--face) ps-3 pe-1.5 transition-opacity duration-150 [--face:var(--sheet)] before:pointer-events-none before:absolute before:inset-y-0 before:end-full before:w-6 before:bg-linear-to-l before:from-(--face) before:to-transparent motion-reduce:transition-none pointer-coarse:gap-0 pointer-coarse:px-0 starting:opacity-0 rtl:before:bg-linear-to-r dark:[--face:color-mix(in_oklab,var(--sheet),var(--foreground)_7%)]">
                      {ways.map(([way, icon, name, end]) => (
                        <Button
                          key={way} data-go={way} variant="ghost" size="icon-sm" aria-label={name} aria-disabled={end || undefined}
                          onPointerDown={(event) => event.currentTarget.focus({ preventScroll: true })} onClick={(event) => desk.go(event, key, way)} onKeyDown={(event) => desk.keys(event, key, way)}
                          // 44 px on a touch screen, and less only where the row itself has no room for that.
                          className={cn("min-w-0! shrink text-muted-foreground hover:bg-foreground/5 hover:text-foreground aria-disabled:opacity-35 aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted-foreground dark:hover:bg-foreground/8 pointer-coarse:size-11", desk.quiet && "focus-visible:border-transparent focus-visible:ring-0")}
                        >
                          {icon}
                        </Button>
                      ))}
                    </span>
                  )}
                </div>
              </li>
            )
          })}
          {!items.length && <li className="grid min-h-11 place-items-center rounded-lg px-3 py-2 text-xs text-muted-foreground group-data-sorting/list:text-foreground">{empty ?? t.empty}</li>}
        </ul>
      </div>
      {desk.failed?.list === list && <p role="alert" className="flex items-start gap-1.5 px-2.5 pt-2 pb-1 text-xs text-destructive"><CircleAlertIcon aria-hidden className="mt-px size-3.5 shrink-0" />{desk.failed.reason}</p>}
    </div>
  )
}

/** A list whose items are picked up by their grip and put down somewhere else. */
export function SortableList<Item>(props: SortableListProps<Item>) {
  const group = React.use(DeskContext), { items = [], onReorder, labels, ...rest } = props, { list = "" } = rest
  if (group && rest.list !== undefined) return <Sheets {...rest} />
  return (
    <SortableGroup lists={{ [list]: items }} onReorder={(lists, move) => onReorder?.(lists[list]!, move)} labels={labels}>
      <Sheets {...rest} />
    </SortableGroup>
  )
}
```
