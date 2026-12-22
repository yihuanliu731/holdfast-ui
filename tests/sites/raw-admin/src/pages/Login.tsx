import { useState, type FormEvent } from "react"
import { api } from "../api"

export function Login({ onLogin }: { onLogin: (email: string) => void }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!email || !password) return setError("请填写邮箱和密码")
    try {
      await api.login(email, password)
      onLogin(email)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#667eea] to-[#764ba2]">
      <form onSubmit={submit} className="bg-white w-[380px] p-8 rounded-2xl shadow-xl">
        <h1 className="text-2xl font-bold mb-6 text-center text-[#333]">登录北辰后台</h1>
        <label className="block text-sm mb-4 text-[#555]">
          邮箱
          <input className="mt-1 w-full border border-[#ddd] rounded-lg px-3 py-2 outline-none" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm mb-4 text-[#555]">
          密码
          <input type="password" className="mt-1 w-full border border-[#ddd] rounded-lg px-3 py-2 outline-none" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="text-[red] text-xs mb-3">{error}</p>}
        <button className="w-full bg-[#667eea] hover:bg-[#5a6fd6] text-white py-2.5 rounded-full font-medium">登录</button>
      </form>
    </div>
  )
}
