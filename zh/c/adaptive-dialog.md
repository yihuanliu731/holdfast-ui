# 自适应对话框 (`adaptive-dialog`)

同一个对话框：宽屏上居中或靠右，窄屏上贴着底部。窗口变宽变窄，填到一半的内容还在；手机键盘弹出时，底部按钮不会被挡住。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/adaptive-dialog
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/adaptive-dialog
```

## 用法

```tsx
import { AdaptiveDialog } from "@/components/holdfast-ui/adaptive-dialog"
import { Button } from "@/components/ui/button"
import { DialogClose } from "@/components/ui/dialog"
import { confirm, ConfirmHost } from "@/components/holdfast-ui/confirm"

// once, near the root
<ConfirmHost />

<AdaptiveDialog
  trigger={<Button>Edit project</Button>}
  title="Edit project"
  // DialogClose goes through beforeClose; calling setOpen(false) yourself does not.
  footer={<><DialogClose render={<Button variant="outline" />}>Cancel</DialogClose><Button>Save</Button></>}
  beforeClose={() => !dirty || confirm({ title: "Discard your changes?", confirmText: "Discard" })}
>
  <ProjectForm />
</AdaptiveDialog>
```

## 什么时候用

- 不想让人离开当前页面的表单和详情。
- 一边改某一行、一边还要看后面的列表时，用 `placement="side"`。

## 什么时候别用

- 动手前问一句“确定吗”，用 `confirm`。
- 步骤多、内容长，或者需要分享链接的事，单开一个页面。
- 按钮旁边的几个操作，用 shadcn/ui 的下拉菜单或气泡弹层。

## 参数

### AdaptiveDialog

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `open` | `boolean` |  | 和 `onOpenChange` 一起省略时，由 `trigger` 打开。 |
| `onOpenChange` | `(open: boolean) => void` |  | 对话框要打开或关闭时调用。 |
| `trigger` | `ReactElement` |  | 点它打开，关掉后焦点回到它上面。 |
| `title` | `ReactNode` |  | 标题，也是读屏软件念出的名字。 |
| `description` | `ReactNode` |  | 标题下面的一句说明。 |
| `footer` | `ReactNode` |  | 固定在底部的按钮，正文滚动时不动。 |
| `placement` | `"center" \| "side"` | `"center"` | 屏幕宽度不小于 640 像素时放在哪。 |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | 宽屏上的宽度。 |
| `className` | `string` |  | 加在弹层上的类名。 |
| `bodyClassName` | `string` |  | 加在正文滚动区上的类名。 |
| `initialFocus` | `boolean \| RefObject \| function` |  | 传给 Base UI。默认焦点落在第一个输入框。 |
| `beforeClose` | `() => boolean \| Promise<boolean>` |  | 返回 `false` 就不关。按 Esc、点外面、点叉、点 `DialogClose` 时都会先问它。 |
| `labels` | `{ close }` |  | 换掉自带的文字。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Escape | 关闭（`beforeClose` 说不行时不关），焦点回到打开它的地方。 |
| Tab / Shift + Tab | 焦点只在对话框里移动。 |

## 减少动画时

直接出现和消失，不滑动、不缩放。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `dialog`

## 更新记录

- 0.3.0, 2026-12-28: 内容在白板上，按钮在托盘里，手机上多一个抓手。
- 0.1.0, 2026-12-23: 第一版。键盘让位只用模拟的可视区域测过，没在真手机上验过。

## 源码

```tsx
"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { motion, touch } from "@/lib/holdfast-ui/motion"
import { surface } from "@/lib/holdfast-ui/surface"
import { useVisualViewport } from "@/lib/holdfast-ui/use-visual-viewport"

export const adaptiveDialogLabels = {
  en: { close: "Close" },
  zh: { close: "关闭" },
}

export interface AdaptiveDialogProps {
  /** Leave it out, together with `onOpenChange`, to let `trigger` open the dialog on its own. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The element that opens the dialog. Focus returns to it on close. */
  trigger?: React.ReactElement<Record<string, unknown>>
  title: React.ReactNode
  description?: React.ReactNode
  /** Stays at the bottom while the body scrolls. */
  footer?: React.ReactNode
  /** Where it sits on wide screens. Narrow screens always dock it to the bottom. */
  placement?: "center" | "side"
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
  bodyClassName?: string
  initialFocus?: React.ComponentProps<typeof DialogContent>["initialFocus"]
  /**
   * Asked before Escape, a press outside, the close button or a `DialogClose` closes the dialog.
   * Return `false`, or a promise of `false`, to keep it open. Setting `open` yourself skips it.
   */
  beforeClose?: () => boolean | Promise<boolean>
  labels?: Partial<(typeof adaptiveDialogLabels)["en"]>
  children?: React.ReactNode
}

// One popup for both widths: only CSS moves it, so whatever is typed inside survives a resize.
// The --hf-* variables are set only while something, usually a phone keyboard, covers the page.
const narrow =
  "top-auto bottom-(--hf-bottom,0px) left-0 flex max-h-[min(92dvh,var(--hf-height,92dvh))] w-full max-w-full translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-t-xl rounded-b-none p-1 data-open:zoom-in-100 data-open:slide-in-from-bottom data-closed:zoom-out-100 data-closed:slide-out-to-bottom"

const wide = {
  center:
    "sm:top-(--hf-middle,50%) sm:bottom-auto sm:left-1/2 sm:max-h-[calc(var(--hf-height,100dvh)-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-b-xl sm:data-open:zoom-in-95 sm:data-open:slide-in-from-bottom-0 sm:data-closed:zoom-out-95 sm:data-closed:slide-out-to-bottom-0",
  side: "sm:top-(--hf-top,0px) sm:right-0 sm:bottom-auto sm:left-auto sm:h-(--hf-height,100dvh) sm:max-h-none sm:rounded-l-xl sm:rounded-r-none sm:data-open:slide-in-from-bottom-0 sm:data-open:slide-in-from-right sm:data-closed:slide-out-to-bottom-0 sm:data-closed:slide-out-to-right",
}

const widths = {
  sm: "sm:max-w-[min(24rem,calc(100%-2rem))]",
  md: "sm:max-w-[min(32rem,calc(100%-2rem))]",
  lg: "sm:max-w-[min(42rem,calc(100%-2rem))]",
  xl: "sm:max-w-[min(56rem,calc(100%-2rem))]",
}

// The backdrop is a sibling that shadcn/ui gives its own, shorter time. Left alone it
// finishes first and flashes back to full strength until the popup has left. It also shares
// the popup's keyframes, so reduced motion has to switch it off too.
const backdropKeepsTime = "[[data-slot=dialog-overlay]:has(~&)]:data-open:![animation-duration:320ms] [[data-slot=dialog-overlay]:has(~&)]:![animation-duration:160ms] [[data-slot=dialog-overlay]:has(~&)]:motion-reduce:![animation:none]"

/** A body that scrolls but holds nothing focusable has to take focus itself, or the keyboard cannot scroll it. */
function reachableWhenScrolling(node: HTMLElement | null) {
  if (!node) return
  const check = () => {
    const needed = node.scrollHeight > node.clientHeight + 1 && !node.querySelector("a[href], button, input, select, textarea, [tabindex]")
    if (needed) node.tabIndex = 0
    else node.removeAttribute("tabindex")
  }
  const resized = new ResizeObserver(check)
  resized.observe(node)
  const changed = new MutationObserver(check)
  changed.observe(node, { childList: true, subtree: true, characterData: true })
  return () => {
    resized.disconnect()
    changed.disconnect()
  }
}

/** The element that opened the dialog may be gone by now. Never leave the keyboard on `body`. */
function rescueFocus() {
  if (document.activeElement && document.activeElement !== document.body) return
  const target =
    document.querySelector<HTMLElement>("[role=dialog][data-open]") ??
    document.querySelector<HTMLElement>("main, [role=main]") ??
    document.querySelector<HTMLElement>("h1")
  if (!target) return
  if (!target.hasAttribute("tabindex")) target.tabIndex = -1
  target.focus({ preventScroll: true })
}

export function AdaptiveDialog({ open: controlled, onOpenChange, trigger, title, description, footer, placement = "center", size = "md", className, bodyClassName, initialFocus, beforeClose, labels, children }: AdaptiveDialogProps) {
  const t = useLabels(adaptiveDialogLabels, labels)
  const [own, setOwn] = React.useState(false)
  const open = controlled ?? own
  const area = useVisualViewport(open)
  const asking = React.useRef<object>(null)

  // An answer that arrives after the dialog was closed or reopened some other way is stale.
  React.useEffect(() => () => void (asking.current = null), [open])

  const change = (next: boolean) => {
    setOwn(next)
    onOpenChange?.(next)
  }

  const request: NonNullable<React.ComponentProps<typeof Dialog>["onOpenChange"]> = (next, details) => {
    if (next || !beforeClose) return change(next)
    if (asking.current) return details.cancel()
    const answer = beforeClose()
    if (answer === true) return change(false)
    details.cancel()
    if (answer === false) return
    const question = {}
    asking.current = question
    void answer.then(
      (yes) => {
        if (asking.current !== question) return
        asking.current = null
        if (yes) change(false)
      },
      (error) => {
        asking.current = null
        reportError(error)
      }
    )
  }

  const covered = area && {
    "--hf-top": `${area.top}px`,
    "--hf-height": `${area.height}px`,
    "--hf-middle": `${area.top + area.height / 2}px`,
    "--hf-bottom": `${Math.max(0, window.innerHeight - area.top - area.height)}px`,
  }
  // On very short screens, such as 200% zoom, header and footer would squeeze the body away.
  const shortBody = "[@media(max-height:30rem)]:flex-none [@media(max-height:30rem)]:overflow-visible"

  return (
    <Dialog open={open} onOpenChange={request} onOpenChangeComplete={(next) => void (next || setTimeout(rescueFocus))}>
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent
        showCloseButton={false}
        initialFocus={initialFocus}
        data-placement={placement}
        data-size={size}
        style={covered as React.CSSProperties | undefined}
        className={cn(surface.tray, narrow, wide[placement], widths[size], motion.dialog, backdropKeepsTime, "[@media(max-height:30rem)]:overflow-y-auto", className)}
      >
        {/* What a sheet looks like on a phone. It says "this comes from below", nothing more. */}
        <span aria-hidden className="mx-auto mt-1 mb-2 h-1 w-9 shrink-0 rounded-full bg-foreground/15 sm:hidden" />
        <div className={cn(surface.sheet, "min-h-0 flex-auto gap-0 overflow-hidden p-0", shortBody)}>
        <DialogHeader className="shrink-0 gap-1 p-4 pr-16 pb-1 wrap-anywhere">
          <DialogTitle className="leading-snug">{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div
          ref={reachableWhenScrolling}
          data-slot="adaptive-dialog-body"
          className={cn("min-h-0 flex-auto overflow-y-auto overscroll-contain p-4 wrap-anywhere", !footer && "pb-[max(1rem,env(safe-area-inset-bottom))]", shortBody, bodyClassName)}
        >
          {children}
        </div>
        </div>
        {footer && <DialogFooter className="mx-0 mb-0 shrink-0 rounded-b-[inherit] border-t-0 bg-transparent px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">{footer}</DialogFooter>}
        {/* Last in the DOM, so that the first field, not this button, gets the focus on open. */}
        <DialogClose aria-label={t.close} render={<Button variant="ghost" size="icon-sm" className={cn("absolute top-3.5 right-3.5 max-sm:top-6.5", touch)} />}>
          <XIcon aria-hidden />
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
```
