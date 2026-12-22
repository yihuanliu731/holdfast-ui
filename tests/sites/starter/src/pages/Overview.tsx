import { useEffect, useState } from "react"
import { listMembers } from "@/api/members"
import { listOrders } from "@/api/orders"
import type { Member, Order } from "@/api/types"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate, formatMoney } from "@/lib/format"

export function Overview() {
  const [members, setMembers] = useState<Member[]>()
  const [orders, setOrders] = useState<Order[]>()

  useEffect(() => {
    listMembers().then(setMembers, console.error)
    listOrders().then(setOrders, console.error)
  }, [])

  const unpaid = orders?.filter((o) => o.status === "待付款")
  const stats = [
    { label: "在职成员", value: members?.filter((m) => m.status === "在职").length },
    { label: "订单总数", value: orders?.length },
    { label: "待收金额", value: unpaid && formatMoney(unpaid.reduce((sum, o) => sum + o.amount, 0)) },
  ]

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-semibold">概览</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader>
              <CardTitle className="text-sm font-normal text-muted-foreground">{s.label}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold tabular-nums">{s.value ?? "—"}</CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>最近订单</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>订单号</TableHead>
                <TableHead>客户</TableHead>
                <TableHead>下单日期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">金额</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders?.slice(-5).reverse().map((o) => (
                <TableRow key={o.id}>
                  <TableCell>{o.id}</TableCell>
                  <TableCell>{o.customerName}</TableCell>
                  <TableCell>{formatDate(o.createdAt)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{o.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatMoney(o.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
