# Main action (`main-action`)

The one button that makes something new. On a wide screen it stands in the title row, on a phone it floats at the thumb and folds to its icon while the page scrolls. A press, and the button itself grows into the form.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/main-action
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/main-action
```

## Use

```tsx
import { PlusIcon } from "lucide-react"
import { MainAction, mainActionSpace } from "@/components/holdfast-ui/main-action"

<main className={mainActionSpace}>
  <header className="flex items-center gap-3">
    <h1 className="flex-1">Orders</h1>
    {/* Not allowed to? Then it is not there. */}
    <MainAction label="New order" icon={<PlusIcon />} hidden={!canCreate}>
      {(close) => <OrderForm onSaved={close} />}
    </MainAction>
  </header>
  <OrderList />
</main>
```

## When to use it

- The page is a list, and people come to add to it: orders, notes, events.
- Once per screen, for the thing that is done most.

## When to use something else

- To delete, to archive, or anything else that takes something away. That never floats. Use `confirm` or `hold-button`.
- Several actions of the same weight. Use `action-bar`.
- To save or send a form. Use `async-button`, at the end of the form.

## Props

### MainAction

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What it makes: "New order". It is also the title of the panel. |
| `icon` | `ReactNode` |  | All that is left of it while the page scrolls down. |
| `onSelect` | `() => unknown` |  | Without `items` or `children`: what a press does. Return a promise, and the button turns until it is done. |
| `children` | `(close: () => void) => ReactNode` |  | A short form. The button grows into a panel with it. Call `close` when it is saved. |
| `items` | `MainActionItem[]` |  | Two to six kinds of new things: `{ id, label, icon?, onSelect }`. The button unrolls into them. |
| `hidden` | `boolean` | `false` | Nothing can be made here: it is not there. There is no greyed out version. |
| `floatBelow` | `number` | `640` | Narrower than this, in px, it floats in the bottom corner. `Infinity` for always, 0 for never. |
| `panelClassName` | `string` |  | For the panel, for example `w-md`. |
| `container` | `RefObject<HTMLElement \| null>` |  | Where the panel is drawn, instead of over the whole page. The page around it then stays in use. |
| `labels` | `{ close }` |  | Replace the built-in text. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter / Space | Opens the panel at once, with the focus in the first field or on the first line. |
| ↑ ↓ | Through the list, when there is one. |
| Escape | Closes it. The focus goes back to the button. |

## Reduced motion

The panel is there and gone at once, and the words leave the button without sliding.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `dialog`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { Dialog as DialogParts } from "@base-ui/react/dialog"
import { Menu as MenuParts } from "@base-ui/react/menu"
import { XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog"
import { Arc, byKeys, still, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { clamp } from "@/lib/holdfast-ui/use-drag"
import { useMediaQuery } from "@/lib/holdfast-ui/use-media-query"
import { useVisualViewport } from "@/lib/holdfast-ui/use-visual-viewport"

export const mainActionLabels = {
  en: { close: "Close" },
  zh: { close: "关闭" },
}

/** For the box that scrolls: it ends with as much empty room as the floating button needs, and with none while nothing floats. */
export const mainActionSpace = "after:block after:h-(--main-action-space,0px) after:shrink-0"

export interface MainActionItem {
  id: string
  label: string
  icon?: React.ReactNode
  /** Return a promise, and the button turns until it is done. What went wrong is for you to say. */
  onSelect: () => unknown
}

export interface MainActionProps extends Omit<React.ComponentProps<"button">, "children" | "onSelect" | "disabled" | "hidden" | "type"> {
  /** What it makes: "New order". It is also the title of the panel. */
  label: string
  icon: React.ReactNode
  /** Without `items` or `children`: what a press does. Return a promise, and the button turns until it is done. */
  onSelect?: () => unknown
  /** Two to six kinds of new things. The button unrolls into them. */
  items?: MainActionItem[]
  /** A short form. The button grows into a panel with it. Call `close` when it is saved. */
  children?: (close: () => void) => React.ReactNode
  /** Nothing can be made here: it is not there. There is no greyed out version. */
  hidden?: boolean
  /** Narrower than this, in px, it floats in the bottom corner. */
  floatBelow?: number
  /** For the panel, for example `w-md`. */
  panelClassName?: string
  /** Where the panel is drawn, instead of over the whole page. The page around it then stays in use. */
  container?: React.RefObject<HTMLElement | null>
  labels?: Partial<(typeof mainActionLabels)["en"]>
}

const never = () => () => {}
/** How far has to be scrolled until the words are gone, in px. */
const TRAVEL = 72
/** Base UI works out a place next to the button. This panel lies on it instead. */
const pinned: React.CSSProperties = { position: "fixed", left: 0, top: 0, right: "auto", bottom: "auto", transform: "none", opacity: 1, willChange: "auto" }

/** The button is gone, and with it the place of the keyboard. Never leave that on `body`. */
function land() {
  const target = document.querySelector<HTMLElement>("main, [role=main]") ?? document.querySelector<HTMLElement>("h1")
  if (!target) return
  if (!target.hasAttribute("tabindex")) target.tabIndex = -1
  target.focus({ preventScroll: true })
}

export function MainAction({ label, icon, onSelect, items, children, hidden = false, floatBelow = 640, panelClassName, container, labels, className, ref, onClick, ...props }: MainActionProps) {
  const t = useLabels(mainActionLabels, labels)
  const known = React.useSyncExternalStore(never, () => true, () => false)
  const floating = useMediaQuery(floatBelow === Infinity ? "all" : `(max-width: ${floatBelow - 0.02}px)`)
  const [open, setOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const came = useChanged(hidden)
  const button = React.useRef<HTMLButtonElement>(null), words = React.useRef<HTMLSpanElement>(null)
  React.useImperativeHandle(ref, () => button.current!, [])
  const area = useVisualViewport(floating)
  useFold(button, words, container, floating, area !== null)

  React.useLayoutEffect(() => {
    if (!floating || hidden) return
    const root = container?.current ?? document.documentElement
    root.style.setProperty("--main-action-space", "calc(5.5rem + env(safe-area-inset-bottom, 0px))")
    return () => void root.style.removeProperty("--main-action-space")
  }, [floating, hidden, container])
  React.useLayoutEffect(() => { if (hidden && document.activeElement === button.current) land() }, [hidden])

  const working = React.useRef(false)
  const run = async (act?: () => unknown) => {
    if (!act || working.current) return
    working.current = true
    try {
      const answer = act()
      if (typeof (answer as PromiseLike<unknown> | null | undefined)?.then !== "function") return
      setBusy(true)
      await answer
    } finally {
      working.current = false
      setBusy(false)
    }
  }

  const kind = children ? "dialog" : items?.length ? "menu" : undefined
  const covered = area && ({ "--hf-height": `${area.height}px`, "--hf-bottom": `${Math.max(0, window.innerHeight - area.top - area.height)}px` } as React.CSSProperties)
  const closed = (next: boolean) => { if (!next && (hidden || document.activeElement === document.body)) land() }
  const back = () => button.current
  const bloom = { open, button, container, floating }

  return (
    <>
      <Button
        {...props}
        ref={button}
        size="lg"
        data-slot="main-action"
        data-floating={floating || undefined}
        aria-haspopup={kind}
        aria-expanded={kind && open}
        aria-busy={busy || undefined}
        aria-disabled={busy || undefined}
        style={{ ...covered, ...props.style }}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented || working.current) return
          if (kind) setOpen(true)
          else void run(onSelect)
        }}
        className={cn(
          "max-w-full min-w-0 gap-0 border-0 px-3 transition-[display,visibility,translate,scale,opacity,background-color,box-shadow] transition-discrete duration-200 ease-hf-glide motion-reduce:transition-none aria-busy:cursor-progress",
          touch,
          // A page from a server does not know yet how wide the screen is. On a small one the button waits a moment, rather than jump into the corner.
          !known && "max-sm:invisible",
          floating && "fixed end-4 bottom-[calc(var(--hf-bottom,0px)+max(1rem,env(safe-area-inset-bottom)))] z-40 h-14 max-w-[calc(100%-2rem)] rounded-2xl px-4 text-base shadow-xl duration-300 [body:has([data-slot=selection-bar][data-open])_&]:invisible [body:has([data-slot=selection-bar][data-open])_&]:opacity-0 [body:has([data-slot=toast])_&]:-translate-y-24!",
          hidden ? "hidden scale-95 opacity-0" : came && "starting:scale-95 starting:opacity-0",
          className
        )}
      >
        <Icon large={floating}>{busy ? <Arc /> : icon}</Icon>
        <span ref={words} className="block min-w-0 overflow-clip"><span className={cn("block truncate", floating ? "ps-2" : "ps-1.5")}>{label}</span></span>
      </Button>

      {kind === "dialog" && (
        <Dialog open={open} onOpenChange={setOpen} modal={!container} onOpenChangeComplete={closed}>
          <DialogPortal container={container}>
            <DialogOverlay className={cn("supports-backdrop-filter:backdrop-blur-none data-open:duration-150 data-closed:fill-mode-forwards data-closed:duration-220 motion-reduce:animate-none", container && "absolute")} />
            <DialogParts.Popup
              data-slot="main-action-panel"
              finalFocus={back}
              style={covered ?? undefined}
              className={cn("fixed z-50 flex flex-col outline-none", floating ? "inset-x-2 bottom-[calc(var(--hf-bottom,0px)+max(0.5rem,env(safe-area-inset-bottom)))] max-h-[calc(var(--hf-height,100dvh)-3rem)]" : "w-96 max-w-[calc(100vw-1rem)]", container && "max-h-[calc(100%-1rem)] max-w-[calc(100%-1rem)]", panelClassName)}
            >
              <Bloom {...bloom} docked={floating}>
                <div className={cn("flex shrink-0 items-center font-medium", floating ? "h-14 ps-4 pe-16 text-base" : "h-9 ps-3 pe-10 text-sm pointer-coarse:h-11 pointer-coarse:pe-12")}>
                  <Icon large={floating}>{icon}</Icon>
                  <DialogTitle data-word className={cn("min-w-0 truncate text-[length:inherit] leading-normal", floating ? "ps-2" : "ps-1.5")}>{label}</DialogTitle>
                </div>
                <div ref={reachable} data-late className={cn("mx-1 mb-1 min-h-0 flex-auto overflow-y-auto overscroll-contain bg-card p-4 text-sm text-card-foreground", floating ? "rounded-xl" : "rounded-lg")}>{children!(() => setOpen(false))}</div>
                {/* Last in the DOM, so that the first field, not this button, gets the focus. */}
                <DialogClose data-late aria-label={t.close} render={<Button variant="ghost" size="icon-sm" className={cn(quiet, "absolute", floating ? "end-1.5 top-1.5 size-11" : cn("end-1 top-1", touch, "pointer-coarse:top-0 pointer-coarse:end-0"))} />}><XIcon aria-hidden /></DialogClose>
              </Bloom>
            </DialogParts.Popup>
          </DialogPortal>
        </Dialog>
      )}

      {kind === "menu" && (
        <MenuParts.Root open={open} onOpenChange={setOpen} modal={!container} onOpenChangeComplete={closed}>
          <MenuParts.Portal container={container}>
            <MenuParts.Positioner anchor={button} side={floating ? "top" : "bottom"} align="end" style={pinned} className="z-50 outline-none">
              <MenuParts.Popup data-slot="main-action-panel" aria-label={label} finalFocus={back} className={cn("group/panel fixed flex w-max max-w-[calc(100vw-1rem)] flex-col outline-none", panelClassName)}>
                <Bloom {...bloom}>
                  {/* The words of the button, on their way out. */}
                  <span aria-hidden data-early className={cn("pointer-events-none absolute start-0 top-0 flex items-center font-medium opacity-0 group-data-up/panel:top-auto group-data-up/panel:bottom-0", floating ? "h-14 px-4 text-base" : "h-9 px-3 text-sm pointer-coarse:h-11")}><Icon large={floating}>{icon}</Icon><span data-word className={cn("whitespace-nowrap", floating ? "ps-2" : "ps-1.5")}>{label}</span></span>
                  <div className="flex min-h-0 flex-col overflow-y-auto overscroll-contain p-1">
                    {items!.map((item) => (
                      <MenuParts.Item key={item.id} data-late label={item.label} onClick={() => void run(item.onSelect)} className={cn("flex shrink-0 cursor-default items-center font-medium outline-none select-none data-highlighted:bg-primary-foreground/15", floating ? "min-h-12 rounded-xl px-3 text-base" : "min-h-8 rounded-lg px-2 text-sm pointer-coarse:min-h-11")}>
                        <Icon large={floating}>{item.icon}</Icon>
                        <span className={cn("min-w-0 pe-2 wrap-anywhere", floating ? "ps-2" : "ps-1.5")}>{item.label}</span>
                      </MenuParts.Item>
                    ))}
                  </div>
                </Bloom>
              </MenuParts.Popup>
            </MenuParts.Positioner>
          </MenuParts.Portal>
        </MenuParts.Root>
      )}
    </>
  )
}

/** On the button's own colour. */
const quiet = "text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground dark:hover:bg-primary-foreground/15"

/** The same place for every icon, on the button and on what grows out of it. */
function Icon({ large, children }: { large: boolean; children: React.ReactNode }) {
  return <span aria-hidden className={cn("grid shrink-0 place-items-center", large ? "size-6 [&_svg]:size-6!" : "size-4 [&_svg]:size-4!")}>{children}</span>
}

/** A form that scrolls but holds nothing to focus has to take the focus itself, or the keyboard cannot scroll it. */
function reachable(node: HTMLElement | null) {
  if (!node) return
  const sizes = new ResizeObserver(() => {
    if (node.scrollHeight > node.clientHeight + 1 && !node.querySelector("a[href], button, input, select, textarea, [tabindex]")) node.tabIndex = 0
    else node.removeAttribute("tabindex")
  })
  sizes.observe(node)
  return () => sizes.disconnect()
}

/**
 * The words fold away under the hand: so many pixels scrolled, so much narrower. Up again they come back.
 * Let go halfway, it goes on to the nearer end by itself, from wherever it is.
 */
function useFold(button: React.RefObject<HTMLElement | null>, words: React.RefObject<HTMLElement | null>, container: React.RefObject<HTMLElement | null> | undefined, on: boolean, covered: boolean) {
  const state = React.useRef({ by: 0, full: 0 })
  React.useLayoutEffect(() => {
    const now = state.current, box = words.current!, text = box.firstElementChild as HTMLElement, key = button.current!
    const paint = (style: Partial<CSSStyleDeclaration>) => void Object.assign(box.style, style)
    const free = () => {
      for (const part of [box, text]) part.removeAttribute("style")
      key.removeAttribute("data-folded")
      now.by = 0
    }
    if (!on) return free()
    const draw = (by: number, glide: boolean) => {
      if (by === now.by && !box.style.transition) return
      if (!box.style.width) {
        now.full = parseFloat(getComputedStyle(box).width)
        for (const part of [box, text]) Object.assign(part.style, { width: `${now.full}px` })
        void box.offsetWidth
      }
      now.by = by
      key.toggleAttribute("data-folded", by > 0.5)
      paint({ transition: glide && !still() ? `width 320ms ${ease.glide}, opacity 220ms ease-out` : "", width: `${now.full * (1 - by)}px`, opacity: String(clamp(1 - by * 1.3, 0, 1)) })
    }
    // At rest it is as wide as its words again, whatever they are by then.
    const settled = () => { if (now.by === 0) free(); else paint({ transition: "" }) }
    draw(covered ? 1 : 0, true)
    if (covered) return

    const at = new WeakMap<EventTarget, number>()
    let rest: ReturnType<typeof setTimeout> | undefined
    const scrolled = (event: Event) => {
      const node = event.target === document ? document.scrollingElement : event.target
      const room = container?.current?.clientHeight ?? window.innerHeight
      // The page, or a box that takes up most of it. Not a list in a dialog, and not a line of code that scrolls sideways.
      if (!(node instanceof HTMLElement) || node.clientHeight < room * 0.4 || node.closest("[role=dialog], [role=menu], [role=listbox]")) return
      if (container?.current && !container.current.contains(node)) return
      const to = clamp(node.scrollTop, 0, Math.max(0, node.scrollHeight - node.clientHeight)), way = to - (at.get(node) ?? 0)
      at.set(node, to)
      if (!way) return
      clearTimeout(rest)
      if (to <= 0) return draw(0, true)
      // A jump, or no movement wanted: straight to the end.
      if (Math.abs(way) > TRAVEL * 2 || still()) return draw(way > 0 ? 1 : 0, true)
      // From where it is at this moment, also in the middle of going on by itself.
      const from = box.style.transition && now.full ? 1 - parseFloat(getComputedStyle(box).width) / now.full : now.by
      draw(clamp(from + way / TRAVEL, 0, 1), false)
      rest = setTimeout(() => draw(now.by > 0.5 ? 1 : 0, true), 140)
    }
    const page = document.scrollingElement
    if (page) at.set(page, page.scrollTop)
    // A mouse is near, or the keyboard: say what it is.
    const near = (event: Event) => { if (event.type === "focus" ? key.matches(":focus-visible") : (event as PointerEvent).pointerType === "mouse") draw(0, true) }
    document.addEventListener("scroll", scrolled, { capture: true, passive: true })
    key.addEventListener("pointerenter", near)
    key.addEventListener("focus", near)
    box.addEventListener("transitionend", settled)
    return () => {
      clearTimeout(rest)
      document.removeEventListener("scroll", scrolled, { capture: true })
      key.removeEventListener("pointerenter", near)
      key.removeEventListener("focus", near)
      box.removeEventListener("transitionend", settled)
    }
  }, [button, words, container, on, covered])
}

/**
 * The ground of the button itself, grown to the size of a panel. It starts exactly on the button, in its colour and with its
 * words, and goes back there. Turned round halfway it goes on from where it is. What lies on it has its final size from the start.
 */
function Bloom({ open, button, container, floating, docked = false, children }: { open: boolean; button: React.RefObject<HTMLElement | null>; container?: React.RefObject<HTMLElement | null>; floating: boolean; docked?: boolean; children: React.ReactNode }) {
  const ground = React.useRef<HTMLDivElement>(null), inside = React.useRef<HTMLDivElement>(null)
  const film = React.useRef<Animation[]>([])

  // On the button, corner on corner, so that it can grow without going anywhere.
  React.useLayoutEffect(() => {
    const popup = ground.current!.parentElement!
    const place = () => {
      const key = button.current, set = (style: Partial<CSSStyleDeclaration>) => void Object.assign(popup.style, style)
      if (docked || !key) return set({ left: "", top: "", bottom: "", maxHeight: "" })
      set({ left: "0px", top: "0px", bottom: "auto", maxHeight: "" })
      const at = key.getBoundingClientRect(), own = popup.getBoundingClientRect(), home = container?.current?.getBoundingClientRect() ?? { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: window.innerHeight }
      const below = home.bottom - at.top - 8, above = at.bottom - home.top - 8, up = floating || (own.height > below && above > below)
      // The first line of a list lies on the line of the button.
      const line = popup.querySelector<HTMLElement>("[role=menuitem]"), out = line ? line.offsetHeight / 2 + 4 - at.height / 2 : 0
      const x = getComputedStyle(popup).direction === "rtl" ? at.left : at.right - own.width
      set({ left: `${clamp(x, home.left + 8, Math.max(home.left + 8, home.right - own.width - 8)) - own.left}px`, maxHeight: `${up ? above : below}px` })
      popup.toggleAttribute("data-up", up)
      if (!up) return set({ top: `${at.top - out - own.top}px` })
      set({ top: "auto", bottom: "0px" })
      set({ bottom: `${popup.getBoundingClientRect().bottom - at.bottom - out}px` })
    }
    place()
    window.addEventListener("resize", place)
    return () => window.removeEventListener("resize", place)
  }, [button, container, docked, floating])

  React.useLayoutEffect(() => {
    const box = ground.current!, popup = box.parentElement!, fill = inside.current!, key = button.current
    const list = !!popup.querySelector("[role=menuitem]"), late = [...fill.querySelectorAll<HTMLElement>("[data-late]")], early = [...fill.querySelectorAll<HTMLElement>("[data-early]")], word = fill.querySelector<HTMLElement>("[data-word]")!
    // The line next to the button comes first.
    if (list && popup.hasAttribute("data-up")) late.reverse()
    const light = (element: HTMLElement) => getComputedStyle(element).opacity
    const moving = film.current.length > 0
    // How it looks at this moment, if it is still on its way from before.
    const was = moving ? { box: box.getBoundingClientRect(), corner: getComputedStyle(box).borderTopLeftRadius, late: light(late[0]!), early: early[0] && light(early[0]), word: light(word) } : undefined
    film.current.forEach((animation) => animation.cancel())
    film.current = []
    const a = key?.getBoundingClientRect()
    if (still() || byKeys() || !a?.width) return
    const b = popup.getBoundingClientRect(), rtl = getComputedStyle(popup).direction === "rtl", folded = "folded" in key!.dataset
    const spot = (r: DOMRect, corner: string) => ({ translate: `${rtl ? r.right - b.right : r.left - b.left}px ${r.top - b.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: corner })
    const small = spot(a, getComputedStyle(key!).borderTopLeftRadius), large = spot(b, getComputedStyle(box).borderTopLeftRadius)
    const duration = open ? (list ? 320 : 420) : 220, whole = { duration, easing: open ? ease.glide : "cubic-bezier(0.4, 0, 0.2, 1)", fill: "both" } as const
    const size = { width: `${b.width}px`, height: `${b.height}px` }, held = { minWidth: size.width, minHeight: size.height }
    const fade = (element: HTMLElement, from: string | undefined, to: number, delay: number, long: number) => element.animate([{ opacity: from }, { opacity: to }], { duration: long, delay, easing: "ease-out", fill: "both" })
    const running = [
      // Base UI takes the panel away when what moves on this very element has come to its end.
      popup.animate([size, size], whole),
      box.animate([was ? spot(was.box, was.corner) : open ? small : large, open ? large : small], whole),
      fill.animate([held, held], whole),
      ...late.map((element, i) => fade(element, was?.late ?? (open ? "0" : "1"), open ? 1 : 0, !open ? 0 : list ? 40 + i * 25 : 80, open ? 130 : 110)),
      // The page comes up out of it, the last few pixels of the way.
      ...(open && !was && !list ? late.map((element) => element.animate([{ translate: "0 16px" }, { translate: "0 0" }], { ...whole, delay: 60, duration: duration - 60 })) : []),
      ...early.map((element) => fade(element, was?.early ?? (open ? "1" : "0"), open ? 0 : 1, open ? 0 : 90, open ? 100 : 130)),
      // A button that had folded its words away has none to bring along.
      ...(folded ? [fade(word, was?.word ?? (open ? "0" : "1"), open ? 1 : 0, open ? 60 : 0, 140)] : []),
    ]
    film.current = running
    // At rest it is an ordinary box again, that grows with what is typed into it.
    if (open) running[1]!.finished.then(() => { if (film.current === running) { running.forEach((animation) => animation.cancel()); film.current = [] } }, () => {})
  }, [open, button, docked])

  // Opened by keyboard, a list starts at its first line.
  React.useLayoutEffect(() => {
    if (!byKeys()) return
    const frame = requestAnimationFrame(() => ground.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus())
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div ref={ground} data-slot="main-action-ground" className={cn("flex min-h-0 flex-col overflow-clip bg-primary bg-linear-to-b from-(--hf-sheen,transparent) to-transparent text-primary-foreground shadow-xl group-data-up/panel:justify-end", floating ? "rounded-2xl" : "rounded-xl")}>
      <div ref={inside} className="relative flex min-h-0 flex-col">{children}</div>
    </div>
  )
}
```
