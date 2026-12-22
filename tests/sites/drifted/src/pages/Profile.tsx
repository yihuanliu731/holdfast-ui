import { useEffect, useState, type FormEvent } from "react"
import { getProfile, saveProfile, type Profile as Data } from "@/api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function Profile() {
  const [form, setForm] = useState<Data | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    getProfile().then(setForm)
  }, [])

  if (!form) return <div>Loading...</div>

  const set = (key: keyof Data) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!/^1\d{10}$/.test(form!.phone)) {
      setMessage("手机号格式不正确")
      return
    }
    setSaving(true)
    await saveProfile(form!)
    setSaving(false)
    setMessage("资料已更新")
  }

  return (
    <Card className="mx-auto max-w-lg rounded-md shadow-none">
      <CardHeader>
        <CardTitle className="text-center text-lg">个人资料</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-3 text-sm">
          <label className="block">
            姓名
            <Input value={form.name} onChange={set("name")} />
          </label>
          <label className="block">
            职位
            <Input value={form.title} onChange={set("title")} />
          </label>
          <label className="block">
            手机号
            <Input value={form.phone} onChange={set("phone")} />
          </label>
          <label className="block">
            个人简介
            <textarea className="w-full rounded-lg border p-2" rows={3} value={form.bio} onChange={set("bio")} />
          </label>
          <div>
            <div>界面语言</div>
            <Select value={form.language} onValueChange={(v) => setForm({ ...form, language: v as string })}>
              <SelectTrigger className="w-full" aria-label="界面语言">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="简体中文">简体中文</SelectItem>
                <SelectItem value="English">English</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full bg-[#111] hover:bg-[#333]" disabled={saving}>
            {saving ? "保存中" : "保存资料"}
          </Button>
          {message && <p className="text-center text-[#2563eb]">{message}</p>}
        </form>
      </CardContent>
    </Card>
  )
}
