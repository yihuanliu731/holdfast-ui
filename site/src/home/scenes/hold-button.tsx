import * as React from "react"
import { Trash2Icon } from "lucide-react"
import { HoldButton } from "@/registry/base-nova/components/holdfast-ui/hold-button"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["Change your mind until it is full", "水没满之前都能反悔"]

export default function HoldButtonScene() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  return (
    <Scene className="flex size-full flex-col items-center justify-center px-8" play={async (s) => {
      await s.hold("[data-slot=hold-button]", 900)
      await s.wait(700)
      await s.hold("[data-slot=hold-button]", 1700)
      await s.wait(2600)
      setRound((n) => n + 1)
      await s.wait(900)
    }}>
      <Round round={round}>
        <div className="w-full max-w-72 rounded-xl bg-secondary p-1 shadow-md ring-1 ring-foreground/6 dark:bg-card">
          <div className="flex flex-col gap-1 rounded-lg bg-card p-4 shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/6">
            <span className="font-medium">{t("Delete Harbor?", "删除项目「海港」？")}</span>
            <span className="text-muted-foreground">{t("214 deployments and 3 domains go with it.", "214 次部署和 3 个域名会一起删除。")}</span>
          </div>
          <div className="p-2">
            <HoldButton className="w-full" icon={<Trash2Icon aria-hidden />} action={() => new Promise((done) => setTimeout(done, 1100))} labels={{ pending: t("Deleting…", "正在删除…"), success: t("Deleted", "已删除") }}>
              {t("Hold to delete", "按住删除")}
            </HoldButton>
          </div>
        </div>
      </Round>
    </Scene>
  )
}
