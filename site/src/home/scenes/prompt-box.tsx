import * as React from "react"
import { ListChecksIcon, LanguagesIcon, SearchIcon } from "lucide-react"
import { cn } from "cn"
import { PromptBox, type PromptMessage } from "@/registry/base-nova/components/holdfast-ui/prompt-box"
import { motion } from "@/registry/base-nova/lib/holdfast-ui/motion"
import { useDrag } from "@/registry/base-nova/lib/holdfast-ui/use-drag"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Your words leave upwards", "写好的话往上送出去"]

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** A small chart in the page's own colours, as a file that can be dropped. */
function chartFile(name: string) {
  const look = getComputedStyle(document.documentElement), colour = (key: string) => look.getPropertyValue(key).trim()
  return new File([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${colour("--card")}"/><path d="M0 31 9 24 17 27 27 13 40 17V40H0Z" fill="${colour("--chart-1")}" fill-opacity=".22"/><path d="M0 31 9 24 17 27 27 13 40 17" fill="none" stroke="${colour("--chart-1")}" stroke-width="2.5"/></svg>`], name, { type: "image/svg+xml" })
}

export default function PromptBoxScene() {
  const t = useT()
  const box = React.useRef<HTMLDivElement>(null), tile = React.useRef<HTMLDivElement>(null)
  const [thread, setThread] = React.useState<{ mine: string; answer?: string } | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [taken, setTaken] = React.useState(false)
  const name = t("returns.svg", "退货趋势.svg")
  const field = () => box.current!.querySelector("textarea")!
  // The stage is inert, so nothing in it can be typed into. This is what typing would have sent.
  const write = (text: string) => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(field(), text)
    field().setSelectionRange(text.length, text.length)
    field().dispatchEvent(new Event("input", { bubbles: true }))
  }
  const carry = (type: "dragover" | "drop") => {
    const data = new DataTransfer()
    data.items.add(chartFile(name))
    field().dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data }))
  }
  const drag = useDrag({
    onMove: ({ dx, dy }) => { tile.current!.style.translate = `${dx}px ${dy}px`; if (dy > 90) carry("dragover") },
    onEnd: ({ dy }, cancelled) => { tile.current!.style.translate = ""; if (cancelled || dy < 90) return; carry("drop"); setTaken(true) },
  })
  const send = async ({ text }: PromptMessage) => { setThread({ mine: text }); setBusy(true) }
  return (
    <Scene className="flex size-full flex-col justify-end gap-4 p-5" play={async (s) => {
      await s.drag("[data-tile]", { x: -120, y: 178 }, 900, 260)
      await s.wait(900)
      await s.type("", "/", write)
      await s.wait(500)
      await s.type("/", t("s", "总"), write)
      await s.wait(420)
      field().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }))
      await s.wait(350)
      await s.type(t("/summarize ", "/总结 "), t("this chart in one line", "这张图，一句话就行"), write)
      await s.wait(300)
      await s.press("[data-slot=prompt-box] [data-send]")
      await s.wait(2100)
      setThread((now) => now && { ...now, answer: t("Returns doubled in three weeks, and dipped a little in the last one.", "三周里退货翻了一倍，最近一周略有回落。") })
      setBusy(false)
      await s.wait(2600)
      setThread(null)
      setTaken(false)
      await s.wait(700)
    }}>
      <div ref={tile} data-tile {...drag} className={cn("absolute top-5 right-10 z-10 flex rotate-3 flex-col items-center gap-1.5 rounded-lg bg-card p-2 pb-1.5 shadow-lg ring-1 ring-foreground/8 transition-[opacity,scale] duration-300 ease-hf-spring", taken && "scale-75 opacity-0 duration-0")}>
        <svg viewBox="0 0 40 40" className="size-16 rounded-md ring-1 ring-foreground/8"><path d="M0 31 9 24 17 27 27 13 40 17V40H0Z" className="fill-chart-1/22" /><path d="M0 31 9 24 17 27 27 13 40 17" className="fill-none stroke-chart-1" strokeWidth={2.5} /></svg>
        <span className="text-xs text-muted-foreground">{name}</span>
      </div>
      <p className="max-w-3/5">{t("Drag the chart over here and I will have a look.", "把图拖过来，我帮你看。")}</p>
      {thread && (
        <div className="flex flex-col gap-4">
          <p className="ml-auto max-w-4/5 animate-hf-rise rounded-xl bg-card px-3 py-2 shadow-sm ring-1 ring-foreground/6">{thread.mine}</p>
          <p key={String(!!thread.answer)} className="max-w-9/10 animate-hf-rise [animation-delay:200ms]">{thread.answer ?? <span className={`inline-block text-muted-foreground ${motion.shimmer}`}>{t("Looking at the chart", "正在看图")}</span>}</p>
        </div>
      )}
      <div ref={box}>
        <PromptBox
          busy={busy}
          onSend={send}
          onUpload={async (_, report) => { for (let share = 0; share < 1; share += 0.1) { report(share); await wait(70) } }}
          commands={[
            { value: t("summarize", "总结"), hint: t("The main points", "说清要点"), icon: <ListChecksIcon className="size-4" /> },
            { value: t("translate", "翻译"), hint: t("Another language", "换一种语言"), icon: <LanguagesIcon className="size-4" /> },
            { value: t("search", "查资料"), hint: t("With sources", "附上来源"), icon: <SearchIcon className="size-4" /> },
          ]}
          models={[{ value: "a", label: t("Balanced", "均衡") }]}
        />
      </div>
    </Scene>
  )
}
