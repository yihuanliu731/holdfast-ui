import * as React from "react"
import { Button } from "@/components/ui/button"
import { UsageMeter } from "@/registry/base-nova/components/holdfast-ui/usage-meter"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["What is over breaks out of the frame", "超额的部分会顶出边框"]

export default function UsageMeterScene() {
  const t = useT()
  const [videos, setVideos] = React.useState(24.6)
  const box = React.useRef<HTMLDivElement>(null)
  return (
    <Scene className="flex size-full items-center justify-center px-6" play={async (s) => {
      await s.hover("[role=meter]", { x: -150 }, 1700)
      await s.wait(500)
      await s.hover("[role=meter]", { x: 30 }, 500)
      await s.wait(500)
      box.current?.querySelector("[role=meter]")?.dispatchEvent(new PointerEvent("pointerout", { bubbles: true }))
      await s.wait(300)
      setVideos(42.2)
      await s.wait(1500)
      setVideos(64.2)
      await s.wait(1500)
      await s.press("[data-more]")
      setVideos(24.6)
      await s.wait(1100)
    }}>
      <div ref={box} className="w-full max-w-88">
        <UsageMeter
          label={t("Storage", "存储空间")}
          limit={100}
          unit=" GB"
          parts={[
            { key: "photos", label: t("Photos", "照片"), value: 31.2 },
            { key: "videos", label: t("Videos", "视频"), value: videos },
            { key: "files", label: t("Documents", "文档"), value: 11.4 },
            { key: "trash", label: t("Trash", "回收站"), value: 5.2 },
          ]}
          action={<Button data-more size="sm" variant={videos > 60 ? "default" : "outline"}>{t("Clean up", "清理")}</Button>}
        />
      </div>
    </Scene>
  )
}
