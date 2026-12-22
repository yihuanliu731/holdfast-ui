export type Role = "管理员" | "运营" | "销售" | "财务"

export interface Member {
  id: string
  name: string
  email: string
  phone: string
  department: string
  role: Role
  status: "在职" | "已离职"
  /** ISO date, `2025-03-01` */
  joinedAt: string
  avatarUrl?: string
}

export type OrderStatus = "待付款" | "已付款" | "已发货" | "已取消"

export interface Order {
  id: string
  customerName: string
  customerEmail: string
  /** The member who looks after this order. */
  ownerId: string
  product: string
  quantity: number
  amount: number
  status: OrderStatus
  createdAt: string
  dueAt: string
  remindedAt?: string
  note?: string
}

export interface Product {
  name: string
  price: number
}

export interface Settings {
  company: string
  contactEmail: string
  currency: "人民币" | "美元" | "港币"
  notifyOnOrder: boolean
}
