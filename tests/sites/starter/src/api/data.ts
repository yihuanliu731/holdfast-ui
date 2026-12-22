import type { Member, Order, Product, Settings } from "./types"

export const products: Product[] = [
  { name: "标准版", price: 999 },
  { name: "专业版", price: 2999 },
  { name: "企业版", price: 9999 },
]

const member = (id: string, name: string, account: string, department: string, role: Member["role"], joinedAt: string, status: Member["status"] = "在职"): Member => ({
  id, name, email: `${account}@example.com`, phone: `1380000${id.slice(1).padStart(4, "0")}`, department, role, status, joinedAt,
})

const order = (no: number, customerName: string, ownerId: string, product: string, quantity: number, status: Order["status"], createdAt: string, dueAt: string): Order => ({
  id: `SO-${no}`,
  customerName,
  customerEmail: `ap${no}@customer.example.com`,
  ownerId,
  product,
  quantity,
  amount: products.find((p) => p.name === product)!.price * quantity,
  status,
  createdAt,
  dueAt,
})

export const db: { members: Member[]; orders: Order[]; settings: Settings } = {
  members: [
    member("m1", "王小明", "xiaoming", "总部", "管理员", "2024-03-01"),
    member("m2", "李静", "lijing", "运营部", "运营", "2024-07-15"),
    member("m3", "张伟", "zhangwei", "财务部", "财务", "2025-01-20"),
    member("m4", "陈晓", "chenxiao", "销售部", "销售", "2025-05-06", "已离职"),
    member("m5", "刘洋", "liuyang", "销售部", "销售", "2025-09-12"),
    member("m6", "赵蕾", "zhaolei", "运营部", "运营", "2026-02-09"),
  ],
  orders: [
    order(1031, "蓝海贸易", "m5", "标准版", 3, "已付款", "2026-10-08", "2026-10-22"),
    order(1032, "青山科技", "m5", "专业版", 1, "待付款", "2026-10-19", "2026-11-02"),
    order(1033, "明月传媒", "m4", "标准版", 10, "已发货", "2026-11-03", "2026-11-17"),
    order(1034, "远帆物流", "m5", "企业版", 1, "待付款", "2026-11-11", "2026-11-25"),
    order(1035, "松果教育", "m2", "专业版", 2, "已付款", "2026-11-24", "2026-12-08"),
    order(1036, "海棠文化", "m5", "标准版", 5, "待付款", "2026-11-27", "2026-12-11"),
    order(1037, "石桥建材", "m2", "专业版", 4, "已取消", "2026-12-01", "2026-12-15"),
    order(1038, "白桦医疗", "m5", "企业版", 2, "已付款", "2026-12-04", "2026-12-18"),
    order(1039, "蓝海贸易", "m5", "专业版", 1, "待付款", "2026-12-14", "2026-12-28"),
  ],
  settings: { company: "北辰软件", contactEmail: "support@example.com", currency: "人民币", notifyOnOrder: true },
}
