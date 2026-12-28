// The rules, drawn. A pair for each that can be seen: how it looks when it is followed, and when it is not.
import * as React from "react"
import { ArrowDownIcon, CheckIcon, ChevronsUpDownIcon, CopyIcon, DownloadIcon, EllipsisIcon, FolderInputIcon, FolderPlusIcon, ImageIcon, LinkIcon, LockIcon, PencilIcon, PlusIcon, PrinterIcon, SearchIcon, Share2Icon, StarIcon, TagIcon, Trash2Icon, UploadIcon, XIcon } from "lucide-react"
import { cn } from "cn"
import { ActionBar } from "@/registry/base-nova/components/holdfast-ui/action-bar"
import { StatusTag } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { surface } from "@/registry/base-nova/lib/holdfast-ui/surface"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import type { useT } from "../lib/i18n"

type T = ReturnType<typeof useT>
type Pair = (t: T) => [good: React.ReactNode, bad: React.ReactNode]

/** A line of text that is not there to be read. */
const Line = ({ w, className }: { w: string; className?: string }) => <span className={cn("block h-1.5 rounded-full bg-foreground/16", w, className)} />
const Box = ({ className, children }: { className?: string; children?: React.ReactNode }) => <div className={cn("rounded-lg border bg-card", className)}>{children}</div>
/** What to look at, and how far it is. */
const Gap = ({ size, className }: { size: number; className?: string }) => <span style={{ height: size }} className={cn("grid w-full place-items-center bg-(--bad)/16 text-xs leading-none font-medium text-(--bad-ink) tabular-nums", className)}>{size >= 12 ? size : ""}</span>
const words = "text-xs text-muted-foreground"
const page = "w-56 rounded-lg border bg-card p-2.5"
/** What the rule is about, when it is a place and not a thing. */
const right = "border-(--good) bg-(--good)/10 text-foreground", wrong = "border-(--bad) bg-(--bad)/10 text-foreground"
/** A field to search in, small. */
const Find = ({ className, children }: { className?: string; children: React.ReactNode }) => <span className={cn("flex h-7 min-w-0 items-center gap-1.5 rounded-md border bg-card px-2 text-xs text-muted-foreground", className)}><SearchIcon aria-hidden className="size-3 shrink-0" />{children}</span>
/** A window with a top bar. */
const Screen = ({ bar, children }: { bar?: React.ReactNode; children: React.ReactNode }) => <Box className="w-60 overflow-hidden"><div className="flex h-9 items-center justify-between gap-6 border-b bg-secondary px-2.5"><Line w="w-10" className="shrink-0 bg-foreground/50" />{bar ?? <span className="size-4 rounded-full bg-foreground/16" />}</div><div className="flex flex-col gap-2 p-2.5">{children}</div></Box>
/** The same few orders, wherever a table is needed. */
const orders = (t: T) => [[t("Lin's Flowers", "林记花店"), "¥1,280"], [t("Harbour Books", "海港书屋"), "¥834"], [t("Corner Bakery", "街角面包房"), "¥310"]] as const
const row = "flex h-8 items-center gap-2 border-t px-2.5 text-xs first:border-t-0"

export const figures: Record<string, Pair> = {
  C2: (t) => [
    <div key="g" className="flex w-52 flex-col gap-1 text-sm"><span className="rounded-md px-2.5 py-1.5 text-muted-foreground">{t("Overview", "概览")}</span><span className="rounded-md bg-accent px-2.5 py-1.5 font-medium">{t("Projects", "项目")}</span><Button className="mt-2">{t("New project", "新建项目")}</Button></div>,
    <div key="b" className="flex w-52 flex-col gap-1 text-sm"><span className="rounded-md bg-chart-4 px-2.5 py-1.5 text-background">{t("Overview", "概览")}</span><span className="rounded-md bg-primary px-2.5 py-1.5 text-primary-foreground">{t("Projects", "项目")}</span><span className="mt-2 rounded-lg bg-chart-5 px-2.5 py-1.5 text-center font-medium text-background">{t("New project", "新建项目")}</span></div>,
  ],
  C3: (t) => [
    <div key="g" className="flex gap-2"><Button variant="ghost">{t("Preview", "预览")}</Button><Button variant="outline">{t("Cancel", "取消")}</Button><Button>{t("Save", "保存")}</Button></div>,
    <div key="b" className="flex gap-2"><Button>{t("Preview", "预览")}</Button><Button>{t("Cancel", "取消")}</Button><Button>{t("Save", "保存")}</Button></div>,
  ],
  C4: (t) => [
    <div key="g" className="flex gap-2"><StatusTag tone="success">{t("Paid", "已付款")}</StatusTag><StatusTag tone="warning">{t("Due today", "今天到期")}</StatusTag><StatusTag tone="danger">{t("Overdue", "已逾期")}</StatusTag></div>,
    <div key="b" className="flex gap-6">{["bg-success-vivid", "bg-warning-vivid", "bg-destructive"].map((c) => <span key={c} className={cn("size-3 rounded-full", c)} />)}</div>,
  ],
  T2: (t) => [
    <div key="g" className="flex w-56 flex-col"><span className="text-2xl font-semibold">{t("Projects", "项目")}</span><span className="mt-1 text-sm text-muted-foreground">{t("23 in this workspace", "这个工作区有 23 个")}</span><span className="mt-4 text-base font-semibold">{t("Live", "已上线")}</span><span className="mt-1 text-sm">{t("Harbour site", "港湾官网")}</span></div>,
    <div key="b" className="flex w-56 flex-col gap-1"><span className="text-base font-bold">{t("Projects", "项目")}</span><span className="text-base">{t("23 in this workspace", "这个工作区有 23 个")}</span><span className="text-xl font-light">{t("Live", "已上线")}</span><span className="text-base font-bold">{t("Harbour site", "港湾官网")}</span></div>,
  ],
  T3: () => [
    <div key="g" className="flex w-40 flex-col gap-1 text-right text-base font-medium tabular-nums">{["1,284.00", "711.10", "98.05"].map((n) => <span key={n}>{n}</span>)}</div>,
    <div key="b" className="flex w-40 flex-col gap-1 text-base font-medium">{["1,284", "711.1", "98.05"].map((n) => <span key={n}>{n}</span>)}</div>,
  ],
  T4: (t) => [
    <div key="g" className="flex flex-col items-start gap-4 text-sm"><span className="rounded-lg bg-foreground/6 px-3 py-1.5 font-medium">{t("All releases", "全部版本")}</span><span>{t("See", "规则见")} <span className="rounded-sm bg-foreground/8 px-1 py-0.5 font-medium">{t("the standard", "设计标准")}</span> {t("for why.", "里的说明。")}</span></div>,
    <div key="b" className="flex flex-col items-start gap-4 text-sm"><span className="text-info underline underline-offset-4">{t("Click here to download", "点击这里下载")} →</span><span className="underline underline-offset-4">DESIGN.md</span></div>,
  ],
  T5: (t) => [
    <div key="g" className="flex w-52 flex-col gap-1 rounded-lg border bg-card p-3 text-sm"><span className="font-medium">{t("Autumn price list for wholesale partners", "给批发伙伴的秋季价目表")}</span><span className={words}>{t("2 pages", "共 2 页")}</span></div>,
    <div key="b" className="flex w-52 flex-col gap-1 rounded-lg border bg-card p-3 text-sm"><span className="truncate font-medium">{t("Autumn price list for wholesale partners", "给批发伙伴的秋季价目表最终版")}</span><span className={words}>{t("2 pages", "共 2 页")}</span></div>,
  ],
  S1: () => [
    <div key="g" className="flex items-end gap-2">{[2, 4, 8, 12, 16, 24, 32].map((n) => <span key={n} className="flex flex-col items-center gap-1.5"><span className="bg-(--good)" style={{ width: n, height: n }} /><span className="text-xs text-muted-foreground tabular-nums">{n}</span></span>)}</div>,
    <div key="b" className="flex items-end gap-2">{[3, 7, 11, 13, 19, 22, 37].map((n) => <span key={n} className="flex flex-col items-center gap-1.5"><span className="bg-(--bad)" style={{ width: n, height: n }} /><span className="text-xs text-muted-foreground tabular-nums">{n}</span></span>)}</div>,
  ],
  S3: () => [
    <div key="g" className="flex w-64 flex-col items-center gap-1.5">{[["w-28", "640"], ["w-40", "896"], ["w-52", "1152"]].map(([w, n]) => <span key={n} className={cn("grid h-9 place-items-center rounded-md border border-(--good)/40 bg-(--good)/10 text-xs tabular-nums", w)}>{n}</span>)}</div>,
    <div key="b" className="flex w-64 flex-col gap-1.5">{[0, 1, 2].map((i) => <span key={i} className="grid h-9 w-full place-items-center rounded-md border border-(--bad)/40 bg-(--bad)/10 text-xs">100%</span>)}</div>,
  ],
  S5: () => [
    <div key="g" className="flex w-48 flex-col">{[0, 1].map((g) => <React.Fragment key={g}>{g > 0 && <Gap size={24} />}<Line w="w-20" className="h-2.5 bg-foreground/60" /><Gap size={6} /><Line w="w-44" className="h-2.5" /><Gap size={6} /><Line w="w-36" className="h-2.5" /></React.Fragment>)}</div>,
    <div key="b" className="flex w-48 flex-col">{[0, 1].map((g) => <React.Fragment key={g}>{g > 0 && <Gap size={14} />}<Line w="w-20" className="h-2.5 bg-foreground/60" /><Gap size={14} /><Line w="w-44" className="h-2.5" /><Gap size={14} /><Line w="w-36" className="h-2.5" /></React.Fragment>)}</div>,
  ],
  S6: () => {
    const columns = <div aria-hidden className="absolute inset-0 grid grid-cols-12 gap-1.5">{Array.from({ length: 12 }, (_, i) => <span key={i} className="bg-(--bad)/14" />)}</div>
    return [
      <div key="g" className="relative h-32 w-64">{columns}<div className="relative grid h-full grid-cols-12 grid-rows-[auto_1fr] gap-1.5 py-2"><span className="col-span-5 h-3 rounded-sm bg-foreground/70" /><span className="col-span-8 col-start-1 rounded-sm bg-foreground/25" /><span className="col-span-4 rounded-sm bg-foreground/25" /></div></div>,
      <div key="b" className="relative h-32 w-64">{columns}<span className="absolute top-2 left-3 h-3 w-24 rounded-sm bg-foreground/70" /><span className="absolute top-7 left-1 h-23 w-37 rounded-sm bg-foreground/25" /><span className="absolute top-8.5 right-4 h-18 w-18 rounded-sm bg-foreground/25" /></div>,
    ]
  },
  S7: (t) => {
    const skeleton = (name: string, body: React.ReactNode) => <span key={name} className="flex flex-col items-center gap-2"><Box className="flex h-18 w-17 gap-1 overflow-hidden p-1.5">{body}</Box><span className={words}>{name}</span></span>
    const block = "rounded-sm bg-foreground/14"
    return [
      <div key="g" className="flex gap-2.5 text-center">{skeleton(t("list", "列表"), <span className="flex w-full flex-col gap-1">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={cn(block, "flex-1", i === 0 && "bg-(--good)/50")} />)}</span>)}{skeleton(t("detail", "列表 + 详情"), <><span className="flex w-1/3 flex-col gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className={cn(block, "flex-1", i === 1 && "bg-(--good)/50")} />)}</span><span className={cn(block, "flex-1")} /></>)}{skeleton(t("2 : 1", "主区 + 侧栏"), <><span className={cn(block, "flex-2 bg-(--good)/50")} /><span className={cn(block, "flex-1")} /></>)}</div>,
      <Box key="b" className="grid h-28 w-52 grid-cols-7 grid-rows-5 gap-1 p-1.5">{["col-span-3 row-span-2", "col-span-2", "col-span-2 row-span-3", "col-span-2 row-span-2", "col-span-1 row-span-3", "col-span-2 row-span-2", "col-span-4", "col-span-2"].map((c, i) => <span key={i} className={cn("rounded-sm", i % 3 ? "bg-foreground/14" : "bg-(--bad)/50", c)} />)}</Box>,
    ]
  },
  S8: () => {
    const cell = <><Line w="w-8" className="bg-foreground/50" /><Line w="w-12" /></>
    return [
      <div key="g" className="grid w-56 grid-cols-3 gap-px overflow-hidden rounded-lg border bg-border">{Array.from({ length: 6 }, (_, i) => <span key={i} className="flex h-14 flex-col justify-end gap-1.5 bg-card p-2">{cell}</span>)}</div>,
      <div key="b" className="grid w-56 grid-cols-3 gap-3">{Array.from({ length: 6 }, (_, i) => <span key={i} className="flex h-13 flex-col justify-end gap-1.5 rounded-xl border bg-card p-2 shadow-md">{cell}</span>)}</div>,
    ]
  },
  S9: () => [
    <Box key="g" className="relative h-32 w-52 overflow-hidden"><span className="absolute bottom-7 left-4 flex flex-col gap-1.5"><span className="h-3.5 w-18 rounded-sm bg-foreground/70" /><span className="h-3.5 w-13 rounded-sm bg-foreground/70" /></span><Line w="w-14" className="absolute bottom-4 left-4" /><span className="absolute -right-5 -bottom-8 size-28 rounded-full bg-(--good)" /></Box>,
    <Box key="b" className="grid h-32 w-52 grid-cols-4 gap-1.5 overflow-hidden p-2.5">{["col-span-2", "", "row-span-2", "row-span-2", "row-span-2", "", "", "col-span-2"].map((c, i) => <span key={i} className={cn("rounded-sm", ["bg-foreground/60", "bg-(--bad)/60", "bg-foreground/20", "bg-(--good)/60", "bg-info-vivid/50", "bg-warning-vivid/60", "bg-foreground/20", "bg-(--bad)/40"][i], c)} />)}</Box>,
  ],
  P1: () => [
    <div key="g" className="grid h-28 w-44 place-items-center rounded-2xl border-2 border-(--good) p-2"><div className="grid size-full place-items-center rounded-lg border-2 border-(--good)/50"><span className="h-6 w-16 rounded-md bg-(--good)/30" /></div></div>,
    <div key="b" className="grid h-28 w-44 place-items-center rounded-lg border-2 border-(--bad) p-2"><div className="grid size-full place-items-center rounded-2xl border-2 border-(--bad)/50"><span className="h-6 w-16 rounded-full bg-(--bad)/30" /></div></div>,
  ],
  P2: () => [
    <div key="g" className="flex items-end gap-5">{["bg-foreground/6", "bg-card shadow-sm ring-1 ring-foreground/8", "-translate-y-1.5 bg-popover shadow-xl ring-1 ring-foreground/8"].map((look) => <span key={look} className={cn("size-16 rounded-xl", look)} />)}</div>,
    <div key="b" className="flex items-end gap-5">{[0, 1, 2].map((i) => <span key={i} className="size-16 rounded-xl bg-card shadow-xl ring-1 ring-foreground/8" />)}</div>,
  ],
  P3: (t) => [
    <div key="g" className="flex items-center gap-2"><Button size="sm">{t("Small", "小")} 28</Button><Button>{t("Usual", "默认")} 32</Button><Button size="lg">{t("Large", "大")} 36</Button></div>,
    <div key="b" className="flex items-center gap-2"><Button className="h-6">23</Button><Button className="h-13 rounded-full">53</Button><Button className="h-9.5">38</Button></div>,
  ],
  P4: (t) => [
    <Button key="g" variant="outline"><PlusIcon aria-hidden />{t("Add", "添加")}</Button>,
    <Button key="b" variant="outline">➕ {t("Add", "添加")} ✨</Button>,
  ],
  P6: (t) => [
    <div key="g" className={cn(surface.tray, "w-56 rounded-xl ring-1")}><div className={surface.sheet}><Line w="w-24" className="bg-foreground/60" /><Line w="w-40" /><Line w="w-32" /></div><div className={cn(surface.controls, "justify-end")}><Button size="sm" variant="outline">{t("Cancel", "取消")}</Button><Button size="sm">{t("Save", "保存")}</Button></div></div>,
    <div key="b" className="flex w-56 flex-col gap-3 rounded-xl border bg-card p-3"><div className="flex flex-col gap-2 rounded-xl border bg-card p-3 shadow-sm"><Line w="w-24" className="bg-foreground/60" /><div className="rounded-xl border p-2"><Line w="w-32" /></div></div><div className="flex justify-between"><Button size="sm">{t("Save", "保存")}</Button><Button size="sm">{t("Cancel", "取消")}</Button></div></div>,
  ],
  L1: (t) => {
    const table = <div className="flex flex-col gap-2 rounded-md border p-2">{["w-36", "w-28", "w-40"].map((w) => <Line key={w} w={w} />)}</div>
    return [
      <Screen key="g"><Find className={cn("w-32", right)}>{t("Search orders", "搜订单")}</Find>{table}</Screen>,
      <Screen key="b" bar={<Find className={cn("w-32 flex-1", wrong)}>{t("Search orders", "搜订单")}</Find>}><Line w="w-16" className="my-2.5 bg-foreground/50" />{table}</Screen>,
    ]
  },
  L2: (t) => [
    <div key="g" className="flex w-56 flex-col gap-2.5"><Find>{t("Order number, customer or city", "订单号、客户或城市")}</Find><Box className="overflow-hidden"><Find className="rounded-none border-0 border-b text-foreground"><span className="flex-1">{t("Lin", "林")}</span><span className={cn("grid size-4 place-items-center rounded-sm border", right)}><XIcon aria-hidden className="size-3" /></span></Find>{[[t("Lin's Flowers", "林记花店"), "SO-1043"], [t("Linden Clinic", "林荫诊所"), "SO-1029"]].map(([who, no]) => <span key={no} className="flex h-7 items-center justify-between px-2.5 text-xs"><span className="font-medium">{who}</span><span className="text-muted-foreground tabular-nums">{no}</span></span>)}</Box></div>,
    <div key="b" className="flex w-56 flex-col gap-2.5"><div className="flex gap-1.5"><Find className={cn("flex-1", wrong)}>{t("Search…", "搜索…")}</Find><Button size="sm">{t("Search", "搜索")}</Button></div><Box className="grid h-20 place-items-center text-xs text-muted-foreground">{t("Press the button to see something", "按了按钮才有结果")}</Box></div>,
  ],
  L3: (t) => {
    // The good one ends before the button does, the bad one runs on underneath.
    const phone = (rows: number, over: React.ReactNode) => <Box className="relative flex h-36 w-20 shrink-0 flex-col gap-3 overflow-hidden rounded-xl p-2.5"><Line w="w-8" className="bg-foreground/50" />{Array.from({ length: rows }, (_, i) => <Line key={i} w={i % 2 ? "w-10" : "w-14"} />)}{over}</Box>
    const float = "absolute right-2 grid size-8 place-items-center rounded-lg shadow-lg [&_svg]:size-4"
    return [
      <div key="g" className="flex items-end gap-3"><Box className="flex h-28 w-40 flex-col gap-3 p-2.5"><span className="flex items-center justify-between"><Line w="w-10" className="bg-foreground/50" /><Button size="xs"><PlusIcon aria-hidden />{t("New", "新建")}</Button></span><Line w="w-32" /><Line w="w-24" /><Line w="w-28" /></Box>{phone(4, <span className={cn(float, "bottom-2 bg-primary text-primary-foreground")}><PlusIcon aria-hidden /></span>)}</div>,
      phone(6, <><span className={cn(float, "bottom-12 bg-(--bad) text-background")}><Trash2Icon aria-hidden /></span><span className={cn(float, "bottom-2 bg-primary text-primary-foreground")}><PlusIcon aria-hidden /></span></>),
    ]
  },
  L4: (t) => {
    const nothing = () => {}
    return [
      // The real one: with this much room it has put the rest away by itself.
      <Box key="g" className="flex w-64 flex-col gap-3 p-2 pb-4"><ActionBar label={t("Folder", "文件夹")} groups={[{ id: "add", items: [{ id: "up", label: t("Upload", "上传"), icon: <UploadIcon />, onSelect: nothing }, { id: "new", label: t("New folder", "新建文件夹"), icon: <FolderPlusIcon />, onSelect: nothing }] }, { id: "do", items: [{ id: "share", label: t("Share", "共享"), icon: <Share2Icon />, onSelect: nothing }, { id: "move", label: t("Move", "移动"), icon: <FolderInputIcon />, onSelect: nothing }, { id: "bin", label: t("Delete", "删除"), icon: <Trash2Icon />, danger: true, onSelect: nothing }] }]} primary={{ label: t("New", "新建"), icon: <PlusIcon />, onSelect: nothing }} /><Line w="w-36" className="mx-2" /><Line w="w-44" className="mx-2" /></Box>,
      <Box key="b" className="flex w-64 flex-col gap-3 p-2 pb-4"><div className="flex flex-wrap gap-1 rounded-lg bg-secondary p-1 *:grid *:size-7 *:place-items-center *:rounded-md *:border *:bg-card [&_svg]:size-3.5">{[UploadIcon, FolderPlusIcon, Share2Icon, Trash2Icon, FolderInputIcon, PencilIcon, PlusIcon, CopyIcon, PrinterIcon, TagIcon, LinkIcon, LockIcon, StarIcon, DownloadIcon].map((Icon, i) => <span key={i} className={cn(i > 6 && wrong)}><Icon aria-hidden /></span>)}</div><Line w="w-36" className="mx-2" /><Line w="w-44" className="mx-2" /></Box>,
    ]
  },
  L5: (t) => [
    <Box key="g" className="w-60 overflow-hidden">{orders(t).map(([who, sum], i) => <span key={who} className={cn(row, i < 2 && "bg-foreground/5")}><Checkbox checked={i < 2} tabIndex={-1} aria-label={who} /><span className="flex-1 font-medium">{who}</span><span className="tabular-nums">{sum}</span></span>)}<div className="flex items-center gap-1 border-t bg-secondary p-1 text-xs"><span className="rounded-md bg-card px-2 py-1.5 font-medium shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/12">{t("2 selected", "已选 2 条")}</span><span className="px-2 font-medium">{t("Export", "导出")}</span><span className="px-1 font-medium">{t("Mark paid", "标为已付")}</span><XIcon aria-hidden className="ms-auto me-1.5 size-3.5 text-muted-foreground" /></div></Box>,
    <Box key="b" className="w-60 overflow-hidden">{orders(t).map(([who, sum]) => <span key={who} className={row}><span className="flex-1 font-medium">{who}</span><span className="tabular-nums">{sum}</span><span className={cn("rounded-md border px-1.5 py-0.5", wrong)}>{t("Open", "点开")}</span></span>)}</Box>,
  ],
  L6: (t) => [
    <Box key="g" className="w-60 overflow-hidden">{orders(t).map(([who, sum], i) => <span key={who} className={cn(row, "pe-1", i === 1 && "bg-foreground/5")}><span className="flex-1 font-medium">{who}</span><span className="tabular-nums">{sum}</span><span className="flex w-13 justify-end gap-0.5 [&_svg]:size-3.5">{i === 1 && [PencilIcon, CopyIcon].map((Icon, n) => <span key={n} className={cn("grid size-6 place-items-center rounded-md border", right)}><Icon aria-hidden /></span>)}</span></span>)}</Box>,
    <div key="b" className="relative w-60 pb-6"><Box className="overflow-hidden">{orders(t).map(([who, sum], i) => <span key={who} className={cn(row, "pe-1", i === 1 && "bg-foreground/5")}><span className="flex-1 font-medium">{who}</span><span className="tabular-nums">{sum}</span><span className={cn("grid size-6 place-items-center rounded-md", i === 1 && "bg-foreground/8")}><EllipsisIcon aria-hidden className="size-3.5" /></span></span>)}</Box><span className="absolute top-16 right-1 rounded-lg border bg-popover p-1 text-xs shadow-lg"><span className={cn("flex items-center gap-1.5 rounded-md border px-2 py-1.5 pe-6", wrong)}><PencilIcon aria-hidden className="size-3" />{t("Rename", "重命名")}</span></span></div>,
  ],
  L7: (t) => {
    const heads = [t("Customer", "客户"), t("Amount", "金额")]
    const sheet = (head: React.ReactNode, high: string) => <Box className="w-60 overflow-hidden">{head}{[...orders(t)].map(([who, sum]) => <span key={who} className={cn(row, "grid grid-cols-2", high)}><span className="font-medium">{who}</span><span className="text-right tabular-nums">{sum}</span></span>)}</Box>
    const line = "grid grid-cols-2 items-center gap-2 bg-secondary px-2.5 text-xs font-medium *:flex *:items-center *:gap-1 [&_svg]:size-3 [&_svg]:shrink-0"
    return [
      <React.Fragment key="g">{sheet(<span className={cn(line, "h-8")}><span className="text-muted-foreground">{heads[0]}</span><span className="justify-end"><ArrowDownIcon aria-hidden className="text-(--good)" />{heads[1]}</span></span>, "h-8")}</React.Fragment>,
      <React.Fragment key="b">{sheet(<span className={cn(line, "h-12 leading-4")}><span>{t("Name of the customer", "下单客户的名称")}<ChevronsUpDownIcon aria-hidden className="text-(--bad-ink)" /></span><span className="justify-end text-right">{t("Total amount with tax", "订单总金额（含税）")}<ChevronsUpDownIcon aria-hidden className="text-(--bad-ink)" /></span></span>, "h-6")}</React.Fragment>,
    ]
  },
  A4: (t) => [
    <Button key="g" variant="outline" size="icon" aria-label={t("Search", "搜索")}><SearchIcon aria-hidden /></Button>,
    <span key="b" className="text-sm text-muted-foreground">{t("[ search ]", "［搜索］")}</span>,
  ],
  A5: (t) => [
    <span key="g" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-3 ring-ring/50">{t("Save", "保存")}</span>,
    <span key="b" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{t("Save", "保存")}</span>,
  ],
  A7: (t) => [
    <div key="g" className="flex gap-2"><Button><CheckIcon aria-hidden />{t("Copy for my AI", "复制给 AI")}</Button><Button variant="outline">{t("Read it here", "在这里看")}</Button></div>,
    <span key="b" className="text-sm underline underline-offset-4">DESIGN.md</span>,
  ],
  X1: (t) => [
    <div key="g" className="grid w-64 grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border text-xs *:flex *:h-14 *:flex-col *:justify-center *:gap-1.5 *:bg-card *:px-3"><span><Line w="w-16" /><Line w="w-10" /></span><span className="text-muted-foreground">{t("No orders yet", "还没有订单")}</span><span className="text-destructive">{t("Did not load. Retry", "没读出来，重试")}</span><span className="font-medium">SO-1043<span className="font-normal text-muted-foreground">¥9,990</span></span></div>,
    <div key="b" className="grid h-28 w-64 place-items-center rounded-lg border bg-card text-xs text-muted-foreground">{t("Loading…", "加载中…")}</div>,
  ],
  X3: (t) => [
    <div key="g" className={cn(page, "flex flex-col gap-2")}><span className="rounded-md bg-warning-vivid/16 px-2 py-1 text-xs text-warning">{t("Could not refresh. Retry", "刷新失败，重试")}</span><Line w="w-40" /><Line w="w-44" /><Line w="w-32" /></div>,
    <div key="b" className={cn(page, "grid h-24 place-items-center text-xs text-destructive")}>{t("Something went wrong", "出错了")}</div>,
  ],
  W1: (t) => [
    <div key="g" className="flex gap-2"><Button variant="outline">{t("Keep it", "先留着")}</Button><Button variant="destructive">{t("Delete project", "删除项目")}</Button></div>,
    <div key="b" className="flex gap-2"><Button variant="outline">{t("Cancel", "取消")}</Button><Button>{t("OK", "确定")}</Button></div>,
  ],
  W3: (t) => [
    <div key="g" className="flex flex-col items-center gap-3 text-sm"><span>{t("Your projects will be here.", "你的项目会出现在这里。")}</span><Button size="sm">{t("Make the first one", "建第一个")}</Button></div>,
    <span key="b" className="text-sm text-muted-foreground">{t("No data", "暂无数据")}</span>,
  ],
  D1: (t) => [
    <div key="g" className="flex flex-col items-start gap-3"><Button>{t("All invoices", "看全部发票")}</Button><Button variant="outline">{t("Read the changelog", "看更新记录")}</Button></div>,
    <div key="b" className="flex flex-col items-start gap-3"><Button>{t("Get started", "开始使用")} →</Button><Button variant="outline">{t("Learn more", "了解更多")} →</Button></div>,
  ],
  D2: (t) => [
    <div key="g" className="flex w-56 flex-col gap-1.5"><span className="text-2xl leading-tight font-semibold">{t("Orders that chase themselves", "自己会催款的订单")}</span><span className="text-sm text-muted-foreground">{t("New in this version: a reminder by post.", "这一版新增：寄信提醒。")}</span></div>,
    <div key="b" className="flex w-56 flex-col items-center gap-2 text-center"><span className="rounded-full border bg-card px-2.5 py-0.5 text-xs">✨ {t("New in 0.3", "0.3 新功能")} →</span><span className="text-2xl leading-tight font-semibold">{t("Orders that chase themselves", "自己会催款的订单")}</span></div>,
  ],
  D3: (t) => [
    <div key="g" className="flex flex-col items-start gap-4"><span className="text-3xl font-semibold">{t("1,284 orders", "1,284 单")}</span><span className="rounded-lg border bg-card px-4 py-2 text-sm shadow-sm">{t("Ship today", "今天发货")}</span></div>,
    // holdfast-ui-ignore H17: this is the bad example
    <div key="b" className="flex flex-col items-start gap-4"><span className="bg-linear-to-r from-chart-4 to-chart-5 bg-clip-text text-3xl font-semibold text-transparent">{t("1,284 orders", "1,284 单")}</span><span className="rounded-lg border bg-card px-4 py-2 text-sm" style={{ boxShadow: "0 0 28px color-mix(in oklab, var(--chart-4), transparent 35%)" }}>{t("Ship today", "今天发货")}</span></div>,
  ],
  D4: (t) => [
    <div key="g" className="grid w-56 grid-cols-2 gap-2 text-xs">{[t("Harbour", "港湾"), t("Reef", "礁石")].map((n, i) => <span key={n} className={cn("rounded-lg border p-3 font-medium", i ? "bg-card" : "border-foreground/30 bg-muted")}>{n}<Line w="w-10" className="mt-2" /></span>)}</div>,
    <div key="b" className="grid w-56 grid-cols-2 gap-2 text-xs">{[t("Harbour", "港湾"), t("Reef", "礁石")].map((n, i) => <span key={n} className={cn("rounded-lg border bg-card p-3 font-medium", !i && "-translate-y-2 -rotate-1 scale-105 shadow-xl")}>{n}<Line w="w-10" className="mt-2" /></span>)}</div>,
  ],
  D5: (t) => [
    <div key="g" className={cn(page, "w-60 p-0 text-xs")}>{[[t("Overdue", "逾期"), "4", "¥12,400"], [t("Due today", "今天到期"), "9", "¥31,080"], [t("Paid", "已付"), "118", "¥402,600"]].map(([a, b, c]) => <span key={a} className="grid grid-cols-[1fr_2rem_4.5rem] border-b px-3 py-2 tabular-nums last:border-b-0"><span className="font-medium">{a}</span><span className="text-right">{b}</span><span className="text-right">{c}</span></span>)}</div>,
    <div key="b" className="grid w-60 grid-cols-3 gap-1.5 text-center text-xs">{[t("Fast", "快速"), t("Flexible", "灵活"), t("Secure", "安全")].map((n) => <span key={n} className="flex flex-col items-center gap-1.5 rounded-lg border bg-card px-1 py-3"><span className="grid size-6 place-items-center rounded-md bg-chart-4/15 text-chart-4">✦</span><span className="font-medium">{n}</span><Line w="w-10" /><Line w="w-8" /></span>)}</div>,
  ],
  D6: (t) => [
    // holdfast-ui-ignore H6: the loud one
    <div key="g" className="flex w-52 flex-col gap-2"><span className="text-6xl leading-none font-semibold tracking-tight tabular-nums">243</span><Line w="w-44" /><Line w="w-36" /><Line w="w-40" /></div>,
    <div key="b" className="flex w-52 flex-col gap-2">{[t("Fast", "快"), t("Simple", "简单"), t("Yours", "你的")].map((n) => <span key={n} className="flex items-center gap-2"><span className="w-20 text-2xl leading-none font-bold">{n}</span><Line w="w-24" /></span>)}</div>,
  ],
  D7: (t) => [
    <div key="g" className="flex w-52 flex-col gap-1"><span className="text-sm text-muted-foreground">{t("Do fewer parcels come back?", "退货变少了吗？")}</span><span className="text-3xl font-semibold tabular-nums">4.2%</span><span className="text-sm">{t("Half a point better than in November", "比 11 月好半个点")}</span></div>,
    <div key="b" className="flex w-52 flex-col gap-1"><span className="text-sm text-muted-foreground">{t("Returns", "退货率")}</span><span className="text-3xl font-semibold tabular-nums">4.2%</span></div>,
  ],
}
