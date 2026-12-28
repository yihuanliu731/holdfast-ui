import * as React from "react"
import { MenuIcon } from "lucide-react"
import { cn } from "cn"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { REPO_URL } from "../config"
import { href, useT } from "../lib/i18n"
import { LightSwitch } from "../home/play/awake"
import { useAccent } from "../lib/theme"
import { Footer } from "./footer"
import { Mark } from "./mark"

const NAV = [
  ["components/", "Components", "组件"],
  ["standard/", "Standard", "设计标准"],
  ["skill/", "Skill", "Skill"],
  ["updates/", "Updates", "更新"],
  ["theme/", "Theme", "主题"],
  ["layouts/", "Layouts", "版式"],
] as const

const item = "inline-flex min-h-9 items-center rounded-lg px-2.5 text-sm focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11"


export function Layout({ page, children }: { page: string; children: React.ReactNode }) {
  const t = useT()
  const locale = useLocale()
  useAccent()
  const other = locale === "zh" ? "en" : "zh"
  const [query, setQuery] = React.useState("")
  // `<details>` works without JavaScript, but does not close by itself.
  const menu = React.useRef<HTMLDetailsElement>(null)
  React.useEffect(() => {
    const away = (event: Event) => { if (menu.current?.open && !menu.current.contains(event.target as Node)) menu.current.open = false }
    document.addEventListener("pointerdown", away)
    document.addEventListener("focusin", away)
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away) }
  }, [])
  React.useEffect(() => setQuery(location.search), [])
  const home = page === ""
  const links = NAV.map(([to, en, zh]) => {
    const current = page.startsWith(to)
    return (
      <a key={to} href={href(locale, to)} aria-current={current ? "page" : undefined} className={cn(item, current ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
        {t(en, zh)}
      </a>
    )
  })
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-50 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        {t("Skip to content", "跳到正文")}
      </a>
      <header className={cn("z-30", home ? "pointer-events-none relative [&_:is(a,button,details,nav)]:pointer-events-auto" : "sticky top-0 bg-background")}>
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-4 sm:px-6">
          <a href={href(locale)} className={cn(item, "-ml-2.5 gap-2 text-base font-medium tracking-tight")}><Mark className="size-8" />Holdfast</a>
          <nav aria-label={t("Main", "主导航")} className="ml-4 hidden items-center gap-1 lg:flex">{links}</nav>
          <div className="ml-auto flex items-center gap-1">
            <a href={REPO_URL} className={cn(item, "hidden text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex")}>GitHub</a>
            <a href={href(other, page === "404/" ? "" : page) + query} hrefLang={other} lang={other} className={cn(item, "text-muted-foreground hover:bg-muted hover:text-foreground")}>
              {other === "zh" ? "中文" : "English"}
            </a>
            <LightSwitch />
            <details ref={menu} className="relative lg:hidden" onKeyDown={(event) => {
              if (event.key !== "Escape" || !event.currentTarget.open) return
              event.currentTarget.open = false
              event.currentTarget.querySelector("summary")!.focus()
            }}>
              <summary className={cn(item, "cursor-pointer list-none justify-center border px-2 pointer-coarse:min-w-11 [&::-webkit-details-marker]:hidden")}>
                <MenuIcon aria-hidden className="size-4" />
                <span className="sr-only">{t("Menu", "菜单")}</span>
              </summary>
              <nav aria-label={t("Main", "主导航")} className="absolute top-full right-0 z-40 mt-2 flex w-48 flex-col rounded-xl border bg-popover p-1 shadow-md">{links}</nav>
            </details>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={cn("w-full flex-1 outline-none", page !== "" && "mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12")}>{children}</main>
      <Footer />
    </div>
  )
}
