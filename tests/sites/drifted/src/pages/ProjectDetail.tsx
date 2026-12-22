import { useEffect, useState } from "react"
import { addTask, getProject, getTasks, removeTask, toggleTask, updateProject, type Project, type Task } from "@/api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Link } from "@/router"

export function ProjectDetail({ id }: { id: string }) {
  const [project, setProject] = useState<Project>()
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [notice, setNotice] = useState("")

  const loadTasks = () => getTasks(id).then(setTasks)
  useEffect(() => {
    getProject(id).then((p) => {
      setProject(p)
      setDescription(p?.description ?? "")
    })
    loadTasks()
  }, [id])

  if (!project) return <div className="text-center text-sm">请稍候</div>

  async function add() {
    if (!title.trim()) return
    await addTask(id, title.trim())
    setTitle("")
    loadTasks()
  }

  async function save() {
    setProject(await updateProject(id, { description }))
    setNotice("修改已保存")
  }

  async function archive() {
    const status = project!.status === "进行中" ? "已归档" : "进行中"
    setProject(await updateProject(id, { status }))
  }

  return (
    <div className="max-w-3xl">
      <Link to="/" className="text-sm text-[#4f46e5]">
        返回项目列表
      </Link>
      <div className="mt-2 mb-4 flex items-center gap-3">
        <h1 className="text-xl font-bold">{project.name}</h1>
        <Badge variant={project.status === "进行中" ? "success" : "secondary"}>{project.status}</Badge>
        <Button size="pill" variant="outline" className="ml-auto border-[#d1d5db] bg-white text-[#374151] shadow-none hover:bg-gray-50" onClick={archive}>
          {project.status === "进行中" ? "归档项目" : "重新启用"}
        </Button>
      </div>
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">概述</TabsTrigger>
          <TabsTrigger value="tasks">任务</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Card>
            <CardContent className="space-y-3">
              <div className="flex gap-8 text-sm">
                <span>负责人：{project.owner}</span>
                <span>预算：¥{project.budget.toLocaleString()}</span>
              </div>
              <label className="block text-sm font-medium">
                项目说明
                <Textarea className="mt-1 rounded-none" value={description} onChange={(e) => setDescription(e.target.value)} />
              </label>
              <div className="flex items-center gap-3">
                <Button onClick={save}>保存修改</Button>
                {notice && <span className="text-sm text-green-600">{notice}</span>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="tasks">
          <div className="mb-3 flex gap-2">
            <Input placeholder="新任务标题" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
            <button className="shrink-0 rounded bg-black px-4 text-sm text-white" onClick={add}>
              添加
            </button>
          </div>
          {tasks.length === 0 && <p className="py-6 text-center text-sm text-gray-400">还没有任务</p>}
          <ul className="divide-y rounded-md border">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-3 py-2">
                <input
                  type="checkbox"
                  id={t.id}
                  checked={t.done}
                  onChange={async () => {
                    await toggleTask(t.id)
                    loadTasks()
                  }}
                />
                <label htmlFor={t.id} className={t.done ? "text-[#9ca3af] line-through" : ""}>
                  {t.title}
                </label>
                <button
                  className="ml-auto text-xs text-[#b91c1c]"
                  onClick={async () => {
                    await removeTask(t.id)
                    loadTasks()
                  }}
                >
                  移除
                </button>
              </li>
            ))}
          </ul>
        </TabsContent>
      </Tabs>
    </div>
  )
}
