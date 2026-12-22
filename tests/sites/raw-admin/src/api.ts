export type Role = "管理员" | "运营" | "财务"
export type Member = { id: string; name: string; email: string; role: Role; status: "在职" | "停用"; joinedAt: string }
export type Order = { id: string; customer: string; product: string; qty: number; amount: number; status: "待付款" | "已付款" | "已发货"; createdAt: string }
export type Settings = { company: string; contact: string; notify: boolean; currency: string }

const db = {
  members: [
    { id: "m1", name: "王小明", email: "xiaoming@example.com", role: "管理员", status: "在职", joinedAt: "2024-03-01" },
    { id: "m2", name: "李静", email: "lijing@example.com", role: "运营", status: "在职", joinedAt: "2024-07-15" },
    { id: "m3", name: "张伟", email: "zhangwei@example.com", role: "财务", status: "在职", joinedAt: "2025-01-20" },
    { id: "m4", name: "陈晓", email: "chenxiao@example.com", role: "运营", status: "停用", joinedAt: "2025-05-06" },
    { id: "m5", name: "刘洋", email: "liuyang@example.com", role: "运营", status: "在职", joinedAt: "2025-09-12" },
  ] as Member[],
  orders: [
    { id: "SO-1041", customer: "蓝海贸易", product: "标准版", qty: 3, amount: 2997, status: "已付款", createdAt: "2026-12-01" },
    { id: "SO-1042", customer: "青山科技", product: "专业版", qty: 1, amount: 2999, status: "待付款", createdAt: "2026-12-05" },
    { id: "SO-1043", customer: "明月传媒", product: "标准版", qty: 10, amount: 9990, status: "已发货", createdAt: "2026-12-11" },
  ] as Order[],
  settings: { company: "北辰软件", contact: "support@example.com", notify: true, currency: "人民币" } as Settings,
}

const failing = new Set((new URLSearchParams(location.search).get("fail") ?? "").split(","))

function request<T>(name: string, run: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (failing.has(name)) return reject(new Error("网络异常"))
      try {
        resolve(structuredClone(run()))
      } catch (error) {
        reject(error)
      }
    }, 250)
  })
}

export const api = {
  login: (email: string, password: string) =>
    request("login", () => {
      if (password.length < 6) throw new Error("密码错误")
      return { email }
    }),
  members: () => request("list", () => db.members),
  member: (id: string) => request("detail", () => db.members.find((m) => m.id === id)),
  invite: (data: { name: string; email: string; role: Role }) =>
    request("invite", () => {
      const member: Member = { ...data, id: `m${Date.now()}`, status: "在职", joinedAt: new Date().toISOString().slice(0, 10) }
      db.members.push(member)
      return member
    }),
  updateMember: (id: string, patch: Partial<Member>) =>
    request("save", () => Object.assign(db.members.find((m) => m.id === id)!, patch)),
  removeMember: (id: string) =>
    request("delete", () => {
      db.members = db.members.filter((m) => m.id !== id)
      return true
    }),
  orders: () => request("orders", () => db.orders),
  createOrder: (data: Omit<Order, "id" | "createdAt" | "status">) =>
    request("create", () => {
      const order: Order = { ...data, id: `SO-${1041 + db.orders.length}`, status: "待付款", createdAt: new Date().toISOString().slice(0, 10) }
      db.orders.push(order)
      return order
    }),
  settings: () => request("settings", () => db.settings),
  saveSettings: (data: Settings) => request("save", () => Object.assign(db.settings, data)),
}
