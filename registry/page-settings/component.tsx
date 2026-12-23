"use client"

import * as React from "react"
import { CircleAlertIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/base-nova/ui/card"
import { AsyncButton, type AsyncButtonStatus } from "@/registry/base-nova/components/holdfast-ui/async-button"
import { confirm, ConfirmHost, type ConfirmOptions } from "@/registry/base-nova/components/holdfast-ui/confirm"
import { PageHeader, useLeaveGuard } from "@/registry/base-nova/components/holdfast-ui/page-shell"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

export const pageSettingsLabels = {
  en: {
    save: "Save",
    pending: "Saving…",
    success: "Saved",
    error: "Try again",
    discard: "Undo changes",
    unsaved: "Unsaved changes",
    failed: "These settings were not saved.",
    danger: "Danger zone",
  },
  zh: {
    save: "保存",
    pending: "正在保存…",
    success: "已保存",
    error: "重试",
    discard: "撤销改动",
    unsaved: "有改动还没保存",
    failed: "这一组设置保存失败，请重试。",
    danger: "危险操作",
  },
}

/** Lets each group tell the page whether it has something unsaved. */
const DirtyContext = React.createContext<(id: string, dirty: boolean) => void>(() => {})

export interface PageSettingsProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** `SettingsGroup`s, and a `DangerZone` last. */
  children: React.ReactNode
  className?: string
}

export function PageSettings({ title, description, children, className }: PageSettingsProps) {
  const [unsaved, setUnsaved] = React.useState<ReadonlySet<string>>(new Set())
  const report = React.useCallback((id: string, dirty: boolean) => {
    setUnsaved((old) => {
      if (old.has(id) === dirty) return old
      const next = new Set(old)
      if (dirty) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])
  useLeaveGuard(unsaved.size > 0)

  return (
    <DirtyContext value={report}>
      <div data-slot="page-settings" className={cn("flex w-full min-w-0 flex-col gap-6", className)}>
        <PageHeader title={title} description={description} />
        {children}
        <ConfirmHost />
      </div>
    </DirtyContext>
  )
}

export interface SettingsGroupProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** Something in this group differs from what is saved. */
  dirty: boolean
  /** Saves this group only. Throw to say it failed. */
  onSave: () => unknown
  /** Shows a button that puts the saved values back. */
  onReset?: () => void
  /** The settings, usually `FormRow`s around a checkbox or a select. A switch would say it applies at once. */
  children: React.ReactNode
  labels?: Partial<(typeof pageSettingsLabels)["en"]>
  className?: string
}

export function SettingsGroup({ title, description, dirty, onSave, onReset, children, labels, className }: SettingsGroupProps) {
  const t = useLabels(pageSettingsLabels, labels)
  const id = React.useId()
  const report = React.useContext(DirtyContext)
  const [status, setStatus] = React.useState<AsyncButtonStatus>("idle")
  const [failure, setFailure] = React.useState<string>()
  const busy = React.useRef(false)
  const finished = React.useRef(-Infinity)
  const save = React.useRef<HTMLButtonElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  React.useEffect(() => {
    report(id, dirty)
    return () => report(id, false)
  }, [report, id, dirty])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    // A double click on a quick save: the second press meant the first one.
    if (busy.current || !dirty || performance.now() - finished.current < 500) return
    busy.current = true
    clearTimeout(timer.current)
    setFailure(undefined)
    setStatus("pending")
    try {
      await onSave()
      finished.current = performance.now()
      setStatus("success")
      timer.current = setTimeout(() => setStatus("idle"), 1600)
    } catch (cause) {
      setStatus("error")
      setFailure(cause instanceof Error ? cause.message : "")
    } finally {
      busy.current = false
    }
  }

  // Nothing to save and nothing to report: the button rests, but stays reachable.
  const resting = !dirty && status !== "pending" && status !== "success"
  // A failure belongs to the values that were sent; once they are undone it is history.
  const failed = dirty && failure !== undefined

  return (
    <form noValidate onSubmit={submit} aria-labelledby={`${id}-title`} className={cn("w-full min-w-0", className)}>
      <Card>
        <CardHeader>
          <CardTitle>
            <h2 id={`${id}-title`} className="font-semibold wrap-anywhere">{title}</h2>
          </CardTitle>
          {description && <CardDescription className="wrap-anywhere">{description}</CardDescription>}
        </CardHeader>
        <CardContent className="flex min-w-0 flex-col gap-1 has-data-[label=apart]:gap-0">{children}</CardContent>
        <CardFooter className="flex-col items-stretch gap-3 bg-transparent py-3">
          {failed && (
            <div role="alert" className="flex gap-2 text-destructive">
              <CircleAlertIcon aria-hidden className="mt-1 size-4 shrink-0" />
              <p className="min-w-0 wrap-anywhere">{t.failed} {failure}</p>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <p className="min-w-0 flex-1 text-muted-foreground">{dirty && t.unsaved}</p>
            {dirty && onReset && (
              <Button
                type="button"
                variant="ghost"
                className={touch}
                onClick={() => {
                  if (busy.current) return
                  onReset()
                  setStatus("idle")
                  // This button is about to go.
                  save.current?.focus()
                }}
              >
                {t.discard}
              </Button>
            )}
            <AsyncButton
              ref={save}
              type="submit"
              // Outline until there is something to save, so that a page of groups has one loud button at most per change.
              variant={resting ? "outline" : "default"}
              status={resting ? "idle" : status}
              labels={{ pending: t.pending, success: t.success, error: t.error, failed: "" }}
              aria-disabled={resting || status === "pending" || undefined}
              className={cn("max-w-full", resting && "aria-disabled:cursor-default aria-disabled:opacity-60")}
            >
              {t.save}
            </AsyncButton>
          </div>
        </CardFooter>
      </Card>
    </form>
  )
}

export interface DangerZoneProps {
  /** `DangerAction`s. */
  children: React.ReactNode
  labels?: Partial<(typeof pageSettingsLabels)["en"]>
  className?: string
}

export function DangerZone({ children, labels, className }: DangerZoneProps) {
  const t = useLabels(pageSettingsLabels, labels)
  return (
    <Card className={cn("ring-destructive/40", className)}>
      <CardHeader>
        <CardTitle>
          <h2 className="flex items-center gap-2 font-semibold text-destructive">
            <TriangleAlertIcon aria-hidden className="size-4 shrink-0" />
            {t.danger}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col divide-y">{children}</CardContent>
    </Card>
  )
}

export interface DangerActionProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** The words on the button: “Delete workspace”. */
  actionLabel: string
  /** What the confirmation says. Its button says the same as `actionLabel` unless you set `confirmText`. */
  ask: Pick<ConfirmOptions, "title" | "description" | "consequences" | "confirmText">
  /** Does it. Throw to keep the question open with the reason. */
  run: () => unknown
}

export function DangerAction({ title, description, actionLabel, ask, run }: DangerActionProps) {
  return (
    <div data-slot="danger-action" className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1 basis-48">
        <h3 className="font-medium wrap-anywhere">{title}</h3>
        {description && <p className="text-muted-foreground wrap-anywhere">{description}</p>}
      </div>
      <Button variant="destructive" className={cn(touch, "h-auto min-h-8 max-w-full py-1 whitespace-normal")} onClick={() => void confirm({ confirmText: actionLabel, ...ask, tone: "danger", onConfirm: run })}>
        {actionLabel}
      </Button>
    </div>
  )
}
