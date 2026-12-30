const n=`import * as React from "react"
import { AlignLeftIcon, ArchiveIcon, BoldIcon, CopyIcon, DownloadIcon, FileTextIcon, FolderInputIcon, FolderPlusIcon, GripVerticalIcon, HistoryIcon, ImageIcon, ItalicIcon, LayoutGridIcon, LinkIcon, ListIcon, LockIcon, PencilIcon, PlusIcon, PrinterIcon, Share2Icon, StarIcon, TagIcon, Trash2Icon, UnderlineIcon, UploadIcon } from "lucide-react"

import { ActionBar, type ActionBarGroup } from "@/registry/base-nova/components/holdfast-ui/action-bar"
import { AdaptiveDialog } from "@/registry/base-nova/components/holdfast-ui/adaptive-dialog"
import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** What can be done in a folder. \`log\` hears of everything. */
function useFolder(log: (id: string) => unknown = () => {}) {
  const t = useT()
  const [grid, setGrid] = React.useState(false)
  const groups: ActionBarGroup[] = [
    {
      id: "make", label: t("Add", "添加"), items: [
        { id: "upload", label: t("Upload", "上传"), icon: <UploadIcon />, shortcut: "⌘U", onSelect: () => log("upload") },
        { id: "folder", label: t("New folder", "新建文件夹"), icon: <FolderPlusIcon />, onSelect: () => log("folder") },
      ],
    },
    {
      id: "with", label: t("This folder", "这个文件夹"), items: [
        { id: "share", label: t("Share", "共享"), icon: <Share2Icon />, onSelect: () => log("share") },
        { id: "move", label: t("Move", "移动"), icon: <FolderInputIcon />, onSelect: () => log("move") },
        { id: "get", label: t("Download", "下载"), icon: <DownloadIcon />, shortcut: "⌘S", onSelect: () => log("get") },
        { id: "delete", label: t("Delete", "删除"), icon: <Trash2Icon />, danger: true, onSelect: () => log("delete") },
      ],
    },
    {
      id: "view", label: t("View", "显示方式"), items: [
        { id: "list", label: t("As a list", "列表"), icon: <ListIcon />, iconOnly: true, pressed: !grid, onSelect: () => { setGrid(false); log("list") } },
        { id: "grid", label: t("As pictures", "大图"), icon: <LayoutGridIcon />, iconOnly: true, pressed: grid, onSelect: () => { setGrid(true); log("grid") } },
      ],
    },
  ]
  return { groups, grid }
}

const files = [["lighthouse.jpg", "灯塔.jpg", "2.9 MB"], ["Lease 2026.pdf", "租约 2026.pdf", "612 KB"], ["quay-dusk.jpg", "码头黄昏.jpg", "3.8 MB"], ["ferry-times.pdf", "渡轮时刻表.pdf", "204 KB"]] as const

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ width = 640, primary = true, onValue }: { width?: number; primary?: boolean; /** The page around it has a slider for the width as well. */ onValue?: (prop: string, value: number) => void }) {
  const t = useT()
  const { groups, grid } = useFolder(async (id) => {
    if (id !== "share" && id !== "get") return
    await pause(1100)
    if (id === "get") throw new Error(t("The connection was lost after 1.2 of 7.5 MB.", "下载到 1.2 MB（共 7.5 MB）时网络断了。"))
  })
  const [own, setOwn] = React.useState({ width, now: width })
  // The page's own slider goes in steps of 10. Its answer to the hand is no reason to jump from under it.
  if (own.width !== width) setOwn({ width, now: Math.abs(width - own.now) < 10 ? own.now : width })
  const panel = React.useRef<HTMLDivElement>(null)
  const set = (to: number) => {
    const room = panel.current!.parentElement!.clientWidth - 20, now = Math.round(Math.max(Math.min(to, 900, room), 200))
    setOwn({ width, now })
    const next = Math.round(now / 10) * 10
    if (next !== width) onValue?.("width", next)
  }
  return (
    <div className="flex w-full items-center">
      <div ref={panel} className="flex min-w-0 flex-col gap-3 rounded-2xl bg-card p-3 shadow-md ring-1 ring-foreground/8" style={{ width: own.now }}>
        <ActionBar label={t("Folder", "文件夹")} groups={groups} primary={primary ? { label: t("New document", "新建文档"), icon: <PlusIcon />, onSelect: () => pause(700) } : undefined} />
        <ul className={grid ? "grid grid-cols-2 gap-2 p-1" : "flex flex-col px-1"}>
          {files.map(([en, zh, size]) => {
            const Icon = en.endsWith(".jpg") ? ImageIcon : FileTextIcon
            return (
              <li key={en} className={grid ? "flex h-20 flex-col justify-between rounded-lg bg-secondary p-3 text-sm" : "flex h-10 items-center gap-3 border-b border-foreground/6 px-2 text-sm last:border-0"}>
                <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{t(en, zh)}</span>
                {!grid && <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{size}</span>}
              </li>
            )
          })}
        </ul>
      </div>
      <Button
        variant="ghost"
        role="slider"
        aria-label={t("Width of the panel", "面板的宽度")}
        aria-valuemin={200}
        aria-valuemax={900}
        aria-valuenow={own.now}
        className="h-16 w-5 shrink-0 cursor-ew-resize touch-none px-0 text-muted-foreground hover:bg-transparent pointer-coarse:w-11"
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) set(event.clientX - panel.current!.getBoundingClientRect().left - 10) }}
        onLostPointerCapture={() => set(Math.round(own.now / 10) * 10)}
        onKeyDown={(event) => { const by = { ArrowLeft: -20, ArrowRight: 20 }[event.key]; if (by) { event.preventDefault(); set(own.now + by) } }}
      >
        <GripVerticalIcon aria-hidden className="size-4" />
      </Button>
    </div>
  )
}

/** Fifteen of them, with long words. */
function useMany(log: (id: string) => unknown = () => {}): ActionBarGroup[] {
  const t = useT()
  const [on, setOn] = React.useState<string[]>(["bold"])
  const flip = (id: string) => { setOn((old) => (old.includes(id) ? old.filter((one) => one !== id) : [...old, id])); log(id) }
  const make = (id: string, en: string, zh: string, icon?: React.ReactNode, more?: object) => ({ id, label: t(en, zh), icon, onSelect: () => log(id), ...more })
  return [
    { id: "text", label: t("Text", "文字"), items: [
      make("bold", "Bold", "加粗", <BoldIcon />, { iconOnly: true, shortcut: "⌘B", pressed: on.includes("bold"), onSelect: () => flip("bold") }),
      make("italic", "Italic", "倾斜", <ItalicIcon />, { iconOnly: true, shortcut: "⌘I", pressed: on.includes("italic"), onSelect: () => flip("italic") }),
      make("under", "Underline", "下划线", <UnderlineIcon />, { iconOnly: true, shortcut: "⌘U", pressed: on.includes("under"), onSelect: () => flip("under") }),
      make("link", "Link to another chapter", "链接到另一章", <LinkIcon />),
      make("align", "Align", "对齐方式", <AlignLeftIcon />),
    ] },
    { id: "file", label: t("Document", "文档"), items: [
      make("rename", "Rename", "重命名", <PencilIcon />),
      make("copy", "Make a copy for the whole team to work on", "给全组复制一份，大家一起接着改", <CopyIcon />),
      make("print", "Print", "打印", <PrinterIcon />, { disabled: true }),
      make("tag", "Donaudampfschifffahrtsgesellschaftskapitän", "加一个很长很长很长很长很长的标签", <TagIcon />),
      make("history", "Older versions", "历史版本", <HistoryIcon />),
      make("star", "Star", "标星", <StarIcon />),
      make("delete", "Delete for everybody", "为所有人删除", <Trash2Icon />, { danger: true }),
    ] },
    { id: "rest", items: [
      make("plain", "No icon", "没有图标"),
      make("lock", "Lock", "锁定", <LockIcon />),
      make("archive", "Archive", "归档", <ArchiveIcon />),
    ] },
  ]
}

function Worst() {
  const t = useT(), many = useMany(), { groups } = useFolder()
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <ActionBar label={t("Document", "文档")} groups={many} primary={{ label: t("Publish to all readers of the handbook", "发布给手册的所有读者"), icon: <UploadIcon />, onSelect: () => {} }} />
      <div className="w-50"><ActionBar label={t("Narrow", "很窄")} groups={many} primary={{ label: t("Publish to all readers", "发布给所有读者"), icon: <UploadIcon />, onSelect: () => {} }} /></div>
      <div className="w-50"><ActionBar label={t("Without a main button", "没有主按钮")} groups={groups} /></div>
      <ActionBar label={t("Only words", "只有文字")} groups={[{ id: "a", items: groups[1]!.items.map(({ icon: _, ...item }) => (void _, item)) }]} />
      <ActionBar label={t("One", "一个")} groups={[]} primary={{ label: t("Save", "保存"), onSelect: () => {} }} />
    </div>
  )
}

/** For the tests: as wide as they say, and it keeps a log. */
function Watched({ dir }: { dir?: "rtl" }) {
  const t = useT()
  const [log, setLog] = React.useState<string[]>([]), tries = React.useRef(0)
  const { groups } = useFolder((id) => {
    setLog((old) => [...old, id])
    if (id === "share") return pause(400)
    if (id === "get" && tries.current++ === 0) return pause(200).then(() => { throw new Error("The disk is full.") })
  })
  return (
    <div dir={dir} className="flex w-full flex-col items-start gap-3">
      <Button variant="outline">Before</Button>
      <div data-testid="room" className="w-full max-w-160"><ActionBar label="Folder" groups={groups} primary={{ label: t("New", "新建"), icon: <PlusIcon />, onSelect: () => setLog((old) => [...old, "new"]) }} /></div>
      <Button variant="outline">After</Button>
      <output data-testid="log">{log.join(",")}</output>
    </div>
  )
}

function InPanel() {
  const t = useT(), many = useMany()
  return (
    <AdaptiveDialog placement="side" size="sm" trigger={<Button variant="outline">{t("Open the panel", "打开面板")}</Button>} title={t("Handbook, chapter 3", "手册，第三章")}>
      <ActionBar label={t("Document", "文档")} groups={many} primary={{ label: t("Publish", "发布"), icon: <UploadIcon />, onSelect: () => {} }} />
    </AdaptiveDialog>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  one: () => <Watched />,
  rtl: () => <Watched dir="rtl" />,
  panel: () => <InPanel />,
}
`;export{n as default};
