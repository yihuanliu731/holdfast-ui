// A page of text with its contents beside it, which mark where you are.
import * as React from "react"
import { cn } from "cn"
import { useT } from "../lib/i18n"

export function Docs({ contents, children }: { contents: readonly (readonly [id: string, title: string])[]; children: React.ReactNode }) {
  const t = useT()
  const [at, setAt] = React.useState(contents[0]?.[0])
  const ids = contents.map(([id]) => id).join(" ")
  React.useEffect(() => {
    const headings = ids.split(" ").flatMap((id) => document.getElementById(id) ?? [])
    const look = () => setAt((headings.findLast((h) => h.getBoundingClientRect().top < 160) ?? headings[0])?.id)
    look()
    addEventListener("scroll", look, { passive: true })
    return () => removeEventListener("scroll", look)
  }, [ids])
  return (
    <div className="grid gap-10 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12">
      <nav aria-label={t("On this page", "本页章节")} className="hidden lg:block">
        <ul className="sticky top-22 flex flex-col border-l text-sm">
          {contents.map(([id, title]) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={id === at ? "location" : undefined} className={cn("-ml-px block rounded-r-lg border-l py-1.5 pl-4 text-muted-foreground transition-colors duration-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring", id === at && "border-foreground font-medium text-foreground")}>{title}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex max-w-4xl min-w-0 flex-col gap-12">{children}</div>
    </div>
  )
}

/** Two or more columns of facts, with one hairline between rows. */
export const rows = "divide-y overflow-hidden rounded-2xl bg-card shadow-xs ring-1 ring-foreground/8"
export const line = "grid gap-1 px-5 py-3 text-sm sm:gap-6"

/** Numbered steps on a rail. */
export function Steps({ children }: { children: React.ReactNode[] }) {
  return (
    <ol className="flex flex-col text-sm">
      {children.map((step, i) => (
        <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
          {i < children.length - 1 && <span aria-hidden className="absolute top-7 bottom-1 left-3 w-px bg-border" />}
          <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium tabular-nums">{i + 1}</span>
          <span className="min-w-0 pt-0.5 leading-5">{step}</span>
        </li>
      ))}
    </ol>
  )
}
