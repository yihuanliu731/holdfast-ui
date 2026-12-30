# 表单页 (`page-form`)

新建或编辑一样东西的页面：长表单左边有目录，右边的预览跟着输入变；提交时列出要改的地方，保存按钮一直在，有没保存的改动时离开前先问。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/page-form
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/page-form
```

## 用法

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

## 什么时候用

- 填一样东西，一个按钮保存。

## 什么时候别用

- 互不相干、分开保存的设置：用 `page-settings`。
- 对着列表填的几项：用 `adaptive-dialog`。

## 参数

### PageForm

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `title` | `ReactNode` |  | 页面标题。 |
| `description` | `ReactNode` |  | 标题下面一句话。 |
| `children` | `(error: (id) => string \| undefined) => ReactNode` |  | 你的表单行。 |
| `validate` | `() => FormSummaryError[]` |  | 现在哪些地方不对。 |
| `onSubmit` | `() => unknown` |  | 保存。返回错误表示字段被拒，抛错表示没保存上。 |
| `dirty` | `boolean` |  | 有没保存的改动。这时点链接、刷新、关页面都会先问；浏览器的后退键不会，要在你的路由里拦。 |
| `sections` | `{ id, label, fields? }[]` |  | 长表单的各部分，列在左边。`fields` 写这部分有哪些行的 id，目录就能标出哪里要改。 |
| `aside` | `ReactNode` |  | 一直停在表单旁边：预览、摘要、花多少钱。 |
| `onCancel` | `() => void` |  | 传了就有取消按钮。 |
| `labels` | `{ submit, pending, success, error, cancel, unsaved, … }` |  | 换掉自带的文字。 |
| `className` | `string` |  | 加在最外层。 |

### FormSection

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `id` | `string` |  | 和 `sections` 里的 `id` 一样。 |
| `title` | `ReactNode` |  | 这部分的标题。 |
| `description` | `ReactNode` |  | 标题下面一句话。 |
| `children` | `ReactNode` |  | 表单行。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Enter | 在单行输入框里就是保存，保存中按没反应。 |
| Escape | 离开的确认框里按它是接着改。 |

## 减少动画时

转圈图标停住不转。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `card`
- holdfast-ui `async-button`
- holdfast-ui `confirm`
- holdfast-ui `form-row`
- holdfast-ui `page-shell`

## 更新记录

- 0.3.0, 2026-12-28: 长表单可以分部分、左边有目录，右边可以放一直看得见的预览或摘要，按钮也一直在。短表单和以前一样。内容在白板上，按钮在托盘里。
- 0.2.0, 2026-12-23: 新外观：去掉灰色的底栏。
- 0.1.0, 2026-12-23: 第一版。

## 源码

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
