const n=`"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { Arc, Tick } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { LiveRegion } from "@/registry/base-nova/lib/holdfast-ui/live-region"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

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
  /** \`touch\` is 44 px high everywhere. The others grow to 44 px on touch screens. */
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
        // Not \`disabled\`: a disabled button drops the keyboard focus.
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
`;export{n as default};
