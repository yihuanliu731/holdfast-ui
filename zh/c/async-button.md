# 提交按钮 (`async-button`)

点一下就去执行的按钮，从处理中、完成到失败重试，都在按钮自己身上说清楚。宽度不跳，连点两下也只执行一次。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/async-button
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/async-button
```

## 用法

```tsx
import { AsyncButton } from "@/components/holdfast-ui/async-button"

<AsyncButton action={() => api.save(draft)}>Save changes</AsyncButton>
```

## 什么时候用

- 保存、发送、导出：点一下之后要等结果的事。
- 表单：用 `type="submit"`，由表单控制 `status`。

## 什么时候别用

- 删除、付款这类事，先用 `confirm` 确认。
- 要等十秒以上的事，放到后台跑，完成后再通知。

## 参数

### AsyncButton

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `action` | `() => unknown` |  | 要执行的事。按钮跟着它返回的 promise 走。 |
| `status` | `"idle" \| "pending" \| "success" \| "error"` |  | 自己控制状态时传。出错后会一直停在「重试」，直到你改回 `idle`，所以内容一改就要复位。 |
| `onStatusChange` | `(status) => void` |  | 状态每变一次调用一次。 |
| `onError` | `(error) => void` |  | `action` 抛错时调用。 |
| `successDuration` | `number` | `1600` | 「完成了」停留多少毫秒。 |
| `...props` | `Button props` |  | shadcn/ui `Button` 的参数都能传：`variant`、`type`、`form`、`className`。 |
| `labels` | `{ pending, success, error, failed }` |  | 换掉自带的文字。 |
| `size` | `"default" \| "sm" \| "lg" \| "touch"` | `"default"` | `touch` 在哪都是 44 像素高。 |
| `disabled` | `boolean` | `false` | 因为别的原因不可用时传。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Enter / Space | 执行。执行过程中再按没有反应，焦点一直在按钮上。 |

## 减少动画时

文字直接换，不转圈。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`

## 更新记录

- 0.3.0, 2026-12-28: 按钮上的字像翻牌一样换，勾画出来，失败时轻轻摇一下。
- 0.2.0, 2026-12-23: 刚做完的那一刻再点，不会再做一遍。
- 0.1.0, 2026-12-23: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Arc, Tick } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { touch } from "@/lib/holdfast-ui/motion"

export const asyncButtonLabels = {
  en: { pending: "Working…", success: "Done", error: "Try again", failed: "That did not work. You can try again." },
  zh: { pending: "正在处理…", success: "完成", error: "重试", failed: "操作失败，可以重试。" },
}

export type AsyncButtonStatus = "idle" | "pending" | "success" | "error"

const order: AsyncButtonStatus[] = ["idle", "pending", "success", "error"]

export interface AsyncButtonProps extends Omit<React.ComponentProps<typeof Button>, "onClick" | "size" | "disabled" | "render"> {
  /** The work to do. The button follows the promise it returns. */
  action?: () => unknown
  /** Set this to drive the button yourself, for example from a form. */
  status?: AsyncButtonStatus
  onStatusChange?: (status: AsyncButtonStatus) => void
  onError?: (error: unknown) => void
  /** How long "Done" stays before the button is ready again, in milliseconds. */
  successDuration?: number
  labels?: Partial<(typeof asyncButtonLabels)["en"]>
  /** `touch` is 44 px high everywhere. The others grow to 44 px on touch screens. */
  size?: "default" | "sm" | "lg" | "touch"
  disabled?: boolean
}

export function AsyncButton({ action, status: controlled, onStatusChange, onError, successDuration = 1600, labels, size = "default", disabled = false, className, children, type = "button", ...props }: AsyncButtonProps) {
  const t = useLabels(asyncButtonLabels, labels)
  const [own, setOwn] = React.useState<AsyncButtonStatus>("idle")
  const status = controlled ?? own
  const running = React.useRef(false)
  const [runs, setRuns] = React.useState(0)
  const [seen, setSeen] = React.useState(status)
  const [failedNow, setFailedNow] = React.useState(false)
  if (seen !== status) {
    setSeen(status)
    setFailedNow(status === "error")
  }
  const finished = React.useRef(-Infinity)
  const mounted = React.useRef(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearTimeout(timer.current)
    }
  }, [])

  // Ready again only once the end of the last run is on the screen. Before that, the
  // button still looks the way it did, and a press would do the work a second time.
  React.useLayoutEffect(() => {
    running.current = false
  }, [runs])

  const change = (next: AsyncButtonStatus) => {
    if (!mounted.current) return
    setOwn(next)
    onStatusChange?.(next)
  }

  const run = async () => {
    if (!action || running.current) return
    // A double click on something quick: the second press meant the first one.
    if (controlled === undefined && performance.now() - finished.current < 500) return
    running.current = true
    clearTimeout(timer.current)
    change("pending")
    try {
      await action()
      finished.current = performance.now()
      change("success")
      timer.current = setTimeout(() => change("idle"), successDuration)
    } catch (error) {
      change("error")
      onError?.(error)
    } finally {
      setRuns((n) => n + 1)
    }
  }

  const pending = status === "pending"
  const at = order.indexOf(status)
  const faces: Record<AsyncButtonStatus, React.ReactNode> = {
    idle: children,
    pending: <><Arc />{t.pending}</>,
    success: <><Tick draw={status === "success"} />{t.success}</>,
    error: <><RotateCcwIcon aria-hidden />{t.error}</>,
  }

  return (
    <>
      <Button
        data-slot="async-button"
        data-status={status}
        type={type}
        size={size === "touch" ? "lg" : size}
        disabled={disabled}
        // Not `disabled`: a disabled button drops the keyboard focus.
        aria-disabled={pending || undefined}
        aria-busy={pending || undefined}
        onClick={(event) => {
          if (pending || running.current) return event.preventDefault()
          void run()
        }}
        className={cn(
          touch,
          "relative overflow-hidden aria-disabled:cursor-progress",
          // Only a press that failed shakes its head, not a button that is drawn in that state.
          failedNow && "animate-hf-nudge motion-reduce:animate-none",
          size === "touch" && "h-11 px-5 text-base",
          className
        )}
        {...props}
      >
        {/* All faces share one cell, so the button is always as wide as its longest text. */}
        <span className="grid">
          {order.map((face, i) => (
            // They take turns like the lines of a departure board: the old one leaves upwards, the next comes from below.
            <span
              key={face}
              className={cn(
                "col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-[opacity,translate,filter,visibility] ease-hf-glide motion-reduce:transition-none",
                face === status ? "duration-400" : cn("invisible opacity-0 blur-xs duration-150", i < at ? "-translate-y-[0.8em]" : "translate-y-[0.8em]")
              )}
            >
              {faces[face]}
            </span>
          ))}
        </span>
        {pending && <span aria-hidden className="absolute inset-0 animate-hf-sweep bg-linear-to-r from-transparent via-current/15 to-transparent motion-reduce:hidden" />}
      </Button>
      <LiveRegion message={status === "success" ? t.success : status === "error" ? t.failed : ""} urgent={false} />
    </>
  )
}
```
