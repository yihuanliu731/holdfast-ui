import * as React from "react"
import { QuestionCard } from "@/registry/base-nova/components/holdfast-ui/question-card"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["Answered ones become a line", "答过的收成一行"]

export default function QuestionCardScene() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  return (
    <Scene className="flex size-full items-center justify-center px-4" play={async (s) => {
      await s.wait(600)
      await s.press("[data-choice]")
      await s.wait(1500)
      await s.press("[data-record]")
      await s.wait(900)
      await s.press("[data-choice]:nth-of-type(2)")
      await s.wait(1500)
      await s.press("[data-choice]:nth-of-type(2)")
      await s.wait(2600)
      setRound((n) => n + 1)
      await s.wait(900)
    }}>
      <Round round={round}>
        <QuestionCard
          className="max-w-92"
          onAnswer={() => {}}
          questions={[
            { id: "where", ask: t("Where should the report go?", "周报发到哪里？"), options: [{ value: "mail", label: t("Email", "邮件") }, { value: "chat", label: t("The team channel", "团队群") }, { value: "page", label: t("A page in the app", "应用里的一页") }] },
            { id: "when", ask: t("When does it run?", "什么时候跑？"), options: [{ value: "mon", label: t("Monday at 9:00", "周一 9:00") }, { value: "fri", label: t("Friday at 17:00", "周五 17:00") }] },
          ]}
        />
      </Round>
    </Scene>
  )
}
