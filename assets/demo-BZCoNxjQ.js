const e=`import * as React from "react"
import { CopyIcon, DownloadIcon, FileTextIcon, FolderInputIcon, ImageIcon, ImagesIcon, PencilLineIcon, TagIcon, Trash2Icon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { Checkbox } from "@/registry/base-nova/ui/checkbox"
import { Dialog, DialogContent, DialogTitle } from "@/registry/base-nova/ui/dialog"
import { DataGrid, type DataGridColumn } from "@/registry/base-nova/components/holdfast-ui/data-grid"
import { SelectionBar, type SelectionAction, type SelectionBarProps } from "@/registry/base-nova/components/holdfast-ui/selection-bar"
import { createToast, ToastStack } from "@/registry/base-nova/components/holdfast-ui/toast-stack"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const later = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
const start = [
  ["harbour-front.jpg", "码头正面.jpg", "4.2 MB"], ["harbour-dusk.jpg", "码头黄昏.jpg", "3.8 MB"], ["Lease 2026.pdf", "租约 2026.pdf", "612 KB"], ["reef-shop-sign.jpg", "礁石商店招牌.jpg", "5.1 MB"],
  ["Opening hours.docx", "营业时间.docx", "38 KB"], ["ferry-timetable.pdf", "渡轮时刻表.pdf", "204 KB"], ["lighthouse.jpg", "灯塔.jpg", "2.9 MB"], ["Price list.xlsx", "价目表.xlsx", "57 KB"],
  ["storm-damage-1.jpg", "风暴损坏 1.jpg", "6.4 MB"], ["storm-damage-2.jpg", "风暴损坏 2.jpg", "6.0 MB"], ["Insurance letter.pdf", "保险公司来函.pdf", "188 KB"], ["Quay plan.pdf", "码头平面图.pdf", "1.7 MB"],
].map(([en, zh, size]) => ({ id: en!, en: en!, zh: zh!, size: size!, photo: en!.endsWith(".jpg") }))

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ most = 7, chosen = 3, fail = false, onLog, ...props }: { most?: number; chosen?: number; fail?: boolean; onLog?: (text: string) => void } & Partial<SelectionBarProps>) {
  const t = useT()
  const [files, setFiles] = React.useState(start)
  const [picked, setPicked] = React.useState(() => start.slice(0, chosen).map((f) => f.id))
  const broken = React.useRef(fail)
  const n = picked.length, all = files.filter((f) => picked.includes(f.id)), photos = n > 0 && all.every((f) => f.photo)
  const files_ = (n: number) => t(n === 1 ? "1 file" : \`\${n} files\`, \`\${n} 个文件\`)
  const actions: SelectionAction[] = [
    { id: "download", label: t("Download", "下载"), icon: <DownloadIcon />, doing: t("Packing", "正在打包"), done: t("Download started", "开始下载"), keep: true, onSelect: () => later(900) },
    { id: "move", label: t("Move", "移动"), icon: <FolderInputIcon />, doing: t("Moving", "正在移动"), done: t(\`\${files_(n)} moved\`, \`已移动 \${files_(n)}\`), onSelect: () => later(800) },
    ...(n === 1 ? [{ id: "rename", label: t("Rename", "重命名"), icon: <PencilLineIcon />, onSelect: () => onLog?.("rename") }] : []),
    ...(photos && n > 1 ? [{ id: "album", label: t("Make album", "做成相册"), icon: <ImagesIcon />, doing: t("Making the album", "正在制作"), done: t("Album made", "相册做好了"), onSelect: () => later(900) }] : []),
    {
      id: "delete", label: t("Delete", "删除"), icon: <Trash2Icon />, danger: true, confirm: t(\`Delete \${files_(n)}?\`, \`删除 \${files_(n)}？\`), doing: t(\`Deleting \${files_(n)}\`, \`正在删除 \${files_(n)}\`), done: t(\`\${files_(n)} deleted\`, \`已删除 \${files_(n)}\`),
      onSelect: async () => {
        onLog?.("delete")
        await later(900)
        if (broken.current) { broken.current = false; throw new Error("offline") }
        // Only what was deleted: somebody may have ticked more by now.
        setFiles((old) => old.filter((f) => !picked.includes(f.id)))
        setPicked((old) => old.filter((id) => !picked.includes(id)))
      },
    },
    { id: "tag", label: t("Tag", "加标签"), icon: <TagIcon />, tucked: true, onSelect: () => onLog?.("tag") },
    { id: "copy", label: t("Copy links", "复制链接"), icon: <CopyIcon />, tucked: true, keep: true, done: t("Links copied", "链接已复制"), onSelect: () => later(100) },
  ]
  return (
    <div className="w-full max-w-2xl rounded-xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-card">
      <div tabIndex={0} role="group" aria-label={t("Files", "文件")} className="h-88 overflow-y-auto rounded-lg bg-card shadow-sm ring-1 ring-foreground/6 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-foreground/5">
        <ul className="flex flex-col p-1">
          {files.map((file, i) => {
            const on = picked.includes(file.id), above = on && picked.includes(files[i - 1]?.id ?? ""), below = on && picked.includes(files[i + 1]?.id ?? ""), Icon = file.photo ? ImageIcon : FileTextIcon
            return (
              <li key={file.id}>
                <label className={cn("flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-3 text-sm transition-colors duration-120 pointer-coarse:min-h-11", on ? "bg-foreground/5" : "hover:bg-foreground/3", above && "rounded-t-none", below && "rounded-b-none")}>
                  <Checkbox checked={on} onCheckedChange={(next) => setPicked((old) => (next ? [...old, file.id] : old.filter((id) => id !== file.id)))} />
                  <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate">{t(file.en, file.zh)}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{file.size}</span>
                </label>
              </li>
            )
          })}
        </ul>
        <SelectionBar placement="list" count={n} actions={actions.slice(0, most)} onClear={() => setPicked([])} {...props} />
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  const [n, setN] = React.useState(1284906)
  const words = [t("Download everything as one archive", "全部打包成一个压缩文件下载"), t("Move", "移动"), "Donaudampfschifffahrtsgesellschaft", t("Tag", "加标签"), t("Share", "分享"), t("Export to a spreadsheet", "导出为表格"), t("Archive", "归档"), t("Delete", "删除")]
  return (
    <>
      <p className="text-sm text-muted-foreground">{t("The bar stands at the bottom of the window.", "操作条在窗口底部。")}</p>
      <SelectionBar count={n} onClear={() => setN(0)} actions={words.map((label, i) => ({ id: label, label, icon: <FolderInputIcon />, danger: i === 7, confirm: i === 7 ? t("Delete all 1,284,906 records of the harbour archive? Nobody can bring them back.", "删除港湾档案里的全部 1,284,906 条记录？删掉以后谁也找不回来。") : undefined, onSelect: () => later(800) }))} />
    </>
  )
}

/** A table whose rows are selected, with a bar at the bottom of the window and notifications beside it. */
const boats = ["Gannet", "Petrel", "Fulmar", "Curlew"].map((name, i) => ({ name, berth: i + 3 }))
const boatColumns: DataGridColumn<(typeof boats)[number]>[] = [{ accessor: "name", header: "Name", width: 160 }, { accessor: "berth", header: "Berth", width: 120 }]
function Table() {
  const [selected, setSelected] = React.useState<string[]>([])
  const [toast] = React.useState(createToast)
  const [log, setLog] = React.useState<string[]>([])
  return (
    <>
      <Button variant="outline" onClick={() => toast({ title: "Gannet moved", action: { label: "Undo", onClick: () => setLog((l) => [...l, "undone"]) } })}>Notify</Button>
      <DataGrid className="max-w-md" label="Boats" rows={boats} columns={boatColumns} rowKey={(boat) => boat.name} selectable selected={selected} onSelectedChange={setSelected} />
      <SelectionBar count={selected.length} onClear={() => setSelected([])} actions={[{ id: "move", label: "Move", onSelect: () => {} }]} />
      <output data-testid="selected">{selected.join(",")}</output>
      <output data-testid="log">{log.join(",")}</output>
      <ToastStack toast={toast} align="start" />
    </>
  )
}

/** A short list with a bar of its own. */
function Names({ label, names, actions = [], onSay }: { label: string; names: string[]; actions?: SelectionAction[]; onSay?: (text: string) => void }) {
  const [picked, setPicked] = React.useState<string[]>([])
  return (
    <section aria-label={label} className="relative w-full max-w-xs pb-16">
      <ul>
        {names.map((name) => (
          <li key={name}><label className="flex min-h-10 items-center gap-3 px-3 text-sm pointer-coarse:min-h-11"><Checkbox checked={picked.includes(name)} onCheckedChange={(on) => setPicked((old) => (on ? [...old, name] : old.filter((one) => one !== name)))} />{name}</label></li>
        ))}
      </ul>
      <SelectionBar className="absolute" count={picked.length} actions={actions} onClear={() => { onSay?.(\`\${label} cleared\`); setPicked([]) }} />
    </section>
  )
}

function Two() {
  const [log, setLog] = React.useState<string[]>([])
  const say = (text: string) => setLog((l) => [...l, text])
  return (
    <div className="flex w-full flex-col gap-4">
      <Names label="Crew" names={["Ada", "Bruno"]} onSay={say} actions={[{ id: "write", label: "Write", keep: true, done: "Written", onSelect: () => ({ then: (done: () => void) => { say("sent"); setTimeout(done, 100) } }) }]} />
      <Names label="Guests" names={["Chen", "Dana"]} onSay={say} actions={[{ id: "call", label: "Call", onSelect: () => { say("called"); throw new Error("no line") } }]} />
      <output data-testid="log">{log.join(",")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <Playground chosen={0} />,
  one: () => {
    const [log, setLog] = React.useState<string[]>([])
    return (
      <>
        <Playground chosen={0} onLog={(text) => setLog((l) => [...l, text])} />
        <output data-testid="log">{log.join(",")}</output>
      </>
    )
  },
  broken: () => <Playground fail />,
  table: () => <Table />,
  two: () => <Two />,
  dialog: () => {
    const [open, setOpen] = React.useState(true)
    return <Dialog open={open} onOpenChange={setOpen}><DialogContent showCloseButton={false}><DialogTitle>Who comes along</DialogTitle><Names label="Crew" names={["Ada", "Bruno"]} actions={[{ id: "write", label: "Write", onSelect: () => {} }]} /></DialogContent></Dialog>
  },
}
`;export{e as default};
