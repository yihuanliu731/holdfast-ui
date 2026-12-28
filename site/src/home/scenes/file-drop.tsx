import * as React from "react"
import { FileDrop } from "@/registry/base-nova/components/holdfast-ui/file-drop"
import { letGo, pretendUpload, samples } from "../../../../registry/file-drop/demo"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Each row fills as it uploads", "进度就是这一行的底色"]

const upload = pretendUpload(300)

/** Three files on the desk. Whoever drags them there gets what a browser would send. */
function Desk({ box, files }: { box: React.RefObject<HTMLDivElement | null>; files: File[] }) {
  const pile = React.useRef<HTMLDivElement>(null)
  const from = React.useRef<{ x: number; y: number }>(null)
  const over = React.useRef(false)
  const move = (event: React.PointerEvent) => {
    const start = from.current, target = box.current
    if (!start || !target || !pile.current) return
    const at = { x: event.clientX, y: event.clientY }, area = target.getBoundingClientRect()
    pile.current.style.translate = `${at.x - start.x}px ${at.y - start.y}px`
    const inside = at.y > area.top && at.y < area.bottom && at.x > area.left && at.x < area.right
    if (inside !== over.current) letGo(inside ? target : target.parentElement, files, inside ? "dragenter" : "dragleave", at)
    if (inside) letGo(target, files, "dragover", at)
    over.current = inside
  }
  return (
    <div
      ref={pile}
      data-pile
      className="absolute bottom-7 left-1/2 z-5 -ml-16 h-12 w-32 touch-none"
      onPointerDown={(event) => { from.current = { x: event.clientX, y: event.clientY }; event.currentTarget.style.scale = "1.04" }}
      onPointerMove={move}
      onPointerUp={(event) => {
        from.current = null
        if (!over.current) return
        over.current = false
        event.currentTarget.style.visibility = "hidden"
        letGo(box.current, files)
      }}
    >
      {files.map((file, i) => (
        <span key={file.name} className={["-rotate-6 -translate-x-3", "rotate-4 translate-x-2 translate-y-1", "translate-y-0.5"][i] + " absolute inset-x-0 top-2 truncate rounded-lg bg-card px-3 py-2 text-xs font-medium shadow-md ring-1 ring-foreground/8 dark:bg-popover"}>{file.name}</span>
      ))}
      <span className="absolute top-0 -right-2 grid size-5 place-items-center rounded-full bg-foreground text-xs font-medium text-background tabular-nums">3</span>
    </div>
  )
}

export default function FileDropScene() {
  const locale = useLocale()
  const box = React.useRef<HTMLDivElement>(null)
  const [round, setRound] = React.useState(0)
  const [files, setFiles] = React.useState<File[]>([])
  // Files only exist in a browser.
  React.useEffect(() => { const later = setTimeout(() => setFiles(samples((en, zh) => (locale === "zh" ? zh : en)).slice(0, 3))); return () => clearTimeout(later) }, [locale])
  return (
    <Scene className="size-full" play={async (s) => {
      await s.wait(300)
      await s.drag("[data-pile]", { x: -76, y: -92 }, 900, 900)
      await s.point("[data-rest]")
      await s.wait(4600)
      setRound((n) => n + 1)
      await s.wait(900)
    }}>
      <div key={round} className={round ? "relative size-full px-10 pt-8 animate-hf-rise motion-reduce:animate-none" : "relative size-full px-10 pt-8"}>
        <FileDrop ref={box} upload={upload} accept=".pdf,.xlsx,image/*" maxSize={20 * 1024 * 1024} />
        <span data-rest className="absolute right-6 bottom-4 size-4" />
        {files.length > 0 && <Desk box={box} files={files} />}
      </div>
    </Scene>
  )
}
