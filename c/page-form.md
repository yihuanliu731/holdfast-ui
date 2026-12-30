# Form page (`page-form`)

A page for creating or editing one thing: a longer form has its parts listed on the left and a preview on the right that follows what is typed, with a list of what to fix, a Save button that stays in sight, and a question before unsaved changes are lost.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/page-form
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/page-form
```

## Use

```tsx
import { PageForm } from "@/components/holdfast-ui/page-form"
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Input } from "@/components/ui/input"

const [saved, setSaved] = useState("")
const [name, setName] = useState(saved)

<PageForm
  title="New project"
  dirty={name !== saved}
  validate={() => (name ? [] : [{ id: "name", label: "Name", message: "Enter a name." }])}
  onSubmit={async () => { await api.create({ name }); setSaved(name) }}
>
  {(error) => (
    <FormRow id="name" label="Name" error={error("name")}>
      {(control) => <Input {...control} value={name} onChange={(e) => setName(e.target.value)} />}
    </FormRow>
  )}
</PageForm>
```

## When to use it

- One thing to fill in, saved with one button.

## When to use something else

- Unrelated settings saved separately: use `page-settings`.
- Fewer than about eight fields next to a list: use `adaptive-dialog`.

## Props

### PageForm

| Name | Type | Default | What it does |
|---|---|---|---|
| `title` | `ReactNode` |  | Page title. |
| `description` | `ReactNode` |  | One line under it. |
| `children` | `(error: (id) => string \| undefined) => ReactNode` |  | Your form rows. |
| `validate` | `() => FormSummaryError[]` |  | What is wrong right now. |
| `onSubmit` | `() => unknown` |  | Save. Return errors to reject fields, throw on failure. |
| `dirty` | `boolean` |  | There are unsaved changes. Links, reloading and closing the tab then ask first. The browser’s back button does not, guard that in your router. |
| `sections` | `{ id, label, fields? }[]` |  | The parts of a longer form, listed on the left. `fields` are the ids of its rows, so the list can say where something has to be fixed. |
| `aside` | `ReactNode` |  | Stays in sight beside the form: a preview, a summary, what it costs. |
| `onCancel` | `() => void` |  | Shows Cancel. |
| `labels` | `{ submit, pending, success, error, cancel, unsaved, … }` |  | Replace any of the built-in texts. |
| `className` | `string` |  | Added to the outer element. |

### FormSection

| Name | Type | Default | What it does |
|---|---|---|---|
| `id` | `string` |  | The `id` it has in `sections`. |
| `title` | `ReactNode` |  | Its heading. |
| `description` | `ReactNode` |  | One line under it. |
| `children` | `ReactNode` |  | Form rows. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter | In a one-line field, saves. Ignored while saving. |
| Escape | On the leave question, keeps editing. |

## Reduced motion

The spinner stands still.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `card`
- holdfast-ui `async-button`
- holdfast-ui `confirm`
- holdfast-ui `form-row`
- holdfast-ui `page-shell`

## Changes

- 0.3.0, 2026-12-28: Parts with a list beside them, a preview or summary that stays in sight, and buttons that do too. A short form looks as it did. Content on a sheet, buttons on the tray.
- 0.2.0, 2026-12-23: New look: no grey foot.
- 0.1.0, 2026-12-23: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { CircleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { AsyncButton, type AsyncButtonStatus } from "@/components/holdfast-ui/async-button"
import { ConfirmHost } from "@/components/holdfast-ui/confirm"
import { FormSummary, type FormSummaryError } from "@/components/holdfast-ui/form-row"
import { PageHeader, SectionNav, useLeaveGuard } from "@/components/holdfast-ui/page-shell"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

export const pageFormLabels = {
  en: {
    submit: "Save",
    pending: "Saving…",
    success: "Saved",
    error: "Try again",
    cancel: "Cancel",
    unsaved: "Unsaved changes",
    failed: "Nothing was saved, and what you typed is still here.",
    sections: "Parts of this form",
    toFix: (n: number) => `${n} to fix`,
  },
  zh: {
    submit: "保存",
    pending: "正在保存…",
    success: "已保存",
    error: "重试",
    cancel: "取消",
    unsaved: "有改动还没保存",
    failed: "保存失败。填写的内容还在，可以重试。",
    sections: "表单的各部分",
    toFix: (n: number) => `${n} 处要改`,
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
  /** The parts of a longer form, in order, each with a `FormSection` of the same `id`. Shown as a list on the left; `fields` lets it say where something has to be fixed. */
  sections?: { id: string; label: string; fields?: string[] }[]
  /** Stays in sight beside the form: a preview that follows what is typed, a summary, what it costs. Below the form on small screens. */
  aside?: React.ReactNode
  /** Shows a Cancel button. Called once nothing is lost, or the person agreed to lose it. */
  onCancel?: () => void
  labels?: Partial<(typeof pageFormLabels)["en"]>
  className?: string
}

export interface FormSectionProps {
  /** The `id` it has in `sections`. */
  id: string
  title: React.ReactNode
  description?: React.ReactNode
  /** `FormRow`s. Two stand side by side in a `grid @md:grid-cols-2`. */
  children: React.ReactNode
}

/** One part of a longer form, on a sheet of its own. */
export function FormSection({ id, title, description, children }: FormSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn(surface.sheet, "scroll-mt-20 gap-4 p-4 pb-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5 sm:pb-3")}>
      <div>
        <h2 id={`${id}-title`} className="text-base font-semibold wrap-anywhere">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-pretty text-muted-foreground wrap-anywhere">{description}</p>}
      </div>
      <div className="@container flex min-w-0 flex-col gap-1">{children}</div>
    </section>
  )
}

export function PageForm({ title, description, children, validate, onSubmit, dirty, sections, aside, onCancel, labels, className }: PageFormProps) {
  const t = useLabels(pageFormLabels, labels)
  const [status, setStatus] = React.useState<AsyncButtonStatus>("idle")
  const [attempt, setAttempt] = React.useState(0)
  const [rejected, setRejected] = React.useState<FormSummaryError[]>([])
  const [failure, setFailure] = React.useState<string>()
  const busy = React.useRef(false)
  const finished = React.useRef(-Infinity)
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
    // A double click on a quick save: the second press meant the first one.
    if (busy.current || performance.now() - finished.current < 500) return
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
        finished.current = performance.now()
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
    <div data-slot="page-form" className={cn("flex w-full min-w-0 flex-col gap-6", (sections || aside) && "@container", className)}>
      <PageHeader title={title} description={description} />
      <div className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-6", aside && "@4xl:grid-cols-[minmax(0,1fr)_20rem]", aside && sections && "@5xl:grid-cols-[9rem_minmax(0,1fr)_20rem]", sections && !aside && "@4xl:grid-cols-[9rem_minmax(0,1fr)]")}>
      {sections && (
        <SectionNav
          label={t.sections}
          items={sections.map(({ id, label, fields = [] }) => {
            const wrong = errors.filter((one) => fields.includes(one.id)).length
            return { id, label, note: wrong > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-destructive/10 px-1.5 text-xs leading-5 font-medium text-destructive tabular-nums"><span aria-hidden>{wrong}</span><span className="sr-only">{t.toFix(wrong)}</span></span> }
          })}
          className={cn("sticky top-20 -ms-2.5 hidden", aside ? "@5xl:block" : "@4xl:block")}
        />
      )}
      <form noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-4">
        <FormSummary errors={errors} attempt={attempt} />
        <Card className={cn(surface.tray, sections && "overflow-clip")}>
          {/* The last row keeps a line free for its error, which is room enough. */}
          <CardContent className={sections ? "flex min-w-0 flex-col gap-1 p-0" : cn(surface.sheet, "gap-1 p-4 pb-2")}>{children(error)}</CardContent>
          {/* A long form keeps its buttons in sight. */}
          <CardFooter className={cn("flex-col items-stretch gap-3 border-t-0 bg-transparent px-3 py-2.5", sections && "sticky bottom-0 z-10 -mx-1 -mb-1 rounded-none bg-secondary px-4 pb-3 dark:bg-background")}>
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
              <AsyncButton type="submit" status={status} labels={{ pending: t.pending, success: t.success, error: t.error, failed: "" }} className="max-w-full">
                {t.submit}
              </AsyncButton>
            </div>
          </CardFooter>
        </Card>
      </form>
      {aside && <aside className="min-w-0 @4xl:sticky @4xl:top-20">{aside}</aside>}
      </div>
      <ConfirmHost />
    </div>
  )
}
```
