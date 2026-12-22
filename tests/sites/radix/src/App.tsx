import { Link, usePath } from "./router"
import { Posts } from "./pages/Posts"
import { EditPost } from "./pages/EditPost"
import { Comments } from "./pages/Comments"

export function App() {
  const path = usePath()
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <header className="border-b bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
          <span className="font-semibold text-[#be123c]">内容台</span>
          <nav className="flex gap-4 text-sm">
            <Link to="/" className={path === "/" ? "font-medium" : "text-muted-foreground"}>
              文章
            </Link>
            <Link to="/comments" className={path === "/comments" ? "font-medium" : "text-muted-foreground"}>
              评论审核
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        {path === "/" && <Posts />}
        {path.startsWith("/posts/") && <EditPost key={path} id={path.split("/")[2]} />}
        {path === "/comments" && <Comments />}
      </main>
    </div>
  )
}
