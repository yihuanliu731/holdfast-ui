import { useEffect, useState } from "react"
import { deletePost, listPosts, type Post } from "@/api"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { navigate } from "@/router"

export function Posts() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState("")
  const [tab, setTab] = useState("全部")

  const load = () =>
    listPosts()
      .then(setPosts)
      .finally(() => setLoading(false))
  useEffect(() => {
    load()
  }, [])

  const rows = posts.filter((p) => p.title.includes(q) && (tab === "全部" || p.status === tab))

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">文章</h1>
        <Button className="bg-[#be123c] hover:bg-[#9f1239]" onClick={() => navigate("/posts/new")}>
          写文章
        </Button>
      </div>
      <div className="my-4 flex justify-between">
        <div className="flex gap-1">
          {["全部", "草稿", "已发布"].map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-full px-3 py-1 text-sm ${tab === t ? "bg-[#111827] text-white" : "text-[#6b7280]"}`}>
              {t}
            </button>
          ))}
        </div>
        <Input placeholder="按标题搜索" value={q} onChange={(e) => setQ(e.target.value)} className="w-[260px] bg-white" />
      </div>
      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>标题</TableHead>
              <TableHead>分类</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>更新时间</TableHead>
              <TableHead className="w-16">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.title}</TableCell>
                <TableCell>{p.category}</TableCell>
                <TableCell>
                  <Badge className={p.status === "草稿" ? "bg-[#fef9c3] text-[#854d0e]" : "bg-[#dcfce7] text-[#166534]"}>{p.status}</Badge>
                </TableCell>
                <TableCell className="text-[#9ca3af]">{p.updatedAt}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        更多
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => navigate(`/posts/${p.id}`)}>编辑</DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={async () => {
                          if (window.confirm(`删除《${p.title}》？`)) {
                            await deletePost(p.id)
                            load()
                          }
                        }}
                      >
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {!loading && rows.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">没有符合条件的文章</p>}
      </div>
    </div>
  )
}
