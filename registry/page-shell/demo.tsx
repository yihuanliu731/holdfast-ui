import * as React from "react"
import { createPortal } from "react-dom"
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

/**
 * A whole page needs the whole window: its own `<main>` and a sidebar fixed to
 * the edge. The test bench can give it that, by taking its own titled `<main>`
 * out of the document. Anywhere else, such as inside a documentation page, only
 * the content is shown.
 */
function useWholePage() {
  // Set by the test bench before it renders; its `<main>` is not in the document yet then.
  const bench = typeof window !== "undefined" && "__scenes" in window
  const [box, setBox] = React.useState<HTMLElement | null>(null)
  React.useLayoutEffect(() => {
    const main = bench ? document.querySelector("#root > main") : null
    const root = main?.parentElement
    if (!main || !root) return
    const page = document.createElement("div")
    main.remove()
    root.append(page)
    setBox(page)
    return () => {
      page.remove()
      root.append(main)
    }
  }, [bench])
  return (whole: React.ReactNode, content: React.ReactNode) => (!bench ? content : box && createPortal(whole, box))
}

/** The sample site the layout demos sit in, so that they look like one product. */
export function Frame({ at = "#/projects", children, ...props }: { at?: string; children: React.ReactNode } & Partial<PageShellProps>) {
  const [current, setCurrent] = React.useState(at)
  const place = useWholePage()
  React.useEffect(() => {
    const follow = () => window.location.hash.startsWith("#/") && setCurrent(window.location.hash)
    window.addEventListener("hashchange", follow)
    return () => window.removeEventListener("hashchange", follow)
  }, [])
  return place(
    <PageShell brand="Kelp" nav={nav} current={current} footer={<p className="text-sm text-muted-foreground">Ada Lovelace</p>} {...props}>
      {children}
    </PageShell>,
    <div className="flex w-full min-w-0 flex-col gap-6">{children}</div>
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
