export type Post = { id: string; title: string; body: string; category: string; status: "草稿" | "已发布"; updatedAt: string }
export type Comment = { id: string; author: string; post: string; text: string; status: "待审核" | "已通过" | "垃圾" }

const db = {
  posts: [
    { id: "a1", title: "冬季上新清单", body: "这一季我们准备了十二款新品。", category: "产品动态", status: "已发布", updatedAt: "2026-12-10" },
    { id: "a2", title: "仓库搬迁公告", body: "一月起发货地址变更。", category: "公司公告", status: "草稿", updatedAt: "2026-12-18" },
    { id: "a3", title: "如何挑选保温杯", body: "先看内胆材质。", category: "使用指南", status: "已发布", updatedAt: "2026-11-30" },
  ] as Post[],
  comments: [
    { id: "c1", author: "路人甲", post: "冬季上新清单", text: "什么时候补货？", status: "待审核" },
    { id: "c2", author: "小鱼", post: "如何挑选保温杯", text: "很实用，收藏了。", status: "待审核" },
    { id: "c3", author: "promo88", post: "冬季上新清单", text: "点击链接领红包", status: "待审核" },
    { id: "c4", author: "阿木", post: "如何挑选保温杯", text: "内胆讲得很清楚。", status: "已通过" },
  ] as Comment[],
}

const failing = new Set((new URLSearchParams(location.search).get("fail") ?? "").split(","))

function request<T>(name: string, run: () => T): Promise<T> {
  return new Promise((resolve, reject) =>
    setTimeout(() => (failing.has(name) ? reject(new Error("请求超时")) : resolve(structuredClone(run()))), 300),
  )
}

export const listPosts = () => request("list", () => db.posts)
export const getPost = (id: string) => request("detail", () => db.posts.find((p) => p.id === id))
export const savePost = (post: Post) =>
  request("save", () => {
    const next = { ...post, updatedAt: new Date().toISOString().slice(0, 10) }
    const at = db.posts.findIndex((p) => p.id === post.id)
    if (at < 0) db.posts.unshift({ ...next, id: `a${Date.now()}` })
    else db.posts[at] = next
  })
export const deletePost = (id: string) =>
  request("delete", () => {
    db.posts = db.posts.filter((p) => p.id !== id)
  })
export const listComments = () => request("comments", () => db.comments)
export const moderate = (ids: string[], status: Comment["status"]) =>
  request("save", () => {
    db.comments.forEach((c) => ids.includes(c.id) && (c.status = status))
  })
export const deleteComment = (id: string) =>
  request("delete", () => {
    db.comments = db.comments.filter((c) => c.id !== id)
  })
