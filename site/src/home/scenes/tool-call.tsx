import * as React from "react"
import { DatabaseIcon, FileTextIcon, SearchIcon } from "lucide-react"
import { ToolCalls, type ToolCall } from "@/registry/base-nova/components/holdfast-ui/tool-call"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["Every call on one time scale", "每次调用同一把时间尺"]

type Step = [id: string, at: number, takes: number]
const steps: Step[] = [["search", 0, 1500], ["orders", 250, 3000], ["sheet", 1600, 900]]

export default function ToolCallScene() {
  const t = useT()
  const words = {
    search: { tool: "web_search", icon: <SearchIcon />, now: t("Searching courier rates", "正在查快递价格"), past: t("Searched courier rates", "查了快递价格") },
    orders: { tool: "orders.query", icon: <DatabaseIcon />, now: t("Reading last month's orders", "正在读上月订单"), past: t("Read last month's orders", "读了上月订单") },
    sheet: { tool: "sheet.read", icon: <FileTextIcon />, now: t("Opening the price sheet", "正在打开价目表"), past: t("Opened the price sheet", "打开了价目表") },
  }
  const done = ([id, at, takes]: Step): ToolCall => {
    const w = words[id as keyof typeof words]
    return { id, tool: w.tool, icon: w.icon, summary: w.past, startedAt: at, endedAt: at + takes, state: "done" }
  }
  const [calls, setCalls] = React.useState<ToolCall[]>(() => steps.map(done))
  const [round, setRound] = React.useState(0)
  const [open, setOpen] = React.useState(true)
  return (
    <Scene className="grid size-full place-items-center px-5" play={async (s) => {
      await s.wait(900)
      setRound((n) => n + 1)
      setCalls([])
      setOpen(true)
      const start = Date.now()
      const events = steps.flatMap((step) => [{ at: step[1], step, end: false }, { at: step[1] + step[2], step, end: true }]).sort((a, b) => a.at - b.at)
      for (const { at, step, end } of events) {
        await s.wait(Math.max(0, start + at - Date.now()))
        const w = words[step[0] as keyof typeof words]
        setCalls((all) => (end ? all.map((c): ToolCall => (c.id === step[0] ? { ...c, state: "done", summary: w.past, endedAt: Date.now() } : c)) : [...all, { id: step[0], tool: w.tool, icon: w.icon, summary: w.now, startedAt: Date.now(), state: "running" }]))
      }
      // All done: the rows fold into one line, and their bars come down onto it.
      await s.wait(1100)
      setOpen(false)
      await s.wait(2200)
      await s.point("[data-slot=tool-calls] > button")
      setOpen(true)
      await s.wait(2200)
    }}>
      <div className="w-full max-w-md">
        <Round round={round}>
          <ToolCalls calls={calls} open={open} />
        </Round>
      </div>
    </Scene>
  )
}
