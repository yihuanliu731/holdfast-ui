# File drop (`file-drop`)

Drop files, paste them or choose them. The pile of paper opens for what is coming, each file becomes a row whose ground fills up as it is sent, and what is turned away says why.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/file-drop
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/file-drop
```

## Use

```tsx
import { FileDrop } from "@/components/holdfast-ui/file-drop"

<FileDrop
  accept=".pdf,image/*"
  maxSize={20 * 1024 * 1024}
  maxFiles={10}
  upload={(file, { onProgress, signal }) => sendToServer(file, onProgress, signal)}
  onFilesChange={(files) => setIds(files.filter((f) => f.status === "done").map((f) => f.result))}
/>
```

## When to use it

- Several files that take a while: attachments, photos, a folder of scans.
- There are limits, and people should know them before they try.

## When to use something else

- One small file in a long form. A plain file input is enough.
- Files that belong to a message. `prompt-box` takes them with it.

## Props

### FileDrop

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | The name for screen readers, read in front of “Choose files”. Inside a `FormRow`, leave it out: the label of the row is taken. |
| `upload` | `(file: File, { onProgress, signal }) => Promise<unknown>` |  | Sends one file. Report how far it is, from 0 to 1, and stop when `signal` says so. The message of an `Error` it throws is shown in the row. |
| `accept` | `string` |  | What is let in, written like the `accept` of an input: `.pdf,image/*`. |
| `maxSize` | `number` |  | In bytes, for each file. |
| `maxFiles` | `number` |  | How many there can be in the list. |
| `concurrency` | `number` | `3` | How many are sent at the same time. The others wait. |
| `defaultFiles` | `{ name, size, type?, url?, result? }[]` |  | What is already there from an earlier visit. `url` is a picture of it, `result` what `upload` gave back at the time. |
| `onFilesChange` | `(files: DroppedFile[]) => void` |  | When a file comes, starts, is done, fails or goes. Each has a `status`, and `result` is what `upload` gave back. |
| `name` | `string` |  | Sends the `result` of every uploaded file with a form, all under this name, where it is a text or a number. |
| `disabled` | `boolean` | `false` | Files can be neither added nor removed, and are not sent with a form. What is on its way still arrives. |
| `labels` | `{ drop, choose, limits, … }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter / Space | On the box: opens the file dialog. |
| Ctrl V / ⌘ V | Adds files from the clipboard, a screenshot for example. |
| Tab | Goes through the rows: try again, cancel or remove. |
| Escape | While dragging: nothing is added, and the pile closes again. |

## Reduced motion

The dashes stand still, rows and progress are simply there.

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
import { RotateCcwIcon, TriangleAlertIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button, buttonVariants } from "@/components/ui/button"
import { Roll, still, Tick, unfold, useFlow, useGrow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { clamp, rubber } from "@/lib/holdfast-ui/use-drag"

const many = (n: number, one: string, more: string) => (n === 1 ? `1 ${one}` : `${n} ${more}`)
export const fileDropLabels = {
  en: {
    drop: "Drop files here", choose: "Choose files", release: (n: number) => (n ? `Let go to add ${many(n, "file", "files")}` : "Let go to add"),
    kinds: { image: "images", video: "video", audio: "audio" }, and: ", ",
    limits: (types: string, size: string, count: number) => [types && types[0]!.toUpperCase() + types.slice(1), size && `up to ${size} each`, count && `${many(count, "file", "files")} at most`].filter(Boolean).join(" · "),
    waiting: "Waiting", failed: "Did not go through", retry: "Try again", retryAll: (n: number) => `Try all ${n} again`, cancel: (name: string) => `Cancel ${name}`, remove: (name: string) => `Remove ${name}`, dismiss: "Dismiss",
    done: (n: number, all: number) => `${n} of ${all} uploaded`, refused: (n: number) => `${many(n, "file was", "files were")} not added`, more: (n: number) => `and ${n} more`,
    wrongType: "this kind of file is not accepted", tooBig: (size: string, limit: string) => `${size}, the limit is ${limit}`, tooMany: (limit: number) => `there is room for ${limit}`, twice: "is already in the list", folder: "is a folder. Pack it into one file first",
    started: (n: number) => `Uploading ${many(n, "file", "files")}`, finished: (name: string) => `${name} uploaded`, broke: (name: string) => `${name} did not go through`,
  },
  zh: {
    drop: "把文件拖到这里", choose: "选择文件", release: (n: number) => (n ? `松手，加上这 ${n} 个文件` : "松手就加上"),
    kinds: { image: "图片", video: "视频", audio: "音频" }, and: "、",
    limits: (types: string, size: string, count: number) => [types, size && `每个不超过 ${size}`, count && `最多 ${count} 个`].filter(Boolean).join("，"),
    waiting: "排队中", failed: "没有传上去", retry: "重试", retryAll: (n: number) => `${n} 个全部重试`, cancel: (name: string) => `取消上传 ${name}`, remove: (name: string) => `移除 ${name}`, dismiss: "知道了",
    done: (n: number, all: number) => `已传好 ${n} 个，共 ${all} 个`, refused: (n: number) => `有 ${n} 个没有加上`, more: (n: number) => `还有 ${n} 个`,
    wrongType: "不收这种格式", tooBig: (size: string, limit: string) => `有 ${size}，上限是 ${limit}`, tooMany: (limit: number) => `最多放 ${limit} 个，放不下了`, twice: "列表里已经有了", folder: "是文件夹，先压缩成一个文件",
    started: (n: number) => `开始上传 ${n} 个文件`, finished: (name: string) => `${name} 已传好`, broke: (name: string) => `${name} 没有传上去`,
  },
}

export interface DroppedFile {
  id: string
  name: string
  size: number
  type: string
  status: "waiting" | "sending" | "done" | "failed"
  /** Not there for a file that was uploaded earlier. */
  file?: File
  /** A picture of it. */
  url?: string
  error?: string
  /** What `upload` gave back. */
  result?: unknown
}

export interface FileDropProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Read out by screen readers, in front of “Choose files”. Leave it out inside a `FormRow`. */
  label?: string
  /**
   * Sends one file. Report how far it is, from 0 to 1, and stop when `signal` says so. An `Error`
   * that it throws is shown with its message, so write one that the reader understands.
   */
  upload: (file: File, options: { onProgress: (share: number) => void; signal: AbortSignal }) => PromiseLike<unknown>
  /** What is let in, written like the `accept` of an input: `.pdf,image/*`. */
  accept?: string
  /** In bytes, for each file. */
  maxSize?: number
  maxFiles?: number
  /** How many are sent at the same time. */
  concurrency?: number
  /** What is already there from an earlier visit. */
  defaultFiles?: { name: string; size: number; type?: string; url?: string; result?: unknown }[]
  /** When a file comes, starts, is done, fails or goes. Not for progress. */
  onFilesChange?: (files: DroppedFile[]) => void
  /** Sends the `result` of every file that is done with a form, where it is a text or a number. */
  name?: string
  /** Nothing comes in, goes out or starts again. What is on its way still arrives. */
  disabled?: boolean
  labels?: Partial<(typeof fileDropLabels)["en"]>
}

const weigh = (bytes: number) => {
  const step = bytes < 1024 ? 0 : Math.min(3, Math.floor(Math.log2(bytes) / 10)), n = bytes / 1024 ** step
  // A number and its unit stay on one line.
  return `${step && n < 10 ? Number(n.toFixed(1)) : Math.round(n)}\u00a0${["B", "KB", "MB", "GB"][step]}`
}
const extension = (name: string) => /\.([^.\s]{1,8})$/.exec(name)?.[1]?.toLowerCase() ?? ""
const rules = (accept: string) => accept.toLowerCase().split(",").map((s) => s.trim()).filter(Boolean)
const fits = (file: File, accept: string) => !accept || rules(accept).some((rule) => (rule[0] === "." ? file.name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule))

const never = () => () => {}
/** The words of a `<label for>` outside, for example those of a `FormRow`. The box is a label too, and would only add its own. */
function outside(id: string | undefined) {
  const label = id && document.querySelector(`label[for="${CSS.escape(id)}"]`)?.cloneNode(true)
  if (!label) return ""
  for (const mark of (label as Element).querySelectorAll("[aria-hidden]")) mark.remove()
  return label.textContent!.trim()
}

/** Cut in the middle, so the end, which tells the kind and often the version, can still be read. */
function Name({ name, className }: { name: string; className?: string }) {
  const letters = [...name], tail = Math.min(extension(name).length + 5, Math.floor(letters.length / 2))
  return (
    <span title={name} dir="auto" className={cn("flex min-w-0 whitespace-pre", className)}>
      <span className="sr-only">{name}</span>
      <span aria-hidden className="overflow-hidden text-ellipsis">{letters.slice(0, -tail).join("")}</span>
      <span aria-hidden className="shrink-0">{letters.slice(-tail).join("")}</span>
    </span>
  )
}

const glyphs: [RegExp, string][] = [
  [/^(xlsx?|csv|numbers|ods|tsv)$/, "M7 14.500h16.500M7 19h16.500M12.500 14.500V19M18 14.500V19"],
  [/^(mp3|wav|m4a|ogg|flac|aac)$/, "M8 16v2M11.500 14v6M15 12.500v9M18.500 14.500v5M22 16v2"],
  [/^(mp4|mov|webm|mkv|avi)$/, "M12.500 13.500v7l6-3.500z"],
  [/^(png|jpe?g|gif|webp|heic|avif|svg|tiff?|psd|raw)$/, "M6.500 20.500l5-6 4 4.500 2.500-2.500 5 4M20 13v.01"],
  [/^(zip|rar|7z|gz|tar)$/, "M14 4v1M16.500 7v1M14 10v1M16.500 13v1M14 16v1M16.500 19v1"],
  [/^(jsx?|tsx?|json|html?|css|py|rs|go|sql|xml|ya?ml)$/, "M11.500 13.500l-4 3.500 4 3.500M19 13.500l4 3.500-4 3.500"],
]
// Not see-through, because sheets lie on top of each other.
const paper = "[--edge:color-mix(in_oklab,var(--card),var(--foreground)_24%)] [--fold:color-mix(in_oklab,var(--card),var(--foreground)_8%)] [--paper:var(--card)] dark:[--edge:color-mix(in_oklab,var(--card),var(--foreground)_42%)] dark:[--fold:color-mix(in_oklab,var(--card),var(--foreground)_30%)] dark:[--paper:color-mix(in_oklab,var(--card),var(--foreground)_16%)]"
/** A sheet of paper with what is on it and its ending on a label. */
function Paper({ name, className }: { name: string; className?: string }) {
  const end = extension(name).slice(0, 4), wide = 9 + end.length * 5.6
  return (
    <svg viewBox="0 0 34 40" aria-hidden className={cn(paper, className)} fill="none" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.500 1.500H19.500L29 11v23.500a4 4 0 0 1-4 4H5.500a4 4 0 0 1-4-4v-29a4 4 0 0 1 4-4Z" className="fill-(--paper) stroke-(--edge)" />
      <path d="M19.500 1.500V8a3 3 0 0 0 3 3H29Z" className="fill-(--fold) stroke-(--edge)" />
      <path d={glyphs.find(([ending]) => ending.test(end))?.[1] ?? "M7 13.500h8M7 17.500h16.500"} className="stroke-foreground/35" />
      {end && <rect x={33.5 - wide} y={22.5} width={wide} height={11.5} rx={3} className="fill-foreground" />}
      {end && <text x={33.5 - wide / 2} y={31.1} textAnchor="middle" fontSize={8} fontWeight={650} letterSpacing={0.2} className="fill-background">{end.toUpperCase()}</text>}
    </svg>
  )
}

function Face({ item }: { item: DroppedFile }) {
  // Some pictures, HEIC for example, only a few browsers can draw.
  const [broken, setBroken] = React.useState(false)
  if (!item.url || broken) return <Paper name={item.name} className="h-9 w-8 shrink-0" />
  return <img src={item.url} alt="" onError={() => setBroken(true)} className="h-9 w-8 shrink-0 rounded-sm object-cover ring-1 ring-foreground/10" />
}

/** The number while it climbs: two wheels with digits, turned by --ones and --tens. */
function Percent() {
  const wheel = "block whitespace-pre transition-[translate] duration-150 ease-hf-glide motion-reduce:transition-none"
  return (
    <span aria-hidden dir="ltr" className="flex h-5 min-w-9 shrink-0 justify-end overflow-hidden text-right text-sm leading-5 tabular-nums">
      <span className={wheel} style={{ translate: "0 calc(var(--tens, 0) * -1.25rem)" }}>{["", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].join("\n")}</span>
      <span className={wheel} style={{ translate: "0 calc(var(--ones, 0) * -1.25rem)" }}>{Array.from({ length: 101 }, (_, i) => i % 10).join("\n")}</span>
      <span className="text-muted-foreground">%</span>
    </span>
  )
}

export function FileDrop({ label, upload, accept = "", maxSize = Infinity, maxFiles = Infinity, concurrency = 3, defaultFiles, onFilesChange, name, disabled = false, labels, className, id, "aria-label": ariaLabel, "aria-describedby": describedBy, "aria-invalid": invalid, "aria-required": required, onPaste, ref, ...props }: FileDropProps) {
  const t = useLabels(fileDropLabels, labels), own = React.useId()
  const given = ariaLabel ?? label, wrong = !!invalid && invalid !== "false"
  const called = React.useSyncExternalStore(never, () => given ?? outside(id), () => given ?? "")
  const [items, setItems] = React.useState<DroppedFile[]>(() => (defaultFiles ?? []).map((f, i) => ({ type: "", ...f, id: `was-${i}`, status: "done" })))
  const [refused, setRefused] = React.useState<{ name: string; why: string }[]>([])
  const [said, setSaid] = React.useState("")
  /** How many files hang over the page (`near`), and whether they are over this box. */
  const [around, setNear] = React.useState(false)
  const [over, setOver] = React.useState<number>()
  const near = around && !disabled
  const list = React.useRef(items)
  const jobs = React.useRef(new Map<string, AbortController>())
  const shares = React.useRef(new Map<string, number>())
  const fresh = React.useRef<string[]>([])
  const count = React.useRef(0)
  const box = React.useRef<HTMLDivElement>(null)
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => box.current!, [])
  const zone = React.useRef<HTMLLabelElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const shelf = React.useRef<HTMLDivElement>(null)
  const rows = React.useRef<HTMLUListElement>(null)
  const small = items.length > 0
  const leave = useGrow(zone, small)
  useGrow(shelf, items.length)
  useFlow(rows)

  React.useLayoutEffect(() => {
    const names = fresh.current
    fresh.current = []
    if (!names.length || still()) return
    if (names.length === list.current.length) unfold(shelf.current)
    // They fall into the list one after the other, from where they were let go.
    names.slice(0, 12).forEach((name, i) => rows.current?.querySelector(`[data-flow="${name}"]`)?.animate([{ opacity: 0, translate: "0 -1.5rem", scale: 0.97 }, { opacity: 1, translate: "0 0", scale: 1 }], { duration: 460, delay: i * 45, easing: ease.spring, fill: "backwards" }))
  }, [items])

  const set = (next: DroppedFile[]) => {
    list.current = next
    setItems(next)
    onFilesChange?.(next)
  }
  const patch = (key: string, change: Partial<DroppedFile>) => set(list.current.map((item) => (item.id === key ? { ...item, ...change } : item)))
  /** Straight to the row, without drawing the list again. */
  const paint = (key: string, row = rows.current?.querySelector<HTMLElement>(`[data-flow="${key}"]`)) => {
    const share = shares.current.get(key) ?? 0, percent = Math.floor(share * 100)
    row?.style.setProperty("--share", String(share))
    row?.style.setProperty("--ones", String(percent))
    row?.style.setProperty("--tens", String(Math.floor(percent / 10)))
    // Not every percent: some screen readers speak each change.
    row?.querySelector("[role=progressbar]")?.setAttribute("aria-valuenow", String(Math.floor(percent / 10) * 10))
  }

  const send = async (item: DroppedFile) => {
    const job = new AbortController(), { id: key, name } = item
    jobs.current.set(key, job)
    shares.current.set(key, 0)
    paint(key)
    patch(key, { status: "sending", error: undefined })
    const over = () => job.signal.aborted || jobs.current.get(key) !== job
    let end: Partial<DroppedFile>
    try {
      const result = await upload(item.file!, { signal: job.signal, onProgress: (share) => {
        if (over() || !(share > (shares.current.get(key) ?? 0))) return
        shares.current.set(key, clamp(share, 0, 1))
        paint(key)
      } })
      end = { status: "done", result }
    } catch (error) {
      // A TypeError is what `fetch` throws when there is no connection. Its words are not for readers.
      end = { status: "failed", error: error instanceof Error && !(error instanceof TypeError) && error.message ? error.message : t.failed }
    }
    if (over()) return
    jobs.current.delete(key)
    if (end.status === "done") shares.current.set(key, 1)
    paint(key)
    patch(key, end)
    setSaid(end.status === "failed" ? t.broke(name) : list.current.every((i) => i.status === "done") ? t.done(list.current.length, list.current.length) : t.finished(name))
    pump()
  }
  const pump = () => {
    // One by one: an upload that fails on the spot has already made room for the next.
    while (jobs.current.size < concurrency) {
      const next = list.current.find((item) => item.status === "waiting")
      if (!next) return
      void send(next)
    }
  }

  const add = (files: File[], folders: string[] = []) => {
    if (disabled || !(files.length + folders.length)) return
    const no: typeof refused = folders.map((name) => ({ name, why: t.folder })), yes: DroppedFile[] = []
    for (const file of files) {
      const { name, size, type } = file
      const why = folders.includes(name) ? "" : !fits(file, accept) ? t.wrongType : size > maxSize ? t.tooBig(weigh(size), weigh(maxSize))
        : [...list.current, ...yes].some((i) => i.name === name && i.size === size && i.file?.lastModified === file.lastModified) ? t.twice
        : list.current.length + yes.length >= maxFiles ? t.tooMany(maxFiles) : undefined
      if (why) no.push({ name, why })
      else if (why === undefined) yes.push({ id: `file-${count.current++}`, name, size, type, file, status: "waiting", url: type.startsWith("image/") ? URL.createObjectURL(file) : undefined })
    }
    setRefused(no)
    if (yes.length) {
      if (!list.current.length) leave()
      fresh.current = yes.map((item) => item.id)
      set([...list.current, ...yes])
    }
    setSaid([yes.length && t.started(yes.length), no.length && `${t.refused(no.length)}. ${no.slice(0, 3).map((n) => `${n.name}: ${n.why}`).join(". ")}`].filter(Boolean).join(". "))
    pump()
  }
  const remove = (item: DroppedFile) => {
    jobs.current.get(item.id)?.abort()
    jobs.current.delete(item.id)
    if (item.file && item.url) URL.revokeObjectURL(item.url)
    const at = list.current.findIndex((i) => i.id === item.id), next = list.current.filter((i) => i.id !== item.id)
    if (at < 0) return
    // The button that was pressed goes away. The next one takes the focus, or the one before, or the field.
    const heir = next[at] ?? next[at - 1]
    if (!heir) leave()
    ;(heir ? rows.current?.querySelector<HTMLElement>(`[data-flow="${heir.id}"] [data-remove]`) : input.current)?.focus()
    set(next)
    pump()
  }
  const retry = (failed: DroppedFile[]) => {
    const again = new Set(failed.map((item) => item.id))
    set(list.current.map((item) => (again.has(item.id) && item.status === "failed" ? { ...item, status: "waiting", error: undefined } : item)))
    setSaid(t.started(failed.length))
    // The button is about to go. Its row stays.
    rows.current?.querySelector<HTMLElement>(`[data-flow="${failed[0]?.id}"] [data-remove]`)?.focus()
    pump()
  }

  const resume = () => {
    if (!list.current.some((item) => item.file)) return
    set(list.current.map((item) => (item.file ? { ...item, url: item.url && URL.createObjectURL(item.file), status: item.status === "sending" ? "waiting" : item.status } : item)))
    pump()
  }
  const now = React.useRef({ add, resume, disabled })
  React.useLayoutEffect(() => { now.current = { add, resume, disabled } })
  const cut = React.useRef(false)
  React.useEffect(() => {
    const running = jobs.current
    // Put away and brought back, by `Activity` or by strict mode: what was cut off begins once more.
    if (cut.current) now.current.resume()
    cut.current = false
    return () => {
      cut.current = true
      running.forEach((job) => job.abort())
      running.clear()
      list.current.forEach((item) => item.file && item.url && URL.revokeObjectURL(item.url))
    }
  }, [])
  React.useEffect(() => {
    let depth = 0
    const watch = (event: DragEvent) => {
      const { type, target, dataTransfer: data } = event
      if (!data?.types.includes("Files")) return
      // Disabled, it takes nothing, but a file that is let go on it must not take the page away either.
      const inside = !now.current.disabled && box.current!.contains(target as Node)
      depth = type === "dragenter" ? depth + 1 : type === "dragleave" ? Math.max(0, depth - 1) : type === "drop" ? 0 : Math.max(depth, 1)
      if (type !== "dragleave") {
        if (inside) { event.preventDefault(); data.dropEffect = "copy" }
        // Let go beside the box, a browser would open the file and the page with everything on it would be gone.
        else if (!event.defaultPrevented && !(target as Element).closest?.("input[type=file]")) { event.preventDefault(); data.dropEffect = "none" }
        const area = zone.current!.getBoundingClientRect()
        zone.current!.style.setProperty("--x", `${rubber((event.clientX - area.left - area.width / 2) / 6, 10).toFixed(1)}px`)
        zone.current!.style.setProperty("--y", `${rubber((event.clientY - area.top - area.height / 2) / 6, 6).toFixed(1)}px`)
      }
      setNear(depth > 0)
      if (type !== "dragleave" || !depth) setOver(depth && inside ? [...data.items].filter((i) => i.kind === "file").length : undefined)
      if (type === "drop" && inside) now.current.add([...data.files], [...data.items].map((i) => i.webkitGetAsEntry?.()).filter((e) => e?.isDirectory).map((e) => e!.name))
    }
    const kinds = ["dragenter", "dragover", "dragleave", "drop"] as const
    kinds.forEach((kind) => window.addEventListener(kind, watch))
    return () => kinds.forEach((kind) => window.removeEventListener(kind, watch))
  }, [])

  // The dashes walk around the box while something hangs over it, and the last one meets the first.
  const line = React.useRef<SVGRectElement>(null)
  React.useLayoutEffect(() => {
    const rect = line.current!, watch = new ResizeObserver(() => {
      const { width, height } = rect.getBoundingClientRect(), round = 2 * (width + height) - 14
      rect.setAttribute("pathLength", String(Math.max(1, Math.round(round / 11)) * 11))
    })
    watch.observe(zone.current!)
    return () => watch.disconnect()
  }, [])
  const hot = over !== undefined && !disabled
  React.useEffect(() => {
    if (!hot || still()) return
    const walk = line.current!.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -11 }], { duration: 420, iterations: Infinity })
    return () => walk.cancel()
  }, [hot])

  const types = [...new Set(rules(accept).map((rule) => { const [kind, sub] = rule.split("/"); return rule[0] === "." ? rule.slice(1).toUpperCase() : sub === "*" ? t.kinds[kind as "image"] ?? kind : sub!.toUpperCase() }))].join(t.and)
  const limits = t.limits(types, maxSize < Infinity ? weigh(maxSize) : "", maxFiles < Infinity ? maxFiles : 0)
  const done = items.filter((i) => i.status === "done").length, failed = items.filter((i) => i.status === "failed")
  const sheet = "absolute inset-0 size-full transition-[translate,rotate] duration-400 ease-hf-spring motion-reduce:transition-none"

  return (
    <div ref={box} data-slot="file-drop" data-over={hot || undefined} data-invalid={wrong || undefined} onPaste={(event) => { onPaste?.(event); if (event.clipboardData.files.length) add([...event.clipboardData.files]) }} {...props} className={cn("flex w-full min-w-0 flex-col gap-1 rounded-xl bg-secondary p-1 text-sm ring-1 ring-foreground/6 ring-inset", className)}>
      <label
        ref={zone}
        data-small={small || undefined}
        className={cn(
          "group/zone relative isolate flex min-w-0 cursor-pointer rounded-lg transition-[background-color] duration-200 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 motion-reduce:transition-none",
          small ? "items-center gap-3 py-2.5 ps-4 pe-3" : "flex-col items-center gap-3 px-4 py-8 text-center",
          hot ? "bg-card dark:bg-foreground/12" : "hover:bg-foreground/3",
          wrong && "ring-3 ring-destructive/20 dark:ring-destructive/40",
          disabled && "cursor-not-allowed opacity-50 hover:bg-transparent"
        )}
      >
        <svg aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible" fill="none">
          <rect ref={line} x={1} y={1} rx={9} strokeDasharray="6 5" strokeWidth={1.25} strokeLinecap="round" className={cn("transition-[stroke] duration-200 motion-reduce:transition-none", hot ? "stroke-foreground" : wrong ? "stroke-destructive" : near ? "stroke-foreground/50" : "stroke-foreground/25 group-hover/zone:stroke-foreground/40")} style={{ width: "calc(100% - 2px)", height: "calc(100% - 2px)" }} />
        </svg>
        {/* A small pile of paper. It opens for what is coming, and leans towards it. */}
        <span aria-hidden className={cn("relative shrink-0 transition-[translate] duration-150 ease-out motion-reduce:transition-none", small ? "h-9 w-7.5" : "mb-1 h-14 w-12")} style={{ translate: near ? "var(--x) var(--y)" : undefined }}>
          <Paper name="" className={cn(sheet, "origin-bottom drop-shadow-xs", hot ? "-translate-x-1/3 translate-y-0.5 -rotate-16" : near ? "-translate-x-[12%] -rotate-8" : "-translate-x-[6%] -rotate-4")} />
          <Paper name="" className={cn(sheet, "origin-bottom drop-shadow-xs", hot ? "translate-x-1/3 translate-y-0.5 rotate-16" : near ? "translate-x-[12%] rotate-8" : "translate-x-[6%] rotate-4")} />
          <Paper name="" className={cn(sheet, "drop-shadow-sm", hot && "-translate-y-1.5")} />
        </span>
        <span className={cn("flex min-w-0 flex-col gap-0.5", small && "flex-1")}>
          <span className="font-medium">{hot ? t.release(over) : t.drop}</span>
          {limits && <span id={`${own}-limits`} className={cn("text-xs text-muted-foreground", !small && "text-balance")}>{limits}</span>}
        </span>
        <span aria-hidden className={cn(buttonVariants({ variant: "outline", size: "sm" }), "pointer-events-none group-hover/zone:bg-muted")}>{t.choose}</span>
        <input ref={input} id={id} type="file" className="sr-only" aria-label={called ? `${called}: ${t.choose}` : t.choose} aria-describedby={[limits && `${own}-limits`, describedBy].filter(Boolean).join(" ") || undefined} aria-invalid={invalid} aria-required={required} multiple={maxFiles > 1} accept={accept || undefined} disabled={disabled} onChange={(event) => { add([...(event.target.files ?? [])]); event.target.value = "" }} />
      </label>

      {refused.length > 0 && (
        <div ref={unfold} className="flex shrink-0 items-start gap-2.5 rounded-lg bg-warning-vivid/12 py-2 ps-3 pe-1.5 ring-1 ring-warning-vivid/25 ring-inset">
          <TriangleAlertIcon aria-hidden className="mt-1 size-4 shrink-0 text-warning" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5">
            <p className="font-medium">{t.refused(refused.length)}</p>
            <ul className="flex flex-col gap-0.5 text-xs">
              {refused.slice(0, 3).map((no, i) => <li key={i} className="flex min-w-0 flex-wrap gap-x-2"><Name name={no.name} className="max-w-full font-medium" /><span className="text-muted-foreground dark:text-foreground/70">{no.why}</span></li>)}
              {refused.length > 3 && <li className="text-muted-foreground dark:text-foreground/70">{t.more(refused.length - 3)}</li>}
            </ul>
          </div>
          <Button variant="ghost" size="icon-sm" aria-label={t.dismiss} disabled={disabled} className={cn("hover:bg-foreground/8", touch)} onClick={() => { setRefused([]); input.current?.focus() }}><XIcon aria-hidden /></Button>
        </div>
      )}

      <div ref={shelf} className={cn("min-w-0", !small && "hidden")}>
        <ul ref={rows} className="relative max-h-85 overflow-y-auto overscroll-contain rounded-lg bg-card shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/8 dark:ring-foreground/8">
          {items.map((item) => {
            const { status } = item, busy = status === "sending" || status === "waiting"
            return (
              <li key={item.id} ref={(row) => { if (row) paint(item.id, row) }} data-flow={item.id} data-status={status} className="relative isolate flex min-w-0 items-center gap-3 overflow-hidden py-2 ps-3 pe-2 not-first:border-t not-first:border-foreground/6">
                {/* The ground of the row is its progress. */}
                {item.file && (
                  <span
                    {...(status === "sending" && { role: "progressbar", "aria-label": item.name, "aria-valuemin": 0, "aria-valuemax": 100 })}
                    className={cn("absolute inset-y-0 start-0 -z-10 border-e transition-[width,opacity,background-color] duration-200 ease-linear motion-reduce:transition-none", status === "failed" ? "border-destructive/40 bg-destructive/8" : "border-foreground/30 bg-foreground/6", (status === "done" || status === "waiting") && "opacity-0 delay-[0ms,220ms] duration-[200ms,320ms]")}
                    style={{ width: "calc(var(--share, 0) * 100%)" }}
                  />
                )}
                <span className={cn("flex transition-opacity duration-200 motion-reduce:transition-none", status === "waiting" && "opacity-50")}><Face item={item} /></span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <Name name={item.name} className="font-medium" />
                  <span className={cn("truncate text-xs tabular-nums", status === "failed" ? "text-destructive" : "text-muted-foreground")}>{status === "failed" ? item.error : status === "waiting" ? `${weigh(item.size)} · ${t.waiting}` : weigh(item.size)}</span>
                </span>
                {status === "sending" && <Percent />}
                {status === "done" && <span className="flex min-w-9 shrink-0 justify-end"><Tick draw={!!item.file} className="size-4 text-success" /></span>}
                {status === "failed" && <Button variant="outline" size="sm" disabled={disabled} className={touch} aria-label={`${t.retry}: ${item.name}`} onClick={() => retry([item])}><RotateCcwIcon aria-hidden />{t.retry}</Button>}
                <Button data-remove variant="ghost" size="icon-sm" disabled={disabled} aria-label={busy ? t.cancel(item.name) : t.remove(item.name)} className={cn("text-muted-foreground hover:bg-foreground/8 hover:text-foreground", touch)} onClick={() => remove(item)}><XIcon aria-hidden /></Button>
              </li>
            )
          })}
        </ul>
        <div className="flex min-h-9 items-center justify-between gap-3 ps-3 pe-1 text-xs text-muted-foreground tabular-nums">
          <Roll text={t.done(done, items.length)} />
          {failed.length > 1 && <Button variant="ghost" size="sm" disabled={disabled} className={cn("text-foreground hover:bg-foreground/6", touch)} onClick={() => retry(failed)}><RotateCcwIcon aria-hidden />{t.retryAll(failed.length)}</Button>}
        </div>
      </div>
      {name && !disabled && items.map((item) => item.status === "done" && (typeof item.result === "string" || typeof item.result === "number") && <input key={item.id} type="hidden" name={name} value={item.result} />)}
      <LiveRegion message={said} />
    </div>
  )
}
```
