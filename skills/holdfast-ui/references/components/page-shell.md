# page-shell

The one frame around every page: a sidebar with workspaces, search, pinned things and usage that folds up to icons and becomes a drawer on phones, a top bar with the way up, and a width for every kind of page.

Use it for: Once per site, around every signed-in page. The other layouts sit inside it.
Use something else for: The project already has a frame. Keep that one and put the layouts inside it. A sign-in page or a landing page: they have no navigation.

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

PageShell: `brand` ReactNode; `search` ReactNode; `nav` { label?, items: { label, href, icon?, badge?, waiting?, state? }[] }[]; `current` string; `renderLink` (item) => ReactElement; `usage` ReactNode; `footer` ReactNode; `collapse` "hide" | "icons" = "hide"; `trail` { label, href? }[]; `location` ReactNode; `actions` ReactNode; `width` "form" | "detail" | "list" | "narrow" | "wide" | "full" | "bleed" = "detail"; `labels` { skip, navigation, menu, … }; `className` string

ShellWorkspace: `workspaces` { id, name, detail?, mark? }[]; `value` string; `onValueChange` (id) => void; `children` ReactNode; `labels` { workspaces }

ShellSearch: `label` string; `shortcut` string

ShellUsage: `label` string; `value` number; `limit` number; `unit` string; `note` ReactNode; `action` ReactNode; `warnAt` number = 0.85

ShellAccount: `name` string; `detail` string; `avatar` ReactNode; `children` ReactNode

SectionNav: `label` string; `items` { id, label, note?, tone? }[]; `className` string

PageHeader: `title` ReactNode; `description` ReactNode; `actions` ReactNode

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/page-shell.md
