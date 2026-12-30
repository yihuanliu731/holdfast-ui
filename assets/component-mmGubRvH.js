const e=`"use client"

import * as React from "react"
import { CircleAlertIcon, MinusIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/registry/base-nova/ui/alert-dialog"
import { AsyncButton } from "@/registry/base-nova/components/holdfast-ui/async-button"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { motion, touch } from "@/registry/base-nova/lib/holdfast-ui/motion"
import { surface } from "@/registry/base-nova/lib/holdfast-ui/surface"
import { useVisualViewport } from "@/registry/base-nova/lib/holdfast-ui/use-visual-viewport"

export const confirmLabels = {
  en: { confirm: "Confirm", cancel: "Cancel", pending: "Working…", retry: "Try again", failed: "That did not work. " },
  zh: { confirm: "确定", cancel: "取消", pending: "正在处理…", retry: "重试", failed: "操作失败，请重试。" },
}

interface ConfirmContent {
  title: React.ReactNode
  description?: React.ReactNode
  /** What will be lost, one line each. */
  consequences?: React.ReactNode[]
  /** Name the action: "Delete project", not "OK". */
  confirmText?: string
  cancelText?: string
  /** \`danger\` turns the button red and starts the focus on Cancel. */
  tone?: "default" | "danger"
  /** Where focus goes afterwards, instead of back to whatever opened the dialog. */
  returnFocus?: HTMLElement | null | React.RefObject<HTMLElement | null> | (() => HTMLElement | null)
  labels?: Partial<(typeof confirmLabels)["en"]>
}

export interface ConfirmOptions extends ConfirmContent {
  /**
   * The work itself. The dialog stays open while it runs and closes when it succeeds.
   * If it throws, the message is shown in the dialog and the button offers another try.
   */
  onConfirm?: () => unknown
}

/** The options of \`confirm()\`, under the name the docs tables are generated from. */
export type ConfirmProps = ConfirmOptions

export interface ConfirmDialogProps extends ConfirmContent {
  open: boolean
  /** Called with \`false\` on Cancel or Escape, never while \`busy\`. Closing after success is up to you. */
  onOpenChange: (open: boolean) => void
  onConfirm: () => unknown
  /** The action is running: the dialog cannot be closed and the button cannot be pressed again. */
  busy?: boolean
  /** Why the last attempt failed. The button turns into "Try again". */
  error?: React.ReactNode
  /** For example until the user has typed the name of what they are deleting. */
  confirmDisabled?: boolean
  /** Extra content between the text and the buttons. */
  children?: React.ReactNode
}

/** An element that can still take focus: connected, visible, not behind a modal. */
function usable(element: HTMLElement | null | undefined): element is HTMLElement {
  return !!element && element !== document.body && element.isConnected && element.getClientRects().length > 0 && !element.matches(":disabled") && !element.closest("[inert]")
}

function mainArea() {
  const area = document.querySelector<HTMLElement>("main, [role=main]") ?? document.querySelector<HTMLElement>("h1") ?? document.body
  if (!area.hasAttribute("tabindex")) area.tabIndex = -1
  return area
}

interface Opener {
  element: HTMLElement | null
  /** The dialog the opener sat in: the next best place if the opener itself is removed. */
  around: HTMLElement | null
}

function findOpener(): Opener {
  const active = document.activeElement
  const element = active instanceof HTMLElement && active !== document.body ? active : null
  return { element, around: element?.closest<HTMLElement>("[role=dialog]") ?? null }
}

function focusTarget(returnFocus: ConfirmContent["returnFocus"], opener: Opener) {
  const asked = typeof returnFocus === "function" ? returnFocus() : returnFocus && "current" in returnFocus ? returnFocus.current : returnFocus
  return [asked, opener.element, opener.around].find(usable) ?? mainArea()
}

/** The last line of defence, for an opener removed while or after the dialog left. */
function rescueFocus() {
  if (document.activeElement && document.activeElement !== document.body) return
  if (document.querySelector("[role=alertdialog][data-open]")) return
  ;(document.querySelector<HTMLElement>("[role=dialog][data-open]") ?? mainArea()).focus({ preventScroll: true })
}

// Buttons name the action, so they can be long: wrap instead of pushing each other out.
const wraps = "h-auto min-h-8 max-w-full py-1 whitespace-normal wrap-anywhere"

// shadcn/ui gives the backdrop its own, shorter time and the same keyframes as the popup.
const backdropKeepsTime =
  "[[data-slot=alert-dialog-overlay]:has(~&)]:data-open:![animation-duration:320ms] [[data-slot=alert-dialog-overlay]:has(~&)]:![animation-duration:160ms] [[data-slot=alert-dialog-overlay]:has(~&)]:motion-reduce:![animation:none]"

type ViewProps = ConfirmDialogProps & { opener?: Opener; onClosed?: () => void }

function ConfirmView({ open, onOpenChange, title, description, consequences, confirmText, cancelText, tone = "default", onConfirm, busy = false, error, confirmDisabled = false, returnFocus, labels, children, opener: given, onClosed }: ViewProps) {
  const t = useLabels(confirmLabels, labels)
  const cancel = React.useRef<HTMLButtonElement>(null)
  const confirmButton = React.useRef<HTMLButtonElement>(null)
  const opener = React.useRef<Opener>({ element: null, around: null })
  const wasOpen = React.useRef(false)
  const area = useVisualViewport(open)
  const failed = !busy && error != null && error !== false && error !== ""

  // Runs before the dialog moves focus into itself.
  React.useLayoutEffect(() => {
    if (!open) return
    wasOpen.current = true
    opener.current = given ?? findOpener()
  }, [open, given])
  // Covers a caller who removes the dialog from the page instead of closing it.
  React.useEffect(() => () => void (wasOpen.current && setTimeout(rescueFocus)), [])

  const yes = confirmText ?? t.confirm
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next, details) => {
        if (busy) return details.cancel()
        onOpenChange(next)
      }}
      onOpenChangeComplete={(next) => {
        if (next) return
        setTimeout(rescueFocus)
        onClosed?.()
      }}
    >
      <AlertDialogContent
        data-holdfast-confirm=""
        data-tone={tone}
        initialFocus={tone === "danger" ? cancel : confirmButton}
        finalFocus={() => focusTarget(returnFocus, opener.current)}
        style={area ? ({ "--hf-middle": \`\${area.top + area.height / 2}px\`, "--hf-height": \`\${area.height}px\` } as React.CSSProperties) : undefined}
        className={cn(
          surface.tray,
          "top-(--hf-middle,50%) flex max-h-[calc(var(--hf-height,100dvh)-2rem)] flex-col overflow-hidden data-[size=default]:max-w-[min(20rem,calc(100%-2rem))] data-[size=default]:sm:max-w-md [@media(max-height:30rem)]:overflow-y-auto",
          motion.dialog,
          backdropKeepsTime
        )}
      >
        <div className={cn(surface.sheet, "min-h-0 p-4 [@media(max-height:30rem)]:shrink-0")}>
        <AlertDialogHeader className="flex shrink-0 flex-row items-center gap-3 text-left wrap-anywhere">
          {tone === "danger" && (
            <span aria-hidden className="grid size-9 shrink-0 animate-hf-pop place-items-center rounded-lg border border-destructive/25 bg-linear-to-b from-destructive/6 to-destructive/18 text-destructive [animation-delay:80ms] motion-reduce:animate-none">
              <TriangleAlertIcon className="size-4.5" />
            </span>
          )}
          <AlertDialogTitle className="min-w-0 flex-1 self-center">{title}</AlertDialogTitle>
        </AlertDialogHeader>
        <div
          ref={(node) => {
            // A scrolling area with nothing to focus inside cannot otherwise be scrolled by keyboard.
            if (node && node.scrollHeight > node.clientHeight + 1) node.tabIndex = 0
          }}
          data-slot="confirm-body"
          className="flex min-h-0 flex-col gap-3 overflow-y-auto wrap-anywhere empty:hidden [@media(max-height:30rem)]:overflow-visible"
        >
          {!!(description || consequences?.length) && (
            <AlertDialogDescription render={<div />} className="flex flex-col gap-3 text-left">
              {description && <div>{description}</div>}
              {!!consequences?.length && (
                <ul className="flex flex-col gap-1.5 rounded-lg bg-muted px-3 py-2.5 text-foreground">
                  {consequences.map((line, i) => (
                    // One after the other, so that each of them is read. The ninth and later ones come together.
                    <li key={i} style={{ animationDelay: \`\${120 + Math.min(i, 8) * 50}ms\` }} className="flex animate-hf-rise gap-2 motion-reduce:animate-none">
                      <MinusIcon aria-hidden className={cn("mt-0.5 size-4 shrink-0", tone === "danger" ? "text-destructive" : "text-muted-foreground")} />
                      <span className="min-w-0">{line}</span>
                    </li>
                  ))}
                </ul>
              )}
            </AlertDialogDescription>
          )}
          {children}
          {failed && (
            <div role="alert" data-slot="confirm-error" className="flex animate-hf-nudge gap-2 motion-reduce:animate-none text-sm text-destructive">
              <CircleAlertIcon aria-hidden className="mt-1 size-4 shrink-0" />
              <span className="min-w-0">
                {t.failed}
                {error}
              </span>
            </div>
          )}
        </div>
        </div>
        <AlertDialogFooter className="mx-0 mb-0 shrink-0 border-t-0 bg-transparent px-3 py-2.5 sm:flex-wrap">
          <AlertDialogCancel ref={cancel} aria-disabled={busy || undefined} className={cn(touch, wraps, "aria-disabled:cursor-not-allowed aria-disabled:opacity-50")}>
            {cancelText ?? t.cancel}
          </AlertDialogCancel>
          <AsyncButton
            ref={confirmButton}
            data-slot="confirm-action"
            variant={tone === "danger" ? "destructive" : "default"}
            status={busy ? "pending" : failed ? "error" : "idle"}
            labels={{ pending: t.pending, error: t.retry, success: yes }}
            // Still pressable for a moment while the dialog fades out, so check \`open\`.
            action={() => (open && !confirmDisabled ? onConfirm() : undefined)}
            onError={reportError}
            aria-disabled={busy || confirmDisabled || undefined}
            className={cn(wraps, "px-3", tone === "danger" && "bg-destructive text-background shadow-xs hover:bg-destructive/80 dark:bg-destructive dark:hover:bg-destructive/80", confirmDisabled && !busy && "aria-disabled:cursor-not-allowed aria-disabled:opacity-50")}
          >
            {yes}
          </AsyncButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** The declarative form, for when the surrounding code already holds the state. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  return <ConfirmView {...props} />
}

interface Request {
  id: number
  options: ConfirmOptions
  opener: Opener
  resolve: (confirmed: boolean) => void
}

let queue: readonly Request[] = []
/** How far a question got. One that is not in here is open, and only an open one may be asked again. */
const progress = new WeakMap<Request, "running" | "failed" | "answered">()
let hosts: readonly object[] = []
let lastId = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/**
 * Asks the user and resolves to \`true\` once they confirmed (and \`onConfirm\`, if given, succeeded),
 * or \`false\` if they backed out. Requests made while one is showing wait their turn.
 * Needs a \`<ConfirmHost />\` on the page.
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  // Throwing beats returning a promise that nothing will ever settle.
  if (!hosts.length) throw new Error("confirm() needs a <ConfirmHost /> on the page. Render one near the root of your app before calling confirm().")
  let opener = findOpener()
  // Called from inside a showing confirmation: that one will be gone, so inherit its opener.
  if (opener.element?.closest("[data-holdfast-confirm]") && queue[0]) opener = queue[0].opener
  return new Promise((resolve) => {
    queue = [...queue, { id: ++lastId, options, opener, resolve }]
    emit()
  })
}

function Hosted({ request }: { request: Request }) {
  const { onConfirm, ...content } = request.options
  const [open, setOpen] = React.useState(true)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string>()

  const settle = (confirmed: boolean) => {
    progress.set(request, "answered")
    request.resolve(confirmed)
    setOpen(false)
  }

  const run = async () => {
    if (progress.has(request) && progress.get(request) !== "failed") return
    if (!onConfirm) return settle(true)
    progress.set(request, "running")
    setBusy(true)
    setError(undefined)
    try {
      await onConfirm()
      settle(true)
    } catch (cause) {
      // The page this was asked on is gone, so nobody can read the reason or try again.
      if (!queue.includes(request)) return request.resolve(false)
      progress.set(request, "failed")
      const message = cause instanceof Error ? cause.message : typeof cause === "string" ? cause : ""
      // An empty message must still count as a failure.
      setError(message || " ")
      setBusy(false)
    }
  }

  return (
    <ConfirmView
      {...content}
      open={open}
      onOpenChange={(next) => void (next || settle(false))}
      onConfirm={run}
      busy={busy && open}
      error={error}
      opener={request.opener}
      onClosed={() => {
        queue = queue.filter((other) => other !== request)
        emit()
      }}
    />
  )
}

/** Shows what \`confirm()\` asks for. Render one near the root of the app. */
export function ConfirmHost() {
  const [self] = React.useState(() => ({}))
  // A layout effect, so that \`confirm()\` already works from any effect in the app.
  React.useLayoutEffect(() => {
    hosts = [...hosts, self]
    emit()
    return () => {
      // This host goes, often because the answer led to another page. An open question
      // moves to the next host. One that was answered or is being carried out must not.
      if (hosts[0] === self) {
        for (const request of queue) if (progress.get(request) === "failed") request.resolve(false)
        queue = queue.filter((request) => !progress.has(request))
      }
      hosts = hosts.filter((host) => host !== self)
      emit()
      // Deferred: React may remount at once, and then nothing was lost.
      queueMicrotask(() => {
        if (hosts.length) return
        for (const request of queue) request.resolve(false)
        queue = []
      })
    }
  }, [self])
  const request = React.useSyncExternalStore(
    subscribe,
    () => (hosts[0] === self ? queue[0] : undefined),
    () => undefined
  )
  return request ? <Hosted key={request.id} request={request} /> : null
}
`;export{e as default};
