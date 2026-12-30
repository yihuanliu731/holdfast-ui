# 设置页 (`page-settings`)

分组的设置页，左边的目录跟着滚动。哪组改了，哪组才出现保存；危险操作先确认，有没保存的改动时离开前先问。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/page-settings
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/page-settings
```

## 用法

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

## 什么时候用

- 很多互不相干的小设置。

## 什么时候别用

- 新建或编辑一样东西：用 `page-form`。
- 一个立即生效的开关：放在用到它的地方。

## 参数

### PageSettings

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `title` | `ReactNode` |  | 页面标题。 |
| `description` | `ReactNode` |  | 标题下面一句话。 |
| `outline` | `boolean` | `false` | 左边列出各组，标出正在看的那组。超过四组左右时用。 |
| `labels` | `{ groups }` |  | 换掉目录的名字。 |
| `children` | `ReactNode` |  | 各组设置，最后是危险区。 |
| `className` | `string` |  | 加在最外层。 |

### SettingsGroup

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `title` | `ReactNode` |  | 组名。 |
| `description` | `ReactNode` |  | 组名下面一句话。 |
| `dirty` | `boolean` |  | 这一组有没保存的改动。浏览器的后退键不会先问，要在你的路由里拦。 |
| `onSave` | `() => unknown` |  | 保存这一组，失败就抛错。 |
| `id` | `string` |  | 在页面上的位置，链接可以指过来。 |
| `onReset` | `() => void` |  | 传了就有「撤销改动」。 |
| `children` | `ReactNode` |  | 设置项。 |
| `labels` | `{ save, pending, success, error, discard, unsaved, failed }` |  | 换掉自带的文字。 |
| `className` | `string` |  | 加在表单上。 |

### DangerZone

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `children` | `ReactNode` |  | 危险操作。 |
| `labels` | `{ danger }` |  | 换掉标题。 |
| `className` | `string` |  | 加在卡片上。 |

### DangerAction

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `title` | `ReactNode` |  | 这是什么操作。 |
| `description` | `ReactNode` |  | 会发生什么。 |
| `actionLabel` | `string` |  | 按钮上的字。 |
| `ask` | `{ title, description?, consequences?, confirmText? }` |  | 确认框里写什么。 |
| `run` | `() => unknown` |  | 执行，失败就抛错。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Space | 勾上或去掉一个框。 |
| Escape | 关掉确认框，焦点回到按钮。 |

## 减少动画时

转圈图标停住不转，保存那一行直接出现。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `card`
- holdfast-ui `async-button`
- holdfast-ui `confirm`
- holdfast-ui `page-shell`

## 更新记录

- 0.3.0, 2026-12-28: 加了 `outline`：左边的目录跟着滚动。每组的保存按钮改了才出现，报完结果就收起。每一组设置是一块白板，保存按钮在下面的托盘里。
- 0.2.0, 2026-12-23: 新外观：去掉灰色的底栏，控件靠最右。
- 0.1.0, 2026-12-23: 第一版。

## 源码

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
