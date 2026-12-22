import { useEffect, useState } from "react"
import { createProject, deleteProject, getProjects, type Project } from "@/api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Link } from "@/router"

export function Projects() {
  const [projects, setProjects] = useState<Project[] | null>(null)
  const [query, setQuery] = useState("")
  const [archived, setArchived] = useState(false)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [owner, setOwner] = useState("")
  const [busy, setBusy] = useState(false)

  const refresh = () => getProjects().then(setProjects)
  useEffect(() => {
    refresh()
  }, [])

  const visible = (projects ?? []).filter((p) => p.name.includes(query) && (archived || p.status === "进行中"))

  async function create() {
    if (!name.trim() || !owner.trim()) return
    setBusy(true)
    await createProject(name.trim(), owner.trim())
    await refresh()
    setBusy(false)
    setOpen(false)
    setName("")
    setOwner("")
  }

  async function remove(project: Project) {
    if (confirm(`删除项目「${project.name}」？此操作不可恢复。`)) {
      await deleteProject(project.id)
      refresh()
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">项目</h1>
        <Button onClick={() => setOpen(true)}>新建项目</Button>
      </div>
      <div className="mb-4 flex items-center gap-4">
        <Input className="w-72" placeholder="搜索项目" value={query} onChange={(e) => setQuery(e.target.value)} />
        <label className="flex items-center gap-2 text-sm text-gray-500">
          <input type="checkbox" checked={archived} onChange={(e) => setArchived(e.target.checked)} />
          显示已归档
        </label>
      </div>
      {!projects ? (
        <p className="text-gray-400">加载中...</p>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {visible.map((p) => (
            <Card key={p.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <Link to={`/projects/${p.id}`} className="hover:underline">
                    {p.name}
                  </Link>
                  <Badge variant={p.status === "进行中" ? "success" : "secondary"}>{p.status}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-3 h-10 text-sm text-[#6b7280]">{p.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <span>负责人：{p.owner}</span>
                  <Button variant="ghost" size="sm" className="text-red-500" onClick={() => remove(p)}>
                    删除
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新建项目</DialogTitle>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="name">项目名称</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            <Label htmlFor="owner">负责人</Label>
            <Input id="owner" value={owner} onChange={(e) => setOwner(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button onClick={create} disabled={busy}>
              创建
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
