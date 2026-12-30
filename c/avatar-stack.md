# Avatar stack (`avatar-stack`)

Overlapping faces. The one you point at is lifted, its neighbours make way in a wave, and one name tag glides along. The gaps between them are cut out, so they fit any background.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/avatar-stack
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/avatar-stack
```

## Use

```tsx
import { AvatarStack } from "@/components/holdfast-ui/avatar-stack"

<AvatarStack
  label="On this page"
  people={[
    { id: "1", name: "Ada Park", src: "/ada.jpg", status: "online" },
    { id: "2", name: "林夏", status: "busy", note: "In a meeting" },
  ]}
/>
```

## When to use it

- Who is in a project, on a page or in a call, where there is little room.
- People who come and go while the page is open.

## When to use something else

- One person. Use the plain `avatar`, with the name beside it.
- Choosing people. Use `search-select`.

## Props

### AvatarStack

| Name | Type | Default | What it does |
|---|---|---|---|
| `people` | `Person[]` |  | The first one lies on top. Each has `id`, `name`, and if you like `src`, `status` (`online`, `busy`, `away`, `offline`) and `note`. |
| `max` | `number` | `5` | How many are shown. The rest become a number. |
| `size` | `"sm" \| "default" \| "lg"` | `"default"` | 24, 32 or 40 px. |
| `label` | `string` |  | Who these people are, for screen readers and above the list: "Watching now". |
| `onPersonSelect` | `(person: Person) => void` |  | Makes the rows of the list pressable. |
| `labels` | `{ people, all, joined, left, online, busy, away, offline }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ← → | From one face to the next, with its name. |
| Enter / Space | Opens the list of everybody. |
| Escape | Closes the list, or puts the name away. |

## Reduced motion

The lifted face and its name are there at once. People who join or leave appear and disappear without shrinking.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `avatar`
- shadcn/ui `popover`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { Button as Press } from "@base-ui/react/button"
import { cn } from "cn"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Roll, still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, motion } from "@/lib/holdfast-ui/motion"
import { clamp } from "@/lib/holdfast-ui/use-drag"

export const avatarStackLabels = {
  en: {
    people: (count: number) => (count === 1 ? "1 person" : `${count} people`),
    all: (label: string, names: string[], more: number) => `${label}: ${names.join(", ")}${more ? ` and ${more} more` : ""}. Show everybody`,
    joined: (names: string[]) => `${names.join(", ")} joined`,
    left: (names: string[]) => `${names.join(", ")} left`,
    online: "Online",
    busy: "Busy",
    away: "Away",
    offline: "Offline",
  },
  zh: {
    people: (count: number) => `${count} 人`,
    all: (label: string, names: string[], more: number) => `${label}：${names.join("、")}${more ? `，还有 ${more} 人` : ""}。查看全部`,
    joined: (names: string[]) => `${names.join("、")}加入了`,
    left: (names: string[]) => `${names.join("、")}离开了`,
    online: "在线",
    busy: "忙碌",
    away: "离开",
    offline: "不在线",
  },
}

export interface Person {
  id: string
  name: string
  /** A picture. Without one, or when it does not load, the name gives letters and a colour. */
  src?: string
  status?: "online" | "busy" | "away" | "offline"
  /** A few words below the name in the list, such as "Editing page 3". */
  note?: string
}

export interface AvatarStackProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The first one lies on top. */
  people: Person[]
  /** How many are shown. The rest become a number. */
  max?: number
  /** 24, 32 or 40 px. */
  size?: "sm" | "default" | "lg"
  /** Who these people are, for screen readers and above the list: "Watching now". */
  label?: string
  /** Makes the rows of the list pressable. */
  onPersonSelect?: (person: Person) => void
  labels?: Partial<(typeof avatarStackLabels)["en"]>
}

const sizes = { sm: { size: 24, gap: 1.5, dot: 3.25 }, default: { size: 32, gap: 2, dot: 4.25 }, lg: { size: 40, gap: 2.5, dot: 5 } }
type Geometry = { size: number; gap: number; dot: number }
type Entry = { id: string; person?: Person; more?: number; gone?: boolean }
type Spot = { x: number; y: number; s: number; dot: boolean }

const MORE = "*more"
const stepOf = ({ size }: Geometry) => size * 0.75
/** Where the middle of the status dot lies: on the rim, at half past four. */
const dotAt = ({ size }: Geometry) => size / 2 + (size / 2 - 0.5) * Math.SQRT1_2

/**
 * The gaps are cut out of the discs, so they show whatever lies below. Up to four round holes:
 * for the dot on this one, for the disc above it, for its dot, and for the one after next, which
 * matters while somebody between them leaves. All places are counted from where the row begins; `--way`
 * turns them round where that is on the right.
 */
const hole = (n: number) => `radial-gradient(circle at calc(50% + var(--way) * (var(--x${n}, -99px) - 50%)) var(--y${n}, -99px), transparent var(--r${n}, 0px), black calc(var(--r${n}, 0px) + 0.6px))`
const cut: React.CSSProperties = { maskImage: [0, 1, 2, 3].map(hole).join(", "), maskComposite: "intersect" }

function holes(i: number, spots: Spot[], geometry: Geometry) {
  const { gap, dot } = geometry, r = geometry.size / 2, c = dotAt(geometry), me = spots[i]!, s = Math.max(me.s, 0.02), out: Record<string, string> = {}
  const put = (n: number, x: number, y: number, radius: number) => Object.assign(out, { [`--x${n}`]: `${x.toFixed(2)}px`, [`--y${n}`]: `${y.toFixed(2)}px`, [`--r${n}`]: `${Math.max(radius, 0).toFixed(2)}px` })
  const away = (n: number) => put(n, -99, -99, 0)
  // A point of the page in the measure of this disc, which may be scaled itself.
  const here = (x: number, y: number) => [r + (x - me.x - r) / s, r + (y - me.y - r) / s] as const
  const under = (n: number, other?: Spot) => (other && other.s > 0.02 ? put(n, ...here(other.x + r, other.y + r), (r * other.s + gap * Math.min(other.s * 3, 1)) / s) : away(n))
  if (me.dot) put(0, c, c, dot + gap)
  else away(0)
  const above = spots[i - 1]
  under(1, above)
  if (above?.dot && above.s > 0.02) put(2, ...here(above.x + r + (c - r) * above.s, above.y + r + (c - r) * above.s), ((dot + gap) * above.s) / s)
  else away(2)
  under(3, spots[i - 2])
  // Letters stand in the middle of what can be seen of the disc, not of the disc.
  out["--shift"] = `calc(var(--way) * ${(above ? clamp((above.x + geometry.size + gap - me.x) * above.s, 0, r) * 0.42 : 0).toFixed(2)}px)`
  return out
}
const pose = (spot: Spot) => `translate(calc(var(--way) * ${spot.x.toFixed(2)}px), ${spot.y.toFixed(2)}px) scale(${spot.s.toFixed(3)})`
const way = "[--way:1] [&:dir(rtl)]:[--way:-1]"
/** 1 where the row runs to the right, -1 where it runs to the left. The same as `--way`. */
const wayOf = (element: Element) => (getComputedStyle(element).direction === "rtl" ? -1 : 1)

export function AvatarStack({ people, max = 5, size = "default", label, onPersonSelect, labels, className, ...props }: AvatarStackProps) {
  const t = useLabels(avatarStackLabels, labels)
  const geometry = sizes[size], step = stepOf(geometry)
  // One place is worth more than a "+1".
  const seen = people.length > max ? people.slice(0, Math.max(max, 1)) : people, more = people.length - seen.length
  const now: Entry[] = [...seen.map((person) => ({ id: person.id, person })), ...(more ? [{ id: MORE, more }] : [])]

  const [shown, setShown] = React.useState(now)
  const [before, setBefore] = React.useState(people)
  const [news, setNews] = React.useState("")
  if (before !== people) {
    setBefore(people)
    setShown(merge(shown, now))
    const names = (list: Person[], other: Person[]) => list.filter((one) => !other.some(({ id }) => id === one.id)).slice(0, 5).map((one) => one.name)
    const joined = names(people, before), left = names(before, people)
    if (joined.length + left.length) setNews([joined.length && t.joined(joined), left.length && t.left(left)].filter(Boolean).join(". "))
  }

  const [wave] = React.useState(createWave)
  const [pointed, setPointed] = React.useState(-1)
  const root = React.useRef<HTMLButtonElement>(null)
  React.useLayoutEffect(() => {
    wave.set(shown, geometry, () => setShown((old) => old.filter((one) => !one.gone)))
  }, [wave, shown, geometry])
  React.useLayoutEffect(() => () => wave.stop(), [wave])

  const point = (x: number | null) => {
    wave.point(x)
    setPointed(x === null ? -1 : clamp(Math.round((x - geometry.size / 2) / step), 0, now.length - 1))
  }
  const go = (to: number) => point(geometry.size / 2 + clamp(to, 0, now.length - 1) * step)

  let place = 0
  const rest = shown.map((one): Spot => ({ x: (one.gone ? place : place++) * step, y: 0, s: one.gone ? 0 : 1, dot: !!one.person?.status }))
  // The number is the last in the row, so it may be wider than a disc.
  const wider = more > 99 ? 12 : more > 9 ? 5 : 0
  const one = now[pointed], name = label ?? t.people(people.length)
  return (
    <div data-slot="avatar-stack" {...props} className={cn("inline-flex", way, className)}>
      <Popover onOpenChange={(open) => { if (open) point(null) }}>
        <PopoverTrigger
          render={<Press ref={root} />}
          onPointerMove={(event) => { if (event.pointerType === "mouse") point(inside(event.currentTarget, event.clientX)) }}
          onPointerLeave={() => point(null)}
          onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) go(0) }}
          onBlur={() => point(null)}
          onKeyDown={(event) => {
            const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
            if (by) { event.preventDefault(); go(pointed < 0 ? 0 : pointed + by * wayOf(event.currentTarget)) }
            if (event.key === "Escape" && pointed >= 0) { event.stopPropagation(); point(null) }
          }}
          className="relative isolate block cursor-pointer rounded-full transition-[width] duration-420 ease-hf-spring outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background motion-reduce:transition-none pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5"
          style={{ width: Math.max(now.length - 1, 0) * step + geometry.size + wider, height: geometry.size }}
        >
          <span className="sr-only">{t.all(name, seen.map((person) => person.name), more)}</span>
          {shown.map((entry, i) => (
            <span
              key={entry.id}
              aria-hidden
              ref={(element) => wave.attach(entry.id, element)}
              data-person={entry.id}
              data-gone={entry.gone}
              className="absolute start-0 top-0 size-full"
              style={{ width: geometry.size, height: geometry.size, zIndex: shown.length - i, transform: pose(rest[i]!), ...holes(i, rest, geometry) } as React.CSSProperties}
            >
              {entry.person ? <Face person={entry.person} size={size} /> : <span style={{ ...cut, width: geometry.size + wider }} className="grid h-full place-items-center rounded-full bg-secondary text-xs font-medium text-secondary-foreground tabular-nums ring-1 ring-foreground/8 ring-inset"><span dir="ltr" className="translate-x-(--shift)"><Roll text={entry.more! > 99 ? "99+" : `+${entry.more}`} /></span></span>}
              {entry.person?.status && <Dot status={entry.person.status} geometry={geometry} />}
            </span>
          ))}
          <Tag wave={wave} name={one?.person?.name ?? (one ? t.people(people.length) : undefined)} note={one?.person?.status && t[one.person.status]} at={pointed} />
        </PopoverTrigger>
        <PopoverContent align="start" sideOffset={8} className={cn("w-64 gap-1 p-1", way, motion.popup)}>
          <PopoverTitle className="flex items-baseline justify-between gap-3 px-2 pt-1.5 pb-1 text-xs text-muted-foreground"><span className="truncate">{name}</span>{label && <span className="tabular-nums">{people.length}</span>}</PopoverTitle>
          <ul {...(!onPersonSelect && people.length > 6 && { tabIndex: 0, "aria-label": name })} className="flex max-h-72 flex-col overflow-y-auto overscroll-contain rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            {people.map((person) => <li key={person.id} className="[contain-intrinsic-height:2.75rem] [content-visibility:auto]"><Row person={person} t={t} onSelect={onPersonSelect} /></li>)}
          </ul>
        </PopoverContent>
      </Popover>
      <LiveRegion message={news} />
    </div>
  )
}

/** From the window to the row, counted from where it begins. It may itself be scaled: in a dialog that is just opening, for example. */
function inside(row: HTMLElement, x: number) {
  const box = row.getBoundingClientRect()
  return (wayOf(row) > 0 ? x - box.left : box.right - x) / (box.width / row.offsetWidth || 1)
}

/** Those who are leaving keep their place in the row until they are gone. */
function merge(old: Entry[], now: Entry[]) {
  const next = [...now]
  old.forEach((one, i) => {
    if (now.some(({ id }) => id === one.id)) return
    const neighbour = old.slice(0, i).reverse().find((other) => next.some(({ id }) => id === other.id))
    next.splice(neighbour ? next.findIndex(({ id }) => id === neighbour.id) + 1 : 0, 0, { ...one, gone: true })
  })
  return next
}

function Row({ person, t, onSelect }: { person: Person; t: (typeof avatarStackLabels)["en"]; onSelect?: (person: Person) => void }) {
  const geometry = sizes.default, alone: Spot = { x: 0, y: 0, s: 1, dot: !!person.status }
  const row = (
    <>
      <span aria-hidden className="relative size-8 shrink-0" style={holes(0, [alone], geometry) as React.CSSProperties}>
        <Face person={person} size="default" alone />
        {person.status && <Dot status={person.status} geometry={geometry} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium wrap-anywhere">{person.name}</span>
        {person.note && <span className="text-xs text-pretty text-muted-foreground wrap-anywhere">{person.note}</span>}
      </span>
      {person.status && <span className="text-xs text-muted-foreground">{t[person.status]}</span>}
    </>
  )
  const look = "flex min-h-11 w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-start"
  return onSelect ? <Press onClick={() => onSelect(person)} className={cn(look, "cursor-pointer outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset")}>{row}</Press> : <span className={look}>{row}</span>
}

// Quiet grounds: a little of a chart colour in the colour of the card, and the letters in much ink with a little of it.
const tints = [["--foreground", 8], ["--chart-1", 16], ["--chart-2", 16], ["--chart-3", 18], ["--foreground", 15]] as const
const tintOf = (name: string) => tints[[...name].reduce((sum, letter) => (sum * 23 + letter.codePointAt(0)!) % 9973, 2) % tints.length]!

/** "Ada Park" is AP. A Chinese name is known by its end: 顾青林 is 青林, 林夏 is 夏. */
export function initialsOf(name: string, most = 2) {
  const plain = name.trim()
  if (/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(plain)) {
    const letters = [...plain.replace(/\s/g, "")]
    return letters.slice(most < 2 || letters.length < 3 ? -1 : -2).join("")
  }
  const words = plain.split(/\s+/)
  return ([...(words[0] ?? "")][0] ?? "?").toUpperCase() + (most < 2 || words.length < 2 ? "" : [...words.at(-1)!][0]!.toUpperCase())
}

function Face({ person, size, alone = false }: { person: Person; size: keyof typeof sizes; alone?: boolean }) {
  const [tint, much] = tintOf(person.name)
  // Two Chinese characters are 24 px wide. Half covered, only the largest disc has that much room.
  const most = size === "lg" || alone || (size === "default" && /^[ -\u024f]*$/.test(person.name)) ? 2 : 1
  return (
    <Avatar aria-hidden size={size} style={cut} className="size-full! after:border-foreground/8 after:mix-blend-normal dark:after:mix-blend-normal">
      {person.src && <AvatarImage src={person.src} alt="" draggable={false} />}
      <AvatarFallback className="text-xs font-medium" style={{ background: `color-mix(in oklab, var(${tint}) ${much}%, var(--card))`, color: `color-mix(in oklab, var(${tint}) 25%, var(--foreground))` }}><span className="translate-x-(--shift)">{initialsOf(person.name, most)}</span></AvatarFallback>
    </Avatar>
  )
}

/** Each status has a shape of its own as well: full, with a bar, a crescent, hollow. */
function Dot({ status, geometry }: { status: NonNullable<Person["status"]>; geometry: Geometry }) {
  const c = dotAt(geometry), r = geometry.dot
  return (
    <svg aria-hidden viewBox="0 0 10 10" className={cn("absolute overflow-visible", { online: "text-success-vivid", busy: "text-destructive", away: "text-warning-vivid", offline: "text-muted-foreground/70" }[status])} style={{ insetInlineStart: c - r, top: c - r, width: r * 2, height: r * 2 }}>
      {status === "away" ? <path d="M5 0A5 5 0 1 0 10 5 3.6 3.6 0 0 1 5 0Z" fill="currentColor" /> : status === "offline" ? <circle cx={5} cy={5} r={3.9} fill="none" stroke="currentColor" strokeWidth={2.2} /> : <path fillRule="evenodd" d={status === "busy" ? "M5 0a5 5 0 1 0 0 10A5 5 0 0 0 5 0ZM2.6 4h4.8v2H2.6Z" : "M5 0a5 5 0 1 0 0 10A5 5 0 0 0 5 0Z"} fill="currentColor" />}
    </svg>
  )
}

/** One name for all of them. It glides to the next, and the words change in the direction of the hand. */
function Tag({ wave, name, note, at }: { wave: Wave; name?: string; note?: string; at: number }) {
  const [state, setState] = React.useState<{ name?: string; note?: string; at: number; was?: { name?: string; note?: string }; way: number }>({ at: -1, way: 0 })
  if (name && (state.name !== name || state.note !== note)) setState({ name, note, at, was: state.at < 0 ? undefined : { name: state.name, note: state.note }, way: Math.sign(at - state.at) })
  // Shown again after a pause it is simply there, without sliding in from the last one.
  if (!name && state.at >= 0) setState({ ...state, at: -1, was: undefined, way: 0 })
  const now = React.useRef<HTMLSpanElement>(null), was = React.useRef<HTMLSpanElement>(null)
  React.useLayoutEffect(() => wave.tag(name ? now.current!.offsetWidth : 0, at), [wave, name, state, at])
  React.useLayoutEffect(() => {
    if (!state.was || still()) return
    const timing = { duration: 220, easing: ease.glide }, from = state.way * wayOf(now.current!) * 10
    now.current?.animate([{ translate: `calc(-50% + ${from}px) 0`, opacity: 0, filter: "blur(2px)" }, { translate: "-50% 0", opacity: 1, filter: "blur(0)" }], timing)
    was.current?.animate([{ translate: "-50% 0", opacity: 1 }, { translate: `calc(-50% - ${from}px) 0`, opacity: 0, filter: "blur(2px)" }], { ...timing, duration: 140 })
  }, [state])
  return (
    <span ref={(element) => wave.attachTag(element)} data-slot="avatar-name" aria-hidden className="pointer-events-none absolute start-0 bottom-full z-20 mb-4 h-6 overflow-clip rounded-md bg-foreground text-xs font-medium whitespace-nowrap text-background opacity-0 shadow-md">
      <span ref={now} key={`${state.name} ${state.at}`} className="absolute left-1/2 flex h-full -translate-x-1/2 items-center gap-1.5 px-2">{state.name}{state.note && <span className="font-normal opacity-70">{state.note}</span>}</span>
      {state.was && <span ref={was} key={`was ${state.was.name}`} className="absolute left-1/2 flex h-full items-center gap-1.5 px-2 opacity-0">{state.was.name}{state.was.note && <span className="font-normal opacity-70">{state.was.note}</span>}</span>}
    </span>
  )
}

type Wave = ReturnType<typeof createWave>

/**
 * The movement of the whole row, outside of React: at every frame each disc is pulled towards its
 * place like a spring, and the cuts are worked out from where the discs really are.
 */
function createWave() {
  type Node = Spot & { vx: number; vy: number; vs: number; at: number; gone: boolean; element?: HTMLElement | null }
  const nodes = new Map<string, Node>(), elements = new Map<string, HTMLElement>()
  const name = { x: 0, vx: 0, w: 0, vw: 0, o: 0, to: 0, at: 0, element: null as HTMLElement | null }
  let order: string[] = [], geometry: Geometry = sizes.default, hand: number | null = null, frame = 0, last = 0, swept = () => {}

  const pull = (from: number, speed: number, to: number, dt: number, k = 420, c = 30) => { const v = speed + ((to - from) * k - speed * c) * dt; return [from + v * dt, v] as const }
  const aim = (node: Node) => {
    const { size, gap } = geometry, step = stepOf(geometry), home = node.at * step
    if (hand === null || node.gone) return { x: home, y: 0, s: node.gone ? 0 : 1 }
    const count = [...nodes.values()].filter((one) => !one.gone).length
    const d = (home + size / 2 - clamp(hand, size / 2, size / 2 + (count - 1) * step)) / step, far = Math.abs(d)
    // The closest neighbour moves just far enough to uncover the one that is pointed at.
    const push = Math.sign(d) * (size - step + gap + 1) * (far < 1 ? far : Math.exp((1 - far) * 0.18))
    const near = Math.exp(-far * far * 1.1)
    return { x: home + push, y: -size * 0.2 * near, s: 1 + 0.14 * near }
  }
  const write = () => {
    const spots = order.map((id) => nodes.get(id)!)
    order.forEach((id, i) => {
      const element = elements.get(id)
      if (!element) return
      element.style.transform = pose(spots[i]!)
      for (const [key, value] of Object.entries(holes(i, spots, geometry))) element.style.setProperty(key, value)
    })
    if (!name.element) return
    name.element.style.width = `${name.w.toFixed(1)}px`
    name.element.style.opacity = name.o.toFixed(2)
    name.element.style.transform = `translate(calc(var(--way) * ${(name.x - name.w / 2).toFixed(1)}px), ${((1 - name.o) * 4).toFixed(1)}px) scale(${(0.94 + 0.06 * name.o).toFixed(3)})`
  }
  const step = (dt: number) => {
    let moving = false
    for (const node of nodes.values()) {
      const to = aim(node)
      ;[node.x, node.vx] = pull(node.x, node.vx, to.x, dt)
      ;[node.y, node.vy] = pull(node.y, node.vy, to.y, dt)
      ;[node.s, node.vs] = pull(node.s, node.vs, to.s, dt)
      if (Math.abs(node.x - to.x) + Math.abs(node.y - to.y) + Math.abs(node.s - to.s) * 20 > 0.05 || Math.abs(node.vx) + Math.abs(node.vy) + Math.abs(node.vs) * 20 > 1) moving = true
      else Object.assign(node, to, { vx: 0, vy: 0, vs: 0 })
    }
    const shown = name.to > 0, target = nodes.get(order.filter((id) => !nodes.get(id)!.gone)[name.at] ?? "")
    if (shown && target) {
      const to = edge(aim(target).x + geometry.size / 2)
      ;[name.x, name.vx] = pull(name.x, name.vx, to, dt)
      ;[name.w, name.vw] = pull(name.w, name.vw, name.to, dt, 700, 46)
      if (Math.abs(name.x - to) + Math.abs(name.w - name.to) > 0.1) moving = true
    }
    name.o = clamp(name.o + (shown ? dt / 0.12 : -dt / 0.1), 0, 1)
    if (name.o !== (shown ? 1 : 0)) moving = true
    return moving
  }
  /** Near the edge of the window the name stays inside, and only the disc goes on. */
  const edge = (x: number) => {
    const row = name.element?.parentElement, half = name.to / 2 + 8
    if (!row) return x
    const a = inside(row, 0), b = inside(row, document.documentElement.clientWidth), least = Math.min(a, b) + half
    return clamp(x, least, Math.max(Math.max(a, b) - half, least))
  }
  const sweep = () => { if (order.some((id) => { const node = nodes.get(id)!; return node.gone && node.s < 0.02 })) swept() }
  const tick = (now: number) => {
    // The first frame has no time before it.
    const dt = last ? clamp((now - last) / 1000, 0, 1 / 24) : 1 / 120
    last = now
    let moving = false
    for (let i = 0; i < 4; i++) moving = step(dt / 4)
    write()
    sweep()
    frame = moving ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (still()) {
      for (let i = 0; i < 400 && step(1 / 60); i++);
      write()
      return sweep()
    }
    if (frame) return
    last = 0
    frame = requestAnimationFrame(tick)
  }
  return {
    attach: (id: string, element: HTMLElement | null) => void (element ? elements.set(id, element) : elements.delete(id)),
    attachTag: (element: HTMLElement | null) => void (name.element = element),
    set(entries: Entry[], shape: Geometry, done: () => void) {
      const first = !order.length, resized = geometry !== shape
      geometry = shape
      swept = done
      order = entries.map((one) => one.id)
      for (const id of nodes.keys()) if (!order.includes(id)) nodes.delete(id)
      let at = 0
      for (const { id, gone = false, person } of entries) {
        const mine = gone ? at : at++, x = mine * stepOf(shape), old = nodes.get(id)
        if (old && !resized) Object.assign(old, { at: mine, gone, dot: !!person?.status })
        else nodes.set(id, { x, y: 0, s: first || resized ? 1 : 0, dot: !!person?.status, vx: 0, vy: 0, vs: 0, at: mine, gone })
      }
      write()
      wake()
    },
    point(x: number | null) {
      hand = x
      wake()
    },
    tag(width: number, at: number) {
      if (width && name.o < 0.05) {
        // It comes up where it is needed.
        const target = order.filter((id) => !nodes.get(id)!.gone)[at]
        Object.assign(name, { to: width, at, w: width, vw: 0, vx: 0 })
        name.x = edge(target ? aim(nodes.get(target)!).x + geometry.size / 2 : 0)
      } else Object.assign(name, { to: width, at: width ? at : name.at })
      wake()
    },
    stop: () => { cancelAnimationFrame(frame); frame = 0 },
  }
}
```
