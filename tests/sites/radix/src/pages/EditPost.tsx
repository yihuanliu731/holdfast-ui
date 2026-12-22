import { useEffect, useState } from "react"
import { getPost, savePost, type Post } from "@/api"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { navigate } from "@/router"

const blank: Post = { id: "new", title: "", body: "", category: "产品动态", status: "草稿", updatedAt: "" }

export function EditPost({ id }: { id: string }) {
  const [post, setPost] = useState<Post | undefined>(id === "new" ? blank : undefined)
  const [error, setError] = useState("")
  const [preview, setPreview] = useState(false)

  useEffect(() => {
    if (id !== "new") getPost(id).then(setPost)
  }, [id])

  if (!post) return null

  async function submit(status: Post["status"]) {
    if (!post!.title.trim()) return setError("标题不能为空")
    if (status === "已发布" && !post!.body.trim()) return setError("发布前请先写正文")
    await savePost({ ...post!, status })
    navigate("/")
  }

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-xl font-semibold">{id === "new" ? "写文章" : "编辑文章"}</h1>
      <div className="space-y-1">
        <Label htmlFor="title">标题</Label>
        <Input id="title" className="rounded-none bg-white" value={post.title} onChange={(e) => setPost({ ...post, title: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="category">分类</Label>
        <Select value={post.category} onValueChange={(category) => setPost({ ...post, category })}>
          <SelectTrigger id="category" className="w-48 bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["产品动态", "公司公告", "使用指南"].map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="body">正文</Label>
        <Textarea id="body" rows={10} className="bg-white" value={post.body} onChange={(e) => setPost({ ...post, body: e.target.value })} />
      </div>
      {error && <p style={{ color: "#dc2626", fontSize: 13 }}>{error}</p>}
      <div className="flex gap-2">
        <Button className="rounded-full bg-[#be123c] hover:bg-[#9f1239]" onClick={() => submit("已发布")}>
          发布
        </Button>
        <Button variant="secondary" onClick={() => submit("草稿")}>
          存为草稿
        </Button>
        <Button variant="outline" onClick={() => setPreview(true)}>
          预览
        </Button>
        <button className="ml-auto text-sm text-[#6b7280]" onClick={() => navigate("/")}>
          放弃修改
        </button>
      </div>
      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{post.title || "（无标题）"}</DialogTitle>
            <DialogDescription>{post.category}</DialogDescription>
          </DialogHeader>
          <p className="text-sm whitespace-pre-wrap">{post.body}</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreview(false)}>
              返回编辑
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
