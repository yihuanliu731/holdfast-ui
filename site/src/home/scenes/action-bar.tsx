import * as React from "react"
import { FolderInputIcon, GripVerticalIcon, PlusIcon, Share2Icon, Trash2Icon, UploadIcon } from "lucide-react"
import { ActionBar } from "@/registry/base-nova/components/holdfast-ui/action-bar"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Short of room, it tidies itself", "地方不够，自己收拾"]

const FULL = 0.94

export default function ActionBarScene() {
  const t = useT()
  const [width, setWidth] = React.useState(FULL)
  const stage = React.useRef<HTMLDivElement>(null)
  return (
    <Scene className="size-full" play={async (s) => {
      const room = stage.current!.offsetWidth
      await s.drag("[data-grip]", { x: -room * 0.44 }, 2600, 500)
      await s.wait(500)
      await s.drag("[data-grip]", { x: room * 0.44 }, 2200, 200)
      setWidth(FULL)
      await s.wait(1300)
    }}>
      <div ref={stage} className="flex size-full items-center ps-3">
        <div className="relative flex min-w-0 flex-col gap-2 rounded-2xl bg-card p-2 shadow-md ring-1 ring-foreground/8" style={{ width: `${width * 100}%` }}>
          <ActionBar
            label={t("Folder", "文件夹")}
            groups={[
              { id: "add", items: [{ id: "up", label: t("Upload", "上传"), icon: <UploadIcon />, onSelect: () => {} }, { id: "share", label: t("Share", "共享"), icon: <Share2Icon />, onSelect: () => {} }, { id: "move", label: t("Move", "移动"), icon: <FolderInputIcon />, onSelect: () => {} }, { id: "bin", label: t("Delete", "删除"), icon: <Trash2Icon />, danger: true, onSelect: () => {} }] },
            ]}
            primary={{ label: t("New", "新建"), icon: <PlusIcon />, onSelect: () => {} }}
          />
          <div className="flex flex-col gap-2.5 px-3 pt-2 pb-3">
            {["w-3/4", "w-1/2", "w-2/3", "w-2/5"].map((long) => <span key={long} className={`h-2 rounded-full bg-foreground/7 ${long}`} />)}
          </div>
          <span
            data-grip
            className="absolute inset-y-0 -end-5 grid w-5 cursor-ew-resize place-items-center text-muted-foreground"
            onPointerDown={() => {}}
            onPointerMove={(event) => {
              if (!event.buttons) return
              const home = stage.current!.getBoundingClientRect()
              setWidth(Math.min(Math.max((event.clientX - home.left - 24) / (home.width - 12), 0.4), FULL))
            }}
          >
            <GripVerticalIcon aria-hidden className="size-4" />
          </span>
        </div>
      </div>
    </Scene>
  )
}
