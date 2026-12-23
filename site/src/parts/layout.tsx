import * as React from "react"
import { MenuIcon, MoonIcon, SunIcon } from "lucide-react"
import { cn } from "cn"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { Button } from "@/components/ui/button"
import { REPO_URL, VERSION } from "../config"
import { BASE, href, useT } from "../lib/i18n"
import { setDark, useAccent, useDark } from "../lib/theme"

const NAV = [
  ["components/", "Components", "组件"],
  ["standard/", "Standard", "设计标准"],
  ["skill/", "Skill", "Skill"],
  ["updates/", "Updates", "更新"],
  ["theme/", "Theme", "主题"],
  ["layouts/", "Layouts", "版式"],
] as const

const item = "inline-flex min-h-9 items-center rounded-lg px-2.5 text-sm focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11"

/** A holdfast: the part of the kelp that grips the rock. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path d="M16 5.5c-3 3.6 3 6.8 0 11m0 0c-4 0-6.6 2.6-7.4 9m7.4-9c4 0 6.6 2.6 7.4 9M16 16.500c-1.800 2.500-2.200 5-2.200 9M16 16.500c1.800 2.500 2.200 5 2.200 9" className="stroke-primary-foreground" strokeWidth="2.200" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function Layout({ page, children }: { page: string; children: React.ReactNode }) {
  const t = useT()
  const locale = useLocale()
  const dark = useDark()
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
      <header className="sticky top-0 z-30 border-b border-foreground/5 bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-4 sm:px-6">
          <a href={href(locale)} className={cn(item, "-ml-2.5 gap-2 text-base font-medium tracking-tight")}><Mark className="size-6" />Holdfast</a>
          <nav aria-label={t("Main", "主导航")} className="ml-4 hidden items-center gap-1 lg:flex">{links}</nav>
          <div className="ml-auto flex items-center gap-1">
            <a href={href(other, page === "404/" ? "" : page) + query} hrefLang={other} lang={other} className={cn(item, "text-muted-foreground hover:bg-muted hover:text-foreground")}>
              {other === "zh" ? "中文" : "English"}
            </a>
            <Button variant="ghost" size="icon" aria-label={t("Dark theme", "深色主题")} aria-pressed={dark} onClick={() => setDark(!dark)}>
              {dark ? <MoonIcon aria-hidden /> : <SunIcon aria-hidden />}
            </Button>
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
      <footer className="overflow-hidden border-t border-foreground/5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-x-16 gap-y-8 px-4 pt-12 sm:px-6">
          <div className="flex max-w-xs flex-col gap-3">
            <Mark className="size-8" />
            <p className="text-sm text-muted-foreground">{t("Open source, MIT. Built on shadcn/ui and Base UI.", "开源，MIT 许可。基于 shadcn/ui 和 Base UI。")}</p>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-2 text-sm">
            <nav aria-label={t("Pages", "页面")} className="grid grid-cols-2 gap-x-10 gap-y-1">{NAV.map(([to, en, zh]) => <a key={to} href={href(locale, to)} className={cn(item, "px-0 text-muted-foreground hover:text-foreground")}>{t(en, zh)}</a>)}</nav>
            <div className="flex flex-col gap-1"><a className={cn(item, "px-0 text-muted-foreground hover:text-foreground")} href={REPO_URL}>GitHub</a><a className={cn(item, "px-0 text-muted-foreground hover:text-foreground")} href={`${BASE}llms.txt`}>llms.txt</a><span className={cn(item, "px-0 text-muted-foreground tabular-nums")}>v{VERSION}</span></div>
          </div>
        </div>
        {/* As wide as the window, and held down by its edge. */}
        {/* holdfast-ui-ignore H7: a share of the letter size */}
        <p aria-hidden className="-mb-[0.19em] bg-linear-to-b from-foreground/12 to-foreground/3 bg-clip-text text-center text-[21.5vw] leading-none font-semibold tracking-tighter text-transparent select-none">Holdfast</p>
      </footer>
    </div>
  )
}
