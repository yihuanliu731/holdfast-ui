import * as React from "react"
import { cn } from "cn"
import { AnswerStream, type AnswerStatus } from "@/registry/base-nova/components/holdfast-ui/answer-stream"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Gusts of text become a steady flow", "一阵一阵的字变成匀速"]

const BARS = 44

/** What the model hands over, and what the reader sees of it, ten times a second. */
function Traces({ of, given, whole, on }: { of: React.RefObject<HTMLDivElement | null>; given: number; whole: number; on: boolean }) {
  const t = useT()
  const rows = React.useRef<HTMLDivElement>(null), latest = React.useRef(given)
  React.useLayoutEffect(() => { latest.current = given })
  React.useLayoutEffect(() => {
    const seen = () => of.current?.querySelector("[data-content]")?.textContent?.length ?? 0
    let before = [latest.current, seen()]
    const timer = setInterval(() => {
      const now = [latest.current, seen()]
      rows.current!.querySelectorAll<HTMLElement>("[data-row]").forEach((row, i) => {
        const bar = row.firstElementChild as HTMLElement
        bar.style.scale = `1 ${Math.min(Math.max((now[i] - before[i]) / (whole * (i ? 0.055 : 0.2)), 0.07), 1)}`
        row.append(bar)
      })
      before = now
    }, 100)
    return () => clearInterval(timer)
  }, [of, whole])
  return (
    <div ref={rows} className={cn("absolute inset-x-5 bottom-4 grid grid-cols-[auto_1fr] items-end gap-x-3 gap-y-2 text-xs text-muted-foreground transition-opacity duration-300", !on && "opacity-0")}>
      {[t("The model sends", "模型给的"), t("You see", "你看到的")].map((name, i) => (
        <React.Fragment key={i}>
          <span className="leading-none">{name}</span>
          <span data-row className="flex h-5 items-end gap-0.5">{Array.from({ length: BARS }, (_, n) => <span key={n} className={cn("h-full flex-1 origin-bottom rounded-sm", i ? "bg-foreground/75" : "bg-foreground/30")} style={{ scale: "1 0.07" }} />)}</span>
        </React.Fragment>
      ))}
    </div>
  )
}

export default function AnswerStreamScene() {
  const t = useT()
  const box = React.useRef<HTMLDivElement>(null)
  const [state, setState] = React.useState<{ status: AnswerStatus; text: string; thoughts: number }>({ status: "thinking", text: "", thoughts: 1 })
  const thoughts = [t("Reading both offers", "先看两份报价"), t("Page 4 mentions a surcharge", "第 4 页提到附加费")]
  const answer = t(
    "**North Shore is the better offer**, as long as you stay below 400 parcels a month. Above that comes a surcharge [1].\n\n1. Sign for three months, for `300` parcels.\n2. A new surcharge has to be announced 30 days ahead [2].",
    "**北岸物流更划算**，前提是每月不超过 400 单，超过以后，每单要加收 0.9 元附加费 [1]。\n\n1. 先签三个月，单量写 `300`，不写上限。\n2. 附加费变动，要提前 30 天通知 [2]。"
  )
  return (
    <Scene className="size-full p-5 pt-6" play={async (s) => {
      setState({ status: "thinking", text: "", thoughts: 1 })
      await s.wait(1100)
      setState((old) => ({ ...old, thoughts: 2 }))
      await s.wait(1200)
      const share = answer.length / 100
      for (const [upTo, pause] of [[16, 900], [24, 150], [46, 1100], [52, 180], [78, 1000], [88, 120], [100, 0]]) {
        setState((old) => ({ ...old, status: "writing", text: answer.slice(0, Math.round(upTo * share)) }))
        await s.wait(pause)
      }
      setState((old) => ({ ...old, status: "done" }))
      await s.wait(2200)
      await s.hover("[data-cite='1']", {}, 900)
      await s.hover("[data-cite='2']", {}, 1300)
      box.current?.querySelector("[data-cite='2']")?.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, pointerType: "mouse" }))
      await s.wait(900)
    }}>
      <div ref={box}>
        <AnswerStream
          status={state.status}
          text={state.text}
          thinking={thoughts.slice(0, state.thoughts).join("\n")}
          maxHeight={312}
          sources={[
            { title: t("Offer from North Shore", "北岸物流报价单"), url: "https://north.example.com/offer", quote: t("$0.74 per parcel up to 400 parcels a month.", "单月 400 单以内，每单 7.4 元。") },
            { title: t("Terms, page 4", "附加费说明，第 4 页"), url: "https://north.example.com/terms", quote: t("Surcharges can change at any time.", "附加费标准可随时调整，恕不另行通知。") },
          ]}
          onRewrite={() => {}}
          onRate={() => {}}
        />
      </div>
      <Traces of={box} given={state.text.length} whole={answer.length} on={state.status !== "done"} />
    </Scene>
  )
}
