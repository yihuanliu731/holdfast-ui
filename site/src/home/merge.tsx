import * as React from "react"
import { ArrowDownIcon, GitMergeIcon } from "lucide-react"
import { cn } from "cn"
import { Button as Merged } from "virtual:showcase/merged"
import { Button as Theirs } from "virtual:showcase/theirs"
import { Button as Yours } from "virtual:showcase/yours"
import data from "../../data/showcase.json"
import replay from "../../../tests/replay/result.json"
import { useT } from "../lib/i18n"
import { Code, highlight } from "../parts/code"
import { compare } from "./diff"

const mine = compare(data.original, data.yours)
const upstream = compare(data.original, data.theirs)

function Buttons({ Button, label }: { Button: typeof Merged; label: string }) {
  const t = useT()
  return (
    <div role="group" aria-label={label} className="flex min-h-16 flex-wrap items-center gap-2 rounded-lg bg-muted p-3">
      <Button>{t("Save", "保存")}</Button>
      <Button variant="outline">{t("Cancel", "取消")}</Button>
      {/* Only versions that have the new size can draw it. */}
      {Button === Yours ? <span className="text-xs text-muted-foreground">{t("no xs size yet", "还没有 xs 尺寸")}</span> : <Button variant="secondary" size="xs">{t("New: xs", "新尺寸 xs")}</Button>}
    </div>
  )
}

/** Lines of the merged file, marked by where they came from. */
function MergedSource() {
  const lines = React.useMemo(() => {
    const [original, theirs] = [data.original, data.theirs].map((source) => new Set(source.split("\n")))
    return data.merged.trimEnd().split("\n").map((line) => ({ line, from: !theirs.has(line) ? "mine" : !original.has(line) ? "upstream" : undefined }))
  }, [])
  return lines.map(({ line, from }, i) => (
    <span key={i} data-from={from} className={cn("block min-h-5 border-l-2 border-transparent pl-2", from === "mine" && "border-(--mine) bg-(--mine)/8", from === "upstream" && "border-(--mark) bg-(--mark)/8")}>
      {highlight(line)}
    </span>
  ))
}

/** One class name, coloured by who wrote it. */
function Word({ children, by, gone }: { children: string; by?: "mine" | "upstream"; gone?: boolean }) {
  return <span className={cn("inline-block rounded-md px-1.5 py-0.5 ring-1 ring-inset", !by && "text-muted-foreground ring-border", by === "mine" && "bg-(--mine)/10 text-foreground ring-(--mine)/40", by === "upstream" && "bg-(--mark)/10 text-foreground ring-(--mark)/40", gone && "border-dashed line-through")}>{children}</span>
}

/** The row of tests/replay/result.json that README.md quotes as well: shape, height and shadow changed. */
const row = replay.rows.find((r) => r.set === "base-nova" && r.edit === "radius, height and shadow")!
const REPLAY = [["git merge-file", row.git], ["regpick", row.regpick], ["Holdfast", row["holdfast-ui"]]] as const

export function Merge() {
  const t = useT()
  const words = "flex flex-wrap gap-1 font-mono text-xs"
  const panel = "flex min-w-0 flex-col gap-4 rounded-xl bg-card p-4 shadow-xs ring-1 ring-foreground/8 sm:p-5"
  return (
    <section aria-labelledby="try-merge" className="flex min-w-0 flex-col gap-10">
      <div className="grid items-end gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          {/* holdfast-ui-ignore H6: headline of a landing page */}
          <h2 id="try-merge" className="font-display text-3xl leading-tight sm:text-5xl sm:leading-tight">{t("One command brings them in", "一条命令，把更新合进来")}</h2>
          <p className="text-base text-balance text-muted-foreground">{t("Here is a button you copied and changed. Months later the original changed too. The two are merged class by class, so neither side is lost.", "这是你抄来又改过的一个按钮，几个月后原版也变了。它按一个个类名去合，两边的改动都不丢。")}</p>
        </div>
        <div className="flex flex-col gap-3">
          <dl className="flex flex-col gap-2 text-sm">
          {REPLAY.map(([name, n]) => (
            <div key={name} className="grid grid-cols-[7.5rem_minmax(0,1fr)_3.5rem] items-center gap-3">
              <dt className={cn(name === "Holdfast" ? "font-medium" : "text-muted-foreground")}>{name}</dt>
              <dd aria-hidden className="h-7 overflow-hidden rounded-md bg-muted"><span className={cn("block h-full rounded-md", name === "Holdfast" ? "bg-primary" : "bg-foreground/20")} style={{ width: `${(n / row.files) * 100}%` }} /></dd>
              <dd className="text-right font-medium tabular-nums">{n} / {row.files}</dd>
            </div>
          ))}
          </dl>
          <p className="text-xs text-muted-foreground">{t(`A year of real shadcn/ui updates, replayed onto ${row.files} components a script had restyled.`, `把 shadcn/ui 一年的真实更新，重放到脚本改过外观的 ${row.files} 个组件上。`)}</p>
        </div>
      </div>
      <div className="grid gap-4 rounded-2xl bg-(--foam) p-3 sm:p-6 lg:grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1.15fr)] lg:items-center">
        <div className="flex min-w-0 flex-col gap-4">
          <div className={panel}>
            <h3 className="flex items-center gap-2 text-sm font-medium"><span aria-hidden className="size-2 rounded-full bg-(--mine)" />{t("What you changed", "你改的")}</h3>
            <p className={words}>{mine.swaps.map((swap) => { const [from, to] = swap.split(" → "); return <React.Fragment key={swap}><Word gone>{from}</Word><Word by="mine">{to}</Word></React.Fragment> })}</p>
            <Buttons Button={Yours} label={t("Your buttons", "你改过的按钮")} />
          </div>
          <div className={panel}>
            <h3 className="flex items-center gap-2 text-sm font-medium"><span aria-hidden className="size-2 rounded-full bg-(--mark)" />{t("What upstream changed", "上游改的")}</h3>
            <p className={words}>{upstream.added.map((a) => <Word key={a} by="upstream">{`size: ${a}`}</Word>)}{upstream.imports.map((a) => <Word key={a} by="upstream">{`from "${a}"`}</Word>)}</p>
            <Buttons Button={Theirs} label={t("Upstream buttons", "上游的按钮")} />
          </div>
        </div>
        <svg aria-hidden viewBox="0 0 40 200" preserveAspectRatio="none" className="hidden h-full max-h-64 w-full lg:block"><path d="M0 40C24 40 14 100 40 100" className="stroke-(--mine)" fill="none" strokeWidth="1.500" vectorEffect="non-scaling-stroke" /><path d="M0 160C24 160 14 100 40 100" className="stroke-(--mark)" fill="none" strokeWidth="1.500" vectorEffect="non-scaling-stroke" /></svg>
        <div className={cn(panel, "shadow-lg sm:p-6")}>
          <h3 className="flex items-center gap-2 text-base font-medium"><GitMergeIcon aria-hidden className="size-4" />{t("Merged: both kept", "合出来的：两边都在")}</h3>
          <p className={words}>{mine.swaps.map((swap) => <Word key={swap} by="mine">{swap.split(" → ")[1]}</Word>)}{upstream.added.map((a) => <Word key={a} by="upstream">{`size: ${a}`}</Word>)}{upstream.imports.map((a) => <Word key={a} by="upstream">{`from "${a}"`}</Word>)}</p>
          <Buttons Button={Merged} label={t("Merged buttons", "合出来的按钮")} />
          <p className="text-sm text-muted-foreground">{t("Your corners, height and shadow. Upstream's new sizes and imports. When both sides set the same thing differently, it stops and asks.", "你的圆角、高度和阴影都在，上游的新尺寸和新引用也进来了。两边把同一处改成不同的值，它就停下来问你。")}</p>
          <details className="group -mx-1">
            <summary className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11">
              <ArrowDownIcon aria-hidden className="size-4 group-open:rotate-180" />{t("Read the merged file", "看合出来的完整源码")}
            </summary>
            <div className="flex flex-col gap-2 pt-2">
              <p className="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
                <span><span aria-hidden className="mr-1.5 inline-block size-2 rounded-full bg-(--mine)" />{t("holds your edit", "带着你的改动")}</span>
                <span><span aria-hidden className="mr-1.5 inline-block size-2 rounded-full bg-(--mark)" />{t("came from upstream", "来自上游")}</span>
              </p>
              <Code code={data.merged} label={t("Merged button.tsx", "合出来的 button.tsx")}><MergedSource /></Code>
            </div>
          </details>
        </div>
      </div>
      <p className="-mt-6 text-xs text-muted-foreground">{t("Both files are real: shadcn/ui's button as published on 2026-01-05 and on 2026-12-18. The three edits were made for this example.", "原版和新版这两个文件是真的：shadcn/ui 的按钮在 2026-01-05 和 2026-12-18 的版本。那三处改动是为演示改的。")}</p>
    </section>
  )
}
