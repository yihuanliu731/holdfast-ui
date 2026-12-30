# Async button (`async-button`)

A button that runs your async work and tells the whole story itself: working, done, or failed with a retry. It never changes width, and a double click runs it once.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/async-button
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/async-button
```

## Use

```tsx
import { AsyncButton } from "@/components/holdfast-ui/async-button"

<AsyncButton action={() => api.save(draft)}>Save changes</AsyncButton>
```

## When to use it

- Saving, sending, exporting: anything the user waits for after one click.
- Forms: pass `type="submit"` and drive `status` from the form.

## When to use something else

- Deleting or paying. Ask first with `confirm`.
- Work that takes more than about ten seconds. Let it run in the background and report later.

## Props

### AsyncButton

| Name | Type | Default | What it does |
|---|---|---|---|
| `action` | `() => unknown` |  | The work to do. The button follows the promise it returns. |
| `status` | `"idle" \| "pending" \| "success" \| "error"` |  | Set this to drive the button yourself. It stays on “Try again” until you set `idle` again, so do that when the person changes something. |
| `onStatusChange` | `(status) => void` |  | Called on every change. |
| `onError` | `(error) => void` |  | Called with what `action` threw. |
| `successDuration` | `number` | `1600` | How long “Done” stays, in milliseconds. |
| `...props` | `Button props` |  | Everything shadcn/ui `Button` takes: `variant`, `type`, `form`, `className`. |
| `labels` | `{ pending, success, error, failed }` |  | Replace any of the built-in texts. |
| `size` | `"default" \| "sm" \| "lg" \| "touch"` | `"default"` | `touch` is 44 px everywhere. |
| `disabled` | `boolean` | `false` | Blocks the button for reasons other than running. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter / Space | Runs the action. Ignored while it is running; focus stays on the button. |

## Reduced motion

The words change at once and nothing turns.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`

## Changes

- 0.3.0, 2026-12-28: Its words take turns like a departure board, the tick is drawn, and a failure shakes its head once.
- 0.2.0, 2026-12-23: A press right after the work is done no longer does it again.
- 0.1.0, 2026-12-23: First version.

## Source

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
