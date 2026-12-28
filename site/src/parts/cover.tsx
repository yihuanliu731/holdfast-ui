import * as React from "react"
import { cn } from "cn"

/** The top of a page: its name, one or two sentences, and what one can do with it. */
export function Cover({ title, children, actions }: { title: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="flex max-w-3xl flex-col gap-4 pt-4 sm:pt-8">
      {/* holdfast-ui-ignore H6: name of a chapter */}
      <h1 className="font-display text-4xl leading-tight sm:text-5xl sm:leading-tight">{title}</h1>
      {children && <p className="text-base leading-relaxed text-balance text-muted-foreground">{children}</p>}
      {actions && <div className="mt-1 flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

/** Things that belong together share their edges: one board, hairlines, no gaps. */
export function Board({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("grid gap-px overflow-hidden rounded-2xl border bg-border *:bg-card", className)} {...props} />
}
