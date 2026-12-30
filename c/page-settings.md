# Settings page (`page-settings`)

Settings in groups, listed on the left while the page scrolls. Each group shows its Save button once something in it was changed; the danger zone asks first, and so does leaving with something unsaved.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/page-settings
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/page-settings
```

## Use

```tsx
import { PageSettings, SettingsGroup, DangerZone, DangerAction } from "@/components/holdfast-ui/page-settings"
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Checkbox } from "@/components/ui/checkbox"

const [saved, setSaved] = useState(true)
const [digest, setDigest] = useState(saved)

<PageSettings title="Settings">
  <SettingsGroup title="Email" dirty={digest !== saved} onSave={async () => { await api.save({ digest }); setSaved(digest) }}>
    <FormRow label="Weekly digest" labelPosition="apart">{(control) => <Checkbox {...control} checked={digest} onCheckedChange={setDigest} />}</FormRow>
  </SettingsGroup>
  <DangerZone>
    <DangerAction title="Delete workspace" actionLabel="Delete workspace" ask={{ title: "Delete the workspace?", consequences: ["12 projects", "Access for 4 teammates"] }} run={api.remove} />
  </DangerZone>
</PageSettings>
```

## When to use it

- Many small choices that have little to do with each other.

## When to use something else

- Creating or editing one thing: use `page-form`.
- A single switch that applies at once: put it where it is used.

## Props

### PageSettings

| Name | Type | Default | What it does |
|---|---|---|---|
| `title` | `ReactNode` |  | Page title. |
| `description` | `ReactNode` |  | One line under it. |
| `outline` | `boolean` | `false` | Lists the groups on the left and marks the one being read. For more than about four. |
| `labels` | `{ groups }` |  | Replace the name of that list. |
| `children` | `ReactNode` |  | Groups, then the danger zone. |
| `className` | `string` |  | Added to the outer element. |

### SettingsGroup

| Name | Type | Default | What it does |
|---|---|---|---|
| `title` | `ReactNode` |  | Group title. |
| `description` | `ReactNode` |  | One line under it. |
| `dirty` | `boolean` |  | There are unsaved changes in this group. The browser’s back button does not ask before leaving, guard that in your router. |
| `onSave` | `() => unknown` |  | Saves this group. Throw on failure. |
| `id` | `string` |  | Its place on the page, for links to it. |
| `onReset` | `() => void` |  | Shows “Undo changes”. |
| `children` | `ReactNode` |  | The settings. |
| `labels` | `{ save, pending, success, error, discard, unsaved, failed }` |  | Replace any of the built-in texts. |
| `className` | `string` |  | Added to the form. |

### DangerZone

| Name | Type | Default | What it does |
|---|---|---|---|
| `children` | `ReactNode` |  | The dangerous actions. |
| `labels` | `{ danger }` |  | Replace the heading. |
| `className` | `string` |  | Added to the card. |

### DangerAction

| Name | Type | Default | What it does |
|---|---|---|---|
| `title` | `ReactNode` |  | What it is. |
| `description` | `ReactNode` |  | What it does. |
| `actionLabel` | `string` |  | The words on the button. |
| `ask` | `{ title, description?, consequences?, confirmText? }` |  | The confirmation. |
| `run` | `() => unknown` |  | Does it. Throw on failure. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Space | Ticks or clears a box. |
| Escape | Closes a confirmation; focus returns to the button. |

## Reduced motion

The spinner stands still, and the buttons of a group are there at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `card`
- holdfast-ui `async-button`
- holdfast-ui `confirm`
- holdfast-ui `page-shell`

## Changes

- 0.3.0, 2026-12-28: A list of the groups that follows the scrolling, with `outline`. The Save button of a group comes with the first change, and goes once it has said how it went. Each group is a sheet, with its button on the tray below.
- 0.2.0, 2026-12-23: New look: no grey foot, and settings with the control at the far end.
- 0.1.0, 2026-12-23: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { CircleAlertIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { AsyncButton, type AsyncButtonStatus } from "@/components/holdfast-ui/async-button"
import { confirm, ConfirmHost, type ConfirmOptions } from "@/components/holdfast-ui/confirm"
import { PageHeader, SectionNav, useLeaveGuard } from "@/components/holdfast-ui/page-shell"
import { still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { ease, touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"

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
    groups: "Groups of settings",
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
    groups: "设置分组",
  },
}

interface Group { id: string; title: React.ReactNode; dirty: boolean; danger?: boolean }
/** Lets each group tell the page its name, and whether it has something unsaved. */
const GroupContext = React.createContext<(id: string, group: Omit<Group, "id"> | null) => void>(() => {})

function useGroup(id: string, title: React.ReactNode, dirty: boolean, danger = false) {
  const report = React.useContext(GroupContext)
  React.useEffect(() => report(id, { title, dirty, danger }), [report, id, title, dirty, danger])
  React.useEffect(() => () => report(id, null), [report, id])
}

export interface PageSettingsProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** Lists the groups on the left, and marks the one being read. For more than about four of them. */
  outline?: boolean
  /** `SettingsGroup`s, and a `DangerZone` last. */
  children: React.ReactNode
  labels?: Partial<(typeof pageSettingsLabels)["en"]>
  className?: string
}

export function PageSettings({ title, description, outline = false, children, labels, className }: PageSettingsProps) {
  const t = useLabels(pageSettingsLabels, labels)
  const [groups, setGroups] = React.useState<Group[]>([])
  const report = React.useCallback((id: string, group: Omit<Group, "id"> | null) => {
    setGroups((old) => {
      const had = old.find((one) => one.id === id)
      if (!group) return had ? old.filter((one) => one !== had) : old
      if (had && had.title === group.title && had.dirty === group.dirty) return old
      const next = had ? old.map((one) => (one === had ? { id, ...group } : one)) : [...old, { id, ...group }]
      // In the order in which they stand on the page, whichever of them spoke first.
      const place = new Map([...document.querySelectorAll("[data-settings-group]")].map((element, i) => [element.id, i]))
      return next.sort((a, b) => (place.get(a.id) ?? 0) - (place.get(b.id) ?? 0))
    })
  }, [])
  useLeaveGuard(groups.some((group) => group.dirty))

  return (
    <GroupContext value={report}>
      <div data-slot="page-settings" className={cn("flex w-full min-w-0 flex-col gap-6", outline && "@container", className)}>
        <PageHeader title={title} description={description} />
        {outline ? (
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] items-start gap-x-10 @4xl:grid-cols-[11rem_minmax(0,1fr)]">
            <SectionNav
              label={t.groups}
              items={groups.map(({ id, title, dirty, danger }) => ({ id, label: title, tone: danger ? "danger" as const : undefined, note: dirty && <span className="size-2 shrink-0 rounded-full bg-warning-vivid"><span className="sr-only">{t.unsaved}</span></span> }))}
              className="sticky top-20 -ms-2.5 hidden @4xl:block"
            />
            <div className="flex min-w-0 flex-col gap-6">{children}</div>
          </div>
        ) : children}
        <ConfirmHost />
      </div>
    </GroupContext>
  )
}

export interface SettingsGroupProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** Something in this group differs from what is saved. */
  dirty: boolean
  /** Saves this group only. Throw to say it failed. */
  onSave: () => unknown
  /** Its place on the page, for links to it. */
  id?: string
  /** Shows a button that puts the saved values back. */
  onReset?: () => void
  /** The settings, usually `FormRow`s around a checkbox or a select. A switch would say it applies at once. */
  children: React.ReactNode
  labels?: Partial<(typeof pageSettingsLabels)["en"]>
  className?: string
}

export function SettingsGroup({ title, description, dirty, onSave, id: given, onReset, children, labels, className }: SettingsGroupProps) {
  const t = useLabels(pageSettingsLabels, labels)
  const own = React.useId(), id = given ?? own
  const [status, setStatus] = React.useState<AsyncButtonStatus>("idle")
  const [failure, setFailure] = React.useState<string>()
  const busy = React.useRef(false)
  const finished = React.useRef(-Infinity)
  const form = React.useRef<HTMLFormElement>(null), foot = React.useRef<HTMLDivElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  useGroup(id, title, dirty)
  const latest = React.useRef(dirty)
  React.useLayoutEffect(() => { latest.current = dirty })
  // There is a button once there is something to save, and until it has said how that went.
  const open = dirty || status === "pending" || status === "success"
  const was = React.useRef({ open, height: 0 })
  React.useLayoutEffect(() => {
    const element = foot.current!, from = was.current.open ? was.current.height : 4, to = open ? element.scrollHeight : 4
    const changed = was.current.open !== open
    was.current = { open, height: open ? to : was.current.height }
    if (!changed || still()) return
    element.animate([{ height: `${from}px`, visibility: "visible" }, { height: `${to}px`, visibility: "visible" }], { duration: open ? 320 : 180, easing: ease.glide })
  }, [open])
  /** Before the buttons fold away with the one that was just pressed: the keyboard stays in the group. */
  const keep = () => { if (foot.current?.contains(document.activeElement)) form.current?.focus({ preventScroll: true }) }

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
      timer.current = setTimeout(() => {
        // Changed again while it said “Saved”: then the button stays, and the keyboard on it.
        if (!latest.current) keep()
        setStatus("idle")
      }, 1600)
    } catch (cause) {
      setStatus("error")
      setFailure(cause instanceof Error ? cause.message : "")
    } finally {
      busy.current = false
    }
  }

  // A failure belongs to the values that were sent; once they are undone it is history.
  const failed = dirty && failure !== undefined

  return (
    <form ref={form} id={id} data-settings-group="" tabIndex={-1} noValidate onSubmit={submit} aria-labelledby={`${id}-title`} className={cn("w-full min-w-0 scroll-mt-20 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className)}>
      <Card className={surface.tray}>
        <div className={cn(surface.sheet, "gap-4 p-4 sm:p-5")}>
          <CardHeader className="gap-0.5 p-0">
            <CardTitle>
              <h2 id={`${id}-title`} className="font-semibold wrap-anywhere">{title}</h2>
            </CardTitle>
            {description && <CardDescription className="text-pretty wrap-anywhere">{description}</CardDescription>}
          </CardHeader>
          <CardContent className="flex min-w-0 flex-col gap-1 p-0 has-data-[label=apart]:gap-0">{children}</CardContent>
        </div>
        <div ref={foot} data-slot="settings-foot" inert={!open} className={cn("overflow-clip", !open && "invisible h-1")}>
          <CardFooter className="flex-col items-stretch gap-3 border-t-0 bg-transparent px-3 py-2.5 sm:px-4">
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
                  className={cn(touch, "hover:bg-foreground/5")}
                  onClick={() => {
                    if (busy.current) return
                    keep()
                    onReset()
                    setFailure(undefined)
                    setStatus("idle")
                  }}
                >
                  {t.discard}
                </Button>
              )}
              <AsyncButton type="submit" status={status} labels={{ pending: t.pending, success: t.success, error: t.error, failed: "" }} className="max-w-full">
                {t.save}
              </AsyncButton>
            </div>
          </CardFooter>
        </div>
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
  const t = useLabels(pageSettingsLabels, labels), id = React.useId()
  useGroup(id, t.danger, false, true)
  return (
    <section id={id} data-settings-group="" tabIndex={-1} aria-labelledby={`${id}-title`} className="scroll-mt-20 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Card className={cn("gap-3 ring-destructive/40 sm:px-1", className)}>
        <CardHeader>
          <CardTitle>
            <h2 id={`${id}-title`} className="flex items-center gap-2 font-semibold text-destructive">
              <TriangleAlertIcon aria-hidden className="size-4 shrink-0" />
              {t.danger}
            </h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex min-w-0 flex-col divide-y">{children}</CardContent>
      </Card>
    </section>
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
```
