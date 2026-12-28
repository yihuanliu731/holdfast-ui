import * as React from "react"
import { DownloadIcon, FileTextIcon, ImageIcon, ImagesIcon, Trash2Icon } from "lucide-react"
import { cn } from "cn"
import { SelectionBar } from "@/registry/base-nova/components/holdfast-ui/selection-bar"
import { useFlow } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { Checkbox } from "@/components/ui/checkbox"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Asks once more before deleting", "删除前在原地再问一句"]

const all = [["quay-dusk.jpg", "码头黄昏.jpg", "3.8 MB"], ["lighthouse.jpg", "灯塔.jpg", "2.9 MB"], ["reef-shop.jpg", "礁石商店.jpg", "5.1 MB"], ["Lease 2026.pdf", "租约 2026.pdf", "612 KB"], ["ferry-times.pdf", "渡轮时刻表.pdf", "204 KB"], ["Price list.pdf", "价目表.pdf", "57 KB"], ["storm.jpg", "风暴.jpg", "6.4 MB"]] as const
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

export default function SelectionBarScene() {
  const t = useT()
  const list = React.useRef<HTMLUListElement>(null)
  const [files, setFiles] = React.useState<readonly string[]>(all.map(([id]) => id))
  const [picked, setPicked] = React.useState<string[]>([])
  useFlow(list)
  const n = picked.length, photos = n > 1 && picked.every((id) => id.endsWith(".jpg"))
  const some = t(n === 1 ? "1 file" : `${n} files`, `${n} 个文件`)
  return (
    <Scene className="flex size-full justify-center px-3 pt-4" play={async (s) => {
      await s.press("li:nth-child(1) [data-slot=checkbox]"); await s.wait(700)
      await s.press("li:nth-child(2) [data-slot=checkbox]"); await s.wait(750)
      await s.press("li:nth-child(3) [data-slot=checkbox]"); await s.wait(550)
      await s.press("li:nth-child(4) [data-slot=checkbox]"); await s.wait(900)
      await s.press("[data-slot=selection-bar] [data-flow=delete] button"); await s.wait(900)
      await s.press("[data-slot=selection-bar] [role=toolbar] button:nth-of-type(2)"); await s.wait(3300)
      setFiles(all.map(([id]) => id)); await s.wait(1100)
    }}>
      <ul ref={list} className="relative flex h-max w-full max-w-88 flex-col rounded-lg bg-card p-1 shadow-sm ring-1 ring-foreground/6">
        {all.filter(([id]) => files.includes(id)).map(([id, zh, size], i, shown) => {
          const on = picked.includes(id), above = on && picked.includes(shown[i - 1]?.[0] ?? ""), below = on && picked.includes(shown[i + 1]?.[0] ?? ""), Icon = id.endsWith(".jpg") ? ImageIcon : FileTextIcon
          return (
            <li key={id} data-flow={id} className={cn("flex h-10 items-center gap-3 rounded-md px-3 transition-colors duration-150 motion-reduce:transition-none", on && "bg-foreground/5", above && "rounded-t-none", below && "rounded-b-none")}>
              <Checkbox checked={on} aria-label={id} onCheckedChange={(next) => setPicked((old) => (next ? [...old, id] : old.filter((one) => one !== id)))} />
              <Icon className="size-4 text-muted-foreground" />
              <span className="flex-1 truncate">{t(id, zh)}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{size}</span>
            </li>
          )
        })}
      </ul>
      <SelectionBar
        className="absolute z-0"
        count={n}
        onClear={() => setPicked([])}
        actions={[
          { id: "get", label: t("Download", "下载"), icon: <DownloadIcon />, onSelect: () => {} },
          ...(photos ? [{ id: "album", label: t("Album", "做相册"), icon: <ImagesIcon />, onSelect: () => {} }] : []),
          {
            id: "delete", label: t("Delete", "删除"), icon: <Trash2Icon />, danger: true, confirm: t(`Delete ${some}?`, `删除 ${some}？`), doing: t(`Deleting ${some}`, `正在删除 ${some}`), done: t(`${some} deleted`, `已删除 ${some}`),
            onSelect: () => pause(1100).then(() => setFiles((old) => old.filter((id) => !picked.includes(id)))),
          },
        ]}
      />
    </Scene>
  )
}
