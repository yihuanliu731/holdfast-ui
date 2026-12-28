import * as React from "react"
import { SlideConfirm } from "@/registry/base-nova/components/holdfast-ui/slide-confirm"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["Only the far end counts", "推到底才算数"]

export default function SlideConfirmScene() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  return (
    <Scene className="flex size-full flex-col items-center justify-center px-8" play={async (s) => {
      await s.drag("[data-knob]", { x: 120 }, 800, 100)
      await s.wait(900)
      await s.drag("[data-knob]", { x: 232 }, 1300, 350)
      await s.wait(3200)
      setRound((n) => n + 1)
      await s.wait(900)
    }}>
      <Round round={round}>
        <div className="flex w-full max-w-72 flex-col gap-6">
          <div className="flex flex-col items-center gap-1 text-center">
            <span className="text-muted-foreground">{t("Harbor Hotel, two nights", "海港旅店，两晚")}</span>
            <span className="text-3xl font-semibold tabular-nums">€268.50</span>
          </div>
          <SlideConfirm action={() => new Promise((done) => setTimeout(done, 1200))} labels={{ release: t("Let go to pay", "松手付款"), pending: t("Paying…", "正在付款…"), success: t("Paid", "已付款") }}>
            {t("Slide to pay", "滑动付款")}
          </SlideConfirm>
        </div>
      </Round>
    </Scene>
  )
}
