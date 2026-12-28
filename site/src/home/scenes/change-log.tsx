import * as React from "react"
import { ChangeLog, type Change } from "@/registry/base-nova/components/holdfast-ui/change-log"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["See what goes with it before you undo", "撤之前先看见连累谁"]

export default function ChangeLogScene() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  const at = (time: string) => `2026-12-24T${time}:00Z`
  const changes: Change[] = [
    { id: "mail", at: at("14:12"), by: t("Agent", "助手"), what: t("Sent the price letter", "发了调价邮件"), undo: "no", why: t("It has already arrived", "邮件已经送到"), needs: ["price"] },
    { id: "page", at: at("14:09"), by: t("Agent", "助手"), what: t("Price on the website", "官网上的价格"), from: "$29", to: "$34", needs: ["price"] },
    { id: "coupon", at: at("14:04"), by: t("Mira", "小米"), what: t("Coupon code", "优惠码"), to: "WINTER20" },
    { id: "price", at: at("14:02"), by: t("Agent", "助手"), what: t("Team plan", "团队版价格"), from: "$29", to: "$34" },
  ]
  return (
    <Scene className="flex size-full items-center justify-center px-6" play={async (s) => {
      await s.hover("[data-undo=page]", {}, 900)
      await s.hover("[data-undo=price]", {}, 1900)
      await s.press("[data-undo=price]")
      await s.wait(2600)
      setRound((n) => n + 1)
      await s.wait(900)
    }}>
      <Round round={round}>
        <ChangeLog className="max-w-96" timeZone="UTC" maxHeight={300} changes={changes} onUndo={() => new Promise((done) => setTimeout(done, 300))} />
      </Round>
    </Scene>
  )
}
