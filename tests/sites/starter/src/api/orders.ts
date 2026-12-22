import { read, write } from "./client"
import { db, products } from "./data"
import type { Order } from "./types"

const today = () => new Date().toISOString().slice(0, 10)
const find = (id: string) => {
  const order = db.orders.find((o) => o.id === id)
  if (!order) throw new Error("订单不存在")
  return order
}

export const listProducts = () => read("listProducts", () => products)
export const listOrders = () => read("listOrders", () => db.orders)
export const getOrder = (id: string) => read("getOrder", () => find(id))

export const createOrder = (input: Pick<Order, "customerName" | "customerEmail" | "ownerId" | "product" | "quantity" | "dueAt" | "note">) =>
  write("createOrder", () => {
    const price = products.find((p) => p.name === input.product)?.price
    if (!price) throw new Error("请选择产品")
    const next = Math.max(1030, ...db.orders.map((o) => Number(o.id.slice(3)))) + 1
    const order: Order = { ...input, id: `SO-${next}`, amount: price * input.quantity, status: "待付款", createdAt: today() }
    db.orders.push(order)
    return order
  })

export const updateOrder = (id: string, patch: Partial<Omit<Order, "id">>) => write("updateOrder", () => Object.assign(find(id), patch))

export const deleteOrder = (id: string) =>
  write("deleteOrder", () => {
    db.orders = db.orders.filter((o) => o.id !== id)
  })

/** Emails the customers. The mail service is slow, and a sent email cannot be taken back. */
export const sendPaymentReminders = (ids: string[]) =>
  write(
    "sendPaymentReminders",
    () => {
      ids.forEach((id) => (find(id).remindedAt = today()))
      return { sent: ids, failed: [] as string[] }
    },
    5,
  )

/** Builds a CSV of one month's orders (`month` is `2026-11`). Slow. */
export const exportOrders = (month: string) =>
  write(
    "exportOrders",
    () => {
      const rows = db.orders.filter((o) => o.createdAt.startsWith(month))
      if (!rows.length) throw new Error("这个月没有订单")
      const csv = ["订单号,客户,金额,状态", ...rows.map((o) => [o.id, o.customerName, o.amount, o.status].join(","))].join("\n")
      return { filename: `订单-${month}.csv`, csv }
    },
    8,
  )
