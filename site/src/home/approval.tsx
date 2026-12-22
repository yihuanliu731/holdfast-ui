import * as React from "react"
import { ApprovalCard } from "@/registry/base-nova/components/holdfast-ui/approval-card"
import { Button } from "@/components/ui/button"
import { useT } from "../lib/i18n"
import { card } from "../parts/rich"

export function Approval() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  const [answered, setAnswered] = React.useState(false)
  return (
    <section aria-labelledby="try-approval" className={`${card} flex flex-col gap-3`}>
      <div className="flex min-h-7 items-center justify-between gap-2">
        <h3 id="try-approval" className="text-base font-medium">{t("An agent stops and asks", "agent 停下来问你")}</h3>
        {answered && <Button variant="outline" size="sm" onClick={() => { setAnswered(false); setRound(round + 1) }}>{t("Start over", "重新来一次")}</Button>}
      </div>
      <ApprovalCard
        key={round}
        request={{
          id: "migrate",
          title: t("Run the database migration?", "要运行数据库迁移吗？"),
          command: "npm run db:migrate -- --env production",
          reason: t("The new order form needs a due date column.", "新的订单表单需要一个截止日期字段。"),
          risks: [t("Locks the orders table for about a minute", "会锁住订单表大约一分钟")],
        }}
        onDecide={() => new Promise<void>((done) => setTimeout(() => { setAnswered(true); done() }, 500))}
      />
    </section>
  )
}
