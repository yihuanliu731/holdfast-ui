import { useEffect, useState } from "react"
import { deleteComment, listComments, moderate, type Comment } from "@/api"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"

export function Comments() {
  const [list, setList] = useState<Comment[] | null>(null)
  const [filter, setFilter] = useState<Comment["status"]>("待审核")
  const [picked, setPicked] = useState<string[]>([])
  const [target, setTarget] = useState<Comment | null>(null)

  const load = () => listComments().then(setList)
  useEffect(() => {
    load()
  }, [])

  async function mark(ids: string[], status: Comment["status"]) {
    await moderate(ids, status)
    setPicked([])
    load()
  }

  if (!list) return <p>加载中…</p>
  const rows = list.filter((c) => c.status === filter)

  return (
    <div>
      <h2 className="mb-4 text-[22px] font-semibold">评论审核</h2>
      <div className="mb-3 flex items-center gap-2">
        <select aria-label="评论状态" className="h-9 rounded border px-2 text-sm" value={filter} onChange={(e) => { setFilter(e.target.value as Comment["status"]); setPicked([]) }}>
          <option>待审核</option>
          <option>已通过</option>
          <option>垃圾</option>
        </select>
        {picked.length > 0 && (
          <>
            <span className="text-sm">已选 {picked.length} 条</span>
            <Button size="sm" className="bg-[#16a34a]" onClick={() => mark(picked, "已通过")}>
              批量通过
            </Button>
          </>
        )}
      </div>
      <div className="space-y-2">
        {rows.map((c) => (
          <Card key={c.id} className="rounded-lg py-3 shadow-none">
            <CardContent className="flex items-start gap-3 px-4">
              <Checkbox
                aria-label={`选择 ${c.author} 的评论`}
                checked={picked.includes(c.id)}
                onCheckedChange={(on) => setPicked(on ? [...picked, c.id] : picked.filter((x) => x !== c.id))}
              />
              <div className="flex-1">
                <div className="text-sm">
                  <b>{c.author}</b> <span className="text-[#a1a1aa]">评论了《{c.post}》</span>
                </div>
                <div className="mt-1">{c.text}</div>
              </div>
              {c.status !== "已通过" && (
                <Button size="sm" variant="outline" onClick={() => mark([c.id], "已通过")}>
                  通过
                </Button>
              )}
              {c.status !== "垃圾" && (
                <Button size="sm" variant="ghost" onClick={() => mark([c.id], "垃圾")}>
                  标为垃圾
                </Button>
              )}
              <button className="text-sm text-[#e11d48]" onClick={() => setTarget(c)}>
                删除
              </button>
            </CardContent>
          </Card>
        ))}
        {rows.length === 0 && <div className="py-10 text-center text-[#999]">这里没有评论</div>}
      </div>
      <AlertDialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>删除这条评论？</AlertDialogTitle>
            <AlertDialogDescription>删除后无法恢复。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                await deleteComment(target!.id)
                setTarget(null)
                load()
              }}
            >
              确定删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
