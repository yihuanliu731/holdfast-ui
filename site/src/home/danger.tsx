import * as React from "react"
import { confirm, ConfirmHost } from "@/registry/base-nova/components/holdfast-ui/confirm"
import { Button } from "@/components/ui/button"
import { useT } from "../lib/i18n"
import { card } from "../parts/rich"

export function Danger() {
  const t = useT()
  const [deleted, setDeleted] = React.useState(false)
  const restore = React.useRef<HTMLButtonElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const ask = async () => {
    const yes = await confirm({
      title: t("Delete the project “Atlas”?", "删除项目「Atlas」？"),
      description: t("This cannot be undone.", "删掉就找不回来了。"),
      consequences: [t("12 files are deleted", "12 个文件会被删除"), t("3 members lose access", "3 位成员会失去访问权限")],
      confirmText: t("Delete project", "删除项目"),
      cancelText: t("Keep it", "先留着"),
      tone: "danger",
      onConfirm: () => new Promise((done) => setTimeout(done, 700)),
      // The trigger goes away with the project, so focus moves to what replaced it.
      returnFocus: () => (restore.current ?? trigger.current)!,
    })
    if (yes) { setDeleted(true); requestAnimationFrame(() => restore.current?.focus()) }
  }
  return (
    <section aria-labelledby="try-confirm" className={`${card} flex flex-col gap-3`}>
      <h3 id="try-confirm" className="text-base font-medium">{t("A dangerous action asks first", "危险操作先问清楚")}</h3>
      <p className="text-sm text-muted-foreground">
        {deleted ? t("“Atlas” is deleted. Nothing real happened, this is an example.", "「Atlas」删掉了。只是演示，什么都没真的发生。") : t("The dialog says what will be lost, and focus starts on the way out.", "弹窗写明会失去什么，焦点先停在取消上。")}
      </p>
      {deleted
        ? <Button ref={restore} variant="outline" className="self-start" onClick={() => { setDeleted(false); requestAnimationFrame(() => trigger.current?.focus()) }}>{t("Start over", "重新来一次")}</Button>
        : <Button ref={trigger} variant="destructive" className="self-start" onClick={() => void ask()}>{t("Delete project", "删除项目")}</Button>}
      <ConfirmHost />
    </section>
  )
}
