import { Link, usePath } from "./router"
import { Projects } from "./pages/Projects"
import { ProjectDetail } from "./pages/ProjectDetail"
import { Billing } from "./pages/Billing"
import { Profile } from "./pages/Profile"

export function App() {
  const path = usePath()
  const item = (to: string, label: string) => (
    <Link to={to} className={path === to ? "block rounded-lg bg-[#eef2ff] px-3 py-2 text-sm text-[#4f46e5]" : "block rounded-lg px-3 py-2 text-sm text-muted-foreground"}>
      {label}
    </Link>
  )
  return (
    <div className="flex min-h-screen">
      <aside className="w-[220px] shrink-0 border-r p-4">
        <div className="mb-4 px-3 font-semibold">项目通</div>
        <nav className="space-y-1">
          {item("/", "项目")}
          {item("/billing", "账单")}
          {item("/profile", "个人资料")}
        </nav>
      </aside>
      <main className="flex-1 p-8">
        {path === "/" && <Projects />}
        {path.startsWith("/projects/") && <ProjectDetail id={path.split("/")[2]} />}
        {path === "/billing" && <Billing />}
        {path === "/profile" && <Profile />}
      </main>
    </div>
  )
}
