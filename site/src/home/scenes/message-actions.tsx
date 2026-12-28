import * as React from "react"
import { MessageActions, VersionText } from "@/registry/base-nova/components/holdfast-ui/message-actions"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["See what the rewrite changed", "重写改了哪里，一眼看见"]

export default function MessageActionsScene() {
  const t = useT()
  const versions = [
    t("2.4 adds shared workspaces, makes sync twice as fast and fixes the export bug on Windows.", "2.4 版增加了共享工作区，同步快了一倍，并修好了 Windows 上的导出问题。"),
    t("2.4 lets the whole team work in one place, cuts sync from 9 seconds to 4 and fixes CSV export on Windows.", "2.4 版让整个团队在一处干活，同步从 9 秒降到 4 秒，并修好了 Windows 上的 CSV 导出。"),
  ]
  const [at, setAt] = React.useState(0)
  return (
    <Scene className="flex size-full items-center justify-center px-8" play={async (s) => {
      await s.hover("[data-slot=message-actions] [role=group] button:last-of-type", {}, 1100)
      await s.press("[data-slot=message-actions] [role=group] button:last-of-type")
      await s.wait(2200)
      await s.hover("[data-slot=message-actions] [role=group] button:first-of-type", {}, 1000)
      await s.press("[data-slot=message-actions] [role=group] button:first-of-type")
      await s.wait(2000)
    }}>
      <div className="flex w-full max-w-90 flex-col gap-3">
        <p className="max-w-[85%] self-end rounded-2xl rounded-ee-md bg-muted px-3 py-2 leading-6">{t("What is new in 2.4?", "2.4 版有什么新东西？")}</p>
        {/* As tall as the longer version, so the bar does not move under the pointer. */}
        <div className="flex min-h-24 flex-col justify-end"><VersionText versions={versions} version={at} /></div>
        <MessageActions versions={versions} version={at} onVersionChange={setAt} onRate={() => {}} onRegenerate={() => {}} />
      </div>
    </Scene>
  )
}
