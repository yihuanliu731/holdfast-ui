import * as React from "react"
import { ActivityIcon, FolderIcon, HouseIcon, SettingsIcon } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/registry/base-nova/ui/card"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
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
    <PageShell brand="Kelp" nav={navFor(t)} current={current} footer={<p className="text-sm text-muted-foreground">{t("Ada Lovelace", "林夏")}</p>} {...props}>
      {children}
    </PageShell>
  )
}

function Sample({ title }: { title?: string }) {
  const t = useT()
  return (
    <>
      <PageHeader title={title ?? t("Harbour redesign", "港湾官网改版")} description={t("Everything about one project, on one page.", "一个项目的所有信息，都在这一页。")} />
      {[t("Summary", "摘要"), t("Recent activity", "最近动态")].map((name) => (
        <Card key={name}>
          <CardHeader>
            <CardTitle>
              <h2>{name}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">{t("Your content goes here.", "这里放你的内容。")}</CardContent>
        </Card>
      ))}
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
