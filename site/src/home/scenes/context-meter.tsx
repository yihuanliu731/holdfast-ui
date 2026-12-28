import * as React from "react"
import { ContextPanel } from "@/registry/base-nova/components/holdfast-ui/context-meter"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["See the level fall before you remove", "拿掉之前先看水退到哪"]

export default function ContextMeterScene() {
  const t = useT()
  const [gone, setGone] = React.useState<string[]>([])
  const [small, setSmall] = React.useState(false)
  const [round, setRound] = React.useState(0)
  const done = React.useRef<() => void>(undefined)
  const parts = [
    { id: "talk", label: t("Conversation", "对话"), tokens: small ? 14200 : 79400, compacts: true, fixed: true },
    { id: "files", label: t("Files", "文件"), tokens: 46100 },
    { id: "search", label: t("Search results", "搜索结果"), tokens: 31600 },
    { id: "tools", label: t("Tools", "工具"), tokens: 12800, fixed: true },
  ].filter((p) => !gone.includes(p.id))
  return (
    <Scene className="flex size-full items-center justify-center px-6" play={async (s) => {
      await s.hover("[data-remove=files]", {}, 1500)
      await s.hover("[data-remove=search]", {}, 1400)
      await s.press("[data-remove=search]")
      await s.wait(1300)
      await s.press("[data-compact]")
      await s.wait(1700)
      done.current?.()
      await s.wait(2000)
      setGone([]); setSmall(false); setRound((n) => n + 1)
      await s.wait(900)
    }}>
      <Round round={round}>
        <ContextPanel
          className="max-w-88"
          total={200000}
          compactAt={160000}
          parts={parts}
          onRemove={(id) => setGone((g) => [...g, id])}
          onCompact={() => new Promise<void>((ok) => { done.current = () => { setSmall(true); ok() } })}
        />
      </Round>
    </Scene>
  )
}
