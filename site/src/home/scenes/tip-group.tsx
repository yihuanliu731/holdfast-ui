import * as React from "react"
import { BoldIcon, CodeIcon, ItalicIcon, LinkIcon, StrikethroughIcon, TableIcon } from "lucide-react"
import { Tip, TipGroup } from "@/registry/base-nova/components/holdfast-ui/tip-group"
import { Button } from "@/components/ui/button"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["One tip glides along", "一块提示牌跟着手滑"]

export default function TipGroupScene() {
  const t = useT()
  const box = React.useRef<HTMLDivElement>(null)
  const on = React.useRef<HTMLElement>(null)
  /** The pointer on the stage is not a real one: what a browser does when it goes from button to button has to be done here. */
  const go = (x: number, y: number, next: HTMLElement | null) => {
    const at = { clientX: x, clientY: y, view: window }, old = on.current
    if (next !== old) {
      old?.dispatchEvent(new MouseEvent("mouseleave", { ...at, relatedTarget: next }))
      next?.dispatchEvent(new PointerEvent("pointerover", { ...at, bubbles: true, pointerType: "mouse" }))
      next?.dispatchEvent(new MouseEvent("mouseenter", at))
      on.current = next
    }
    ;(next ?? document.body).dispatchEvent(new MouseEvent("mousemove", { ...at, bubbles: true, movementX: 4 }))
  }
  const over = (event: React.PointerEvent) => {
    const next = [...box.current!.querySelectorAll<HTMLElement>("[data-tool]")].find((tool) => { const r = tool.getBoundingClientRect(); return event.clientX >= r.left && event.clientX <= r.right })
    if (next) go(event.clientX, event.clientY, next)
  }
  const tools = [
    { id: "bold", icon: <BoldIcon />, content: t("Bold", "加粗"), keys: "⌘B" },
    { id: "italic", icon: <ItalicIcon />, content: t("Italic", "斜体"), keys: "⌘I" },
    { id: "strike", icon: <StrikethroughIcon />, content: t("Strikethrough", "删除线"), keys: "⌘ ⇧ X" },
    { id: "code", icon: <CodeIcon />, content: t("Code", "代码") },
    { id: "link", icon: <LinkIcon />, content: t("Link", "链接"), keys: "⌘K", description: t("Paste an address onto selected words.", "选中文字再粘贴网址，就成了链接。") },
    { id: "table", icon: <TableIcon />, content: t("Table", "表格"), figure: (
      <svg viewBox="0 0 176 72" className="block w-44 bg-background/12">{[0, 1, 2].map((row) => [0, 1, 2, 3].map((col) => <rect key={`${row}${col}`} x={10 + col * 40} y={10 + row * 18} width={36} height={14} rx={3} className={row ? "fill-background/20" : "fill-background/50"} />))}</svg>
    ) },
  ]
  return (
    <Scene className="size-full" play={async (s) => {
      await s.hover("[data-tool=bold]", { x: 3 }, 600); await s.wait(300)
      // Slowly along the whole row, then back in one go.
      await s.hover("[data-tool=bold]", { x: 240 }, 4200); await s.wait(1100)
      await s.hover("[data-tool=bold]", { x: -192 }, 800); await s.wait(1200)
      go(0, 0, null)
      await s.point("[data-rest]"); await s.wait(1000)
    }}>
      <div ref={box} className="absolute inset-0 isolate flex items-center justify-center pt-24" onPointerMove={over}>
        <TipGroup container={box} delay={250}>
          <div className="flex gap-1 rounded-xl bg-card p-1 shadow-sm ring-1 ring-foreground/8">
            {tools.map(({ id, icon, ...tip }) => <Tip key={id} {...tip}><Button data-tool={id} variant="ghost" size="icon-lg" className="size-11 [&_svg]:size-5!" aria-label={id}>{icon}</Button></Tip>)}
          </div>
        </TipGroup>
        <span data-rest className="absolute right-8 bottom-8 size-4" />
      </div>
    </Scene>
  )
}
