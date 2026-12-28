import * as React from "react"
import { cn } from "cn"

/** Text with `code` in backticks, which is all the markup the data files use. */
export function Rich({ children }: { children: string }) {
  return children.split("`").map((part, i) =>
    i % 2 ? <code key={i} className="rounded-sm bg-foreground/6 px-1 py-0.5 font-mono text-xs break-words">{part}</code> : <React.Fragment key={i}>{part}</React.Fragment>,
  )
}

export function Section({ id, title, children, intro }: { id: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 scroll-mt-24 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id={id} className="scroll-mt-24 font-display text-3xl leading-tight">{title}</h2>
        {intro && <p className="max-w-2xl text-base text-muted-foreground">{intro}</p>}
      </div>
      {children}
    </section>
  )
}

/** A link by itself: a quiet button. What it says has to be enough, so nothing hangs behind it. */
export function More({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return <a href={href} className={cn("inline-flex min-h-9 w-fit items-center self-start rounded-lg bg-foreground/6 px-3 text-sm font-medium transition-colors duration-150 hover:bg-foreground/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11", className)}>{children}</a>
}

/** A link inside running text: it lies on a soft ground, so it is found without colour or a line. */
export const link = "rounded-sm bg-foreground/6 px-1 py-0.5 font-medium transition-colors duration-150 hover:bg-foreground/12 focus-visible:outline-2 focus-visible:outline-ring"
export const card = "rounded-2xl border bg-card p-4 sm:p-6"

/** The smaller print of a page: its name on the left, a hairline above, no headline. */
export function Detail({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid min-w-0 scroll-mt-24 gap-x-6 gap-y-3 border-t py-6 lg:grid-cols-[11rem_minmax(0,1fr)]">
      <h2 id={id} className="scroll-mt-24 text-base font-medium">{title}</h2>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  )
}
