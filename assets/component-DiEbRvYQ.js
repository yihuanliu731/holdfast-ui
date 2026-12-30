const e=`"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/registry/base-nova/ui/dialog"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { motion, touch } from "@/registry/base-nova/lib/holdfast-ui/motion"
import { surface } from "@/registry/base-nova/lib/holdfast-ui/surface"
import { useVisualViewport } from "@/registry/base-nova/lib/holdfast-ui/use-visual-viewport"

export const adaptiveDialogLabels = {
  en: { close: "Close" },
  zh: { close: "关闭" },
}

export interface AdaptiveDialogProps {
  /** Leave it out, together with \`onOpenChange\`, to let \`trigger\` open the dialog on its own. */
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
   * Asked before Escape, a press outside, the close button or a \`DialogClose\` closes the dialog.
   * Return \`false\`, or a promise of \`false\`, to keep it open. Setting \`open\` yourself skips it.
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

/** The element that opened the dialog may be gone by now. Never leave the keyboard on \`body\`. */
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
    "--hf-top": \`\${area.top}px\`,
    "--hf-height": \`\${area.height}px\`,
    "--hf-middle": \`\${area.top + area.height / 2}px\`,
    "--hf-bottom": \`\${Math.max(0, window.innerHeight - area.top - area.height)}px\`,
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
`;export{e as default};
