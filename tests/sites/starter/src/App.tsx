import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Overview } from "@/pages/Overview"
import { Link, usePath } from "@/router"

/** Add new pages here. `:name` in a path becomes a parameter. Entries with a `label` show in the menu. */
const routes: { path: string; label?: string; render: (params: Record<string, string>) => ReactNode }[] = [
  { path: "/", label: "概览", render: () => <Overview /> },
]

function match(pattern: string, path: string) {
  const want = pattern.split("/")
  const got = path.split("/")
  if (want.length !== got.length) return null
  const params: Record<string, string> = {}
  for (const [i, part] of want.entries()) {
    if (part.startsWith(":")) params[part.slice(1)] = decodeURIComponent(got[i])
    else if (part !== got[i]) return null
  }
  return params
}

export function App() {
  const path = usePath()
  const found = routes.map((route) => ({ route, params: match(route.path, path) })).find((x) => x.params)

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b p-3 md:w-52 md:shrink-0 md:border-r md:border-b-0 md:p-4">
        <div className="mb-2 px-3 font-semibold md:mb-4">北辰后台</div>
        <nav aria-label="主菜单" className="flex flex-wrap gap-1 md:flex-col">
          {routes
            .filter((r) => r.label)
            .map((r) => (
              <Link
                key={r.path}
                href={r.path}
                aria-current={path === r.path ? "page" : undefined}
                className={cn("rounded-md px-3 py-1.5 text-sm", path === r.path ? "bg-muted font-medium" : "text-muted-foreground hover:bg-muted")}
              >
                {r.label}
              </Link>
            ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">
        {found ? found.route.render(found.params!) : <p className="text-muted-foreground">页面不存在</p>}
      </main>
    </div>
  )
}
