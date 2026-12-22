import * as React from "react"
import { ArrowDownIcon, GitMergeIcon } from "lucide-react"
import { cn } from "cn"
import { Button as Merged } from "virtual:showcase/merged"
import { Button as Theirs } from "virtual:showcase/theirs"
import { Button as Yours } from "virtual:showcase/yours"
import data from "../../data/showcase.json"
import { useT } from "../lib/i18n"
import { Code, highlight } from "../parts/code"
import { card, Rich } from "../parts/rich"
import { compare } from "./diff"

const mine = compare(data.original, data.yours)
const upstream = compare(data.original, data.theirs)

function Buttons({ Button, label }: { Button: typeof Merged; label: string }) {
  const t = useT()
  return (
    <div role="group" aria-label={label} className="flex min-h-16 flex-wrap items-center gap-2 rounded-lg border border-dashed bg-background p-3">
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
    <span key={i} data-from={from} className={cn("block min-h-5 border-l-2 border-transparent pl-2", from === "mine" && "border-primary bg-accent", from === "upstream" && "border-info bg-muted")}>
      {highlight(line)}
    </span>
  ))
}

export function Merge() {
  const t = useT()
  const list = "flex list-disc flex-col gap-1 pl-5 text-sm"
  return (
    <section aria-labelledby="try-merge" className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 id="try-merge" className="text-xl font-semibold">{t("You changed a button. Upstream changed it too.", "你改过的按钮，上游也改了")}</h2>
        <p className="max-w-2xl text-sm text-muted-foreground">
          {t(
            "The update command merges class by class. Both files are real: shadcn/ui's button as published on 2026-01-05 and on 2026-12-18. The edits under “yours” were made for this example.",
            "更新命令按类名一个个合。两端的文件是真的：shadcn/ui 的按钮在 2026-01-05 和 2026-12-18 的版本。「你改的」这几处是为演示改的。",
          )}
        </p>
      </div>
      <div className="grid items-stretch gap-3 lg:grid-cols-3">
        <div className={cn(card, "flex flex-col gap-3")}>
          <h3 className="text-base font-medium">{t("What you changed", "你改的")}</h3>
          <ul className={list}>{mine.swaps.map((s) => <li key={s}><code className="font-mono text-xs">{s}</code></li>)}</ul>
          <div className="mt-auto"><Buttons Button={Yours} label={t("Your buttons", "你改过的按钮")} /></div>
        </div>
        <div className={cn(card, "order-last flex flex-col gap-3 border-primary ring-1 ring-primary lg:order-none")}>
          <h3 className="flex items-center gap-2 text-base font-medium"><GitMergeIcon aria-hidden className="size-4 text-primary" />{t("Merged: both kept", "合出来的：两边都在")}</h3>
          <ul className={list}>
            <li>{t("your corners, height and shadow", "你的圆角、高度、阴影")}</li>
            <li>{t("upstream's new sizes and imports", "上游的新尺寸和新写法")}</li>
          </ul>
          <div className="mt-auto"><Buttons Button={Merged} label={t("Merged buttons", "合出来的按钮")} /></div>
        </div>
        <div className={cn(card, "flex flex-col gap-3")}>
          <h3 className="text-base font-medium">{t("What upstream changed", "上游改的")}</h3>
          <ul className={list}>
            {upstream.added.length > 0 && <li><Rich>{`${t("new sizes", "新增尺寸")} ${upstream.added.map((a) => `\`${a}\``).join(" ")}`}</Rich></li>}
            {upstream.imports.length > 0 && <li><Rich>{`${t("imports now come from", "导入改从这里来")} ${upstream.imports.map((a) => `\`${a}\``).join(" ")}`}</Rich></li>}
            {upstream.reordered > 0 && <li>{t("class names put in a new order", "类名重新排了序")}</li>}
          </ul>
          <div className="mt-auto"><Buttons Button={Theirs} label={t("Upstream buttons", "上游的按钮")} /></div>
        </div>
      </div>
      <details className="group rounded-xl border bg-card">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring">
          <ArrowDownIcon aria-hidden className="size-4 group-open:rotate-180" />
          {t("Read the merged file", "看合出来的完整源码")}
        </summary>
        <div className="flex flex-col gap-2 p-3 pt-0">
          <p className="flex flex-wrap gap-x-4 text-xs text-muted-foreground">
            <span><span aria-hidden className="mr-1.5 inline-block size-2.5 rounded-sm bg-primary" />{t("holds your edit", "带着你的改动")}</span>
            <span><span aria-hidden className="mr-1.5 inline-block size-2.5 rounded-sm bg-info" />{t("came from upstream", "来自上游")}</span>
          </p>
          <Code code={data.merged} label={t("Merged button.tsx", "合出来的 button.tsx")}><MergedSource /></Code>
        </div>
      </details>
    </section>
  )
}
