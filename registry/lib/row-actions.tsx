"use client"

import * as React from "react"
import { EllipsisIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/registry/base-nova/ui/dropdown-menu"
import { Tip } from "@/registry/base-nova/components/holdfast-ui/tip-group"
import { Arc } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { motion } from "@/registry/base-nova/lib/holdfast-ui/motion"

/** Something that can be done with one row. */
export interface RowAction {
  id: string
  label: string
  icon: React.ReactNode
  /** Return a promise, and the button shows the work until it is done. When it fails, the foot of the table says so. */
  onSelect: () => unknown
  /** Something is lost by it: it stands last, and apart. */
  danger?: boolean
  disabled?: boolean
}

export const ACT = "#act"
/** One or two float over the end of the row, each in a cell of its own. More than that share one menu. */
export const slotsOf = (actions: RowAction[]) => (actions.length > 2 ? 1 : actions.length)

/** What is being done, by row and action. It is kept by the table: a row that is scrolled away takes its buttons with it, but not its work. */
export interface RowWork { running: ReadonlySet<string>; run: (row: string, action: RowAction) => Promise<void> }
const workOf = (row: string, action: RowAction) => `${row}\n${action.id}`

/** `onReport` gets an action that failed, and why. Without anything: the next one has begun. */
export function useRowWork(onReport: (action?: RowAction, error?: unknown) => void): RowWork {
  const going = React.useRef(new Set<string>()), [running, setRunning] = React.useState<ReadonlySet<string>>(() => new Set())
  const run = React.useCallback(async (row: string, action: RowAction) => {
    const key = workOf(row, action)
    if (going.current.has(key) || action.disabled) return
    going.current.add(key)
    onReport()
    try {
      const answer = action.onSelect()
      // Not only promises: a query that is sent when somebody waits for it has a `then` as well.
      if (typeof (answer as PromiseLike<unknown> | undefined | null)?.then === "function") setRunning(new Set(going.current))
      await answer
    } catch (error) {
      onReport(action, error)
    } finally {
      going.current.delete(key)
      setRunning((old) => (old.has(key) ? new Set(going.current) : old))
    }
  }, [onReport])
  return React.useMemo(() => ({ running, run }), [running, run])
}

interface Words { act: (action: string, row: string) => string; more: (row: string) => string }
interface RowActionsProps {
  /** Empty while whole rows are selected: then it is the turn of the bar below. */
  actions: RowAction[]
  /** How many cells the widest row needs, and how wide one is, in px. */
  slots: number
  width: number
  /** For a finger, and where there is little room: one menu in a column of its own, always to be seen. */
  tucked: boolean
  /** The key of the row, and what it is called. */
  id: string
  row: string
  /** The cell that Tab leads to. */
  tab?: string
  className?: string
  work: RowWork
  t: Words
}

/** Out of the way until somebody looks at the row, or something goes on in it. Not over a cell that somebody has just reached by keyboard. */
const reveal = "opacity-0 transition-opacity duration-100 group-focus-within/row:opacity-100 group-hover/row:opacity-100 group-has-[[data-act][aria-expanded=true]]/row:opacity-100 group-has-[[data-act][data-busy]]/row:opacity-100 [[data-key]:not(:hover):has(>[data-under]:focus-visible)_&]:opacity-0 motion-reduce:transition-none"

/** The last cells of a row. They stay at its end when the table scrolls sideways. With a mouse they have no width: what is in them lies over the row, on the row's own ground. */
export function RowActions({ actions, slots, width, tucked, id: key, row, tab, className, work, t }: RowActionsProps) {
  const list = [...actions.filter(({ danger }) => !danger), ...actions.filter(({ danger }) => danger)]
  const units = !list.length ? [] : tucked || list.length > 2 ? [list] : list.map((action) => [action])
  return Array.from({ length: slots }, (_, i) => {
    const unit = units[i - slots + units.length], id = `${ACT}${i}`, tabIndex = tab === id ? 0 : -1, end = (slots - 1 - i) * width
    const inside = unit ? <Unit actions={unit} id={key} menu={unit.length > 1} className={tucked ? "focus-visible:ring-inset" : reveal} {...{ row, tabIndex, work, t }} /> : <span data-cell tabIndex={tabIndex} className="size-7 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/70" />
    return (
      <td key={id} role="gridcell" data-col={id} style={{ insetInlineEnd: tucked ? end : 0 }} className={cn(className, "sticky z-10")}>
        {!tucked && !i && units.length > 0 && <span aria-hidden style={{ width: units.length * width + 24 }} className={cn("pointer-events-none absolute inset-y-0 end-0 bg-linear-to-l from-(--bg) from-[calc(100%-1.5rem)] to-transparent rtl:bg-linear-to-r", reveal)} />}
        <span style={tucked ? undefined : { width, insetInlineEnd: end }} className={cn("grid place-items-center", !tucked && "pointer-events-none absolute inset-y-0 *:pointer-events-auto")}>{inside}</span>
      </td>
    )
  })
}

const quiet = "text-muted-foreground hover:bg-foreground/7 aria-disabled:cursor-default aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted-foreground aria-expanded:bg-foreground/7 pointer-coarse:size-11 dark:hover:bg-foreground/10"

function Unit({ actions, id, row, tabIndex, menu, className, work, t }: { actions: RowAction[]; id: string; row: string; tabIndex: number; menu: boolean; className?: string; work: RowWork; t: Words }) {
  const busy = actions.some((action) => work.running.has(workOf(id, action))), run = (action: RowAction) => (busy ? undefined : work.run(id, action))
  const [only] = actions, shared = { "data-cell": true, "data-act": true, "data-busy": busy || undefined, variant: "ghost", size: "icon-sm", tabIndex } as const
  if (!menu) return (
    <Tip content={only!.label}>
      <Button {...shared} aria-label={t.act(only!.label, row)} aria-disabled={only!.disabled || busy || undefined} onClick={() => void run(only!)} className={cn(quiet, className, only!.danger && "hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/15", only!.disabled && "**:opacity-40")}>
        {busy ? <Arc /> : only!.icon}
      </Button>
    </Tip>
  )
  const first = actions.findIndex(({ danger }) => danger)
  return (
    <DropdownMenu>
      {/* Up and down belong to the table. The menu opens with Enter. */}
      <DropdownMenuTrigger onKeyDown={(event) => { if (event.key.startsWith("Arrow")) event.preventBaseUIHandler() }} render={<Button {...shared} aria-label={t.more(row)} className={cn(quiet, className)} />}>{busy ? <Arc /> : <EllipsisIcon />}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={cn("w-auto min-w-40", motion.popup)}>
        {actions.map((action, i) => (
          <React.Fragment key={action.id}>
            {i === first && i > 0 && <DropdownMenuSeparator />}
            <DropdownMenuItem disabled={action.disabled} variant={action.danger ? "destructive" : "default"} className="px-2 py-1.5 pointer-coarse:min-h-11" onClick={() => void run(action)}>{action.icon}{action.label}</DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
