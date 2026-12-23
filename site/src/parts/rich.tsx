import * as React from "react"

/** Text with `code` in backticks, which is all the markup the data files use. */
export function Rich({ children }: { children: string }) {
  return children.split("`").map((part, i) =>
    i % 2 ? <code key={i} className="rounded-sm bg-muted px-1 py-0.5 font-mono text-xs break-words">{part}</code> : <React.Fragment key={i}>{part}</React.Fragment>,
  )
}

export function Section({ id, title, children, intro }: { id: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-4">
      <h2 id={id} className="text-xl font-medium tracking-tight">{title}</h2>
      {intro && <p className="max-w-2xl text-sm text-muted-foreground">{intro}</p>}
      {children}
    </section>
  )
}

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-2">
      {/* holdfast-ui-ignore H6: headline of a landing page */}
      <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{title}</h1>
      {children && <p className="max-w-2xl text-balance text-muted-foreground">{children}</p>}
    </header>
  )
}

export const link = "rounded-sm text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-ring"
export const card = "rounded-xl bg-card p-4 shadow-xs ring-1 ring-foreground/8 sm:p-5"
