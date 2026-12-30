# Image viewer (`image-viewer`)

A picture grows out of its thumbnail and flies back into it. Swipe to the next one, zoom with the wheel, two fingers or a double press, and pull it down to put it away.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/image-viewer
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/image-viewer
```

## Use

```tsx
import { ImageViewer } from "@/components/holdfast-ui/image-viewer"

<ImageViewer
  limit={6}
  images={photos.map((p) => ({ src: p.url, thumb: p.small, width: p.width, height: p.height, alt: p.alt, caption: p.note }))}
/>
```

## When to use it

- Photos that people want to see large: products, damage reports, an album.
- Details matter, so they need to get closer than the screen allows.

## When to use something else

- Two versions of the same picture. Use `compare-slider`.
- Pictures that only decorate the page. Leave them where they are.

## Props

### ImageViewer

| Name | Type | Default | What it does |
|---|---|---|---|
| `images` | `{ src, alt, width, height, thumb?, caption? }[]` |  | `width` and `height` are the real size, so the place is kept before the picture is there. `thumb` is a small version with the same crop. |
| `value` | `number \| null` |  | Which one is open, counted from 0, when you keep it yourself. It may be there before the pictures are: the viewer opens when they come. |
| `defaultValue` | `number \| null` | `null` | Which one is open at the start otherwise. |
| `onValueChange` | `(value: number \| null) => void` |  | On opening, on every turn, and with `null` on closing. |
| `limit` | `number` |  | How many thumbnails there are at most. The last one says how many more. |
| `container` | `RefObject<HTMLElement>` |  | Opens inside this element instead of over the whole window. The page around it stays usable. |
| `labels` | `{ open, more, title, close, previous, next, fit, strip, failed, retry }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter / Space | On a thumbnail: opens the picture. |
| ← → | Previous and next picture. |
| Home / End | First and last picture. |
| + − 0 | Larger, smaller, fit to the screen. |
| Escape | Closes, and the focus is on the thumbnail of the picture that was open. During a drag: puts the picture back. |

## Reduced motion

Pictures open, turn and zoom at once. Dragging still follows the hand.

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
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { ChevronLeftIcon, ChevronRightIcon, ImageOffIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog"
import { Arc, Roll, settle, still, useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { clamp, rubber, useDrag } from "@/lib/holdfast-ui/use-drag"

export const imageViewerLabels = {
  en: { open: (alt: string, at: number, all: number) => `${alt}, picture ${at} of ${all}, open`, more: (n: number) => `+${n} more`, title: (at: number, all: number, alt: string) => `Picture ${at} of ${all}: ${alt}`, close: "Close", previous: "Previous picture", next: "Next picture", fit: (zoom: number) => `${zoom} times as large. Fit to the screen`, strip: "All pictures", failed: "This picture could not be loaded.", retry: "Try again" },
  zh: { open: (alt: string, at: number, all: number) => `${alt}，第 ${at} 张，共 ${all} 张，打开看大图`, more: (n: number) => `+${n}，还有 ${n} 张`, title: (at: number, all: number, alt: string) => `第 ${at} 张，共 ${all} 张：${alt}`, close: "关闭", previous: "上一张", next: "下一张", fit: (zoom: number) => `放大了 ${zoom} 倍，恢复到适合屏幕`, strip: "全部图片", failed: "这张图没有加载出来。", retry: "重试" },
}
type Labels = (typeof imageViewerLabels)["en"]

export interface ViewerImage {
  src: string
  /** What can be seen in it. */
  alt: string
  /** The real size in px. The place is kept free before the picture is there. */
  width: number
  height: number
  /** A small version with the same crop, shown until `src` has arrived. */
  thumb?: string
  caption?: string
}

export interface ImageViewerProps extends Omit<React.ComponentProps<"div">, "children" | "defaultValue"> {
  images: ViewerImage[]
  /** Which one is open, counted from 0. `null` when none is. */
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  /** How many thumbnails there are at most. The last one says how many more. */
  limit?: number
  /** Opens inside this element instead of over the whole window. */
  container?: React.RefObject<HTMLElement | null>
  labels?: Partial<Labels>
}

const GAP = 24
/** So much further than its edge a resting picture is let out, for its shadow. On the way it is cut to its thumbnail. */
const SHADOW = 40

export function ImageViewer({ images, value: controlled, defaultValue = null, onValueChange, limit = Infinity, container, labels, className, ...props }: ImageViewerProps) {
  const t = useLabels(imageViewerLabels, labels)
  const [own, setOwn] = React.useState(defaultValue)
  const value = controlled === undefined ? own : controlled
  // The number may be there before the pictures are, from a link for example. Until then nothing is open.
  const at = value !== null && Number.isInteger(value) && value >= 0 && images.length ? Math.min(value, images.length - 1) : null
  // While it flies back, it is still the one that was open, even when the pictures were taken away.
  const [last, setLast] = React.useState(at ?? 0)
  const [kept, setKept] = React.useState(images)
  if (at !== null && at !== last) setLast(at)
  if (images.length && images !== kept) setKept(images)
  const pictures = images.length ? images : kept
  const list = React.useRef<HTMLDivElement>(null)
  const shown = images.slice(0, limit), more = images.length - shown.length
  const change = (next: number | null) => {
    setOwn(next)
    onValueChange?.(next)
  }
  // Behind the last thumbnail there may be more pictures. Those have no place of their own to fly to.
  const thumbOf = (i: number) => list.current?.querySelectorAll<HTMLElement>("[data-thumb]")[i]

  return (
    <div data-slot="image-viewer" {...props} className={cn("w-full min-w-0", className)}>
      <div ref={list} className="grid grid-cols-[repeat(auto-fill,minmax(min(7rem,30%),1fr))] gap-1.5">
        {shown.map((image, i) => (
          <Button key={i} data-thumb variant="ghost" aria-label={t.open(image.alt, i + 1, images.length) + (more > 0 && i === shown.length - 1 ? `, ${t.more(more)}` : "")} aria-haspopup="dialog" onClick={() => change(i)} className="group/thumb relative block aspect-square h-auto w-full overflow-hidden bg-secondary p-0">
            <img src={image.thumb ?? image.src} alt="" loading="lazy" draggable={false} className="size-full object-cover transition-[filter] duration-200 group-hover/thumb:brightness-105 motion-reduce:transition-none" />
            <span aria-hidden className="absolute inset-0 rounded-[inherit] ring-1 ring-foreground/10 transition-shadow duration-200 ring-inset group-hover/thumb:ring-foreground/30 motion-reduce:transition-none" />
            {more > 0 && i === shown.length - 1 && <span aria-hidden className="absolute inset-0 grid place-items-center bg-foreground/55 text-xl font-medium text-background tabular-nums dark:bg-background/60 dark:text-foreground">+{more}</span>}
          </Button>
        ))}
      </div>
      <Dialog open={at !== null} onOpenChange={(open) => { if (!open) change(null) }} modal={!container} disablePointerDismissal>
        <DialogPortal container={container}>
          <Viewer {...{ t, thumbOf }} images={pictures} at={Math.min(at ?? last, pictures.length - 1)} open={at !== null} go={change} contained={!!container} focusBack={() => thumbOf(Math.min(last, shown.length - 1)) ?? true} />
        </DialogPortal>
      </Dialog>
    </div>
  )
}

/** One picture. The small version stands in until the large one is there. */
function Picture({ image, t }: { image: ViewerImage; t: Labels }) {
  const [state, setState] = React.useState<"loading" | "slow" | "ready" | "failed">("loading")
  const [turn, setTurn] = React.useState(0)
  React.useEffect(() => {
    // Most pictures are there at once, and then a sign of waiting would only flash.
    const timer = setTimeout(() => setState((now) => (now === "loading" ? "slow" : now)), 400)
    return () => clearTimeout(timer)
  }, [turn])
  return (
    <>
      {state !== "ready" && <img src={image.thumb ?? image.src} alt="" draggable={false} className={cn("absolute inset-0 size-full object-cover", state === "failed" && "opacity-40")} />}
      {state !== "failed" && <img key={turn} src={image.src} alt={image.alt} width={image.width} height={image.height} draggable={false} onLoad={() => setState("ready")} onError={() => setState("failed")} className={cn("absolute inset-0 size-full", image.thumb && state !== "ready" && "opacity-0")} />}
      {state === "slow" && <span className="absolute inset-0 m-auto grid size-10 place-items-center rounded-full bg-background/80 shadow-sm"><Arc className="size-5" /></span>}
      {state === "failed" && (
        <span role="alert" className="absolute inset-0 m-auto flex size-fit max-w-full flex-col items-center gap-3 rounded-xl bg-card p-4 text-sm shadow-lg ring-1 ring-foreground/8">
          <span className="flex items-center gap-2"><ImageOffIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />{t.failed}</span>
          <Button variant="outline" size="sm" className={touch} onPointerDown={(event) => event.stopPropagation()} onClick={() => { setState("loading"); setTurn((n) => n + 1) }}>{t.retry}</Button>
        </span>
      )}
    </>
  )
}

interface View { images: ViewerImage[]; at: number; open: boolean; go: (at: number | null) => void; thumbOf: (i: number) => HTMLElement | undefined; focusBack: () => HTMLElement | true; contained: boolean; t: Labels }

function Viewer({ images, at, open, go, thumbOf, focusBack, contained, t }: View) {
  const popup = React.useRef<HTMLDivElement>(null)
  const shade = React.useRef<HTMLDivElement>(null)
  const stage = React.useRef<HTMLDivElement>(null)
  const track = React.useRef<HTMLDivElement>(null)
  const many = images.length > 1, image = images[at]!
  const moved = useChanged(at)
  const [zoom, setZoom] = React.useState(1)
  // The one that is leaving stands right beside the new one, however far apart they are in the list.
  const [pair, setPair] = React.useState({ now: at, was: at })
  if (pair.now !== at) setPair({ now: at, was: pair.now })
  const side = Math.sign(pair.was - at), far = Math.abs(pair.was - at) > 1
  const slides = [at - 1, at, at + 1].filter((i) => images[i] && !(far && i === at + side)).concat(far && images[pair.was] ? pair.was : [])

  const view = React.useRef({ scale: 1, x: 0, y: 0 })
  const hand = React.useRef({ mode: "" as "" | "slide" | "pull" | "pan" | "pinch", x: 0, y: 0, carry: 0, moved: false, tap: 0, tapX: 0, tapY: 0 })
  const fingers = React.useRef(new Map<number, { x: number; y: number }>())
  const pinch = React.useRef({ wide: 1, x: 0, y: 0, view: { scale: 1, x: 0, y: 0 } })
  const frame = () => track.current!.querySelector<HTMLElement>("[data-current]")!
  const chrome = () => popup.current!.querySelectorAll<HTMLElement>("[data-chrome]")
  /** From the middle of the stage. */
  const from = ({ x, y }: { x: number; y: number }) => { const area = stage.current!.getBoundingClientRect(); return { x: x - area.left - area.width / 2, y: y - area.top - area.height / 2 } }

  /** Where the picture has to be to lie exactly on its thumbnail, cropped the same way. */
  const onThumb = (): Keyframe | undefined => {
    const thumb = thumbOf(at)?.getBoundingClientRect(), picture = frame(), wide = picture.offsetWidth, tall = picture.offsetHeight
    if (!thumb?.width || !wide || (!contained && (thumb.bottom < 0 || thumb.top > window.innerHeight))) return
    const scale = Math.max(thumb.width / wide, thumb.height / tall), middle = from({ x: thumb.left + thumb.width / 2, y: thumb.top + thumb.height / 2 })
    return { translate: `${middle.x}px ${middle.y}px`, scale: String(scale), clipPath: `inset(${(tall - thumb.height / scale) / 2}px ${(wide - thumb.width / scale) / 2}px round ${parseFloat(getComputedStyle(thumbOf(at)!).borderRadius) / scale}px)` }
  }
  /** Where it is right now, also in the middle of a movement. */
  const now = (): Keyframe => {
    const { translate, scale, clipPath, borderRadius } = getComputedStyle(frame())
    return { translate, scale, clipPath: clipPath === "none" ? `inset(${-SHADOW}px ${-SHADOW}px round ${borderRadius})` : clipPath }
  }

  React.useLayoutEffect(() => {
    if (!open) return
    // The page keeps the empty place while the picture is out.
    const picture = thumbOf(at)?.querySelector("img")
    if (picture) picture.style.opacity = "0"
    return () => { if (picture) picture.style.opacity = "" }
  })
  React.useLayoutEffect(() => {
    if (still()) return
    const end = now()
    const start = onThumb() ?? { translate: "0px 0px", scale: "0.94", opacity: 0, clipPath: end.clipPath }
    frame().animate([start, { ...end, translate: "0px 0px", scale: "1" }], { duration: 460, easing: ease.spring })
    shade.current!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" })
    chrome().forEach((part) => part.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 140, fill: "backwards" }))
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  React.useLayoutEffect(() => {
    if (open || still()) return
    const picture = thumbOf(at)?.querySelector("img"), time = { duration: 400, easing: ease.glide, fill: "forwards" } as const
    if (picture) picture.style.opacity = "0"
    const start = now(), end = onThumb() ?? { ...start, scale: String(view.current.scale * 0.92), opacity: 0 }
    const flights = [
      frame().animate([start, end], time),
      shade.current!.animate([{ opacity: getComputedStyle(shade.current!).opacity }, { opacity: 0 }], time),
      ...[...chrome()].map((part) => part.animate([{ opacity: getComputedStyle(part).opacity }, { opacity: 0 }], { ...time, duration: 120 })),
      // The dialog leaves when the popup has nothing left to play. This keeps it until the picture is home.
      popup.current!.animate([{ outlineOffset: "0px" }, { outlineOffset: "0px" }], { duration: 400 }),
    ]
    return () => {
      flights.forEach((flight) => flight.cancel())
      if (picture) picture.style.opacity = ""
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  React.useLayoutEffect(() => {
    if (pair.was === at) return
    view.current = { scale: 1, x: 0, y: 0 }
    const { carry } = hand.current
    hand.current.carry = 0
    const done = () => { setPair((p) => (p.now === at ? { now: at, was: at } : p)); setZoom(1) }
    if (still()) return void Promise.resolve().then(done)
    track.current!.animate([{ translate: `calc(${-side} * (100% + ${GAP}px) + ${carry}px) 0` }, { translate: "0 0" }], { duration: 400, easing: ease.glide }).finished.then(done, () => {})
    if (!contained) thumbOf(at)?.scrollIntoView({ block: "nearest" })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at])

  /** Shows the picture at a size and place, straight away or in `ms`. */
  const show = (next: typeof view.current, ms = 0, easing: string = ease.glide) => {
    const picture = frame(), { translate, scale } = getComputedStyle(picture)
    picture.getAnimations().forEach((a) => a.cancel())
    view.current = next
    const to = { translate: `${next.x}px ${next.y}px`, scale: String(next.scale) }
    Object.assign(picture.style, to)
    if (ms && !still()) picture.animate([{ translate, scale }, to], { duration: ms, easing })
    setZoom(Math.round(next.scale * 10) / 10)
  }
  const room = (scale: number) => ({ x: Math.max(0, (frame().offsetWidth * scale - stage.current!.clientWidth) / 2), y: Math.max(0, (frame().offsetHeight * scale - stage.current!.clientHeight) / 2) })
  const most = () => Math.max(3, (image.width / frame().offsetWidth) * 1.5)
  /** Larger or smaller, while the spot at `spot` stays where it is. */
  const zoomTo = (wish: number, spot = { x: 0, y: 0 }, ms = 0) => {
    const { scale, x, y } = view.current, next = clamp(wish, 1, most()), edge = room(next)
    show({ scale: next, x: clamp(spot.x - ((spot.x - x) * next) / scale, -edge.x, edge.x), y: clamp(spot.y - ((spot.y - y) * next) / scale, -edge.y, edge.y) }, ms)
  }
  const veil = (share: number) => {
    popup.current!.style.setProperty("--gone", String(share))
    shade.current!.style.opacity = String(1 - share * 0.9)
  }
  const closing = React.useRef(false)
  React.useLayoutEffect(() => {
    if (open && closing.current) {
      // Opened again before it was home.
      show({ scale: 1, x: 0, y: 0 })
      veil(0)
    }
    closing.current = !open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  /** Catches the row in the middle of a movement, and says how far it is from its place. */
  const catchTrack = () => {
    const x = track.current!.getBoundingClientRect().left - stage.current!.getBoundingClientRect().left
    track.current!.getAnimations().forEach((a) => a.cancel())
    return x
  }
  const turn = (by: number, to = at + by) => {
    if (!images[to]) return void (still() || track.current!.animate([{ translate: "0 0" }, { translate: `${Math.sign(by) * -16}px 0` }, { translate: "0 0" }], { duration: 260, easing: "ease-out" }))
    if (to === at) return
    hand.current.carry = catchTrack()
    track.current!.style.translate = ""
    go(to)
  }

  const drag = useDrag({
    threshold: 5,
    onStart: ({ dx, dy }) => {
      const h = hand.current
      if (fingers.current.size > 1 || !open) return false
      h.moved = true
      h.mode = view.current.scale > 1.01 ? "pan" : Math.abs(dx) > Math.abs(dy) ? (many ? "slide" : "pull") : "pull"
      Object.assign(h, h.mode === "slide" ? { x: catchTrack() } : { x: view.current.x, y: view.current.y })
    },
    onMove: ({ dx, dy }) => {
      const h = hand.current, tall = stage.current!.clientHeight
      if (h.mode === "slide") {
        const x = h.x + dx
        track.current!.style.translate = `${(x > 0 && !at) || (x < 0 && at === images.length - 1) ? rubber(x, 90) : x}px 0`
      } else if (h.mode === "pan") {
        const edge = room(view.current.scale), hold = (n: number, end: number) => clamp(n, -end, end) + rubber(n - clamp(n, -end, end), 60)
        show({ ...view.current, x: hold(h.x + dx, edge.x), y: hold(h.y + dy, edge.y) })
      } else if (h.mode === "pull") {
        show({ scale: 1 - clamp(dy / tall / 1.6, 0, 0.4), x: dy > 0 ? dx : rubber(dx, 40), y: dy > 0 ? dy : rubber(dy, 40) })
        veil(clamp(dy / tall / 0.7, 0, 1))
      }
    },
    onEnd: ({ dy, vx, vy }, cancelled) => {
      const h = hand.current, { mode } = h, wide = stage.current!.clientWidth, tall = stage.current!.clientHeight
      h.mode = ""
      if (mode === "slide") {
        const x = catchTrack(), by = !cancelled && (Math.abs(x) > wide / 2 || (Math.abs(vx) > 0.4 && vx * x > 0)) ? -Math.sign(x) : 0
        if (by && images[at + by]) { track.current!.style.translate = ""; hand.current.carry = x; go(at + by) } else { track.current!.style.translate = ""; settle(track.current, `${x}px 0`) }
      } else if (mode === "pan") {
        // It glides on a little, and stops at its edge.
        const { scale, x, y } = view.current, edge = room(scale)
        show({ scale, x: cancelled ? h.x : clamp(x + vx * 180, -edge.x, edge.x), y: cancelled ? h.y : clamp(y + vy * 180, -edge.y, edge.y) }, 420)
      } else if (mode === "pull") {
        if (!cancelled && (dy > tall * 0.2 || (vy > 0.5 && dy > 20))) return go(null)
        show({ scale: 1, x: 0, y: 0 }, 420, ease.spring)
        veil(0)
      }
    },
  })
  const between = () => { const [a, b] = [...fingers.current.values()]; return { wide: Math.hypot(a!.x - b!.x, a!.y - b!.y) || 1, ...from({ x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 }) } }
  const lift = (event: React.PointerEvent) => {
    fingers.current.delete(event.pointerId)
    const h = hand.current
    if (h.mode === "pinch") {
      Object.assign(h, { mode: "", moved: true })
      return zoomTo(view.current.scale, pinch.current, 300)
    }
    if (h.mode || h.moved || event.type === "pointercancel" || event.button) return
    const spot = from({ x: event.clientX, y: event.clientY }), near = Math.hypot(spot.x - h.tapX, spot.y - h.tapY) < 24
    // Beside the picture is outside of it.
    if (!frame().contains(event.target as Node) && view.current.scale === 1) return go(null)
    if (near && event.timeStamp - h.tap < 320) {
      h.tap = 0
      zoomTo(view.current.scale > 1.01 ? 1 : 2.5, spot, 340)
    } else Object.assign(h, { tap: event.timeStamp, tapX: spot.x, tapY: spot.y })
  }

  const wheel = React.useRef((event: WheelEvent) => void event)
  React.useLayoutEffect(() => {
    wheel.current = (event) => {
      event.preventDefault()
      if (hand.current.mode || !open) return
      const by = event.deltaY * (event.deltaMode ? 16 : 1), jump = Math.abs(by) > 40
      if (by) zoomTo(view.current.scale * Math.exp(-clamp(by, -120, 120) * (event.ctrlKey ? 0.01 : 0.0022)), from({ x: event.clientX, y: event.clientY }), jump ? 160 : 0)
    }
  })
  React.useEffect(() => {
    // React listens to the wheel in a way that cannot keep the page from moving.
    const area = popup.current!, turned = (event: WheelEvent) => wheel.current(event)
    area.addEventListener("wheel", turned, { passive: false })
    return () => area.removeEventListener("wheel", turned)
  }, [])

  const where = contained ? "absolute" : "fixed"
  const captions = images.some((i) => i.caption)
  const arrow = cn("absolute top-1/2 -translate-y-1/2 rounded-full bg-background/80 aria-disabled:opacity-30 pointer-coarse:hidden @max-lg/viewer:hidden")
  // Once it is larger than the screen, what is around it only covers it.
  const steps = cn("transition-opacity duration-200 motion-reduce:transition-none", zoom > 1 && "pointer-events-none opacity-0 has-focus-visible:pointer-events-auto has-focus-visible:opacity-100")
  const middle = cn("absolute inset-x-0 top-12 @lg/viewer:top-14", many ? (captions ? "bottom-28" : "bottom-18") : captions ? "bottom-14" : "bottom-4", "[@container_viewer_(max-height:21rem)]:bottom-12")
  const fades = { opacity: "calc(1 - var(--gone, 0) * 5)" }
  return (
    <>
      <DialogOverlay ref={shade} className={cn(where, "bg-background duration-0 supports-backdrop-filter:backdrop-blur-none data-open:animate-none data-closed:animate-none")} />
      <DialogPrimitive.Popup
        ref={popup}
        data-slot="image-viewer-popup"
        initialFocus={contained ? false : popup}
        finalFocus={contained ? false : focusBack}
        onKeyDown={(event) => {
          const { scale } = view.current
          const act = { ArrowLeft: () => turn(-1), ArrowRight: () => turn(1), Home: () => turn(0, 0), End: () => turn(0, images.length - 1), "+": () => zoomTo(scale * 1.5, undefined, 240), "=": () => zoomTo(scale * 1.5, undefined, 240), "-": () => zoomTo(scale / 1.5, undefined, 240), 0: () => zoomTo(1, undefined, 240) }[event.key]
          if (!act || !open || event.metaKey || event.ctrlKey || event.altKey) return
          event.preventDefault()
          act()
        }}
        className={cn(where, "[container:viewer/size] inset-0 z-50 overflow-hidden text-sm outline-none select-none")}
      >
        <DialogTitle className="sr-only">{t.title(at + 1, images.length, image.alt)}</DialogTitle>
        <LiveRegion message={moved ? t.title(at + 1, images.length, image.alt) : ""} />
        <div
          ref={stage}
          data-slot="image-viewer-stage"
          className={cn(middle, "touch-none [container-type:size]")}
          onPointerDown={(event) => {
            if (event.isPrimary) hand.current.moved = false
            if (event.pointerType === "touch") fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
            if (fingers.current.size === 2 && (!hand.current.mode || hand.current.mode === "pan")) {
              hand.current.mode = "pinch"
              pinch.current = { ...between(), view: view.current }
            }
            drag.onPointerDown(event)
          }}
          onPointerMove={(event) => {
            if (!fingers.current.has(event.pointerId)) return
            fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
            if (hand.current.mode !== "pinch") return
            const start = pinch.current, spot = between(), wish = (start.view.scale * spot.wide) / start.wide, scale = wish < 1 ? 1 - rubber(1 - wish, 0.25) : Math.min(wish, most() * 1.2)
            show({ scale, x: spot.x - ((start.x - start.view.x) * scale) / start.view.scale, y: spot.y - ((start.y - start.view.y) * scale) / start.view.scale })
          }}
          onPointerUp={lift}
          onPointerCancel={lift}
        >
          <div ref={track} className="absolute inset-0">
            {slides.map((i) => {
              const { width, height } = images[i]!
              return (
                <div key={i} inert={i !== at} aria-hidden={i !== at} className="absolute inset-0 grid place-items-center" style={{ translate: `calc(${i === at ? 0 : i === pair.was ? side : i - at} * (100% + ${GAP}px)) 0` }}>
                  <div
                    data-current={i === at || undefined}
                    data-zoomed={(i === at && zoom > 1) || undefined}
                    className="relative cursor-zoom-in overflow-hidden rounded-lg bg-secondary shadow-lg data-zoomed:cursor-grab data-zoomed:active:cursor-grabbing"
                    style={{ width: `min(100cqw - 1.5rem, 100cqh * ${width / height}, ${width}px)`, aspectRatio: `${width} / ${height}` }}
                  >
                    <Picture image={images[i]!} t={t} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div data-chrome className="absolute inset-x-0 top-0 z-10 flex h-12 items-center justify-between gap-3 px-2 ps-4 @lg/viewer:h-14 @lg/viewer:px-3 @lg/viewer:ps-5" style={fades}>
          <span aria-hidden dir="ltr" className={cn("text-muted-foreground tabular-nums", steps, !many && "invisible")}><Roll text={`${at + 1}`} className="text-foreground" /> / {images.length}</span>
          <span className="flex items-center gap-1">
            {zoom > 1 && <Button variant="secondary" size="lg" className={cn("tabular-nums", touch)} aria-label={t.fit(zoom)} onClick={() => { popup.current?.focus(); zoomTo(1, undefined, 340) }}>{zoom.toFixed(1)}×</Button>}
            <DialogClose aria-label={t.close} render={<Button variant={zoom > 1 ? "secondary" : "ghost"} size="icon-lg" className={touch} />}><XIcon aria-hidden /></DialogClose>
          </span>
        </div>
        {many && (
          <div data-chrome className={cn(middle, "pointer-events-none z-10 *:pointer-events-auto")} style={fades}>
            <Button variant="outline" size="icon-lg" className={cn(arrow, "left-4")} aria-label={t.previous} aria-disabled={!at || undefined} onClick={() => turn(-1)}><ChevronLeftIcon aria-hidden /></Button>
            <Button variant="outline" size="icon-lg" className={cn(arrow, "right-4")} aria-label={t.next} aria-disabled={at === images.length - 1 || undefined} onClick={() => turn(1)}><ChevronRightIcon aria-hidden /></Button>
          </div>
        )}
        <div data-chrome className="absolute inset-x-0 bottom-0 z-10" style={fades}><div className={steps}>
          {captions && <p className="mx-auto flex h-10 max-w-2xl items-center justify-center px-4 text-center text-balance"><span key={at} className={cn("line-clamp-2", moved && "animate-hf-rise motion-reduce:animate-none")}>{image.caption}</span></p>}
          {many && (
            // In the order in which the large ones follow each other: the next one is on the right.
            <div role="group" aria-label={t.strip} dir="ltr" className="relative h-18 overflow-hidden [--on:3.25rem] [--off:2rem] pointer-coarse:[--off:2.75rem] [@container_viewer_(max-height:21rem)]:hidden">
              <div className="absolute top-3 left-1/2 flex gap-1 transition-[translate] duration-350 ease-hf-glide motion-reduce:transition-none" style={{ translate: `calc(${-at} * (var(--off) + 0.25rem) - 0.375rem - var(--on) / 2) 0` }}>
                {images.map((other, i) => (
                  <Button key={i} variant="ghost" aria-label={t.title(i + 1, images.length, other.alt)} aria-current={i === at || undefined} onClick={() => turn(i - at)} className={cn("relative h-11 overflow-hidden rounded-md p-0 transition-[width,margin,opacity] duration-350 ease-hf-glide motion-reduce:transition-none", i === at ? "mx-1.5 w-(--on)" : "w-(--off) opacity-55 hover:opacity-100")}>
                    <img src={other.thumb ?? other.src} alt="" loading="lazy" draggable={false} className="size-full object-cover" />
                    <span aria-hidden className="absolute inset-0 rounded-[inherit] ring-1 ring-foreground/15 ring-inset" />
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div></div>
      </DialogPrimitive.Popup>
    </>
  )
}
```
