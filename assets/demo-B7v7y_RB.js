const e=`import * as React from "react"
import { ActivityIcon, BellIcon, BuildingIcon, ExternalLinkIcon, FolderIcon, GitBranchIcon, HouseIcon, LinkIcon, LogOutIcon, PlusIcon, PowerIcon, ReceiptIcon, RocketIcon, ScrollTextIcon, SettingsIcon, UserIcon, UsersIcon, WavesIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { DropdownMenuItem, DropdownMenuSeparator } from "@/registry/base-nova/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/registry/base-nova/ui/popover"
import { ActionBar } from "@/registry/base-nova/components/holdfast-ui/action-bar"
import { CommandMenu, type Command } from "@/registry/base-nova/components/holdfast-ui/command-menu"
import { PageHeader, PageShell, ShellAccount, ShellSearch, ShellUsage, ShellWorkspace, type PageShellNavGroup, type PageShellProps } from "@/registry/base-nova/components/holdfast-ui/page-shell"
import { StatRow, StatTile } from "@/registry/base-nova/components/holdfast-ui/stat-tile"
import { StatusTag, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { createToast, ToastStack } from "@/registry/base-nova/components/holdfast-ui/toast-stack"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
export function useT() {
  const zh = useLocale() === "zh"
  return React.useCallback((en: string, cn: string) => (zh ? cn : en), [zh])
}
type T = ReturnType<typeof useT>

/** \`waiting\` is how many runs wait for an answer. */
export const navFor = (t: T, waiting = 2): PageShellNavGroup[] => [
  {
    items: [
      { label: t("Overview", "概览"), href: "#/overview", icon: <HouseIcon aria-hidden /> },
      { label: t("Projects", "项目"), href: "#/projects", icon: <FolderIcon aria-hidden />, badge: 23 },
      { label: t("Runs", "运行记录"), href: "#/runs", icon: <ActivityIcon aria-hidden />, ...(waiting > 0 && { badge: waiting, waiting: true }) },
      { label: t("Orders", "订单"), href: "#/orders", icon: <ReceiptIcon aria-hidden /> },
      { label: t("Customers", "客户"), href: "#/customers", icon: <BuildingIcon aria-hidden />, badge: 12 },
    ],
  },
  {
    label: t("Pinned", "常用"),
    items: [
      { label: t("Harbour site", "港湾官网"), href: "#/projects/p1", state: { tone: "success", label: t("Live", "已上线") } },
      { label: t("Tide table API", "潮汐表接口"), href: "#/projects/p3", state: { tone: "progress", label: t("Building", "构建中") } },
      { label: t("Reef app", "礁石应用"), href: "#/projects/p5", state: { tone: "danger", label: t("Failed", "失败") } },
    ],
  },
  {
    label: t("Workspace", "工作区"),
    items: [
      { label: t("Team", "成员"), href: "#/team", icon: <UsersIcon aria-hidden />, badge: 4 },
      { label: t("Settings", "设置"), href: "#/settings", icon: <SettingsIcon aria-hidden /> },
    ],
  },
]

export interface Project {
  id: string
  name: string
  domain: string
  owner: string
  state: "live" | "building" | "failed" | "expiring" | "paused"
  /** One a day, for a week. */
  days: number[]
  visits: number
  /** Minutes since the last deployment. */
  since: number
}

export const states: Record<Project["state"], { tone: StatusTone; label: { en: string; zh: string } }> = {
  live: { tone: "success", label: { en: "Live", zh: "已上线" } },
  building: { tone: "progress", label: { en: "Building", zh: "构建中" } },
  failed: { tone: "danger", label: { en: "Failed", zh: "失败" } },
  expiring: { tone: "warning", label: { en: "Certificate ends", zh: "证书将到期" } },
  paused: { tone: "neutral", label: { en: "Offline", zh: "已下线" } },
}
export const words = {
  en: { places: ["Harbour", "Lighthouse", "Tide table", "Ferry", "Reef", "Estuary", "Saltmarsh", "Breakwater"], kinds: [" site", " app", " API"], people: ["Ada", "Grace", "Linus", "Margaret"] },
  zh: { places: ["港湾", "灯塔", "潮汐表", "渡轮", "礁石", "河口", "盐沼", "防波堤"], kinds: ["官网", "应用", "接口"], people: ["林夏", "周远", "沈南", "顾青"] },
}
const WEEK = [1.08, 1.14, 1.09, 1.1, 0.61, 0.73, 1.25]
export const DATES = WEEK.map((_, i) => \`2026-12-\${22 + i}\`)
/** The projects of the sample site. The list shows all of them, this layout one. */
export const sample = (count: number, locale: keyof typeof words): Project[] => {
  const { places, kinds, people } = words[locale]
  return Array.from({ length: count }, (_, i) => {
    const visits = (((i + 1) * 7919) % 9000) + 120, days = WEEK.map((w, day) => Math.round((visits / 7) * (w + (((i * 7 + day * 5) % 11) - 5) / 28)))
    // The last day takes what rounding left over, so that the days add up to the week.
    days[6]! += visits - days.reduce((a, b) => a + b, 0)
    return {
      id: \`p\${i + 1}\`,
      name: \`\${places[i % places.length]}\${kinds[i % 3]}\${i >= 24 ? \` \${i + 1}\` : ""}\`,
      domain: \`\${["harbour", "lighthouse", "tides", "ferry", "reef", "estuary", "saltmarsh", "breakwater"][i % 8]}\${i > 7 ? \`-\${i + 1}\` : ""}.example\`,
      owner: people[i % people.length]!,
      state: i === 3 ? "expiring" : (["live", "live", "building", "live", "failed"] as const)[i % 5]!,
      days, visits, since: i === 0 ? 12 : i === 2 ? 1 : i === 4 ? 160 : 35 + ((i * i * 173) % 9000),
    }
  })
}
export const needsYou = (p: Project) => p.state === "failed" || p.state === "expiring"

export function useAgo() {
  const t = useT()
  return (m: number) => (m < 1 ? t("just now", "刚刚") : m < 60 ? t(\`\${m} min ago\`, \`\${m} 分钟前\`) : m < 1440 ? t(\`\${Math.floor(m / 60)} h ago\`, \`\${Math.floor(m / 60)} 小时前\`) : t(\`\${Math.floor(m / 1440)} d ago\`, \`\${Math.floor(m / 1440)} 天前\`))
}

/** The layout that stands for a page of the sample site. */
const layoutOf = (route: string) => ({ "#/overview": "page-dashboard", "#/projects": "page-list", "#/projects/new": "page-form", "#/runs": "page-console", "#/settings": "page-settings" })[route] ?? (/^#\\/projects\\/p\\d+$/.test(route) ? "page-shell" : undefined)

/** Where that layout is shown alone: on the website an address of its own, on the test bench a word in the query. */
function addressOf(route: string) {
  const layout = layoutOf(route), here = new URL(window.location.href), spot = /components\\/[\\w-]+\\/(?:preview\\/)?(?:index\\.html)?$/
  const bench = here.searchParams.has("c")
  if (!layout || !(bench || spot.test(here.pathname))) return
  const query = new URLSearchParams(bench ? { c: layout } : undefined)
  for (const key of ["dark", "accent", "locale"]) if (here.searchParams.has(key)) query.set(key, here.searchParams.get(key)!)
  if (layout === "page-shell") query.set("project", route.split("/")[2]!)
  return \`\${bench ? here.pathname : here.pathname.replace(spot, \`components/\${layout}/preview/\`)}\${query.size ? \`?\${query}\` : ""}\`
}

/** What the sample site has to say. */
export const say = createToast()
/** For whatever leads nowhere in an example. Better said than pressed for nothing. */
export function useMissing() {
  const t = useT()
  return React.useCallback(() => void say({ title: t("This is not connected in the example", "示例里没有接这个") }), [t])
}
/** To another page of the sample site: each is one of the layouts. */
export function useGo() {
  const missing = useMissing()
  return React.useCallback((route: string) => {
    const to = addressOf(route)
    if (!to) missing()
    else if (to !== window.location.pathname + window.location.search) window.location.assign(to)
  }, [missing])
}

/** A person without a photo: the initial in one of the chart colours, dark on a pale ground of the same. White on it could not be read on amber. */
export function Face({ name, at = 0, className }: { name: string; at?: number; className?: string }) {
  const hue = \`var(--chart-\${(at % 5) + 1})\`
  return (
    <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs font-medium", className)} style={{ color: \`color-mix(in oklab, \${hue} 45%, var(--foreground))\`, background: \`linear-gradient(150deg, color-mix(in oklab, \${hue} 16%, var(--background)), color-mix(in oklab, \${hue} 34%, var(--background)))\` }}>
      {name.slice(0, 1)}
    </span>
  )
}

const Mark = ({ children, quiet }: { children: React.ReactNode; quiet?: boolean }) => <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-xs font-semibold [&_svg]:size-4", quiet ? "bg-foreground/8 text-foreground" : "bg-primary text-primary-foreground")}>{children}</span>

function Bell() {
  const t = useT()
  const news = [
    [t("Grace asks you to approve a migration", "周远请你批准一次迁移"), t("Ship the new checkout", "上线新版结算页"), t("14:02", "14:02")],
    [t("Reef app did not build", "礁石应用构建失败"), t("Ran out of disk space", "磁盘空间不足"), t("11:40", "11:40")],
    [t("Margaret invited two people", "顾青邀请了两位成员"), t("Both have joined", "都已加入"), t("yesterday", "昨天")],
  ]
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="icon-sm" aria-label={t("Notifications, 2 new", "通知，2 条新的")} className="text-muted-foreground pointer-coarse:size-11" />}>
        <span className="relative"><BellIcon aria-hidden /><span aria-hidden className="absolute -end-0.5 -top-0.5 size-2 rounded-full bg-destructive ring-2 ring-background" /></span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 max-w-(--available-width) gap-1 p-1.5">
        <PopoverTitle className="px-2.5 pt-1.5 text-sm font-medium">{t("Notifications", "通知")}</PopoverTitle>
        <ul>
          {news.map(([what, about, when], i) => (
            <li key={what} className="grid grid-cols-[0.5rem_minmax(0,1fr)_auto] gap-x-2.5 rounded-lg px-2.5 py-2 text-sm">
              <span aria-hidden className={cn("mt-1.5 size-1.5 rounded-full", i < 2 && "bg-info-vivid")} />
              <span className="wrap-anywhere">{what}<span className="block text-xs text-muted-foreground">{about}</span></span>
              <span className="text-xs leading-5 text-muted-foreground tabular-nums">{when}</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

/** The sample site the layout demos sit in, so that they look like one product. */
export function Frame({ at = "#/projects", waiting, children, ...props }: { at?: string; waiting?: number; children: React.ReactNode } & Partial<PageShellProps>) {
  const [workspace, setWorkspace] = React.useState("kelp")
  const t = useT(), nav = navFor(t, waiting), go = useGo(), missing = useMissing()
  React.useEffect(() => {
    // Links in here are written as in an app with a router, and this is the router. It comes after \`useLeaveGuard\`, which asks on the way down.
    const press = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href^="#/"]')
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      go(link.getAttribute("href")!)
    }
    document.addEventListener("click", press)
    return () => document.removeEventListener("click", press)
  }, [go])
  const commands = nav.flatMap((group, i) => group.items.map((item): Command => ({ id: item.href, label: item.label, icon: item.icon ?? <FolderIcon aria-hidden />, detail: item.state?.label, group: group.label ?? t("Go to", "前往"), keywords: [\`\${i}\`], onSelect: () => go(item.href) })))
  return (
    <PageShell
      brand={
        <ShellWorkspace
          value={workspace}
          onValueChange={setWorkspace}
          workspaces={[
            { id: "kelp", name: "Kelp", detail: t("Team plan", "团队版"), mark: <Mark><WavesIcon /></Mark> },
            { id: "harbour", name: t("Harbour Studio", "港湾工作室"), detail: t("Client, 3 projects", "客户，3 个项目"), mark: <Mark quiet>{t("H", "港")}</Mark> },
          ]}
        >
          <DropdownMenuItem className="pointer-coarse:min-h-11" onClick={missing}><PlusIcon aria-hidden />{t("New workspace", "新建工作区")}</DropdownMenuItem>
        </ShellWorkspace>
      }
      search={<CommandMenu commands={commands} trigger={<ShellSearch label={t("Search", "搜索")} shortcut="⌘K" />} />}
      nav={nav}
      current={at}
      collapse="icons"
      usage={<ShellUsage label={t("Build minutes", "构建分钟")} value={412} limit={500} note={t("Starts again on Jan 1", "1 月 1 日重新计")} />}
      footer={
        <ShellAccount name={t("Ada Park", "林夏")} detail="ada@kelp.example" avatar={<Face name={t("Ada Park", "林夏")} at={3} className="size-7" />}>
          <DropdownMenuItem className="pointer-coarse:min-h-11" onClick={missing}><UserIcon aria-hidden />{t("Profile", "个人资料")}</DropdownMenuItem>
          <DropdownMenuItem className="pointer-coarse:min-h-11" onClick={() => go("#/settings")}><SettingsIcon aria-hidden />{t("Preferences", "偏好")}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="pointer-coarse:min-h-11" onClick={missing}><LogOutIcon aria-hidden />{t("Sign out", "退出登录")}</DropdownMenuItem>
        </ShellAccount>
      }
      actions={<Bell />}
      {...props}
    >
      {children}
      <ToastStack toast={say} />
    </PageShell>
  )
}

const days = Array.from({ length: 14 }, (_, i) => \`2026-12-\${String(15 + i).padStart(2, "0")}\`)
const series = (values: number[]) => values.map((value, i) => ({ date: days[i]!, value }))
/** A plain area of the page: its heading, and what it holds on one sheet. */
function Area({ title, note, children, className }: { title: string; note?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-2xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10", className)}>
      <div className="flex min-h-10 items-center justify-between gap-3 px-3 text-sm"><h2 className="font-medium wrap-anywhere">{title}</h2>{note && <span className="shrink-0 text-xs text-muted-foreground">{note}</span>}</div>
      <div className="flex-1 rounded-xl bg-card text-sm shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10">{children}</div>
    </section>
  )
}

const addUp = (values: number[]) => values.reduce((all, value) => all + value, 0)
/** One project of the sample site, all of it on one page. */
function Sample({ title, id = "p1" }: { title?: string; id?: string }) {
  const t = useT(), locale = useLocale(), ago = useAgo(), missing = useMissing()
  const all = sample(23, locale), p = all.find((one) => one.id === id) ?? all[0]!
  const [state, setState] = React.useState(p.state), [again, setAgain] = React.useState(0)
  const [ada, grace, linus, margaret] = words[locale].people as [string, string, string, string]
  const live = states.live.label[locale], replaced = t("Replaced", "已被替换"), preview = t("Preview", "预览"), since = again ? 0 : p.since
  // The last one before anything was pressed here: a certificate that ends is no matter of the deployment.
  const last = states[p.state === "expiring" ? "live" : p.state], over = again > 0 && p.state !== "failed"
  const deploys: { what: string; branch: string; who: string; took: string; when: number; tone: StatusTone; state: string }[] = [
    ...Array.from({ length: again }, (_, i) => ({ what: t("Deployed again", "重新部署"), branch: "main", who: ada, took: t("41 s", "41 秒"), when: 0, tone: (i ? "neutral" : "success") as StatusTone, state: i ? replaced : live })),
    { what: p.state === "failed" ? t("Resize the pictures", "缩放商品图片") : t("New pricing page", "新的价格页"), branch: "main", who: grace, took: t("42 s", "42 秒"), when: p.since, tone: over ? "neutral" : last.tone, state: over ? replaced : last.label[locale] },
    { what: t("Smaller hero pictures", "压小首屏图片"), branch: "images", who: linus, took: t("38 s", "38 秒"), when: p.since + 144, tone: "neutral", state: preview },
    { what: t(\`Move to \${p.domain}\`, \`换到 \${p.domain}\`), branch: "main", who: linus, took: t("44 s", "44 秒"), when: p.since + 226, tone: "neutral", state: replaced },
    { what: t("Booking form with a calendar", "预约表单加日历"), branch: "booking", who: margaret, took: t("1 min 6 s", "1 分 6 秒"), when: p.since + 1500, tone: "danger", state: t("Failed", "失败") },
    { what: t("Smaller footer", "收短页脚"), branch: "main", who: grace, took: t("40 s", "40 秒"), when: p.since + 1600, tone: "neutral", state: replaced },
    { what: t("Menu for the winter", "冬季菜单"), branch: "menu", who: margaret, took: t("39 s", "39 秒"), when: p.since + 3000, tone: "neutral", state: preview },
    { what: t("Opening hours for the holidays", "节日营业时间"), branch: "main", who: ada, took: t("41 s", "41 秒"), when: p.since + 5800, tone: "neutral", state: replaced },
    { what: t("Faster fonts", "字体加载更快"), branch: "main", who: linus, took: t("43 s", "43 秒"), when: p.since + 8700, tone: "neutral", state: replaced },
  ]
  const recent = deploys.slice(0, 8)
  const parts = [0.388, 0.275, 0.184, 0.111].map((share) => Math.round(p.visits * share)), paths = ["/", "/menu", "/book", "/opening-hours", "/about"]
  const pages = paths.map((path, i): [string, number] => [path, parts[i] ?? p.visits - addUp(parts)])
  const earlier = p.days.map((visits, i) => Math.round(visits * (0.8 + ((i * 3) % 5) * 0.04)))
  const facts: [string, React.ReactNode][] = [
    [t("Domain", "域名"), p.domain],
    [t("Certificate", "证书"), state === "expiring" ? <span key="c" className="text-warning">{t("Ends tomorrow", "明天到期")}</span> : t("Renews on Mar 3", "3月3日自动续期")],
    [t("Region", "区域"), t("Frankfurt", "法兰克福")],
    [t("Framework", "框架"), "Astro 6"],
    [t("Owner", "负责人"), <span key="o" className="inline-flex items-center gap-1.5"><Face name={p.owner} at={words[locale].people.indexOf(p.owner)} className="size-5" />{p.owner}</span>],
    [t("Created", "创建于"), t("Mar 3, 2025", "2025年3月3日")],
  ]
  const told = {
    live: again ? t("You published it just now, from main.", "你刚刚从 main 发布。") : t(\`Published \${ago(since)} by Grace, from main.\`, \`周远 \${ago(since)}从 main 发布。\`),
    building: t(\`Building since \${ago(since).replace(" ago", "")}. The version before is still online.\`, \`\${ago(since)}开始构建，线上还是上一个版本。\`),
    failed: t(\`Did not build \${ago(since)}. The version before is still online.\`, \`\${ago(since)}构建失败，线上还是上一个版本。\`),
    expiring: t("The certificate ends tomorrow. Visitors would see a warning.", "证书明天到期，到期后访客会看到警告。"),
    paused: t("Offline since just now. Nothing is deleted.", "刚刚下线，内容都还在。"),
  }[state]
  return (
    <>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-x-3 gap-y-1">{title ?? p.name}<StatusTag tone={states[state].tone} className="font-medium tracking-normal">{states[state].label[locale]}</StatusTag></span>}
        description={told}
        actions={
          <ActionBar
            label={p.name}
            className="w-full sm:w-96"
            groups={[
              { id: "look", items: [{ id: "open", label: t("Open site", "打开网站"), icon: <ExternalLinkIcon />, onSelect: missing }, { id: "logs", label: t("Logs", "日志"), icon: <ScrollTextIcon />, onSelect: missing }] },
              { id: "more", items: [{ id: "share", label: t("Copy link", "复制链接"), icon: <LinkIcon />, iconOnly: true, onSelect: async () => { await navigator.clipboard.writeText(\`https://\${p.domain}\`) } }, { id: "pause", label: state === "paused" ? t("Put online", "重新上线") : t("Take offline", "下线"), icon: <PowerIcon />, danger: state !== "paused", onSelect: async () => { await wait(600); setState(state === "paused" ? "live" : "paused") } }] },
            ]}
            primary={{ label: t("Deploy", "部署"), icon: <RocketIcon />, onSelect: async () => { await wait(900); setAgain((n) => n + 1); setState("live") } }}
          />
        }
      />
      <StatRow>
        <StatTile label={t("Visits", "访问")} points={series([...earlier, ...p.days])} before={Math.round(addUp(earlier) / 7)} beforeLabel={t("the week before", "前一周日均")} goodWhen="up" />
        <StatTile label={t("Load time, median", "加载时间中位数")} points={series([1.5, 1.52, 1.48, 1.5, 1.46, 1.47, 1.5, 1.49, 1.51, 1.44, 1.42, 1.4, 1.24, 1.2])} before={1.49} beforeLabel={t("the week before", "前一周日均")} goodWhen="down" format={(n) => t(\`\${n.toFixed(2)} s\`, \`\${n.toFixed(2)} 秒\`)} />
        <StatTile label={t("Failed requests", "出错的请求")} points={series([3, 2, 4, 3, 1, 0, 2, 9, 6, 3, 1, 1, 2, 2])} before={2.14} beforeLabel={t("the week before", "前一周日均")} goodWhen="down" />
      </StatRow>
      <div className="@container">
        <div className="grid gap-6 @3xl:grid-cols-[minmax(0,1fr)_19rem]">
          <Area title={t("Deployments", "部署")} note={t("8 of 148", "148 次里的最近 8 次")}>
            <ul className="divide-y divide-foreground/7">
              {recent.map(({ what, branch, who, took, when, tone, state }, i) => (
                <li key={again - i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-3 py-2.5 @2xl:grid-cols-[minmax(0,1fr)_6rem_5rem_7rem]">
                  <span className="flex min-w-0 items-center gap-2.5"><Face name={who} at={words[locale].people.indexOf(who)} /><span className="min-w-0 leading-snug"><span className="block font-medium wrap-anywhere">{what}</span><span className="flex items-center gap-1 text-xs text-muted-foreground"><GitBranchIcon aria-hidden className="size-3 shrink-0" />{branch}</span></span></span>
                  <span className="justify-self-end @2xl:justify-self-start"><StatusTag tone={tone}>{state}</StatusTag></span>
                  <span className="hidden text-end text-muted-foreground tabular-nums @2xl:block">{took}</span>
                  <span className="hidden text-end text-muted-foreground tabular-nums @2xl:block">{ago(when)}</span>
                </li>
              ))}
            </ul>
          </Area>
          <div className="grid gap-6 @xl:grid-cols-2 @3xl:grid-cols-1">
            <Area title={t("Details", "资料")}>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2.5 px-3 py-2.5">
                {facts.map(([name, value]) => <React.Fragment key={name}><dt className="text-muted-foreground">{name}</dt><dd className="text-end wrap-anywhere">{value}</dd></React.Fragment>)}
              </dl>
            </Area>
            <Area title={t("Most visited", "看得最多的页面")} note={t(\`\${p.visits.toLocaleString("en-US")} this week\`, \`本周 \${p.visits.toLocaleString("en-US")} 次\`)}>
              <ol className="flex flex-col p-1.5">
                {pages.map(([path, count]) => (
                  <li key={path} className="relative isolate flex h-9 items-center justify-between gap-3 px-2">
                    <span aria-hidden style={{ width: \`\${(count / pages[0]![1]) * 100}%\` }} className="absolute inset-y-0.5 start-0 -z-10 rounded-md bg-chart-1/12" />
                    <span className="truncate">{path}</span><span className="shrink-0 tabular-nums">{count.toLocaleString("en-US")}</span>
                  </li>
                ))}
              </ol>
            </Area>
          </div>
        </div>
      </div>
    </>
  )
}

const never = () => () => {}
/** The live example on the component page. Knob values arrive as props. */
export function Playground({ width = "wide" }: { width?: PageShellProps["width"] }) {
  const t = useT(), locale = useLocale()
  // Which project, when somebody comes from the list or from another layout.
  const id = React.useSyncExternalStore(never, () => new URLSearchParams(window.location.search).get("project"), () => null) ?? "p1"
  const name = sample(23, locale).find((one) => one.id === id)?.name ?? sample(1, locale)[0]!.name
  return (
    <Frame at={\`#/projects/\${id}\`} width={width} trail={[{ label: t("Projects", "项目"), href: "#/projects" }, { label: name }]}>
      <Sample key={\`\${id} \${locale}\`} id={id} />
    </Frame>
  )
}

/** The way it was used before there was anything but a name, links and a footer. */
function Plain({ width }: { width?: PageShellProps["width"] }) {
  const t = useT()
  return (
    <PageShell brand="Kelp" nav={[{ items: navFor(t)[0]!.items }, { label: t("Workspace", "工作区"), items: navFor(t)[2]!.items }]} current="#/projects" width={width} footer={<span className="text-sm">{t("Ada Park", "林夏")}</span>} actions={<Bell />}>
      <Sample />
    </PageShell>
  )
}

function Deep() {
  return <Frame at="#/projects/42/activity"><Sample /></Frame>
}

function Worst() {
  const t = useT()
  const long = t("Pneumonoultramicroscopicsilicovolcanoconiosis", "名字长得一行放不下".repeat(4))
  return (
    <Frame
      brand={t(\`\${long} and partners\`, \`\${long}及合作伙伴\`)}
      current="#/p0"
      trail={[{ label: long, href: "#/p1" }, { label: long, href: "#/p2" }, { label: \`\${long}\${long}\` }]}
      nav={[{ label: t(\`\${long} group\`, \`\${long}分组\`), items: Array.from({ length: 40 }, (_, i) => ({ label: i % 2 ? \`\${long} \${i}\` : t(\`A very long page name that goes on and on, number \${i}\`, \`一个很长很长、怎么也说不完的页面名称，第 \${i} 个\`), href: \`#/p\${i}\`, badge: 12840 })) }]}
      footer={<ShellAccount name={long} detail={long}><DropdownMenuItem>{long}</DropdownMenuItem></ShellAccount>}
    >
      <Sample title={\`\${long}\${long}\`} />
    </Frame>
  )
}

function Empty() {
  const t = useT()
  return (
    <Frame nav={[]}>
      <PageHeader title={t("Nothing yet", "还没有内容")} />
    </Frame>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  form: () => <Playground width="form" />,
  detail: () => <Playground width="detail" />,
  list: () => <Playground width="list" />,
  full: () => <Playground width="full" />,
  plain: () => <Plain />,
  deep: () => <Deep />,
  worst: () => <Worst />,
  empty: () => <Empty />,
}
`;export{e as default};
