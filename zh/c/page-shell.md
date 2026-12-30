# 应用外框 (`page-shell`)

全站每一页外面的那一个框：侧栏有切换工作区、搜索、常用和用量，能收成一列图标，手机上是抽屉；顶栏写着你在哪；每种页面有自己的宽度。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/page-shell
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/page-shell
```

## 用法

```tsx
import { PageShell, PageHeader } from "@/components/holdfast-ui/page-shell"

<PageShell
  brand="Kelp"
  nav={[
    { items: [{ label: "Projects", href: "/projects", badge: 23 }] },
    { label: "Pinned", items: [{ label: "Harbour site", href: "/projects/harbour", state: { tone: "success", label: "Live" } }] },
  ]}
  current={pathname}
  collapse="icons"
  width="list"
>
  <PageHeader title="Projects" />
</PageShell>
```

## 什么时候用

- 整站只用一个，套在登录后的每一页外面。其他版式放在它里面。

## 什么时候别用

- 项目里已经有外框。留着原来的，把版式放进去。
- 登录页、落地页：它们没有导航。

## 参数

### PageShell

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `brand` | `ReactNode` |  | 侧栏顶上的名字或标志，或者一个 `ShellWorkspace`。 |
| `search` | `ReactNode` |  | 名字下面：放 `ShellSearch`，可以直接当 `command-menu` 的 `trigger`。 |
| `nav` | `{ label?, items: { label, href, icon?, badge?, waiting?, state? }[] }[]` |  | 导航项，按组给。`waiting` 让「等你处理」的数字显眼一点；`state` 标出钉住的东西现在怎么样。 |
| `current` | `string` |  | 当前路径。子页面也算在这一项上。 |
| `renderLink` | `(item) => ReactElement` |  | 接路由库的链接组件。 |
| `usage` | `ReactNode` |  | 底部上面：放 `ShellUsage`，或试用还剩几天。 |
| `footer` | `ReactNode` |  | 侧栏底部，比如 `ShellAccount`。 |
| `collapse` | `"hide" \| "icons"` | `"hide"` | 侧栏收起后，是整个不见，还是留一列图标。 |
| `trail` | `{ label, href? }[]` |  | 这一页在哪，从上往下写。画成面包屑。 |
| `location` | `ReactNode` |  | 顶栏左边，`trail` 不够用时自己放。 |
| `actions` | `ReactNode` |  | 顶栏右边。 |
| `width` | `"form" \| "detail" \| "list" \| "narrow" \| "wide" \| "full" \| "bleed"` | `"detail"` | 按用途给：672、896、1152 像素。`narrow` 是 768，`wide` 是 1280，`full` 占满，`bleed` 连页边距也不留。 |
| `labels` | `{ skip, navigation, menu, … }` |  | 换掉自带的文字。有几处只有读屏软件会念的名字（比如 “Toggle Sidebar”）写在 shadcn/ui 自己的 `sidebar.tsx` 里，是英文，要改就改那个文件。 |
| `className` | `string` |  | 加在最外层。 |

### ShellWorkspace

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `workspaces` | `{ id, name, detail?, mark? }[]` |  | 全部工作区，`mark` 是 28 像素的标志。 |
| `value` | `string` |  | 现在打开的那个。 |
| `onValueChange` | `(id) => void` |  | 换了一个。 |
| `children` | `ReactNode` |  | 下面再加的菜单项。 |
| `labels` | `{ workspaces }` |  | 换掉标题。 |

### ShellSearch

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 写清能搜什么。 |
| `shortcut` | `string` |  | 写在末尾的快捷键，`⌘K`。 |

### ShellUsage

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 用的是什么。 |
| `value` | `number` |  | 用了多少。 |
| `limit` | `number` |  | 一共多少。 |
| `unit` | `string` |  | 数字后面的单位，比如 ` GB`。 |
| `note` | `ReactNode` |  | 什么时候重新计，或试用还剩几天。 |
| `action` | `ReactNode` |  | 旁边的小按钮。 |
| `warnAt` | `number` | `0.85` | 用到几成算快用完。 |

### ShellAccount

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `name` | `string` |  | 谁登录着。 |
| `detail` | `string` |  | 一行小字，比如邮箱。 |
| `avatar` | `ReactNode` |  | 28 像素的圆头像。 |
| `children` | `ReactNode` |  | 菜单项。 |

### SectionNav

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 读屏念的名字。 |
| `items` | `{ id, label, note?, tone? }[]` |  | 页面上的各节，用 `id` 对应。正在看的那节会标出来。 |
| `className` | `string` |  | 加在列表上，比如让它停在原处。 |

### PageHeader

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `title` | `ReactNode` |  | 这一页唯一的大标题。 |
| `description` | `ReactNode` |  | 标题下面一句话。 |
| `actions` | `ReactNode` |  | 这一页的按钮。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Tab | 第一下停在「跳到正文」。 |
| Ctrl / ⌘ + B | 打开或收起侧栏。 |
| Escape | 手机上关掉抽屉，焦点回到菜单按钮。 |

## 减少动画时

电脑上侧栏直接开合，不滑动。手机抽屉沿用 shadcn/ui Sheet 自带的动画。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `breadcrumb`
- shadcn/ui `button`
- shadcn/ui `dropdown-menu`
- shadcn/ui `kbd`
- shadcn/ui `sidebar`
- holdfast-ui `confirm`

## 更新记录

- 0.3.0, 2026-12-28: 侧栏可以放工作区切换、搜索、常用、用量和账户菜单，也能收成一列图标；顶栏有面包屑；多了四种宽度。旧写法不变。
- 0.2.0, 2026-12-23: 新外观：标题下更宽松，账号上方加了细线。
- 0.1.0, 2026-12-23: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { CheckIcon, ChevronsUpDownIcon, SearchIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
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
} from "@/components/ui/sidebar"
import { confirm, ConfirmHost } from "@/components/holdfast-ui/confirm"
import { Glide, still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { touch } from "@/lib/holdfast-ui/motion"

export const pageShellLabels = {
  en: {
    skip: "Skip to content",
    navigation: "Main",
    menu: "Menu",
    closeMenu: "Close menu",
    workspaces: "Workspaces",
    search: "Search",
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
    workspaces: "切换工作区",
    search: "搜索",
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
  /** The badge counts what waits for the person: it stands out from the plain numbers. */
  waiting?: boolean
  /** For a pinned thing instead of an icon: a mark for how it is doing. Its word stands at the end of the row, unless all is well. */
  state?: { tone: "success" | "progress" | "warning" | "danger" | "neutral"; label: string }
}

export interface PageShellNavGroup {
  label?: string
  items: PageShellNavItem[]
}

export interface PageShellProps {
  /** The name or logo at the top of the sidebar, or a `ShellWorkspace` to switch between several. */
  brand: React.ReactNode
  /** Below the brand: a `ShellSearch`, on its own or as the `trigger` of a `command-menu`. */
  search?: React.ReactNode
  nav: PageShellNavGroup[]
  /** The path of the page being shown. An item also counts as current for the pages under it. */
  current?: string
  /** For your router's link: `(item) => <Link to={item.href} />`. */
  renderLink?: (item: PageShellNavItem) => React.ReactElement<Record<string, unknown>>
  /** Above the footer: a `ShellUsage`, or how long the trial still runs. */
  usage?: React.ReactNode
  /** Bottom of the sidebar, for example a `ShellAccount`. */
  footer?: React.ReactNode
  /** What is left of the sidebar when it is closed: nothing, or its icons. */
  collapse?: "hide" | "icons"
  /** Where the page belongs, from the top down. The last one is the page itself. */
  trail?: { label: string; href?: string }[]
  /** Left side of the top bar, for example a breadcrumb. The trail without it, or else the current item’s name. */
  location?: React.ReactNode
  /** Right side of the top bar. */
  actions?: React.ReactNode
  /** What the page is for: a form (672 px), one thing in detail (896 px) or a list (1152 px). Or by size: `narrow` (768 px), `wide` (1280 px), `full`, and `bleed` for a page that draws up to the edges itself. */
  width?: "form" | "detail" | "list" | "narrow" | "wide" | "full" | "bleed"
  children: React.ReactNode
  labels?: Partial<(typeof pageShellLabels)["en"]>
  className?: string
}

const widths = { form: "max-w-2xl", narrow: "max-w-3xl", detail: "max-w-4xl", list: "max-w-6xl", wide: "max-w-7xl", full: "", bleed: "flex-1 gap-0" }
/** Dot, ring, square, diamond: the shapes differ too, not only the colours. */
const marks = {
  success: "rounded-full bg-success-vivid",
  progress: "rounded-full border-2 border-info-vivid",
  warning: "bg-warning-vivid",
  danger: "rotate-45 bg-destructive",
  neutral: "rounded-full border-2 border-muted-foreground/50",
}

/** The longest `href` that is the current path or one of its parents. */
function currentHref(nav: PageShellNavGroup[], current: string | undefined) {
  if (current === undefined) return
  return nav
    .flatMap((group) => group.items)
    .filter((item) => current === item.href || current.startsWith(`${item.href.replace(/\/$/, "")}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]
}

type NavigationProps = Pick<PageShellProps, "brand" | "search" | "nav" | "usage" | "footer" | "renderLink"> & { collapse: "hide" | "icons"; active: PageShellNavItem | undefined; t: (typeof pageShellLabels)["en"] }

function Navigation({ brand, search, nav, usage, footer, collapse, active, renderLink, t }: NavigationProps) {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <Sidebar collapsible={collapse === "icons" ? "icon" : "offcanvas"}>
      <SidebarHeader className="flex-row items-center gap-2 px-4 py-3 has-data-shell-row:min-h-14 has-data-shell-row:px-2 has-data-shell-row:py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <div className="flex min-h-7 min-w-0 flex-1 items-center gap-2 text-base font-semibold wrap-anywhere">{brand}</div>
        {/* The drawer has no close button of its own, and a touch screen reader has no Escape. */}
        {isMobile && (
          <Button variant="ghost" size="icon-sm" aria-label={t.closeMenu} className={touch} onClick={() => setOpenMobile(false)}>
            <XIcon aria-hidden />
          </Button>
        )}
      </SidebarHeader>
      {search && <div className="px-2 pb-1">{search}</div>}
      <SidebarContent>
        <nav aria-label={t.navigation}>
          {nav.map((group, index) => (
            <SidebarGroup key={group.label ?? index}>
              {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={item === active}
                        aria-current={item === active ? "page" : undefined}
                        tooltip={collapse === "icons" ? (item.state ? `${item.label}, ${item.state.label}` : item.label) : undefined}
                        render={renderLink ? renderLink(item) : <a href={item.href} />}
                        onClick={() => setOpenMobile(false)}
                        className={cn(touch, "[&>svg]:text-muted-foreground data-active:[&>svg]:text-current", item.badge !== undefined && "pr-10")}
                      >
                        {item.state ? <span aria-hidden className="grid size-4 shrink-0 place-items-center"><span className={cn("size-2", marks[item.state.tone])} /></span> : item.icon}
                        <span>{item.label}</span>
                        {item.state && (item.state.tone === "success" ? <span className="sr-only">{item.state.label}</span> : <span className={cn("ms-auto shrink-0 text-xs font-normal", item.state.tone === "danger" ? "text-destructive" : "text-muted-foreground")}>{item.state.label}</span>)}
                      </SidebarMenuButton>
                      {item.badge !== undefined && <SidebarMenuBadge className={cn("pointer-coarse:top-3!", item.waiting ? "rounded-full bg-warning-vivid/18 px-1.5 text-warning! ring-1 ring-warning-vivid/30 ring-inset" : "text-muted-foreground")}>{item.badge}</SidebarMenuBadge>}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
      {usage && <div className="p-2">{usage}</div>}
      {footer && <SidebarFooter className={cn("border-t border-sidebar-border px-4 py-3 has-data-shell-row:min-h-14 has-data-shell-row:justify-center has-data-shell-row:p-2", collapse === "icons" && "group-data-[collapsible=icon]:px-2")}>{footer}</SidebarFooter>}
    </Sidebar>
  )
}

/** The one frame around every page: sidebar, top bar and content. */
export function PageShell({ brand, search, nav, current, renderLink, usage, footer, collapse = "hide", trail, location, actions, width = "detail", children, labels, className }: PageShellProps) {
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
      <Navigation {...{ brand, search, nav, usage, footer, collapse, active, renderLink, t }} />
      <div data-slot="page-shell" className="flex min-w-0 flex-1 flex-col bg-background">
        <header className="sticky top-0 z-10 flex min-h-12 items-center gap-2 border-b bg-background px-4 py-2 sm:px-6">
          <SidebarTrigger aria-label={t.menu} className={cn(touch, "-ml-1.5 shrink-0")} />
          <div className="min-w-0 flex-1 truncate text-sm font-medium">{location ?? (trail ? <Trail items={trail} renderLink={renderLink} /> : active?.label)}</div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
        {/* It ends with as much room as a floating `main-action` needs, and with none while nothing floats. */}
        <main ref={main} id={mainId} tabIndex={-1} className={cn("flex min-w-0 flex-1 flex-col outline-none **:scroll-mt-16 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset", width !== "bleed" && "p-4 after:block after:h-(--main-action-space,0px) after:shrink-0 sm:p-6 lg:p-8")}>
          <div data-slot="page-content" data-width={width} className={cn("mx-auto flex w-full min-w-0 flex-col gap-6", widths[width])}>
            {children}
          </div>
        </main>
      </div>
      <ConfirmHost />
    </SidebarProvider>
  )
}

function Trail({ items, renderLink }: { items: NonNullable<PageShellProps["trail"]>; renderLink: PageShellProps["renderLink"] }) {
  const last = items.length - 1
  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap">
        {items.map(({ label, href }, i) => (
          <React.Fragment key={`${i} ${label}`}>
            {/* On a phone there is room for the page itself. The way up is in the menu. */}
            {i > 0 && <BreadcrumbSeparator className="hidden sm:block" />}
            <BreadcrumbItem className={cn("min-w-0", i < last && "hidden sm:inline-flex")}>
              {i === last ? <BreadcrumbPage className="truncate font-medium">{label}</BreadcrumbPage> : href ? <BreadcrumbLink className={cn(touch, "truncate rounded-sm pointer-coarse:inline-flex pointer-coarse:items-center pointer-coarse:justify-center")} render={renderLink ? renderLink({ label, href }) : <a href={href} />}>{label}</BreadcrumbLink> : <span className="truncate">{label}</span>}
            </BreadcrumbItem>
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

/** A row that opens a menu, the same at the top and at the bottom of the sidebar. Closed to icons, only its mark is left. */
const shellRow = "h-10 gap-2.5 px-2 pointer-coarse:min-h-11 [&>svg]:text-muted-foreground"

function RowText({ name, detail }: { name: string; detail?: string }) {
  return (
    <span className="grid min-w-0 flex-1 text-start leading-tight">
      <span className="truncate text-sm font-medium">{name}</span>
      {detail && <span className="truncate text-xs font-normal text-muted-foreground">{detail}</span>}
    </span>
  )
}

export interface ShellWorkspaceProps {
  /** `mark` is a small picture or icon of 28 px. */
  workspaces: { id: string; name: string; detail?: string; mark?: React.ReactNode }[]
  value: string
  onValueChange: (id: string) => void
  /** More menu items below the list, for example “New workspace”. */
  children?: React.ReactNode
  labels?: Partial<(typeof pageShellLabels)["en"]>
}

/** For `brand`: the workspace that is open, and the way to the others. */
export function ShellWorkspace({ workspaces, value, onValueChange, children, labels }: ShellWorkspaceProps) {
  const t = useLabels(pageShellLabels, labels)
  const { isMobile } = useSidebar()
  const here = workspaces.find(({ id }) => id === value) ?? workspaces[0]
  if (!here) return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<SidebarMenuButton size="lg" data-shell-row="" className={shellRow} />}>
        {here.mark}
        <RowText name={here.name} detail={here.detail} />
        <span className="sr-only">{t.workspaces}</span>
        <ChevronsUpDownIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side={isMobile ? "bottom" : "right"} sideOffset={8} className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t.workspaces}</DropdownMenuLabel>
          {workspaces.map(({ id, name, detail, mark }) => (
            <DropdownMenuItem key={id} aria-current={id === here.id || undefined} className="gap-2.5 py-1.5 pointer-coarse:min-h-11" onClick={() => onValueChange(id)}>
              {mark}
              <RowText name={name} detail={detail} />
              {id === here.id && <CheckIcon aria-hidden />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {children && <DropdownMenuSeparator />}
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export interface ShellSearchProps extends React.ComponentProps<typeof SidebarMenuButton> {
  /** What can be found: “Search projects and people”. */
  label?: string
  /** Shown at the end, for example `⌘K`. */
  shortcut?: string
}

/** For `search`: looks like a field and opens one. Give it to `command-menu` as its `trigger`. */
export function ShellSearch({ label, shortcut, className, ...props }: ShellSearchProps) {
  const t = useLabels(pageShellLabels)
  return (
    <SidebarMenuButton variant="outline" {...props} className={cn(touch, "text-muted-foreground dark:bg-foreground/6", className)}>
      <SearchIcon aria-hidden />
      <span className="min-w-0 flex-1 truncate text-start">{label ?? t.search}</span>
      {shortcut && <Kbd aria-hidden className="-me-1 group-data-[collapsible=icon]:hidden">{shortcut}</Kbd>}
    </SidebarMenuButton>
  )
}

export interface ShellUsageProps {
  label: string
  value: number
  limit: number
  /** Written behind the numbers, for example ` GB`. */
  unit?: string
  /** One short line below: when it starts again, or what is left of the trial. */
  note?: React.ReactNode
  /** A small button, for example to get more. */
  action?: React.ReactNode
  /** From which share on it says that little is left, by colour and by weight. */
  warnAt?: number
}

/** For `usage`: `usage-meter` for a narrow column. Closed to icons, the bar alone is left. */
export function ShellUsage({ label, value, limit, unit = "", note, action, warnAt = 0.85 }: ShellUsageProps) {
  const share = limit ? Math.min(value / limit, 1) : 0, low = share >= warnAt
  return (
    <div data-slot="shell-usage" className="flex flex-col gap-2 rounded-lg p-2 text-xs group-data-[collapsible=icon]:px-1">
      <p className="flex items-baseline justify-between gap-2 group-data-[collapsible=icon]:hidden">
        <span className="min-w-0 font-medium wrap-anywhere">{label}</span>
        <span className={cn("shrink-0 tabular-nums", low ? "font-medium text-warning" : "text-muted-foreground")}>{`${value.toLocaleString("en-US")} / ${limit.toLocaleString("en-US")}${unit}`}</span>
      </p>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={Math.min(value, limit)} aria-valuetext={`${value} / ${limit}${unit}`} className="h-1.5 overflow-hidden rounded-full bg-foreground/8">
        <div style={{ width: `${share * 100}%` }} className={cn("h-full min-w-1.5 rounded-full", low ? "bg-warning-vivid" : "bg-foreground/60")} />
      </div>
      {(note || action) && (
        <div className="flex min-h-5 items-center justify-between gap-2 text-muted-foreground group-data-[collapsible=icon]:hidden">
          <span className="min-w-0 wrap-anywhere">{note}</span>
          {action}
        </div>
      )}
    </div>
  )
}

export interface ShellAccountProps {
  name: string
  detail?: string
  /** 28 px, round. */
  avatar?: React.ReactNode
  /** Menu items: profile, appearance, sign out. */
  children: React.ReactNode
}

/** For `footer`: who is signed in, with a menu. */
export function ShellAccount({ name, detail, avatar, children }: ShellAccountProps) {
  const { isMobile } = useSidebar()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<SidebarMenuButton size="lg" data-shell-row="" className={shellRow} />}>
        {avatar}
        <RowText name={name} detail={detail} />
        <ChevronsUpDownIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side={isMobile ? "top" : "right"} sideOffset={8} className="w-52">{children}</DropdownMenuContent>
    </DropdownMenu>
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

export interface SectionNavProps {
  /** Names the list for screen readers. */
  label: string
  /** `id` is the one of the section on the page. `note` is a count or a word at the end of the row. */
  items: { id: string; label: React.ReactNode; note?: React.ReactNode; tone?: "danger" }[]
  className?: string
}

/** What an element scrolls in: the nearest box that does, or `null` for the window. */
function boxOf(element: Element) {
  for (let box = element.parentElement; box && box !== document.body && box !== document.documentElement; box = box.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box
  }
  return null
}

/** The sections of a long page as a list beside it. The one being read is marked while the page scrolls. */
export function SectionNav({ label, items, className }: SectionNavProps) {
  const [current, setCurrent] = React.useState(items[0]?.id), ids = items.map(({ id }) => id).join(" ")
  // A press decides for itself: a short last section never reaches the top of the window.
  const pressed = React.useRef(false)
  React.useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      if (pressed.current) return
      const sections = ids.split(" ").flatMap((id) => document.getElementById(id) ?? [])
      const box = sections[0] && boxOf(sections[0]), root = box ?? document.documentElement
      const end = root.scrollTop > 0 && root.scrollTop + (box ? box.clientHeight : window.innerHeight) >= root.scrollHeight - 2, line = (box?.getBoundingClientRect().top ?? 0) + 140
      const now = end ? sections.at(-1) : (sections.filter((section) => section.getBoundingClientRect().top <= line).at(-1) ?? sections[0])
      if (now) setCurrent(now.id)
    }
    const scrolled = () => { frame ||= requestAnimationFrame(read) }, byHand = () => { pressed.current = false }
    read()
    // On the way down: a box inside the page keeps its scrolling to itself.
    window.addEventListener("scroll", scrolled, { passive: true, capture: true })
    window.addEventListener("resize", scrolled)
    for (const kind of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(kind, byHand, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", scrolled, { capture: true })
      window.removeEventListener("resize", scrolled)
      for (const kind of ["wheel", "touchmove", "keydown", "pointerdown"]) window.removeEventListener(kind, byHand)
    }
  }, [ids])
  const go = (event: React.MouseEvent, id: string) => {
    // Without this the address changes, and hash routers would take it for a page.
    event.preventDefault()
    const section = document.getElementById(id)
    if (!section) return
    pressed.current = true
    setCurrent(id)
    // Not `scrollIntoView`: that also moves everything around, up to the page this one is framed in.
    const box = boxOf(section), top = section.getBoundingClientRect().top - (box?.getBoundingClientRect().top ?? 0) - (parseFloat(getComputedStyle(section).scrollMarginTop) || 0)
    ;(box ?? window).scrollBy({ top, behavior: still() ? "instant" : "smooth" })
    if (!section.hasAttribute("tabindex")) section.tabIndex = -1
    section.focus({ preventScroll: true })
  }
  return (
    <nav aria-label={label} data-slot="section-nav" className={cn("text-sm", className)}>
      <ul className="relative isolate flex flex-col gap-0.5">
        <Glide to="[aria-current=true]" className="rounded-lg bg-foreground/6" />
        {items.map(({ id, label, note, tone }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === current ? "true" : undefined} onClick={(event) => go(event, id)} className={cn("flex min-h-8 items-center justify-between gap-2 rounded-lg px-2.5 py-1 transition-colors duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none pointer-coarse:min-h-11", tone === "danger" ? "text-destructive" : "text-muted-foreground hover:text-foreground aria-[current=true]:font-medium aria-[current=true]:text-foreground")}>
              <span className="min-w-0 wrap-anywhere">{label}</span>
              {note}
            </a>
          </li>
        ))}
      </ul>
    </nav>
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
```
