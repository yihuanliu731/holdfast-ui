// The standard, drawn: what the rules below describe in words.
import * as React from "react"
import { cn } from "cn"
import { surface } from "@/registry/base-nova/lib/holdfast-ui/surface"
import { StatusTag } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { Button } from "@/components/ui/button"
import { useT } from "../lib/i18n"
import { figures } from "../parts/figures"

function Tile({ title, rule, wide, children }: { title: string; rule: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <figure className={cn("flex min-w-0 flex-col bg-card", wide && "sm:col-span-2")}>
      <div className="flex min-h-60 flex-1 items-center justify-center bg-(--foam) p-6">{children}</div>
      <figcaption className="flex items-baseline justify-between gap-3 border-t px-5 py-3 text-sm"><span className="font-medium">{title}</span><span className="font-mono text-xs text-muted-foreground">{rule}</span></figcaption>
    </figure>
  )
}

const note = "text-xs text-muted-foreground"

export function Specimens() {
  const t = useT()
  const [run, setRun] = React.useState(0)
  const colours = [["background", "bg-background"], ["muted", "bg-muted"], ["border", "bg-border"], ["muted-foreground", "bg-muted-foreground"], ["primary", "bg-primary"], ["success", "bg-success"], ["warning", "bg-warning"], ["info", "bg-info"], ["destructive", "bg-destructive"]]
  const sizes = [["text-3xl", "30"], ["text-2xl", "24"], ["text-xl", "20"], ["text-base", "16"], ["text-sm", "14"], ["text-xs", "12"]]
  return (
    <div className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
      <Tile title={t("Colour", "颜色")} rule="C1–C4" wide>
        <ul className="grid w-full grid-cols-3 gap-3 sm:grid-cols-5">
          {colours.map(([name, look]) => <li key={name} className="flex min-w-0 flex-col gap-1.5"><span className={cn("h-12 rounded-lg shadow-xs ring-1 ring-foreground/10 ring-inset", look)} /><span className={cn(note, "font-mono wrap-anywhere")}>{name}</span></li>)}
        </ul>
      </Tile>
      <Tile title={t("Type", "文字")} rule="T1–T4">
        <ul className="flex flex-col gap-1.5">{sizes.map(([size, px]) => <li key={size} className="flex items-baseline gap-4"><span className={cn(note, "w-5 text-right tabular-nums")}>{px}</span><span className={cn(size, "leading-tight font-medium")}>{t("Harbour site", "港湾官网")}</span></li>)}</ul>
      </Tile>
      <Tile title={t("Corners", "圆角")} rule="P1">
        <ul className="flex items-end gap-4">{[["rounded-lg", "size-14", t("controls", "控件")], ["rounded-xl", "size-18", t("cards", "卡片")], ["rounded-full", "h-7 w-14", t("tags", "标记")]].map(([corner, size, what]) => <li key={corner} className="flex flex-col items-center gap-2"><span className={cn("border-2 border-foreground/70 bg-card", corner, size)} /><span className={note}>{what}</span></li>)}</ul>
      </Tile>
      <Tile title={t("Depth", "层次")} rule="P2">
        <ul className="flex gap-4">{[["bg-foreground/6", t("flat", "平面")], ["bg-card shadow-sm ring-1 ring-foreground/8", t("card", "卡片")], ["-translate-y-1 bg-popover shadow-xl ring-1 ring-foreground/8", t("floating", "浮层")]].map(([look, what]) => <li key={what} className="flex flex-col items-center gap-3"><span className={cn("size-16 rounded-xl", look)} /><span className={note}>{what}</span></li>)}</ul>
      </Tile>
      <Tile title={t("Tray and sheet", "托盘和白板")} rule="P6">
        <div className={cn(surface.tray, "w-52 rounded-xl ring-1")}>
          <div className={surface.sheet}><span className="h-2 w-24 rounded-full bg-foreground/70" /><span className="h-2 w-36 rounded-full bg-muted" /><span className="h-2 w-28 rounded-full bg-muted" /></div>
          <div className={cn(surface.controls, "justify-end")}><span className={note}>{t("press here", "按的在这")}</span><Button size="sm">{t("Save", "保存")}</Button></div>
        </div>
      </Tile>
      <Tile title={t("Spacing", "间距")} rule="S1–S8">
        <ul className="flex flex-col gap-2">{[["w-1", "1"], ["w-2", "2"], ["w-3", "3"], ["w-4", "4"], ["w-6", "6"], ["w-8", "8"], ["w-12", "12"], ["w-16", "16"]].map(([w, n]) => <li key={n} className="flex items-center gap-3"><span className={cn(note, "w-5 text-right tabular-nums")}>{n}</span><span className={cn("h-2 rounded-sm bg-chart-1", w)} /></li>)}</ul>
      </Tile>
      <Tile title={t("One main button", "一屏一个主按钮")} rule="C3">
        <div className="flex flex-col items-start gap-2.5"><Button>{t("Save changes", "保存修改")}</Button><Button variant="outline">{t("Preview", "预览")}</Button><Button variant="ghost">{t("Cancel", "取消")}</Button></div>
      </Tile>
      <Tile title={t("Status", "状态")} rule="C4">
        <div className="flex max-w-52 flex-wrap justify-center gap-2"><StatusTag tone="success">{t("Live", "已上线")}</StatusTag><StatusTag tone="progress">{t("Building", "构建中")}</StatusTag><StatusTag tone="warning">{t("Review", "待审核")}</StatusTag><StatusTag tone="danger">{t("Failed", "失败")}</StatusTag><StatusTag tone="info">{t("Beta", "测试版")}</StatusTag><StatusTag>{t("Draft", "草稿")}</StatusTag></div>
      </Tile>
      <Tile title={t("Three page skeletons", "三种页面骨架")} rule="S7"><div aria-hidden inert className="max-w-full">{figures.S7(t)[0]}</div></Tile>
      <Tile title={t("Motion", "动效")} rule="M1–M4" wide>
        <div className="flex w-full max-w-52 flex-col gap-3">
          {([[t("press", "按下"), "120 ms", "duration-120"], [t("menu", "菜单"), "180 ms", "duration-180"], [t("dialog", "对话框"), "320 ms", "duration-320"], [t("in place", "原地变化"), "440 ms", "duration-440"]] as const).map(([what, time, speed]) => (
            <div key={what} className="flex flex-col gap-1"><span className={cn(note, "flex justify-between tabular-nums")}><span>{what}</span><span>{time}</span></span><span className="relative h-2 rounded-full bg-secondary"><span className={cn("absolute top-0 h-2 w-8 rounded-full bg-foreground transition-[left] ease-hf-spring motion-reduce:transition-none", speed, run % 2 ? "left-[calc(100%-2rem)]" : "left-0")} /></span></div>
          ))}
          <Button variant="outline" size="sm" className="self-center pointer-coarse:min-h-11" onClick={() => setRun((n) => n + 1)}>{t("Play", "播放")}</Button>
        </div>
      </Tile>
    </div>
  )
}
