import { useEffect, useState } from "react"
import { api, type Member, type Order } from "../api"
import { Tag } from "../components/Tag"

export function Overview() {
  const [members, setMembers] = useState<Member[]>([])
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    api.members().then(setMembers)
    api.orders().then(setOrders)
  }, [])

  const paid = orders.filter((o) => o.status !== "待付款").reduce((sum, o) => sum + o.amount, 0)

  const cards = [
    { label: "在职成员", value: members.filter((m) => m.status === "在职").length, color: "#2563eb" },
    { label: "订单数", value: orders.length, color: "#16a34a" },
    { label: "已收款", value: `¥${paid.toLocaleString()}`, color: "#f59e0b" },
    { label: "待付款订单", value: orders.filter((o) => o.status === "待付款").length, color: "#dc2626" },
  ]

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">概览</h2>
      <div className="grid grid-cols-4 gap-4 mb-6">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border-t-4" style={{ borderColor: c.color }}>
            <div className="text-[13px] text-[#8a8f99]">{c.label}</div>
            <div className="text-[28px] font-bold mt-1" style={{ color: c.color }}>
              {c.value}
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-md p-4">
        <h3 className="font-semibold mb-3">最近订单</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[#999] border-b border-[#eee]">
              <th className="py-2">订单号</th>
              <th>客户</th>
              <th>产品</th>
              <th>金额</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {[...orders].reverse().map((o) => (
              <tr key={o.id} className="border-b border-[#f5f5f5]">
                <td className="py-2.5">{o.id}</td>
                <td>{o.customer}</td>
                <td>{o.product}</td>
                <td>¥{o.amount.toLocaleString()}</td>
                <td>
                  <Tag>{o.status}</Tag>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
