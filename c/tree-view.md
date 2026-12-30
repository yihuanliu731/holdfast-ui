# Tree view (`tree-view`)

Folders in folders. Children slide out from under their folder while the guide line is drawn, and a file held over a closed folder opens it.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/tree-view
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/tree-view
```

## Use

```tsx
import { changeNode, moveNodes, TreeView } from "@/components/holdfast-ui/tree-view"

<TreeView
  label="Files"
  items={files}
  query={search}
  onLoad={async (node) => { const children = await api.list(node.id); setFiles((now) => changeNode(now, node.id, { children })) }}
  onRename={async (node, name) => { await api.rename(node.id, name); setFiles((now) => changeNode(now, node.id, { name })) }}
  onMove={async (ids, to) => { await api.move(ids, to); setFiles((now) => moveNodes(now, ids, to)) }}
/>
```

## When to use it

- Files, categories, departments: things that lie inside each other.
- People tidy it up themselves: rename, move, sort into folders.

## When to use something else

- One level only. Use `sortable-list`, or a plain list.
- The way around an app. A sidebar with a few links is found faster.

## Props

### TreeView

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | Names the tree for screen readers. |
| `items` | `TreeNode[]` |  | `{ id, name, children?, lazy?, data? }`. `children: []` is an empty folder, `lazy` one that is fetched when it opens. |
| `open` | `string[]` |  | Ids of the open folders, when you keep them yourself. |
| `defaultOpen` | `string[]` | `[]` | Which are open at the start. |
| `onOpenChange` | `(open: string[]) => void` |  | When a folder opens or closes. |
| `selected` | `string[]` |  | Ids of what is selected, when you keep it yourself. |
| `defaultSelected` | `string[]` | `[]` | What is selected at the start. |
| `onSelectedChange` | `(selected: string[]) => void` |  | When something is selected. |
| `multiple` | `boolean` | `false` | Several can be selected, with Ctrl or ⌘ and with Shift. |
| `onLoad` | `(node) => Promise` |  | Fetches the children of a `lazy` folder and puts them into `items`. If it fails, the folder offers to try again. |
| `onRename` | `(node, name) => void \| Promise` |  | Allows renaming. If the promise fails, the field stays open and shows the reason. |
| `onMove` | `(ids, { parent, index }) => void \| Promise` |  | Allows moving. `parent` is null at the top level. |
| `query` | `string` |  | Leaves only names that contain this, and the folders on the way to them. |
| `icon` | `(node, open) => ReactNode` |  | Another icon than file and folder. |
| `detail` | `(node) => ReactNode` |  | Stands at the right end of a row, for example a count. |
| `maxHeight` | `number \| string` |  | As high as this, then it scrolls inside. |
| `labels` | `{ failed, retry, nothing, noMatches, matches, rename, notSaved, moved, several }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ↑ ↓ | To the row above or below. With Shift, selects on the way. |
| → / ← | Opens a folder, then goes into it. Closes it, then goes to its parent. |
| Home / End | To the first or last row. |
| Enter / Space | Selects. Enter also opens or closes a folder; with `multiple`, Space adds to the selection. |
| A–Z | Jumps to the next name that begins with what is typed. |
| * | Opens all folders on this level. |
| F2 | Renames. Enter saves, Escape forgets it. |
| Alt + ↑ ↓ ← → | Moves the row among its neighbours, out of its folder, or into the one above. |
| Ctrl / ⌘ + A | Selects every row, with `multiple`. |
| Escape | During a drag: puts everything back, and closes what opened on the way. |

## Reduced motion

Folders open and close at once, the highlight and moved rows are simply there.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `input`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { ChevronRightIcon, CircleAlertIcon, FileIcon, FolderIcon, FolderOpenIcon } from "lucide-react"
import { cn } from "cn"

import { Input } from "@/components/ui/input"
import { Arc, Glide, still, unfold, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease } from "@/lib/holdfast-ui/motion"
import { clamp, creeper, useDrag, useLongPress } from "@/lib/holdfast-ui/use-drag"

export const treeViewLabels = {
  en: {
    failed: "Couldn’t load.",
    retry: "Try again",
    nothing: "Empty",
    noMatches: "No name contains this",
    matches: (n: number) => (n === 1 ? "1 match" : `${n} matches`),
    rename: (name: string) => `New name for ${name}`,
    notSaved: "That didn’t work.",
    moved: (name: string, folder: string, n: number, total: number) => `${name} moved${folder && ` to ${folder}`}, ${n} of ${total}`,
    several: (n: number) => `${n} items`,
  },
  zh: {
    failed: "加载失败。",
    retry: "重试",
    nothing: "空的",
    noMatches: "没有名字包含这几个字",
    matches: (n: number) => `找到 ${n} 个`,
    rename: (name: string) => `给「${name}」改名`,
    notSaved: "没有成功。",
    moved: (name: string, folder: string, n: number, total: number) => `「${name}」移到了${folder && `「${folder}」`}第 ${n} 项，共 ${total} 项`,
    several: (n: number) => `${n} 项`,
  },
}

export interface TreeNode<Data = unknown> {
  id: string
  name: string
  /** What is inside. `[]` is an empty folder; without it, it is not a folder. */
  children?: TreeNode<Data>[]
  /** A folder whose children `onLoad` fetches when it is opened. */
  lazy?: boolean
  /** Anything of your own, handed back to `icon`, `detail` and the callbacks. */
  data?: Data
}
/** Where something was put down. `parent` is null at the top; `index` counts without what was moved. */
export interface TreePlace { parent: string | null; index: number }

export interface TreeViewProps<Data = unknown> extends Omit<React.ComponentProps<"div">, "children" | "onLoad"> {
  /** Names the tree for screen readers. */
  label: string
  items: TreeNode<Data>[]
  /** Ids of the open folders. */
  open?: string[]
  defaultOpen?: string[]
  onOpenChange?: (open: string[]) => void
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (selected: string[]) => void
  /** Several can be selected, with Ctrl or ⌘ and with Shift. */
  multiple?: boolean
  /** Fetches the children of a `lazy` folder and puts them into `items`. If it fails, the folder offers to try again. Called again when the children are gone from `items`, after a refresh for example. */
  onLoad?: (node: TreeNode<Data>) => unknown
  /** Allows renaming, with F2 or a double click. If the promise fails, the field stays open and says why. */
  onRename?: (node: TreeNode<Data>, name: string) => unknown
  /** Allows moving, by dragging or with Alt and the arrow keys. */
  onMove?: (ids: string[], to: TreePlace) => unknown
  /** Leaves only names that contain this, and the folders on the way to them. */
  query?: string
  icon?: (node: TreeNode<Data>, open: boolean) => React.ReactNode
  /** Stands at the right end of a row, for example a count. */
  detail?: (node: TreeNode<Data>) => React.ReactNode
  /** As high as this, then it scrolls inside. */
  maxHeight?: number | string
  labels?: Partial<(typeof treeViewLabels)["en"]>
}

/** The same tree with one node changed: a new name, or children that have arrived. */
export function changeNode<Data>(items: TreeNode<Data>[], id: string, change: Partial<TreeNode<Data>>): TreeNode<Data>[] {
  return items.map((node) => (node.id === id ? { ...node, ...change } : node.children ? { ...node, children: changeNode(node.children, id, change) } : node))
}

/** The same tree after a move, for `onMove`. */
export function moveNodes<Data>(items: TreeNode<Data>[], ids: string[], to: TreePlace): TreeNode<Data>[] {
  const taken: TreeNode<Data>[] = []
  const pull = (nodes: TreeNode<Data>[]): TreeNode<Data>[] => nodes.flatMap((node) => {
    if (ids.includes(node.id)) taken.push(node)
    return ids.includes(node.id) ? [] : [node.children ? { ...node, children: pull(node.children) } : node]
  })
  const put = (nodes: TreeNode<Data>[], parent: string | null): TreeNode<Data>[] => {
    const inside = nodes.map((node) => (node.children ? { ...node, children: put(node.children, node.id) } : node))
    return parent === to.parent ? [...inside.slice(0, to.index), ...taken, ...inside.slice(to.index)] : inside
  }
  return put(pull(items), null)
}

/** One row that can be seen. `retry` marks the row that stands in for children that did not load. */
interface Line<Data> { id: string; node: TreeNode<Data>; depth: number; parent?: Line<Data>; siblings: TreeNode<Data>[]; index: number; at: number; folder: boolean; open: boolean; retry?: boolean }
interface Aim { place: TreePlace; into?: string; y: number; depth: number }

/** Not only promises: a query that is sent when somebody waits for it has a `then` as well. */
const waits = (answer: unknown) => typeof (answer as PromiseLike<unknown> | undefined | null)?.then === "function"
const rtl = (element: Element) => getComputedStyle(element).direction === "rtl"
const why = (error: unknown, other: string) => (error instanceof Error && error.message ? error.message : other)
/** How long something is held over a closed folder before it opens. */
const HOLD = 600

/** Runs `note` just before the screen is redrawn. No hook does that. */
class Before extends React.Component<{ note: () => void; children: React.ReactNode }> {
  override getSnapshotBeforeUpdate() { this.props.note(); return null }
  override componentDidUpdate() {}
  override render() { return this.props.children }
}

/** The end of a name says what it is, so a long one is cut in the middle. The part that was searched for stands out. */
function Name({ name, query }: { name: string; query: string }) {
  const letters = Array.from(name), cut = letters.length > 14 ? letters.length - Math.min(10, name.length - Math.max(name.lastIndexOf("."), 0) + 3) : letters.length
  // Taken apart, the two halves stand in the order in which the name itself is read, whatever the page does.
  const leftwards = /^\P{L}*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(name)
  const parts = [letters.slice(0, cut).join(""), letters.slice(cut).join("")] as const
  const from = query ? name.toLowerCase().indexOf(query) : -1
  const mark = (text: string, start: number) => {
    const a = clamp(from - start, 0, text.length), b = clamp(from + query.length - start, 0, text.length)
    return from < 0 || a >= b ? text : <>{text.slice(0, a)}<mark className="bg-transparent font-semibold text-foreground">{text.slice(a, b)}</mark>{text.slice(b)}</>
  }
  return (
    <span data-name title={name} className={cn("group/name block min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-pre data-cut:flex", leftwards ? "data-cut:[direction:rtl]" : "data-cut:[direction:ltr]", query && "text-muted-foreground")}>
      <span className={cn("group-data-cut/name:min-w-0 group-data-cut/name:overflow-hidden", leftwards ? "group-data-cut/name:mask-l-from-88%" : "group-data-cut/name:mask-r-from-88%")}>{mark(parts[0], 0)}</span>
      {parts[1] && <span className="shrink-0 group-data-cut/name:before:content-['…']">{mark(parts[1], parts[0].length)}</span>}
    </span>
  )
}

/** What is inside a folder. It slides out from under it, while the guide line is drawn downwards. */
function Fold({ open, calm, on, depth, render }: { open: boolean; calm: boolean; on: boolean; depth: number; render: () => React.ReactNode }) {
  const box = React.useRef<HTMLUListElement>(null), height = React.useRef(0)
  const moves = useChanged(open) && !calm
  const [there, setThere] = React.useState(open)
  if (open && !there) setThere(true)
  React.useLayoutEffect(() => {
    const ul = box.current
    if (!ul || !moves) return
    if (still()) { if (!open) queueMicrotask(() => setThere(false)); return }
    const full = ul.offsetHeight, from = open ? height.current : height.current || full
    const change = ul.animate([{ height: `${from}px`, overflow: "clip" }, { height: `${open ? full : 0}px`, overflow: "clip" }], { duration: open ? 380 : 180, easing: ease.glide, fill: open ? "none" : "forwards" })
    if (open) {
      ul.animate([{ scale: "1 0" }, { scale: "1 1" }], { duration: 420, easing: ease.glide, pseudoElement: "::before" })
      ;[...ul.children].slice(0, 12).forEach((li, i) => {
        // Not the mark in it: the highlight goes straight to where the row will be.
        for (const part of li.querySelectorAll(":scope > :not([data-current])")) part.animate([{ translate: "0 -18px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 300, delay: i * 26, easing: ease.glide, fill: "backwards" })
      })
    }
    change.finished.then(() => { height.current = 0; if (!open) setThere(false) }, () => {})
    // Turned round halfway: go on from here.
    return () => { height.current = change.playState === "running" ? ul.offsetHeight : 0; change.cancel() }
  }, [open, moves])
  if (!open && (!there || calm)) return null
  return (
    <ul
      ref={box} role="group" inert={!open} data-on={on || undefined}
      style={{ "--x": `calc(13.5px + ${depth} * var(--step))` } as React.CSSProperties}
      className="relative before:pointer-events-none before:absolute before:top-0.5 before:start-(--x) before:bottom-1 before:-z-20 before:w-px before:origin-top before:bg-foreground/12 before:transition-colors before:duration-200 data-on:before:bg-foreground/50 motion-reduce:before:transition-none"
    >
      {render()}
    </ul>
  )
}

/** Folders in folders. */
export function TreeView<Data = unknown>({ label, items, open: openIds, defaultOpen = [], onOpenChange, selected: selectedIds, defaultSelected = [], onSelectedChange, multiple = false, onLoad, onRename, onMove, query = "", icon, detail, maxHeight, labels, className, ref, ...props }: TreeViewProps<Data>) {
  const t = useLabels(treeViewLabels, labels)
  const [ownOpen, setOwnOpen] = React.useState(defaultOpen), [ownSelected, setOwnSelected] = React.useState(defaultSelected)
  const open = openIds ?? ownOpen, selected = selectedIds ?? ownSelected
  const [at, setAt] = React.useState<string>(), [anchor, setAnchor] = React.useState<string>()
  const [failed, setFailed] = React.useState<Record<string, string>>({}), [busy, setBusy] = React.useState<string[]>([])
  const [naming, setNaming] = React.useState<{ id: string; text: string; saving?: boolean; reason?: string }>()
  const [held, setHeld] = React.useState<{ ids: string[]; node: TreeNode<Data> }>(), [aim, setAim] = React.useState<Aim>()
  const [said, say] = React.useState(""), [refused, setRefused] = React.useState(""), [quiet, setQuiet] = React.useState(false)
  const tray = React.useRef<HTMLDivElement>(null), content = React.useRef<HTMLDivElement>(null), ghost = React.useRef<HTMLDivElement>(null)
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => tray.current!, [])
  /** Folders whose children are being fetched, and those where that is over: `true` while it goes on. */
  const asked = React.useRef(new Map<string, boolean>()), typed = React.useRef({ text: "", at: 0 })
  // After Escape the button is still down. Letting go of it then is not a press on the row.
  const spent = React.useRef(false)
  const grab = React.useRef<{ x: number; y: number; frame: number; over?: string; since: number; before: string[]; aim?: Aim }>(undefined)
  const was = React.useRef<{ rows: Map<string, DOMRect>; focus?: string; index: number }>(undefined), landed = React.useRef<{ ids: string[]; x: number; y: number }>(undefined)

  const wanted = query.trim().toLowerCase()
  const { lines, found, known } = React.useMemo(() => {
    const lines: Line<Data>[] = [], kept = new Set<string>()
    let found = 0
    const keep = (nodes: TreeNode<Data>[]): boolean => nodes.reduce((any, node) => {
      const own = node.name.toLowerCase().includes(wanted), inside = keep(node.children ?? [])
      if (own) found++
      if (own || inside) kept.add(node.id)
      return any || own || inside
    }, false)
    if (wanted) keep(items)
    const walk = (nodes: TreeNode<Data>[], depth: number, parent?: Line<Data>) => {
      const siblings = wanted ? nodes.filter((node) => kept.has(node.id)) : nodes
      siblings.forEach((node, index) => {
        const folder = node.children !== undefined || Boolean(node.lazy)
        const line: Line<Data> = { id: node.id, node, depth, parent, siblings, index, at: lines.length, folder, open: folder && (wanted ? Boolean(node.children?.some((child) => kept.has(child.id))) : open.includes(node.id)) }
        lines.push(line)
        if (line.open && node.children) walk(node.children, depth + 1, line)
        else if (line.open && failed[node.id] !== undefined) lines.push({ ...line, id: `${node.id}/retry`, depth: depth + 1, parent: line, siblings: [node], index: 0, at: lines.length, folder: false, open: false, retry: true })
      })
    }
    walk(items, 0)
    return { lines, found, known: new Map(lines.map((line) => [line.id, line])) }
  }, [items, open, wanted, failed])
  const lineOf = (id?: string | null) => known.get(id ?? "")
  const lead = selected.length === 1 ? selected[0] : undefined
  const stop = lineOf(at)?.id ?? lineOf(lead)?.id ?? lines[0]?.id

  const focus = (id?: string) => content.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id ?? "")}"]`)?.focus()
  const setOpen = (next: string[]) => { setOwnOpen(next); onOpenChange?.(next) }
  const toggle = (line: Line<Data>, to = !line.open) => { if (line.folder && !wanted && to !== line.open) setOpen(to ? [...open, line.id] : open.filter((id) => id !== line.id)) }
  const retry = (line: Line<Data>) => {
    asked.current.delete(line.node.id)
    setFailed((all) => Object.fromEntries(Object.entries(all).filter(([id]) => id !== line.node.id)))
    setAt(line.node.id)
    focus(line.node.id)
  }
  const pick = (line: Line<Data>, how: "only" | "toggle" | "range" = "only") => {
    const from = lines.findIndex(({ id }) => id === (anchor ?? lead)), to = line.at
    const next = multiple && how === "range" && from >= 0 ? lines.slice(Math.min(from, to), Math.max(from, to) + 1).filter(({ retry }) => !retry).map(({ id }) => id)
      : multiple && how === "toggle" ? (selected.includes(line.id) ? selected.filter((id) => id !== line.id) : [...selected, line.id]) : [line.id]
    if (how !== "range") setAnchor(line.id)
    setOwnSelected(next)
    onSelectedChange?.(next)
    // What was found by searching is still there when the search is over.
    if (wanted) {
      const way: string[] = []
      for (let up = line.parent; up; up = up.parent) if (!open.includes(up.id)) way.push(up.id)
      if (way.length) setOpen([...open, ...way])
    }
  }

  // An open folder without children asks for them, also when it was open from the start.
  React.useEffect(() => {
    const load = async (node: TreeNode<Data>) => {
      asked.current.set(node.id, true)
      try { await onLoad?.(node) } catch (error) {
        setFailed((all) => ({ ...all, [node.id]: why(error, t.failed) }))
        say(`${node.name}: ${why(error, t.failed)}`)
      }
      if (asked.current.has(node.id)) asked.current.set(node.id, false)
    }
    // Once they have come, or the folder was closed without them, the next time is a new time.
    const forget = (nodes: TreeNode<Data>[]) => { for (const { id, children } of nodes) if (children) { asked.current.delete(id); forget(children) } }
    if (asked.current.size) forget(items)
    for (const { node, open } of lines) if (!node.children && onLoad) {
      if (!open && asked.current.get(node.id) === false) asked.current.delete(node.id)
      if (open && failed[node.id] === undefined && !asked.current.has(node.id)) void load(node)
    }
  })

  /** Moves something, and marks it while that is being saved. */
  const move = async (ids: string[], place: TreePlace) => {
    if (!onMove) return
    const folder = lineOf(place.parent), all = folder ? folder.node.children ?? [] : items, name = ids.length > 1 ? t.several(ids.length) : lineOf(ids[0])?.node.name ?? ""
    const total = all.filter(({ id }) => !ids.includes(id)).length + ids.length
    setRefused("")
    try {
      const answer = onMove(ids, place)
      if (waits(answer)) setBusy(ids)
      await answer
    } catch (error) {
      landed.current = undefined
      return setRefused(why(error, t.notSaved))
    } finally { setBusy([]) }
    say(t.moved(name, folder?.node.name ?? "", place.index + 1, total))
  }

  // Rows that are still there after a move or a search slide to their new place, and the focus stays with its row.
  const note = () => {
    const root = content.current
    if (!root) return
    const focused = root.contains(document.activeElement) ? document.activeElement?.closest<HTMLElement>("[data-row]")?.dataset.row : undefined
    was.current = { rows: new Map([...root.querySelectorAll<HTMLElement>("[data-row]")].map((row) => [row.dataset.row!, row.getBoundingClientRect()])), focus: focused, index: lineOf(focused)?.at ?? 0 }
  }
  const drawn = React.useRef({ items, wanted })
  React.useLayoutEffect(() => {
    const old = was.current, changed = drawn.current.items !== items || drawn.current.wanted !== wanted
    was.current = undefined
    drawn.current = { items, wanted }
    if (!old || !content.current) return
    if (old.focus && !content.current.contains(document.activeElement)) focus((lineOf(old.focus) ?? lines[clamp(old.index, 0, lines.length - 1)])?.id)
    if (!changed || still()) return
    const drop = landed.current
    landed.current = undefined
    for (const row of content.current.querySelectorAll<HTMLElement>("[data-row]")) {
      const id = row.dataset.row!, now = row.getBoundingClientRect(), before = old.rows.get(id)
      const from = drop?.ids.includes(id) ? { x: drop.x - (rtl(row) ? now.right : now.left), y: drop.y - now.top } : before && { x: 0, y: before.top - now.top }
      if (from && Math.abs(from.y) + Math.abs(from.x) > 0.5) row.animate([{ translate: `${from.x}px ${from.y}px` }, { translate: "0 0" }], { duration: 380, easing: ease.spring })
    }
  })

  /** Finds out what lies under the hand: between two rows, or a folder. */
  const look = () => {
    const g = grab.current!, root = content.current!, home = root.getBoundingClientRect(), ids = held?.ids ?? []
    const rows = [...root.querySelectorAll<HTMLElement>("[data-row]")].flatMap((row) => {
      const line = lineOf(row.dataset.row)
      return line && !line.retry ? [{ line, box: row.getBoundingClientRect() }] : []
    })
    const step = parseFloat(getComputedStyle(root.querySelector("[data-measure]")!).width) || 18
    const row = rows.find(({ box }) => g.y < box.bottom) ?? rows.at(-1)
    if (!row) return
    let { line } = row, into = false, after = false
    const share = (g.y - row.box.top) / row.box.height
    let y = row.box.top
    if (line.folder && share > 0.28 && (share < 0.72 || (line.open && line.node.children?.length === 0))) into = share <= 1
    if (!into && share >= 0.5) {
      y = row.box.bottom
      if (line.open && line.node.children?.length) line = rows[rows.indexOf(row) + 1]?.line ?? line
      else {
        after = true
        // At the end of a folder it is the hand, further left or right, that says how deep it goes.
        while (line.parent && line.index === line.siblings.length - 1 && (rtl(root) ? home.right - g.x : g.x - home.left) < 14 + line.depth * step) line = line.parent
      }
    }
    const parent = into ? line : line.parent, around = into ? line.node.children ?? [] : line.siblings
    const index = around.slice(0, into ? undefined : line.index + (after ? 1 : 0)).filter(({ id }) => !ids.includes(id)).length
    let allowed = Boolean(ids.length)
    for (let up = parent; up; up = up.parent) if (ids.includes(up.id)) allowed = false
    const own = ids.length === 1 ? lineOf(ids[0]) : undefined
    if (own && !into && own.parent?.id === parent?.id && own.index === index) allowed = false
    const next: Aim | undefined = allowed ? { place: { parent: parent?.id ?? null, index }, into: into ? line.id : undefined, y: y - home.top, depth: line.depth } : undefined
    if (JSON.stringify(next) !== JSON.stringify(g.aim)) setAim((g.aim = next))
    // Held over a closed folder for a moment: it opens.
    if (g.over !== next?.into) { g.over = next?.into; g.since = performance.now() }
    const over = lineOf(g.over)
    if (over && !over.open && performance.now() - g.since > HOLD) toggle(over, true)
  }
  const [creep] = React.useState(() => creeper(12))
  const watch = React.useRef(look)
  React.useLayoutEffect(() => { watch.current = look })
  const follow = () => {
    const g = grab.current, box = tray.current, chip = ghost.current
    if (!g || !box) return
    if (chip) {
      const home = box.getBoundingClientRect(), x = rtl(box) ? Math.max(g.x - 14 - chip.offsetWidth, 8) : Math.min(g.x + 14, window.innerWidth - chip.offsetWidth - 8)
      chip.style.translate = `${x - home.left}px ${g.y + 10 - home.top}px`
    }
    const area = content.current!.parentElement!, edge = area.getBoundingClientRect(), up = edge.top + 32 - g.y, down = g.y - edge.bottom + 32
    area.scrollTop += creep(up > 0 ? -up : Math.max(down, 0))
    watch.current()
    g.frame = requestAnimationFrame(follow)
  }
  React.useLayoutEffect(() => () => cancelAnimationFrame(grab.current?.frame ?? 0), [])

  const drag = useDrag({
    threshold: 5, disabled: !onMove || Boolean(naming) || Boolean(wanted),
    onStart: ({ x, y }, event) => {
      const line = lineOf((event.target as HTMLElement).closest<HTMLElement>("[data-row]")?.dataset.row)
      if (!line || line.retry || busy.length) return false
      const many = selected.includes(line.id) ? selected : [line.id]
      // A folder takes along what is in it.
      const ids = lines.filter(({ id, parent }) => { for (let up = parent; up; up = up.parent) if (many.includes(up.id)) return false; return many.includes(id) }).map(({ id }) => id)
      setHeld({ ids, node: line.node })
      grab.current = { x, y, frame: requestAnimationFrame(follow), since: 0, before: open }
    },
    onMove: ({ x, y }) => { if (grab.current) Object.assign(grab.current, { x, y }) },
    onEnd: ({ x, y }, cancelled) => {
      const g = grab.current
      if (!g || !held) return
      cancelAnimationFrame(g.frame)
      spent.current = cancelled
      Object.assign(g, { x, y })
      if (!cancelled) look()
      grab.current = undefined
      setHeld(undefined)
      setAim(undefined)
      // Folders that opened on the way close again.
      if (cancelled) return void (g.before !== open && setOpen(g.before))
      if (!g.aim) return
      landed.current = { ids: held.ids, x: x + (rtl(content.current!) ? -14 : 14), y: y + 10 }
      const into = lineOf(g.aim.place.parent)
      if (into && !into.open && into.node.children) toggle(into, true)
      void move(held.ids, g.aim.place)
    },
  })
  const press = useLongPress(content, drag.onPointerDown)

  // Only a name that does not fit is taken apart. That is found by measuring.
  React.useLayoutEffect(() => {
    const root = content.current!
    const trim = () => {
      const names = [...root.querySelectorAll<HTMLElement>("[data-name]")]
      for (const name of names) delete name.dataset.cut
      for (const name of names.filter((name) => name.children.length > 1 && name.scrollWidth > name.clientWidth)) name.dataset.cut = ""
    }
    trim()
    const sizes = new ResizeObserver(trim)
    sizes.observe(tray.current!)
    return () => sizes.disconnect()
  }, [lines, naming])

  const rename = (line: Line<Data>) => { if (onRename && !line.retry) setNaming({ id: line.id, text: line.node.name }) }
  const submit = async (line: Line<Data>) => {
    if (!naming || naming.saving) return
    const name = naming.text.trim(), back = () => { if (content.current?.querySelector("[data-naming]")?.contains(document.activeElement)) setTimeout(() => focus(line.id)) }
    if (!name || name === line.node.name) { back(); return setNaming(undefined) }
    try {
      const answer = onRename?.(line.node, name)
      if (waits(answer)) {
        setNaming({ ...naming, saving: true, reason: undefined })
        await answer
      }
    } catch (error) { return setNaming({ id: line.id, text: naming.text, reason: why(error, t.notSaved) }) }
    back()
    setNaming(undefined)
  }

  /** Alt and an arrow: among its neighbours, into the folder above, or out of its own. */
  const shift = (line: Line<Data>, key: string) => {
    const up = line.parent, before = line.siblings[line.index - 1], into = lineOf(before?.id)
    if (key === "ArrowUp" && line.index > 0) void move([line.id], { parent: up?.id ?? null, index: line.index - 1 })
    if (key === "ArrowDown" && line.index < line.siblings.length - 1) void move([line.id], { parent: up?.id ?? null, index: line.index + 1 })
    if (key === "out" && up) void move([line.id], { parent: up.parent?.id ?? null, index: up.index + 1 })
    if (key === "in" && into?.folder && into.node.children) {
      toggle(into, true)
      void move([line.id], { parent: into.id, index: into.node.children.length })
    }
  }
  const keys = (event: React.KeyboardEvent) => {
    setQuiet(false)
    const line = lineOf((event.target as HTMLElement).closest<HTMLElement>("[data-row]")?.dataset.row), { key } = event
    // What stands in a row, a field or a button of your own, has its keys to itself.
    if (!line || !(event.target as HTMLElement).matches("[data-row]") || held) return
    const place = line.at, forward = rtl(event.currentTarget) ? "ArrowLeft" : "ArrowRight", back = forward === "ArrowLeft" ? "ArrowRight" : "ArrowLeft"
    const go = (to?: Line<Data>) => { focus(to?.id); if (to && multiple && event.shiftKey) pick(to, "range") }
    const steps: Record<string, () => void> = {
      ArrowDown: () => go(lines[place + 1]), ArrowUp: () => go(lines[place - 1]), Home: () => go(lines[0]), End: () => go(lines.at(-1)),
      [forward]: () => (line.folder && !line.open ? toggle(line) : line.open && go(lines[place + 1]?.parent === line ? lines[place + 1] : undefined)),
      [back]: () => (line.open && !wanted ? toggle(line) : go(line.parent)),
      Enter: () => (line.retry ? retry(line) : (pick(line), toggle(line))),
      " ": () => (line.retry ? retry(line) : pick(line, "toggle")),
      F2: () => rename(line),
      "*": () => setOpen([...new Set([...open, ...lines.filter((other) => other.parent === line.parent && other.folder).map(({ id }) => id)])]),
    }
    if (event.altKey && key.startsWith("Arrow") && onMove) { event.preventDefault(); return void (!line.retry && !busy.length && !wanted && shift(line, { [forward]: "in", [back]: "out" }[key] ?? key)) }
    if (multiple && (event.ctrlKey || event.metaKey) && key === "a") {
      event.preventDefault()
      const all = lines.filter(({ retry }) => !retry).map(({ id }) => id)
      setOwnSelected(all)
      return onSelectedChange?.(all)
    }
    if (steps[key]) { event.preventDefault(); typed.current.text = ""; return steps[key]() }
    if (key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
    // Letters typed quickly after each other are one word.
    const now = event.timeStamp, text = (now - typed.current.at < 600 ? typed.current.text : "") + key.toLowerCase()
    typed.current = { text, at: now }
    const rest = [...lines.slice(place + (text.length === 1 ? 1 : 0)), ...lines.slice(0, place)]
    go(rest.find(({ node, retry }) => !retry && node.name.toLowerCase().startsWith(text)))
  }
  const click = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement, line = lineOf(target.closest<HTMLElement>("[data-row]")?.dataset.row)
    if (!line || spent.current || target.closest("input, button, a, select, textarea")) return
    if (line.retry) return retry(line)
    if (target.closest("[data-chevron]")) return toggle(line)
    const mark = event.ctrlKey || event.metaKey
    pick(line, multiple && event.shiftKey ? "range" : mark ? "toggle" : "only")
    // The second press of a double click does not close again what the first one opened.
    if (!mark && !event.shiftKey && event.detail < 2) toggle(line)
  }

  const branch = (nodes: TreeNode<Data>[], depth: number, seen: boolean): React.ReactNode => nodes.map((node, index) => {
    const line = seen ? lineOf(node.id) : undefined, place = line?.at ?? -1
    if (seen && !line) return null
    const folder = node.children !== undefined || Boolean(node.lazy), opened = line ? line.open : open.includes(node.id), on = selected.includes(node.id)
    const waiting = opened && !node.children && failed[node.id] === undefined, edit = naming?.id === node.id ? naming : undefined
    const above = place > 0 && selected.includes(lines[place - 1]!.id), below = place >= 0 && selected.includes(lines[place + 1]?.id ?? "")
    return (
      <li key={node.id} role="none" className="relative">
        {line && lead === node.id && <span data-current aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-8 pointer-coarse:h-11" />}
        <div
          role="treeitem" data-row={node.id} aria-level={depth + 1} aria-setsize={line?.siblings.length ?? nodes.length} aria-posinset={(line?.index ?? index) + 1}
          aria-expanded={folder ? opened : undefined} aria-selected={on} aria-busy={waiting || busy.includes(node.id) || undefined}
          tabIndex={node.id === stop ? 0 : -1}
          onFocus={(event) => { if (event.target === event.currentTarget) setAt(node.id) }}
          style={{ paddingInlineStart: `calc(6px + ${depth} * var(--step))` }}
          className={cn(
            "relative flex h-8 min-w-0 cursor-default items-center gap-1.5 rounded-lg pe-2 outline-none ring-inset transition-[background-color,opacity] duration-150 select-none motion-reduce:transition-none pointer-coarse:h-11",
            !quiet && "focus-visible:ring-2 focus-visible:ring-ring/70",
            !on && "hover:bg-foreground/4",
            on && lead === undefined && cn("bg-(--sheet) shadow-xs", above && "rounded-t-none", below && "rounded-b-none"),
            held?.ids.includes(node.id) && "opacity-40",
            aim?.into === node.id && "bg-foreground/7 ring-2 ring-foreground/50 hover:bg-foreground/7"
          )}
        >
          {aim?.into === node.id && !opened && <span ref={(element) => { if (!still()) element?.animate([{ scale: "0 1" }, { scale: "1 1" }], HOLD) }} aria-hidden className="absolute inset-0 origin-left rounded-lg bg-foreground/7 motion-reduce:hidden rtl:origin-right" />}
          <span data-chevron={folder || undefined} aria-hidden className="relative grid size-4 shrink-0 place-items-center text-muted-foreground after:absolute after:-inset-2">
            {folder && (waiting ? <Arc className="size-3" /> : <ChevronRightIcon className={cn("size-3.5 transition-transform duration-250 ease-hf-spring motion-reduce:transition-none", opened ? "rotate-90" : "rtl:rotate-180")} />)}
          </span>
          <span aria-hidden className={cn("relative grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors duration-150 [&_svg]:size-4", on && "text-foreground")}>
            {busy.includes(node.id) ? <Arc /> : icon ? icon(node, opened) : folder ? (opened ? <FolderOpenIcon /> : <FolderIcon />) : <FileIcon />}
          </span>
          {edit && line ? (
            <span data-naming className="flex min-w-0 flex-1 items-center">
              <Input
                autoFocus value={edit.text} readOnly={edit.saving}
                aria-label={t.rename(node.name)} aria-invalid={edit.reason ? true : undefined} aria-describedby={edit.reason ? `${node.id}-reason` : undefined}
                onFocus={(event) => { const dot = node.name.lastIndexOf("."); (event.target as HTMLInputElement).setSelectionRange(0, !folder && dot > 0 ? dot : node.name.length) }}
                onChange={(event) => setNaming({ id: node.id, text: event.target.value })}
                onBlur={() => { if (!edit.reason) void submit(line) }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); void submit(line) }
                  if (event.key === "Escape" && !edit.saving) { event.stopPropagation(); setNaming(undefined); setTimeout(() => focus(node.id)) }
                }}
                className="-ms-1 h-6 rounded-sm px-1 py-0 focus-visible:ring-1 aria-invalid:ring-1 pointer-coarse:h-11"
              />
              {edit.saving && <Arc className="ms-2 size-3.5 shrink-0 text-muted-foreground" />}
            </span>
          ) : <Name name={node.name} query={wanted} />}
          {detail && !edit && <span className="relative shrink-0 text-xs text-muted-foreground tabular-nums">{detail(node)}</span>}
        </div>
        {edit?.reason && <p ref={unfold} id={`${node.id}-reason`} role="alert" style={{ paddingInlineStart: `calc(44px + ${depth} * var(--step))` }} className="pe-2 pb-1 text-xs text-destructive">{edit.reason}</p>}
        {folder && (
          <Fold open={opened && !waiting} calm={Boolean(wanted)} on={Boolean(line && lead && node.children?.some(({ id }) => id === lead))} depth={depth} render={() => (
            node.children?.length ? branch(node.children, depth + 1, Boolean(line) && opened) : node.children ? (
              <li role="none" style={{ paddingInlineStart: `calc(28px + ${depth + 1} * var(--step))` }} className="flex h-8 items-center text-xs text-muted-foreground pointer-coarse:h-11">{t.nothing}</li>
            ) : (
              <li role="none">
                <div role="treeitem" aria-selected={false} aria-level={depth + 2} data-row={`${node.id}/retry`} tabIndex={`${node.id}/retry` === stop ? 0 : -1} onFocus={() => setAt(`${node.id}/retry`)} style={{ paddingInlineStart: `calc(28px + ${depth + 1} * var(--step))` }} className="flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg py-1 pe-2 text-xs outline-none ring-inset hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring/70 pointer-coarse:min-h-11">
                  <CircleAlertIcon aria-hidden className="size-3.5 shrink-0 text-destructive" />
                  <span className="min-w-0 break-words text-destructive">{failed[node.id]}</span>
                  <span className="shrink-0 font-medium">{t.retry}</span>
                </div>
              </li>
            )
          )} />
        )}
      </li>
    )
  })

  return (
    <div
      ref={tray}
      data-slot="tree-view"
      {...props}
      className={cn("@container relative isolate w-full min-w-0 rounded-xl bg-(--tray) p-1 text-sm ring-1 ring-foreground/6 ring-inset [--sheet:var(--card)] [--tray:var(--secondary)] dark:[--sheet:color-mix(in_oklab,var(--card),var(--foreground)_14%)] dark:[--tray:color-mix(in_oklab,var(--card),var(--foreground)_3%)]", className)}
    >
      <div className={cn("rounded-lg", maxHeight !== undefined && "overflow-y-auto overscroll-contain")} style={{ maxHeight }}>
        <div ref={content} className="relative isolate [--step:clamp(9px,4.4cqw,18px)]">
          <Glide to="[data-current]" className="rounded-lg bg-(--sheet) shadow-sm ring-1 ring-foreground/8" />
          <span data-measure aria-hidden className="absolute w-(--step)" />
          <Before note={note}>
            <ul role="tree" aria-label={label} aria-multiselectable={multiple || undefined} onClick={click} onKeyDown={keys} onPointerDown={(event) => { setQuiet(true); spent.current = false; press(event) }} onDoubleClick={(event) => {
              const line = (event.target as HTMLElement).closest("[data-name]") && lineOf((event.target as HTMLElement).closest<HTMLElement>("[data-row]")?.dataset.row)
              if (line) rename(line)
            }}>
              {branch(items, 0, true)}
            </ul>
          </Before>
          {!lines.length && <p className="px-3 py-6 text-center text-muted-foreground">{wanted ? t.noMatches : t.nothing}</p>}
          {/* Where it would go: a line that begins with a dot, as deep as the folder it belongs to. */}
          {aim && !aim.into && <span aria-hidden className="pointer-events-none absolute end-2 z-10 h-0.5 -translate-y-1/2 rounded-full bg-foreground transition-[top,inset-inline-start] duration-100 ease-out before:absolute before:start-0 before:top-1/2 before:size-2 before:-translate-1/2 rtl:before:translate-x-1/2 before:rounded-full before:border-2 before:border-foreground before:bg-(--tray) motion-reduce:transition-none" style={{ top: aim.y, insetInlineStart: `calc(14px + ${aim.depth} * var(--step))` }} />}
        </div>
      </div>
      {held && (
        <div ref={ghost} aria-hidden className="pointer-events-none absolute top-0 left-0 z-20 flex h-8 max-w-52 items-center gap-1.5 rounded-lg bg-popover px-2.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10">
          <span className="grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4">{icon ? icon(held.node, false) : held.node.children || held.node.lazy ? <FolderIcon /> : <FileIcon />}</span>
          <Name name={held.node.name} query="" />
          {held.ids.length > 1 && <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground tabular-nums">{held.ids.length}</span>}
        </div>
      )}
      {refused && <p ref={unfold} role="alert" className="flex items-start gap-1.5 px-2.5 pt-2 pb-1 text-xs text-destructive"><CircleAlertIcon aria-hidden className="mt-px size-3.5 shrink-0" />{refused}</p>}
      <LiveRegion message={wanted ? (found ? t.matches(found) : t.noMatches) : said} />
    </div>
  )
}
```
