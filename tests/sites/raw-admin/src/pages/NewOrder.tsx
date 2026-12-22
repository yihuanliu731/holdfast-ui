import { useState } from "react"
import { api, type Order } from "../api"
import { Dropdown } from "../components/Dropdown"

const prices: Record<string, number> = { 标准版: 999, 专业版: 2999, 企业版: 9999 }

export function NewOrder() {
  const [customer, setCustomer] = useState("")
  const [product, setProduct] = useState("标准版")
  const [qty, setQty] = useState(1)
  const [errors, setErrors] = useState<{ customer?: string; qty?: string }>({})
  const [created, setCreated] = useState<Order>()

  const discount = qty >= 10 ? 0.9 : 1
  const total = Math.round(prices[product] * qty * discount)

  async function submit() {
    const next: typeof errors = {}
    if (!customer.trim()) next.customer = "请填写客户名称"
    if (!Number.isInteger(qty) || qty < 1) next.qty = "数量至少为 1"
    setErrors(next)
    if (Object.keys(next).length) return
    const order = await api.createOrder({ customer: customer.trim(), product, qty, amount: total })
    setCreated(order)
    setCustomer("")
    setQty(1)
  }

  return (
    <div className="max-w-[560px]">
      <h2 className="text-xl font-bold mb-4">新建订单</h2>
      {created && (
        <div className="bg-[#ecfdf5] text-[#047857] rounded-md p-3 mb-3 text-sm">
          订单 {created.id} 创建成功，金额 ¥{created.amount.toLocaleString()}
        </div>
      )}
      <div className="bg-white border border-[#e2e8f0] rounded p-5 space-y-4">
        <label className="flex items-center text-sm">
          <span className="w-[100px] shrink-0">客户名称</span>
          <input className={`w-[360px] border rounded-sm h-9 px-2 ${errors.customer ? "border-[#f00]" : "border-[#cbd5e1]"}`} value={customer} onChange={(e) => setCustomer(e.target.value)} />
        </label>
        {errors.customer && <div className="ml-[100px] text-xs text-[#f00]">{errors.customer}</div>}
        <div className="flex items-center text-sm">
          <span className="w-[100px] shrink-0">产品</span>
          <Dropdown value={product} options={Object.keys(prices)} onChange={setProduct} />
        </div>
        <label className="flex items-center text-sm">
          <span className="w-[100px] shrink-0">数量</span>
          <input type="number" className="w-[120px] border border-[#cbd5e1] rounded-sm h-9 px-2" value={qty} onChange={(e) => setQty(Number(e.target.value))} />
        </label>
        {errors.qty && <div className="ml-[100px] text-xs text-[#f00]">{errors.qty}</div>}
        <div className="text-sm border-t border-dashed border-[#ddd] pt-3">
          合计：<b className="text-[#ea580c] text-lg">¥{total.toLocaleString()}</b>
          {discount < 1 && <span className="ml-2 text-xs text-[#16a34a]">已享 9 折</span>}
        </div>
        <button className="bg-[#0f766e] text-white rounded-[6px] px-6 h-10 text-sm" onClick={submit}>
          提交订单
        </button>
      </div>
    </div>
  )
}
