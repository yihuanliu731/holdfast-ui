import * as React from "react"
import { ActivityIcon, FolderIcon, HouseIcon, SettingsIcon } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/registry/base-nova/ui/card"
import { PageHeader, PageShell, type PageShellNavGroup, type PageShellProps } from "@/registry/base-nova/components/holdfast-ui/page-shell"

const nav: PageShellNavGroup[] = [
  {
    items: [
      { label: "Overview", href: "#/overview", icon: <HouseIcon aria-hidden /> },
      { label: "Projects", href: "#/projects", icon: <FolderIcon aria-hidden />, badge: 23 },
      { label: "Runs", href: "#/runs", icon: <ActivityIcon aria-hidden /> },
    ],
  },
  { label: "Workspace", items: [{ label: "Settings", href: "#/settings", icon: <SettingsIcon aria-hidden /> }] },
]

/** The sample site the layout demos sit in, so that they look like one product. */
export function Frame({ at = "#/projects", children, ...props }: { at?: string; children: React.ReactNode } & Partial<PageShellProps>) {
  const [current, setCurrent] = React.useState(at)
  React.useEffect(() => {
    const follow = () => window.location.hash.startsWith("#/") && setCurrent(window.location.hash)
    window.addEventListener("hashchange", follow)
    return () => window.removeEventListener("hashchange", follow)
  }, [])
  return (
    <PageShell brand="Kelp" nav={nav} current={current} footer={<p className="text-sm text-muted-foreground">Ada Lovelace</p>} {...props}>
      {children}
    </PageShell>
  )
}

function Sample({ title = "Harbour redesign" }: { title?: string }) {
  return (
    <>
      <PageHeader title={title} description="Everything about one project, on one page." />
      {["Summary", "Recent activity"].map((name) => (
        <Card key={name}>
          <CardHeader>
            <CardTitle>
              <h2>{name}</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">Your content goes here.</CardContent>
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

const long = "Pneumonoultramicroscopicsilicovolcanoconiosis"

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
  worst: () => (
    <Frame
      brand={`${long} and partners`}
      current="#/p0"
      nav={[{ label: `${long} group`, items: Array.from({ length: 40 }, (_, i) => ({ label: i % 2 ? `${long} ${i}` : `A very long page name that goes on and on, number ${i}`, href: `#/p${i}`, badge: 12840 })) }]}
    >
      <Sample title={`${long}${long}`} />
    </Frame>
  ),
  empty: () => (
    <Frame nav={[]}>
      <PageHeader title="Nothing yet" />
    </Frame>
  ),
}
