# Form row (`form-row`)

A label, a hint, a control and its error, wired together for screen readers. The line for the error is reserved, so the page does not jump when one appears.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/form-row
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/form-row
```

## Use

```tsx
import { FormRow, FormSummary } from "@/components/holdfast-ui/form-row"
import { Input } from "@/components/ui/input"

<FormSummary errors={errors} attempt={failedSubmits} />
{/* Rows sit close together: each one already keeps a line free for its message. */}
<div className="flex flex-col gap-1">
  <FormRow id="email" label="Email" required error={errors.find((e) => e.id === "email")?.message}>
    {(control) => <Input {...control} type="email" />}
  </FormRow>
</div>
```

## When to use it

- Any field with a name: Input, Textarea, Select, a search select.
- Long forms: add `FormSummary` so a failed submit lists what is wrong.

## When to use something else

- A single checkbox or switch whose text sits beside it. Use shadcn/ui `field`.
- A group of radio buttons or checkboxes. It needs a `fieldset` and a legend; use `field`.

## Props

### FormRow

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `ReactNode` |  | The name of the field. |
| `children` | `(control) => ReactNode` |  | Spread `control` (`id`, `aria-describedby`, `aria-invalid`, `aria-required`) onto your control. |
| `hint` | `ReactNode` |  | Help that is always visible. |
| `error` | `ReactNode` |  | What is wrong and what to do. Empty means fine. |
| `required` | `boolean` | `false` | Shows “Required” and sets `aria-required`. It does not validate. |
| `id` | `string` |  | The control’s id, for `FormSummary` to link to. |
| `labelPosition` | `"top" \| "left" \| "apart"` | `"top"` | `left` puts both side by side from 640 px up. `apart` is for settings: the control at the far end, a line between rows, and no line kept free for an error. |
| `labels` | `{ required, summary }` |  | Replace the built-in texts. |

### FormSummary

| Name | Type | Default | What it does |
|---|---|---|---|
| `errors` | `{ id, label, message }[]` |  | One entry per wrong field, in page order. `id` matches the row’s `id`. |
| `attempt` | `number` |  | How many submits have failed. Focus moves to the list each time it goes up; 0 hides it. |
| `labels` | `{ required, summary }` |  | Replace the built-in texts. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Tab | From the error list, goes through the listed errors. In Safari use Option+Tab unless full keyboard access is on. |
| Enter | On a listed error, moves focus to its field. |

## Reduced motion

The error is simply there.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `label`

## Changes

- 0.3.0, 2026-12-28: An error drops in under the field, which shakes its head once.
- 0.2.0, 2026-12-23: New: `labelPosition="apart"` for settings.
- 0.1.0, 2026-12-23: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { CircleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Label } from "@/components/ui/label"
import { useChanged } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"

export const formRowLabels = {
  en: { required: "Required", summary: (count: number) => (count === 1 ? "1 thing to fix" : `${count} things to fix`) },
  zh: { required: "必填", summary: (count: number) => `有 ${count} 处需要改` },
}

/** Spread this onto the control: Input, Textarea, SelectTrigger or anything that passes it on. */
export interface FormRowControlProps {
  id: string
  "aria-describedby": string | undefined
  "aria-invalid": true | undefined
  "aria-required": true | undefined
}

export interface FormRowProps extends Omit<React.ComponentProps<"div">, "children" | "id"> {
  label: React.ReactNode
  hint?: React.ReactNode
  /** What is wrong and what to do about it. Empty means the field is fine. */
  error?: React.ReactNode
  required?: boolean
  /** The id of the control. Set it when a `FormSummary` has to link here. */
  id?: string
  /** `left` puts both side by side from 640 px up. `apart` is the row of a settings page: the control at the far end, a line between rows, no line kept free for an error. */
  labelPosition?: "top" | "left" | "apart"
  labels?: Partial<(typeof formRowLabels)["en"]>
  children: (control: FormRowControlProps) => React.ReactNode
}

const shown = (node: React.ReactNode) => node !== undefined && node !== null && node !== false && node !== ""

export function FormRow({ label, hint, error, required = false, id, labelPosition = "top", labels, className, children, ...props }: FormRowProps) {
  const t = useLabels(formRowLabels, labels)
  const own = React.useId()
  const turned = useChanged(shown(error))
  const controlId = id ?? `${own}-control`
  const hintId = `${own}-hint`
  const errorId = `${own}-error`
  const describedBy = [shown(hint) && hintId, shown(error) && errorId].filter(Boolean).join(" ")
  const left = labelPosition === "left"
  const apart = labelPosition === "apart"

  return (
    <div
      data-slot="form-row"
      data-label={labelPosition}
      className={cn(
        "w-full",
        apart ? "flex flex-wrap items-center gap-x-6 gap-y-1.5 border-t py-3 first:border-t-0 first:pt-0 last:pb-0" : "grid grid-cols-[minmax(0,1fr)] gap-1.5",
        left && "sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-4",
        className
      )}
      {...props}
    >
      {/* The padding lines the label text up with the text inside a 32 px (touch: 44 px) control. */}
      <div data-slot="form-row-heading" className={cn("flex min-w-0 flex-col gap-1", apart && "flex-1 basis-40 gap-0.5", left && "sm:pt-1.5 sm:pointer-coarse:pt-3")}>
        <Label htmlFor={controlId} className="flex-wrap items-baseline gap-x-1.5 gap-y-0 leading-5 wrap-anywhere">
          {label}
          {/* Hidden from screen readers, which hear `aria-required` on the control. */}
          {required && <span aria-hidden className="text-xs font-normal text-muted-foreground">{t.required}</span>}
        </Label>
        {shown(hint) && <div id={hintId} className="text-sm text-muted-foreground wrap-anywhere">{hint}</div>}
      </div>
      <div className={apart ? "contents" : "flex min-w-0 flex-col gap-1.5"}>
        <div className={cn("flex min-w-0 flex-col items-start *:max-w-full", apart && "max-w-full", turned && shown(error) && "animate-hf-nudge motion-reduce:animate-none")}>
          {children({ id: controlId, "aria-describedby": describedBy || undefined, "aria-invalid": shown(error) || undefined, "aria-required": required || undefined })}
        </div>
        {/* Always there and one line high, so an error does not push the page down. */}
        <div id={errorId} data-slot="form-row-error" aria-live="polite" className={cn("min-h-5 text-sm/5 text-destructive wrap-anywhere", apart && "basis-full empty:absolute")}>
          {shown(error) && (
            <div className={cn("flex gap-1.5", turned && "animate-hf-rise [--hf-from:-0.4em] motion-reduce:animate-none")}>
              <CircleAlertIcon aria-hidden className={cn("mt-0.5 size-4 shrink-0", turned && "animate-hf-pop motion-reduce:animate-none")} />
              <span className="min-w-0">{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export interface FormSummaryError {
  /** The `id` given to the field's `FormRow`. */
  id: string
  label: string
  message: string
}

export interface FormSummaryProps extends Omit<React.ComponentProps<"div">, "children"> {
  errors: FormSummaryError[]
  /** How many submits have failed. Each time it goes up, focus moves to the list. */
  attempt: number
  labels?: Partial<(typeof formRowLabels)["en"]>
}

export function FormSummary({ errors, attempt, labels, className, ref, ...props }: FormSummaryProps) {
  const t = useLabels(formRowLabels, labels)
  const titleId = React.useId()
  const box = React.useRef<HTMLDivElement>(null)
  const answered = React.useRef(0)
  const visible = attempt > 0 && errors.length > 0
  // Whoever passes a ref gets the same element, and ours stays.
  React.useImperativeHandle(ref, () => box.current!)

  // Once per attempt: errors that change while the user types must not pull focus back.
  // Errors that arrive after `attempt` went up (a server check) still get it.
  React.useEffect(() => {
    if (attempt < answered.current) answered.current = attempt
    if (!visible || attempt === answered.current) return
    answered.current = attempt
    box.current?.focus()
  }, [attempt, visible])

  if (!visible) return null

  const jump = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    const field = event.currentTarget.ownerDocument.getElementById(id)
    if (!field) return
    field.focus({ preventScroll: true })
    // The whole row, so that the label and the message are on screen too.
    ;(field.closest("[data-slot=form-row]") ?? field).scrollIntoView({ block: "nearest" })
  }

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="group"
      aria-labelledby={titleId}
      data-slot="form-summary"
      className={cn("w-full rounded-xl border border-destructive/50 bg-card p-4 text-sm outline-none focus:ring-3 focus:ring-ring/50", className)}
      {...props}
    >
      <p id={titleId} className="flex items-center gap-1.5 font-medium text-destructive">
        <CircleAlertIcon aria-hidden className="size-4 shrink-0" />
        {t.summary(errors.length)}
      </p>
      <ul className="mt-1.5 flex flex-col">
        {errors.map((error) => (
          <li key={error.id}>
            <a href={`#${error.id}`} onClick={(event) => jump(event, error.id)} className="-mx-1.5 flex flex-wrap items-baseline gap-x-3 rounded-md px-1.5 py-1 transition-colors duration-150 outline-none wrap-anywhere hover:bg-destructive/8 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none pointer-coarse:min-h-11 pointer-coarse:items-center">
              <span className="font-medium">{error.label}</span>{" "}
              <span className="text-muted-foreground">{error.message}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
```
