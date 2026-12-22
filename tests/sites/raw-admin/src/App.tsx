import { useState } from "react"
import { Link, navigate, usePath } from "./router"
import { Login } from "./pages/Login"
import { Overview } from "./pages/Overview"
import { Members } from "./pages/Members"
import { MemberDetail } from "./pages/MemberDetail"
import { NewOrder } from "./pages/NewOrder"
import { Settings } from "./pages/Settings"

const nav = [
  ["/", "概览"],
  ["/members", "成员"],
  ["/orders/new", "新建订单"],
  ["/settings", "设置"],
]

export function App() {
  const path = usePath()
  const [user, setUser] = useState(() => sessionStorage.getItem("user"))

  if (!user) {
    return (
      <Login
        onLogin={(email) => {
          sessionStorage.setItem("user", email)
          setUser(email)
          navigate("/")
        }}
      />
    )
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center gap-6 bg-[#1e293b] px-6 h-14 text-white">
        <span className="font-bold text-[17px] whitespace-nowrap">北辰后台</span>
        <nav className="flex gap-4">
          {nav.map(([to, label]) => (
            <Link key={to} to={to} className={`text-sm whitespace-nowrap ${path === to ? "text-white font-semibold" : "text-[#94a3b8]"}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          <span className="text-[#cbd5e1]">{user}</span>
          <div
            className="cursor-pointer text-[#f87171]"
            onClick={() => {
              sessionStorage.removeItem("user")
              setUser(null)
            }}
          >
            退出
          </div>
        </div>
      </header>
      <main className="p-6 max-w-[1100px] mx-auto">
        {path === "/" && <Overview />}
        {path === "/members" && <Members />}
        {path.startsWith("/members/") && <MemberDetail id={path.split("/")[2]} />}
        {path === "/orders/new" && <NewOrder />}
        {path === "/settings" && <Settings />}
      </main>
    </div>
  )
}
