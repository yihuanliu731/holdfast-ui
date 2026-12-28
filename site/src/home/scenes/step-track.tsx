import * as React from "react"
import { StepTrack } from "@/registry/base-nova/components/holdfast-ui/step-track"
import { Button } from "@/components/ui/button"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Colour runs on to the next step", "颜色顺着线流到下一步"]

export default function StepTrackScene() {
  const t = useT()
  const [at, setAt] = React.useState(1)
  const [part, setPart] = React.useState(0.33)
  const ids = ["account", "papers", "review", "ready"]
  return (
    <Scene className="flex size-full items-center justify-center" play={async (s) => {
      await s.wait(300)
      setPart(0.67); await s.wait(800)
      setPart(1); await s.wait(800)
      await s.press("[data-next]"); await s.wait(1300)
      await s.press("[data-next]"); await s.wait(1300)
      await s.press("[data-next]"); await s.wait(1500)
      setPart(0.33)
      await s.press("ol > li:nth-child(1) button"); await s.wait(1700)
      await s.press("[data-next]"); await s.wait(900)
    }}>
      <div className="flex w-64 flex-col gap-5">
        <StepTrack
          orientation="vertical"
          current={ids[at] ?? null}
          onStepSelect={(id) => setAt(ids.indexOf(id))}
          steps={[
            { id: "account", title: t("Account", "账号"), description: "ada@kelp.example" },
            { id: "papers", title: t("Papers", "上传材料"), description: t(`${Math.round(part * 3)} of 3 uploaded`, `已传 ${Math.round(part * 3)} 份，共 3 份`), progress: part },
            { id: "review", title: t("Review", "审核"), description: t("Takes about a day", "大约一天") },
            { id: "ready", title: t("Ready", "开通"), description: t("Invite your team", "邀请同事加入") },
          ]}
        />
        <Button data-next size="lg" className="w-full" onClick={() => setAt((n) => Math.min(n + 1, 4))}>{at < 3 ? t("Next", "下一步") : t("Finish", "完成")}</Button>
      </div>
    </Scene>
  )
}
