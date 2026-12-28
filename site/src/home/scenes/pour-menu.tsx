import * as React from "react"
import { CopyIcon, MoreHorizontalIcon, PencilIcon, Share2Icon, Trash2Icon } from "lucide-react"
import { PourMenu } from "@/registry/base-nova/components/holdfast-ui/pour-menu"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["The menu pours out of its button", "菜单从按钮里倒出来"]

export default function PourMenuScene() {
  const t = useT()
  // The sheet has to stay on the stage, and must not take the page over.
  const box = React.useRef<HTMLDivElement>(null)
  const [way, setWay] = React.useState("standard")
  const ways = [
    { value: "standard", label: t("Standard", "标准快递"), detail: t("3 to 5 days, free", "3 到 5 天，免运费") },
    { value: "express", label: t("Express", "特快"), detail: t("Arrives tomorrow, ¥18", "明天到，18 元") },
    { value: "today", label: t("Same day", "当日达"), detail: t("Order before 11:00, ¥32", "11 点前下单，32 元") },
  ]
  const actions = [
    { id: "rename", label: t("Rename", "重命名"), icon: <PencilIcon /> },
    { id: "copy", label: t("Make a copy", "复制一份"), icon: <CopyIcon /> },
    { id: "share", label: t("Share", "分享"), icon: <Share2Icon /> },
    { id: "delete", label: t("Delete", "删除"), icon: <Trash2Icon />, danger: true },
  ]
  return (
    <Scene className="size-full" play={async (s) => {
      await s.press("[data-way]")
      await s.wait(1600)
      // An option is taken by a press that began on it: the pointer goes down there first.
      await s.hold("[role=option]:nth-of-type(2)", 90)
      await s.press("[role=option]:nth-of-type(2)")
      await s.wait(1400)
      await s.press("[data-more]")
      await s.wait(1700)
      await s.press("[role=menuitem]:nth-of-type(2)")
      await s.wait(1200)
      setWay("standard")
      await s.wait(500)
    }}>
      {/* The little pointer stays in front of the sheet. */}
      <div ref={box} className="relative flex size-full items-start justify-center gap-3 px-6 pt-12 [&_div:has(>[data-slot=pour-menu-content])]:z-0">
        <PourMenu data-way label={t("Delivery", "配送方式")} options={ways} value={way} onValueChange={setWay} container={box} modal={false} className="w-52" />
        <PourMenu data-more label={t("File actions", "文件操作")} icon={<MoreHorizontalIcon />} items={actions} align="end" container={box} modal={false} />
      </div>
    </Scene>
  )
}
