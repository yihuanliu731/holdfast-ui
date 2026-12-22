import * as React from "react"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useT } from "../lib/i18n"
import { card } from "../parts/rich"

interface ConfirmModule {
  confirm?: (request: Record<string, unknown>) => Promise<boolean>
  ConfirmHost?: React.ComponentType
}
// The real component as soon as the folder is there.
const found = Object.values(import.meta.glob<ConfirmModule>("../../../registry/confirm/component.tsx", { eager: true }))[0]
const real = found?.confirm && found.ConfirmHost ? { confirm: found.confirm, Host: found.ConfirmHost } : undefined

export function Danger() {
  const t = useT()
  const [deleted, setDeleted] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const restore = React.useRef<HTMLButtonElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const words = {
    title: t("Delete the project “Atlas”?", "删除项目「Atlas」？"),
    description: t("This cannot be undone.", "删掉就找不回来了。"),
    consequences: [t("12 files are deleted", "12 个文件会被删除"), t("3 members lose access", "3 位成员会失去访问权限")],
    confirmText: t("Delete project", "删除项目"),
    cancelText: t("Keep it", "先留着"),
  }
  // The trigger goes away with the project, so focus moves to what replaced it.
  React.useEffect(() => { if (deleted) restore.current?.focus() }, [deleted])
  const ask = async () => {
    if (await real!.confirm({ ...words, tone: "danger", returnFocus: () => restore.current })) setDeleted(true)
  }
  return (
    <section aria-labelledby="try-confirm" className={`${card} flex flex-col gap-3`}>
      <h3 id="try-confirm" className="text-base font-medium">{t("A dangerous action asks first", "危险操作先问清楚")}</h3>
      <p className="text-sm text-muted-foreground">
        {deleted ? t("“Atlas” is deleted. Nothing real happened, this is an example.", "「Atlas」删掉了。只是演示，什么都没真的发生。") : t("The dialog says what will happen, and focus starts on the way out.", "弹窗写明后果，焦点先停在取消上。")}
      </p>
      {deleted ? (
        <Button ref={restore} variant="outline" className="self-start" onClick={() => { setDeleted(false); requestAnimationFrame(() => trigger.current?.focus()) }}>{t("Start over", "重新来一次")}</Button>
      ) : real ? (
        <Button ref={trigger} variant="destructive" className="self-start" onClick={() => void ask()}>{words.confirmText}</Button>
      ) : (
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger render={<Button ref={trigger} variant="destructive" className="self-start" />}>{words.confirmText}</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{words.title}</AlertDialogTitle>
              <AlertDialogDescription>{words.description}</AlertDialogDescription>
            </AlertDialogHeader>
            <ul className="list-disc pl-5 text-sm">{words.consequences.map((c) => <li key={c}>{c}</li>)}</ul>
            <AlertDialogFooter>
              <AlertDialogCancel>{words.cancelText}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => { setOpen(false); setDeleted(true) }}>{words.confirmText}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      {real ? <real.Host /> : <p className="text-xs text-muted-foreground">{t("Placeholder built on shadcn/ui AlertDialog until our confirm component lands.", "这里暂时用 shadcn/ui 的 AlertDialog 顶着，confirm 组件合进来后换掉。")}</p>}
    </section>
  )
}
