"use client"

import * as React from "react"
import { CircleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { Card, CardContent, CardFooter } from "@/registry/base-nova/ui/card"
import { AsyncButton, type AsyncButtonStatus } from "@/registry/base-nova/components/holdfast-ui/async-button"
import { ConfirmHost } from "@/registry/base-nova/components/holdfast-ui/confirm"
import { FormSummary, type FormSummaryError } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { PageHeader, useLeaveGuard } from "@/registry/base-nova/components/holdfast-ui/page-shell"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

export const pageFormLabels = {
  en: {
    submit: "Save",
    pending: "Saving…",
    success: "Saved",
    error: "Not saved, try again",
    cancel: "Cancel",
    unsaved: "Unsaved changes",
    failed: "Nothing was saved, and what you typed is still here.",
  },
  zh: {
    submit: "保存",
    pending: "正在保存…",
    success: "保存好了",
    error: "没保存上，再试一次",
    cancel: "取消",
    unsaved: "有改动还没保存",
    failed: "这次什么都没存上，填的内容还在。",
  },
}

export interface PageFormProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** Your `FormRow`s. Pass `error(id)` to each, with the same `id` as the row. */
  children: (error: (id: string) => string | undefined) => React.ReactNode
  /** What is wrong right now. Shown from the first press of Save on. */
  validate?: () => FormSummaryError[]
  /** Save. Return errors if the server rejects a field, throw if saving failed. */
  onSubmit: () => unknown
  /** Something differs from what is saved. Leaving then asks first. */
  dirty: boolean
  /** Shows a Cancel button. Called once nothing is lost, or the person agreed to lose it. */
  onCancel?: () => void
  labels?: Partial<(typeof pageFormLabels)["en"]>
  className?: string
}

export function PageForm({ title, description, children, validate, onSubmit, dirty, onCancel, labels, className }: PageFormProps) {
  const t = useLabels(pageFormLabels, labels)
  const [status, setStatus] = React.useState<AsyncButtonStatus>("idle")
  const [attempt, setAttempt] = React.useState(0)
  const [rejected, setRejected] = React.useState<FormSummaryError[]>([])
  const [failure, setFailure] = React.useState<string>()
  const busy = React.useRef(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const leave = useLeaveGuard(dirty)

  const errors = [...(attempt ? (validate?.() ?? []) : []), ...rejected]
  const error = (id: string) => errors.find((e) => e.id === id)?.message
  const refuse = () => {
    setAttempt((n) => n + 1)
    setStatus("idle")
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy.current) return
    clearTimeout(timer.current)
    setFailure(undefined)
    setRejected([])
    if (validate?.().length) return refuse()
    busy.current = true
    setStatus("pending")
    try {
      const answer = await onSubmit()
      if (Array.isArray(answer) && answer.length) {
        setRejected(answer as FormSummaryError[])
        refuse()
      } else {
        setAttempt(0)
        setStatus("success")
        timer.current = setTimeout(() => setStatus("idle"), 1600)
      }
    } catch (cause) {
      setStatus("error")
      setFailure(cause instanceof Error ? cause.message : "")
    } finally {
      busy.current = false
    }
  }

  return (
    <div data-slot="page-form" className={cn("flex w-full min-w-0 flex-col gap-4", className)}>
      <PageHeader title={title} description={description} />
      <form noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-4">
        <FormSummary errors={errors} attempt={attempt} />
        <Card>
          <CardContent className="flex min-w-0 flex-col gap-3">{children(error)}</CardContent>
          <CardFooter className="flex-col items-stretch gap-3">
            {failure !== undefined && (
              <div role="alert" className="flex gap-2 text-destructive">
                <CircleAlertIcon aria-hidden className="mt-1 size-4 shrink-0" />
                <p className="min-w-0 wrap-anywhere">{t.failed} {failure}</p>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <p className="min-w-0 flex-1 text-muted-foreground">{dirty && t.unsaved}</p>
              {onCancel && (
                <Button type="button" variant="outline" className={touch} onClick={async () => { if (await leave()) onCancel() }}>
                  {t.cancel}
                </Button>
              )}
              <AsyncButton type="submit" status={status} labels={{ pending: t.pending, success: t.success, error: t.error }} className="max-w-full">
                {t.submit}
              </AsyncButton>
            </div>
          </CardFooter>
        </Card>
      </form>
      <ConfirmHost />
    </div>
  )
}
