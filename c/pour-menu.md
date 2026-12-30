# Pour menu (`pour-menu`)

A menu and a select in one. Opened with a mouse or a finger, the sheet pours out of the button on a neck of water that thins and breaks; opened with a key, it is simply there.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/pour-menu
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/pour-menu
```

## Use

```tsx
import { PourMenu } from "@/components/holdfast-ui/pour-menu"

// Things to do.
<PourMenu label="More" items={[{ id: "rename", label: "Rename" }, { id: "delete", label: "Delete", danger: true }]} onSelect={(id) => run(id)} />

// One of several. The button shows which.
<PourMenu label="Delivery" name="delivery" value={way} onValueChange={setWay} options={[{ value: "standard", label: "Standard", detail: "3 to 5 days" }, { value: "express", label: "Express" }]} />
```

## When to use it

- A few actions behind one button, such as More on a file or a row.
- One choice out of a short list that fits in a form row or a toolbar, such as how to deliver.

## When to use something else

- A long list people have to search. Use `search-select`.
- Two to four choices that should all stay in sight. Use `segmented`.
- Commands from anywhere on the page. Use `command-menu`.

## Props

### PourMenu

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What the button of a menu says. In a choice or an icon button it is not drawn: it is the name for screen readers. |
| `items` | `{ id, label, icon?, hint?, danger?, disabled? }[]` |  | Things to do. Give either this or `options`. |
| `onSelect` | `(id: string) => void` |  | An action was chosen. |
| `icon` | `ReactNode` |  | Drawn in place of the words, in a square button. |
| `options` | `{ value, label, detail?, disabled? }[]` |  | Things to choose one of. The chosen one is ticked and written on the button. |
| `value` | `string \| null` |  | The choice, when you keep it yourself. |
| `defaultValue` | `string \| null` | `null` | Where it starts otherwise. |
| `onValueChange` | `(value: string) => void` |  | Another option was chosen. |
| `name` | `string` |  | Sends the choice with a form. |
| `required` | `boolean` | `false` | The form is not sent without a choice. |
| `side` | `"bottom" \| "top"` | `"bottom"` | Which side it pours to. It turns round by itself where there is no room. |
| `align` | `"start" \| "end"` | `"start"` | Which edge of the button the sheet lines up with. |
| `container` | `HTMLElement \| RefObject<HTMLElement \| null>` | `document.body` | Where the sheet is put in the document. |
| `modal` | `boolean` | `true` | While it is open the page behind it neither scrolls nor takes presses. |
| `labels` | `{ choose, empty }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter / Space / ↓ | Opens at once. |
| ↑ ↓ Home End | Moves through the options. |
| A–Z | Goes to the option that starts so. |
| Enter | Chooses, closes, and gives the focus back to the button. |
| Escape | Closes and changes nothing. |

## Reduced motion

The sheet is there at once and gone at once. The same with forced colours.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

-

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { Menu } from "@base-ui/react/menu"
import { Select } from "@base-ui/react/select"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { cn } from "cn"

import { useLabels } from "@/lib/holdfast-ui/labels"
import { still } from "@/lib/holdfast-ui/animate"
import { touch } from "@/lib/holdfast-ui/motion"
import { plate, pour, POUR, type Slab } from "@/lib/holdfast-ui/plate"

export const pourMenuLabels = {
  en: { choose: "Choose…", empty: "Nothing to choose from" },
  zh: { choose: "请选择", empty: "没有可选的" },
}

export interface PourMenuItem {
  id: string
  label: string
  icon?: React.ReactNode
  /** A few characters at the far end, such as a key. */
  hint?: string
  /** Takes something away: written in red. */
  danger?: boolean
  disabled?: boolean
}

export interface PourMenuOption {
  value: string
  label: string
  /** A second, quieter line. */
  detail?: string
  disabled?: boolean
}

interface PourMenuBaseProps extends Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onSelect" | "children" | "name" | "type"> {
  /** What the button says. In a choice it is not drawn: it is the name for screen readers. */
  label?: string
  /** Which side of the button it pours to. It turns round by itself where there is no room. */
  side?: "bottom" | "top"
  /** Which edge of the button the sheet lines up with. */
  align?: "start" | "end"
  /** Where the sheet is put in the document. The body, if you say nothing. */
  container?: HTMLElement | React.RefObject<HTMLElement | null> | null
  /** While it is open the page behind it neither scrolls nor takes presses. */
  modal?: boolean
  labels?: Partial<(typeof pourMenuLabels)["en"]>
}

export type PourMenuProps = PourMenuBaseProps &
  (
    | {
        /** Things to do. */
        items: readonly PourMenuItem[]
        onSelect?: (id: string) => void
        /** Shown in place of the words, in a square button. `label` stays its name. */
        icon?: React.ReactNode
        options?: never; value?: never; defaultValue?: never; onValueChange?: never; name?: never; required?: never
      }
    | {
        /** Things to choose one of. The button shows which. */
        options: readonly PourMenuOption[]
        value?: string | null
        defaultValue?: string | null
        onValueChange?: (value: string) => void
        /** Sends the value with a form. */
        name?: string
        required?: boolean
        items?: never; onSelect?: never; icon?: never
      }
  )

/** Sucking it back takes this long, from wherever it has got to. */
const CLOSE = 160
/** The first option comes when the sheet is nearly there, the others a step apart. */
const FIRST = 170, STEP = 25

const ITEM = "flex min-h-8 cursor-default items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-foreground/7 data-disabled:*:opacity-45 pointer-coarse:min-h-11 [&_svg]:size-4 [&_svg]:shrink-0"

const fade = (list: HTMLElement | null) => {
  if (!list) return
  list.style.setProperty("--above", `${Math.min(list.scrollTop, 24)}px`)
  list.style.setProperty("--below", `${Math.min(Math.max(list.scrollHeight - list.clientHeight - list.scrollTop - 1, 0), 24)}px`)
}

/** When an option comes in: the one nearest the button first. */
const arrive = (i: number) => ({ animationDelay: `${FIRST + Math.min(i, 7) * STEP}ms` })

export function PourMenu(props: PourMenuProps) {
  const { label, side = "bottom", align = "start", container, modal = true, labels, items, onSelect, icon, options, value: controlled, defaultValue, onValueChange, name, required, id, disabled = false, className, ref, onKeyDown, onPointerDown, ...rest } = props
  const t = useLabels(pourMenuLabels, labels)
  const choice = options !== undefined
  const [open, setOpen] = React.useState(false)
  const [pouring, setPouring] = React.useState(false)
  // Options come in one after another only when the sheet was poured.
  const [stagger, setStagger] = React.useState(false)
  const [upward, setUpward] = React.useState(side === "top")
  const [dir, setDir] = React.useState<"ltr" | "rtl">()
  const [own, setOwn] = React.useState(defaultValue ?? null)
  const value = controlled !== undefined ? controlled : own

  const trigger = React.useRef<HTMLButtonElement>(null)
  React.useImperativeHandle(ref, () => trigger.current!, [])
  const sheet = React.useRef<HTMLDivElement>(null)
  const cut = React.useRef<HTMLDivElement>(null)
  const path = React.useRef<SVGPathElement>(null)
  /** How far the pour has got is the time of an animation on the sheet. Base UI waits for it before it takes the sheet away. */
  const clock = React.useRef<Animation>(null)
  const keyed = React.useRef(false)

  const run = (forward: boolean) => {
    const popup = sheet.current!
    let film = clock.current
    if ((film?.effect as KeyframeEffect | undefined)?.target !== popup) {
      film = clock.current = popup.animate({ opacity: [1, 1] }, { duration: POUR, fill: "both" })
      film.pause()
      film.currentTime = forward ? 0 : POUR
    }
    film!.playbackRate = forward ? 1 : -POUR / CLOSE
    // Playing from the very end that it is heading for would start it over.
    if (forward ? Number(film!.currentTime) < POUR : Number(film!.currentTime) > 0) film!.play()
  }
  const settle = () => {
    clock.current?.cancel()
    clock.current = null
    setPouring(false)
  }

  const change = (next: boolean, { event }: { event: Event }) => {
    // Keys act at once. A click that a key has made counts as the key.
    const byKey = event.type.startsWith("key") || (/^(click|focus)/.test(event.type) && keyed.current)
    const moves = !byKey && !still() && !window.matchMedia("(forced-colors: active)").matches
    setOpen(next)
    if (next) {
      setDir(getComputedStyle(trigger.current!).direction as "ltr" | "rtl")
      setStagger(moves)
    }
    if (!moves) return settle()
    setPouring(true)
    // The sheet that is about to open is not there yet: the first frame starts its clock.
    if (sheet.current?.isConnected && (!next || clock.current)) run(next)
  }

  React.useLayoutEffect(() => {
    if (!pouring) return
    let frame = requestAnimationFrame(function draw() {
      frame = requestAnimationFrame(draw)
      const popup = sheet.current, button = trigger.current, line = path.current
      if (!popup?.isConnected || !button || !line || !popup.parentElement) return
      const home = popup.parentElement.getBoundingClientRect(), a = button.getBoundingClientRect(), b = popup.getBoundingClientRect()
      const where = popup.dataset.side
      // Not put in its place yet.
      if (!b.width || (where === "top" ? b.bottom > a.top + 1 : b.top < a.bottom - 1)) return
      setUpward(where === "top")
      if (open && !clock.current) run(true)
      const t = Number(clock.current?.currentTime ?? 0)
      // Half a pixel out, so that the line lies where the ring of the resting box does.
      const slab = (r: DOMRect, radius: number): Slab => ({ x: r.left - home.left - 0.5, y: r.top - home.top - 0.5, width: r.width + 1, height: r.height + 1, radius: radius + 0.5 })
      const corner = parseFloat(getComputedStyle(button).borderTopLeftRadius) || 0
      const from = slab(a, Math.min(corner, a.height / 2)), to = slab(b, parseFloat(getComputedStyle(popup).borderTopLeftRadius) || 0)
      const now = pour(from, to, t)
      line.setAttribute("d", plate(from, now.sheet, now.neck))
      // The words on the button stay: nothing is painted inside it.
      const x = a.left - home.left, y = a.top - home.top, r = Math.min(corner, a.height / 2), w = a.width - 2 * r, h = a.height - 2 * r
      cut.current!.style.clipPath = `path(evenodd, "M-4000 -4000H8000V8000H-4000Z M${x + r} ${y}h${w}a${r} ${r} 0 0 1 ${r} ${r}v${h}a${r} ${r} 0 0 1 ${-r} ${r}h${-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${-h}a${r} ${r} 0 0 1 ${r} ${-r}Z")`
      if (open && t >= POUR) setPouring(false)
    })
    return () => cancelAnimationFrame(frame)
  }, [pouring, open])

  const chosen = options?.find((o) => o.value === value)
  const square = icon !== undefined
  const button = {
    ...rest,
    id,
    disabled,
    "data-slot": "pour-menu",
    "data-pouring": pouring ? "" : undefined,
    "aria-label": rest["aria-label"] ?? (choice || square ? label : undefined),
    title: rest.title ?? (square ? label : undefined),
    onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => { keyed.current = true; onKeyDown?.(event) },
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => { keyed.current = false; onPointerDown?.(event) },
    className: cn(
      "group/pour relative inline-flex h-9 max-w-full min-w-0 items-center gap-2 rounded-lg bg-(--plate) text-sm font-medium shadow-xs ring-1 ring-foreground/10 outline-none select-none [--plate:var(--card)] dark:[--plate:color-mix(in_oklab,var(--foreground)_8%,var(--card))]",
      "focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:ring-3 aria-invalid:ring-destructive/40 pointer-coarse:h-11",
      // While it pours, the drawn outline is the button's edge too.
      "data-pouring:shadow-none data-pouring:ring-transparent",
      square ? "w-9 shrink-0 justify-center pointer-coarse:w-11 [&_svg]:size-4" : "justify-between pr-2.5 pl-3",
      touch,
      className
    ),
  }
  const face = square ? (
    <span aria-hidden className="contents">{icon}</span>
  ) : (
    <>
      <span className={cn("min-w-0 truncate text-start", choice && !chosen && "font-normal text-muted-foreground")}>{choice ? (chosen?.label ?? value ?? t.choose) : label}</span>
      <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-hf-glide group-data-popup-open/pour:rotate-180 motion-reduce:transition-none" />
    </>
  )

  const positioner = { side, align, sideOffset: 8, collisionPadding: 8, dir, className: "z-50 outline-none [--plate:var(--card)] dark:[--plate:color-mix(in_oklab,var(--foreground)_8%,var(--card))]" }
  const popup = {
    ref: sheet,
    "data-slot": "pour-menu-content",
    "data-pouring": pouring ? "" : undefined,
    onKeyDownCapture: () => { keyed.current = true },
    onPointerDownCapture: () => { keyed.current = false },
    className: cn(
      "group/sheet relative flex max-h-[min(var(--available-height),19rem)] max-w-[min(var(--available-width),max(var(--anchor-width),20rem))] flex-col overflow-hidden rounded-xl text-foreground outline-none data-closed:pointer-events-none",
      // A choice is as wide as its field, or wider. A menu is only as wide as its words.
      choice ? "w-max min-w-[min(var(--available-width),max(var(--anchor-width),12rem))]" : "w-max min-w-[min(var(--available-width),12rem)]",
      pouring ? "bg-transparent" : "bg-(--plate) shadow-md ring-1 ring-foreground/10"
    ),
  }
  // Drawn behind the words, and only while something moves.
  const water = (
    <div ref={cut} aria-hidden className="pointer-events-none absolute top-0 left-0" style={{ display: pouring ? undefined : "none" }}>
      <svg width="1" height="1" className="overflow-visible drop-shadow-md">
        <path ref={path} data-slot="pour-menu-water" className="fill-(--plate) stroke-foreground/10" strokeWidth={1} />
      </svg>
    </div>
  )
  const list = {
    ref: fade,
    onScroll: (event: React.UIEvent<HTMLDivElement>) => fade(event.currentTarget),
    // What goes on above or below fades out at that edge. The words leave first, then the water goes back.
    className: "relative min-h-0 overflow-y-auto overscroll-contain p-1 [mask-image:linear-gradient(transparent,black_var(--above,0px),black_calc(100%-var(--below,0px)),transparent)] transition-opacity duration-70 group-data-closed/sheet:opacity-0 motion-reduce:transition-none",
  }
  const enter = stagger && "animate-hf-rise [--hf-from:6px] [animation-duration:180ms] [animation-fill-mode:backwards] motion-reduce:animate-none"
  const nothing = <p className="px-2.5 py-1.5 text-sm text-muted-foreground">{t.empty}</p>
  const after = (next: boolean) => { if (!next) settle() }

  if (choice)
    return (
      <Select.Root<string>
        open={open}
        onOpenChange={change}
        onOpenChangeComplete={after}
        value={value}
        onValueChange={(next) => {
          if (next === null) return
          setOwn(next)
          onValueChange?.(next)
        }}
        {...{ name, required, disabled, modal, id }}
      >
        <Select.Trigger {...button} ref={trigger}>{face}</Select.Trigger>
        <Select.Portal container={container}>
          <Select.Positioner {...positioner} alignItemWithTrigger={false}>
            {water}
            <Select.Popup {...popup}>
              <Select.List {...list}>
                {options.map((option, i) => (
                  <Select.Item key={option.value} value={option.value} label={option.label} disabled={option.disabled} className={cn(ITEM, enter)} style={arrive(upward ? options.length - 1 - i : i)}>
                    <span className="flex min-w-0 flex-1 flex-col wrap-anywhere">
                      <Select.ItemText>{option.label}</Select.ItemText>
                      {option.detail && <span className="text-xs text-muted-foreground">{option.detail}</span>}
                    </span>
                    {/* Keeps its place when empty, so choosing moves nothing. */}
                    <span className="flex size-4 shrink-0"><Select.ItemIndicator><CheckIcon aria-hidden /></Select.ItemIndicator></span>
                  </Select.Item>
                ))}
                {!options.length && nothing}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    )

  return (
    <Menu.Root open={open} onOpenChange={change} onOpenChangeComplete={after} {...{ disabled, modal }}>
      <Menu.Trigger {...button} ref={trigger}>{face}</Menu.Trigger>
      <Menu.Portal container={container}>
        <Menu.Positioner {...positioner}>
          {water}
          <Menu.Popup {...popup}>
            <div {...list}>
              {items.map((item, i) => (
                <Menu.Item key={item.id} label={item.label} disabled={item.disabled} onClick={() => onSelect?.(item.id)} className={cn(ITEM, item.danger && "text-destructive data-highlighted:bg-destructive/10", enter)} style={arrive(upward ? items.length - 1 - i : i)}>
                  {item.icon && <span aria-hidden className={cn("flex shrink-0", !item.danger && "text-muted-foreground")}>{item.icon}</span>}
                  <span className="min-w-0 flex-1 wrap-anywhere">{item.label}</span>
                  {item.hint && <span className="shrink-0 ps-3 text-xs text-muted-foreground tabular-nums">{item.hint}</span>}
                </Menu.Item>
              ))}
              {!items.length && nothing}
            </div>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
```
