import * as React from "react"
import { GhostText } from "@/registry/base-nova/components/holdfast-ui/ghost-text"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["Tab, and the grey turns solid", "按 Tab，灰字变实"]

export default function GhostTextScene() {
  const t = useT()
  const [text, setText] = React.useState("")
  const [round, setRound] = React.useState(0)
  const start = t("Thanks for waiting. ", "感谢您的耐心等待。")
  const rest = t("Your replacement left our warehouse this morning and should reach you by Friday.", "换的新件今天早上已经从仓库发出，预计周五之前送到。")
  return (
    <Scene className="grid size-full place-items-center px-6" play={async (s) => {
      setText("")
      setRound((n) => n + 1)
      await s.wait(500)
      // The stage takes no focus, so the field is told that somebody is in it.
      document.querySelector("[data-film=ghost] textarea")?.dispatchEvent(new FocusEvent("focusin", { bubbles: true }))
      await s.type("", start, setText)
      await s.wait(1700)
      await s.press("[data-film=ghost] button")
      await s.wait(2600)
    }}>
      <div data-film="ghost" className="w-full max-w-90">
        <Round round={round}>
          <GhostText label={t("Reply", "回复")} value={text} onValueChange={setText} suggest={(now) => (now === start ? rest : null)} rows={4} />
        </Round>
      </div>
    </Scene>
  )
}
