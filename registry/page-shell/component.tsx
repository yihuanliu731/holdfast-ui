"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/registry/base-nova/ui/sidebar"
import { confirm, ConfirmHost } from "@/registry/base-nova/components/holdfast-ui/confirm"
import { useLabels } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

export const pageShellLabels = {
  en: {
    skip: "Skip to content",
    navigation: "Main",
    menu: "Menu",
    closeMenu: "Close menu",
    discardTitle: "Discard your changes?",
    discardBody: "What you changed on this page has not been saved.",
    discard: "Discard changes",
    keep: "Keep editing",
  },
  zh: {
    skip: "跳到正文",
    navigation: "主导航",
    menu: "菜单",
    closeMenu: "关闭菜单",
    discardTitle: "放弃这些改动？",
    discardBody: "这一页改过的内容还没有保存。",
    discard: "放弃改动",
    keep: "继续编辑",
  },
}

export interface PageShellNavItem {
  label: string
  href: string
  icon?: React.ReactNode
  /** A short count or word at the end of the row. */
  badge?: React.ReactNode
}

export interface PageShellNavGroup {
  label?: string
  items: PageShellNavItem[]
}

export interface PageShellProps {
  /** The name or logo at the top of the sidebar. */
  brand: React.ReactNode
  nav: PageShellNavGroup[]
  /** The path of the page being shown. An item also counts as current for the pages under it. */
  current?: string
  /** For your router's link: `(item) => <Link to={item.href} />`. */
  renderLink?: (item: PageShellNavItem) => React.ReactElement<Record<string, unknown>>
  /** Bottom of the sidebar, for example the signed-in account. */
  footer?: React.ReactNode
  /** Left side of the top bar, for example a breadcrumb. The current item’s name without it. */
  location?: React.ReactNode
  /** Right side of the top bar. */
  actions?: React.ReactNode
  /** What the page is for: a form (640 px), one thing in detail (960 px) or a list (1200 px). */
  width?: "form" | "detail" | "list"
  children: React.ReactNode
  labels?: Partial<(typeof pageShellLabels)["en"]>
  className?: string
}

const widths = { form: "max-w-2xl", detail: "max-w-4xl", list: "max-w-6xl" }

/** The longest `href` that is the current path or one of its parents. */
function currentHref(nav: PageShellNavGroup[], current: string | undefined) {
  if (current === undefined) return
  return nav
    .flatMap((group) => group.items)
    .filter((item) => current === item.href || current.startsWith(`${item.href.replace(/\/$/, "")}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]
}

function Navigation({ brand, nav, footer, active, renderLink, t }: Pick<PageShellProps, "brand" | "nav" | "footer" | "renderLink"> & { active: PageShellNavItem | undefined; t: (typeof pageShellLabels)["en"] }) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <Sidebar>
      <SidebarHeader className="flex-row items-center gap-2 px-4 py-3">
        <div className="flex min-h-7 min-w-0 flex-1 items-center gap-2 text-base font-semibold wrap-anywhere">{brand}</div>
        {/* The drawer has no close button of its own, and a touch screen reader has no Escape. */}
        {isMobile && (
          <Button variant="ghost" size="icon-sm" aria-label={t.closeMenu} className={touch} onClick={() => setOpenMobile(false)}>
            <XIcon aria-hidden />
          </Button>
        )}
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label={t.navigation}>
          {nav.map((group, index) => (
            <SidebarGroup key={group.label ?? index}>
              {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={item === active}
                        aria-current={item === active ? "page" : undefined}
                        render={renderLink ? renderLink(item) : <a href={item.href} />}
                        onClick={() => setOpenMobile(false)}
                        className={cn(touch, item.badge !== undefined && "pr-10")}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                      {item.badge !== undefined && <SidebarMenuBadge className="pointer-coarse:top-3!">{item.badge}</SidebarMenuBadge>}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
      {footer && <SidebarFooter className="border-t border-sidebar-border px-4 py-3">{footer}</SidebarFooter>}
    </Sidebar>
  )
}

/** The one frame around every page: sidebar, top bar and content. */
export function PageShell({ brand, nav, current, renderLink, footer, location, actions, width = "detail", children, labels, className }: PageShellProps) {
  const t = useLabels(pageShellLabels, labels)
  const mainId = React.useId()
  const main = React.useRef<HTMLElement>(null)
  const active = currentHref(nav, current)

  return (
    <SidebarProvider className={cn("motion-reduce:**:data-[slot=sidebar-container]:transition-none motion-reduce:**:data-[slot=sidebar-gap]:transition-none", className)}>
      <a
        href={`#${mainId}`}
        className="sr-only rounded-lg bg-popover text-sm font-medium text-popover-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:inline-flex focus:items-center focus:px-4 focus:py-2 focus:shadow-md focus:ring-3 focus:ring-ring/50 pointer-coarse:focus:min-h-11"
        onClick={(event) => {
          // Without this the address changes, and hash routers would take it for a page.
          event.preventDefault()
          main.current?.focus()
        }}
      >
        {t.skip}
      </a>
      <Navigation brand={brand} nav={nav} footer={footer} active={active} renderLink={renderLink} t={t} />
      <div data-slot="page-shell" className="flex min-w-0 flex-1 flex-col bg-background">
        <header className="sticky top-0 z-10 flex min-h-12 items-center gap-2 border-b bg-background/85 px-4 py-2 backdrop-blur-md sm:px-6">
          <SidebarTrigger aria-label={t.menu} className={cn(touch, "-ml-1.5 shrink-0")} />
          <div className="min-w-0 flex-1 truncate text-sm font-medium">{location ?? active?.label}</div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
        <main ref={main} id={mainId} tabIndex={-1} className="flex min-w-0 flex-1 flex-col p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:p-6 lg:p-8">
          <div data-slot="page-content" data-width={width} className={cn("mx-auto flex w-full min-w-0 flex-col gap-6", widths[width])}>
            {children}
          </div>
        </main>
      </div>
      <ConfirmHost />
    </SidebarProvider>
  )
}

export interface PageHeaderProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** The page’s buttons. At most one of them is the main one. */
  actions?: React.ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div data-slot="page-header" className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1 basis-60">
        <h1 className="text-2xl leading-tight font-semibold wrap-anywhere">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground wrap-anywhere">{description}</p>}
      </div>
      {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/**
 * Asks before unsaved changes are lost: on reload or closing the tab, and on a
 * click on any link. Returns `leave()` for your own Cancel or navigation code.
 * The browser’s back button is not covered; guard it in your router.
 */
export function useLeaveGuard(dirty: boolean, labels?: Partial<(typeof pageShellLabels)["en"]>) {
  const t = useLabels(pageShellLabels, labels)
  const texts = React.useRef(t)
  React.useLayoutEffect(() => {
    texts.current = t
  })
  const allowed = React.useRef(false)

  const ask = React.useCallback(async () => {
    const { discardTitle, discardBody, discard, keep } = texts.current
    const yes = await confirm({ title: discardTitle, description: discardBody, confirmText: discard, cancelText: keep, tone: "danger" })
    if (yes) {
      // The way out that was just agreed to must not be questioned a second time.
      allowed.current = true
      setTimeout(() => (allowed.current = false), 1000)
    }
    return yes
  }, [])

  React.useEffect(() => {
    if (!dirty) return
    const unload = (event: BeforeUnloadEvent) => {
      if (!allowed.current) event.preventDefault()
    }
    // On the way down, so that a router's own click handler never sees a press that is being questioned.
    const click = (event: MouseEvent) => {
      if (allowed.current || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href]")
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return
      const href = link.getAttribute("href")!
      // A jump within the page. `#/…` is how hash routers name other pages.
      if (href.startsWith("#") && !href.startsWith("#/")) return
      event.preventDefault()
      event.stopPropagation()
      // Safari does not focus a clicked link; the question has to know where to give focus back.
      link.focus({ preventScroll: true })
      void ask().then((yes) => {
        if (!yes) return
        if (link.isConnected) link.click()
        else window.location.assign(link.href)
      })
    }
    window.addEventListener("beforeunload", unload)
    document.addEventListener("click", click, true)
    return () => {
      window.removeEventListener("beforeunload", unload)
      document.removeEventListener("click", click, true)
    }
  }, [dirty, ask])

  return React.useCallback(async () => !dirty || ask(), [dirty, ask])
}
