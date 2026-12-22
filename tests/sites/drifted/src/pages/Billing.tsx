import { useEffect, useState } from "react"
import { changePlan, getBilling, payInvoice, type Invoice } from "@/api"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const plans = [
  { name: "基础版", price: 0 },
  { name: "团队版", price: 99 },
  { name: "企业版", price: 399 },
]

export function Billing() {
  const [plan, setPlan] = useState("")
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState("")

  const load = () =>
    getBilling().then((data) => {
      setPlan(data.plan)
      setInvoices(data.invoices)
    })
  useEffect(() => {
    load()
  }, [])

  async function pay(invoice: Invoice) {
    setError("")
    try {
      await payInvoice(invoice.id)
      await load()
    } catch {
      setError("支付失败")
    }
  }

  return (
    <div style={{ maxWidth: 820 }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>账单</h2>
      <div className="mb-8 grid grid-cols-3 gap-3">
        {plans.map((p) => (
          <div key={p.name} className={`rounded-[4px] border-2 p-4 ${plan === p.name ? "border-[#10b981] bg-[#ecfdf5]" : "border-[#eee]"}`}>
            <div className="font-medium">{p.name}</div>
            <div className="my-2 text-2xl">¥{p.price}/月</div>
            {plan === p.name ? (
              <span className="text-sm text-[#059669]">当前套餐</span>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setPending(p.name)}>
                切换到{p.name}
              </Button>
            )}
          </div>
        ))}
      </div>
      {error && <div className="mb-2 text-red-600">{error}</div>}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>账单号</TableHead>
            <TableHead>月份</TableHead>
            <TableHead>金额</TableHead>
            <TableHead>状态</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((i) => (
            <TableRow key={i.id}>
              <TableCell className="font-mono">{i.id}</TableCell>
              <TableCell>{i.month}</TableCell>
              <TableCell>¥{i.amount}</TableCell>
              <TableCell style={{ color: i.status === "未支付" ? "#d97706" : "#16a34a" }}>{i.status}</TableCell>
              <TableCell className="text-right">
                {i.status === "未支付" && (
                  <Button variant="danger" size="xs" onClick={() => pay(i)}>
                    立即支付
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {pending && (
        <div className="fixed inset-0 z-10 grid place-items-center bg-black/30">
          <div className="w-80 rounded-xl bg-white p-6 text-center">
            <p className="mb-4">确定切换到{pending}吗？</p>
            <div className="flex justify-center gap-3">
              <button className="rounded-full border px-4 py-1" onClick={() => setPending(null)}>
                取消
              </button>
              <button
                className="rounded-full bg-[#10b981] px-4 py-1 text-white"
                onClick={async () => {
                  await changePlan(pending)
                  setPending(null)
                  load()
                }}
              >
                确认切换
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
