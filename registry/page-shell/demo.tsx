import * as React from "react"
import { ActivityIcon, BellIcon, FolderIcon, HouseIcon, SettingsIcon, WavesIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/registry/base-nova/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/registry/base-nova/ui/card"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { StatusTag } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { PageHeader, PageShell, type PageShellNavGroup, type PageShellProps } from "@/registry/base-nova/components/holdfast-ui/page-shell"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const navFor = (t: (en: string, cn: string) => string): PageShellNavGroup[] => [
  {
    items: [
      { label: t("Overview", "概览"), href: "#/overview", icon: <HouseIcon aria-hidden /> },
      { label: t("Projects", "项目"), href: "#/projects", icon: <FolderIcon aria-hidden />, badge: 23 },
      { label: t("Runs", "运行记录"), href: "#/runs", icon: <ActivityIcon aria-hidden /> },
    ],
  },
  { label: t("Workspace", "工作区"), items: [{ label: t("Settings", "设置"), href: "#/settings", icon: <SettingsIcon aria-hidden /> }] },
]

/** A person without a photo: the initial on one of the chart colours. */
export function Face({ name, at = 0, className }: { name: string; at?: number; className?: string }) {
  const hue = `var(--chart-${(at % 5) + 1})`
  return (
    <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs font-medium text-background", className)} style={{ background: `linear-gradient(150deg, color-mix(in oklab, ${hue}, var(--background) 34%), ${hue} 72%)` }}>
      {name.slice(0, 1)}
    </span>
  )
}

const Brand = () => (
  <>
    <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><WavesIcon className="size-4" /></span>
    Kelp
  </>
)

function Account({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <Face name={name} at={3} className="size-8" />
      <div className="min-w-0 leading-snug">
        <p className="truncate font-medium">{name}</p>
        <p className="truncate text-xs text-muted-foreground">me@example.com</p>
      </div>
    </div>
  )
}

/** The sample site the layout demos sit in, so that they look like one product. */
export function Frame({ at = "#/projects", children, ...props }: { at?: string; children: React.ReactNode } & Partial<PageShellProps>) {
  const [current, setCurrent] = React.useState(at)
  const t = useT()
  React.useEffect(() => {
    const follow = () => window.location.hash.startsWith("#/") && setCurrent(window.location.hash)
    window.addEventListener("hashchange", follow)
    return () => window.removeEventListener("hashchange", follow)
  }, [])
  return (
    <PageShell
      brand={<Brand />}
      nav={navFor(t)}
      current={current}
      footer={<Account name={t("Ada Park", "林夏")} />}
      actions={<Button variant="ghost" size="icon-sm" aria-label={t("Notifications", "通知")} className="text-muted-foreground pointer-coarse:size-11"><BellIcon aria-hidden /></Button>}
      {...props}
    >
      {children}
    </PageShell>
  )
}

function Sample({ title }: { title?: string }) {
  const t = useT()
  const numbers = [
    [t("Visits this week", "本周访问"), "8,039", "+12%"],
    [t("Deploys", "部署次数"), "14", "+3"],
    [t("Median load time", "加载时间中位数"), t("1.2 s", "1.2 秒"), t("−0.3 s", "−0.3 秒")],
  ]
  const events = [
    [t("Grace", "周远"), t("published the new pricing page", "发布了新的价格页"), t("12 min ago", "12 分钟前")],
    [t("Linus", "沈南"), t("changed the domain to harbour.example", "把域名改成了 harbour.example"), t("2 h ago", "2 小时前")],
    [t("Margaret", "顾青"), t("invited two people", "邀请了两位成员"), t("yesterday", "昨天")],
  ]
  return (
    <>
      <PageHeader
        title={title ?? t("Harbour redesign", "港湾官网改版")}
        description={t("Everything about one project, on one page.", "一个项目的所有信息，都在这一页。")}
        actions={<StatusTag tone="success">{t("Live", "已上线")}</StatusTag>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {numbers.map(([name, value, change]) => (
          <Card key={name} size="sm">
            <CardContent>
              <p className="text-muted-foreground">{name}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
                <span className="text-xs text-success tabular-nums">{change}</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>
            <h2>{t("Recent activity", "最近动态")}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col divide-y">
            {events.map(([who, what, when], index) => (
              <li key={who} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <Face name={who} at={index} className="size-7" />
                <p className="min-w-0 flex-1 wrap-anywhere"><span className="font-medium">{who}</span> <span className="text-muted-foreground">{what}</span></p>
                <span className="shrink-0 text-xs text-muted-foreground">{when}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ width = "detail" }: { width?: PageShellProps["width"] }) {
  return (
    <Frame width={width}>
      <Sample />
    </Frame>
  )
}

function Worst() {
  const t = useT()
  const long = t("Pneumonoultramicroscopicsilicovolcanoconiosis", "名字长得一行放不下".repeat(4))
  return (
    <Frame
      brand={t(`${long} and partners`, `${long}及合作伙伴`)}
      current="#/p0"
      nav={[{ label: t(`${long} group`, `${long}分组`), items: Array.from({ length: 40 }, (_, i) => ({ label: i % 2 ? `${long} ${i}` : t(`A very long page name that goes on and on, number ${i}`, `一个很长很长、怎么也说不完的页面名称，第 ${i} 个`), href: `#/p${i}`, badge: 12840 })) }]}
    >
      <Sample title={`${long}${long}`} />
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
  list: () => <Playground width="list" />,
  deep: () => (
    <Frame at="#/projects/42/activity">
      <Sample />
    </Frame>
  ),
  worst: () => <Worst />,
  empty: () => <Empty />,
}
