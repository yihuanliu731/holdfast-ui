// A page of text with its contents beside it. The dot is where you are.
import * as React from "react"
import { cn } from "cn"
import { Glide } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useT } from "../lib/i18n"

/** The parts of a page in one row that moves sideways. On a phone it stays at the top, or nobody finds back. */
export function Jump({ contents, at, className }: { contents: readonly (readonly [id: string, title: string])[]; at?: number; className?: string }) {
  const t = useT(), row = React.useRef<HTMLElement>(null)
  React.useEffect(() => {
    const box = row.current, link = at === undefined ? undefined : box?.querySelectorAll("a")[at]
    if (box?.offsetWidth && link) box.scrollTo({ left: link.offsetLeft - box.clientWidth / 2 + link.offsetWidth / 2 })
  }, [at])
  return (
    <nav ref={row} aria-label={t("On this page", "本页章节")} className={cn("relative flex gap-1.5 overflow-x-auto [scrollbar-width:none]", className)}>
      {contents.map(([id, title], i) => <a key={id} href={`#${id}`} aria-current={i === at ? "location" : undefined} className="inline-flex min-h-9 shrink-0 items-center rounded-lg bg-foreground/5 px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=location]:bg-accent aria-[current=location]:font-medium aria-[current=location]:text-accent-foreground pointer-coarse:min-h-11">{title}</a>)}
    </nav>
  )
}

export function Docs({ cover, contents, children }: { cover?: React.ReactNode; contents: readonly (readonly [id: string, title: string])[]; children: React.ReactNode }) {
  const t = useT()
  const [at, setAt] = React.useState(0)
  const ids = contents.map(([id]) => id).join(" ")
  React.useEffect(() => {
    const headings = ids.split(" ").map((id) => document.getElementById(id))
    const look = () => setAt(Math.max(0, headings.findLastIndex((h) => h && h.getBoundingClientRect().top < 200)))
    look()
    addEventListener("scroll", look, { passive: true })
    return () => removeEventListener("scroll", look)
  }, [ids])
  return (
    <div className="flex flex-col gap-10 lg:gap-12">
      {cover}
      <Jump contents={contents} at={at} className="sticky top-14 z-20 -mx-4 -my-4 bg-background px-4 py-2 sm:-mx-6 sm:px-6 lg:hidden" />
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
        <nav aria-label={t("On this page", "本页章节")} className="hidden lg:col-span-2 lg:block">
          <div className="sticky top-24 isolate">
            <Glide to="[aria-current=location] [data-dot]" className="z-10 rounded-full bg-(--mark) ring-4 ring-background" />
            <span aria-hidden className="absolute top-4 bottom-4 left-1 w-px bg-border" />
            <ul className="flex flex-col text-sm">
              {contents.map(([id, title], i) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={i === at ? "location" : undefined} className={cn("relative flex items-center gap-4 rounded-md py-1.5 pr-2 text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring", i === at && "font-medium text-foreground")}>
                    <span data-dot aria-hidden className="size-2.25 shrink-0 rounded-full" />
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="flex min-w-0 flex-col gap-20 lg:col-span-10 lg:gap-24">{children}</div>
      </div>
    </div>
  )
}

/** Two or more columns of facts, with one hairline between rows. */
export const rows = "divide-y overflow-hidden rounded-2xl border bg-card"
export const line = "grid gap-1 px-5 py-4 text-sm sm:gap-6"

/** Numbered steps on a rail. */
export function Steps({ children }: { children: React.ReactNode[] }) {
  return (
    <ol className="flex flex-col text-sm">
      {children.map((step, i) => (
        <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
          {i < children.length - 1 && <span aria-hidden className="absolute top-8 bottom-1 left-3.5 w-px bg-border" />}
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-(--foam) text-xs font-medium tabular-nums">{i + 1}</span>
          <span className="max-w-2xl min-w-0 pt-1 leading-5">{step}</span>
        </li>
      ))}
    </ol>
  )
}
