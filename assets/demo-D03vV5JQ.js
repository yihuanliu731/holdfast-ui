const e=`import * as React from "react"

import { StatRow, StatTile, type StatPoint } from "@/registry/base-nova/components/holdfast-ui/stat-tile"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** Thirty days up to the day before Christmas, the same ones every time. */
function month(from: number, to: number, wobble: number, seed: number, digits = 0, missing: number[] = []): StatPoint[] {
  return Array.from({ length: 30 }, (_, i) => {
    const wave = Math.sin(i * 0.9 + seed) * 0.5 + Math.sin(i * 0.37 + seed * 2.3) * 0.8 + Math.sin(i * 2.1 + seed * 5) * 0.3
    const value = from + ((to - from) * i) / 29 + wave * wobble * (i === 29 ? 0 : 1)
    return { date: new Date(Date.UTC(2026, 10, 25 + i)).toISOString().slice(0, 10), value: missing.includes(i) ? null : Number(value.toFixed(digits)) }
  })
}
const sales = month(38200, 48290, 2600, 1), orders = month(312, 386, 26, 4), returns = month(2.1, 3.4, 0.28, 2.4, 1), reply = month(9.4, 6.2, 1.1, 3, 1, [11, 12, 13])

function Tiles({ goodWhen = "up", loading }: { goodWhen?: "up" | "down"; loading?: boolean }) {
  const t = useT()
  const yuan = (n: number) => t(\`$\${n.toLocaleString("en")}\`, \`¥\${n.toLocaleString("en")}\`)
  const lastMonth = t("last month", "上月同日")
  return [
    <StatTile key="sales" data-a label={t("Sales per day", "每日销售额")} points={sales} before={42960} beforeLabel={lastMonth} format={yuan} loading={loading} {...{ goodWhen }} />,
    <StatTile key="orders" label={t("Orders", "订单数")} points={orders} before={342} beforeLabel={lastMonth} goodWhen="up" loading={loading} />,
    <StatTile key="returns" label={t("Returned", "退货率")} points={returns} before={2.6} beforeLabel={lastMonth} goodWhen="down" format={(n) => \`\${n.toFixed(1)}%\`} formatChange={(a, b) => t(\`\${Math.abs(a - b).toFixed(1)} pts\`, \`\${Math.abs(a - b).toFixed(1)} 个点\`)} loading={loading} />,
    <StatTile key="reply" data-b label={t("First reply", "首次回复用时")} points={reply} before={8.8} beforeLabel={lastMonth} goodWhen="down" format={(n) => t(\`\${n.toFixed(1)} min\`, \`\${n.toFixed(1)} 分钟\`)} loading={loading} />,
  ]
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ goodWhen = "up", linked = true, loading = false }: { goodWhen?: "up" | "down"; linked?: boolean; loading?: boolean }) {
  return <StatRow linked={linked}>{Tiles({ goodWhen, loading })}</StatRow>
}

function Worst() {
  const t = useT()
  const huge = sales.map((p) => ({ ...p, value: p.value! * 26871.37 }))
  return (
    <div className="flex w-full flex-col gap-6">
      <StatRow>
        <StatTile label={t("Revenue recognised over the whole term of all signed contracts", "全部已签合同在整个期限内确认的收入合计")} points={huge} before={1181234567.89} beforeLabel={t("the average of the last twelve closed quarters", "过去十二个已结账季度的平均水平")} goodWhen="up" format={(n) => \`$\${n.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\`} />
        <StatTile label="Donaudampfschifffahrtsgesellschaftskapitän" points={orders} before={386} beforeLabel={t("last week", "上周")} goodWhen="up" />
        <StatTile label={t("Balance", "账户余额")} points={sales.map((p, i) => ({ ...p, value: 9000 - i * 420 }))} before={0} beforeLabel={t("zero", "零")} />
        <StatTile label={t("Sensor 4, mostly offline", "4 号传感器（经常断线）")} points={orders.map((p, i) => ({ ...p, value: [2, 3, 4, 9, 14, 15, 16, 17, 24].includes(i) ? p.value : null }))} />
        <StatTile label={t("Flat line", "一直没变")} points={orders.map((p) => ({ ...p, value: 12 }))} before={12} beforeLabel={t("yesterday", "昨天")} goodWhen="up" />
      </StatRow>
      <StatTile className="w-full max-w-60" label={t("One day only", "只有一天的数据")} points={sales.slice(-1)} before={42960} beforeLabel={t("last month", "上月同日")} />
    </div>
  )
}

function Empty() {
  const t = useT()
  return (
    <div className="flex w-full flex-col gap-6">
      <StatRow>
        <StatTile label={t("Sales per day", "每日销售额")} points={[]} />
        <StatTile label={t("Orders", "订单数")} points={orders} before={342} beforeLabel={t("last month", "上月同日")} goodWhen="up" />
        <StatTile label={t("Returned", "退货率")} points={[]} loading />
        <StatTile label={t("First reply", "首次回复用时")} points={reply} loading />
      </StatRow>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <Empty />,
  one: () => (
    <div className="w-full max-w-80">
      <StatTile
        label="Open tickets"
        before={20}
        beforeLabel="last week"
        goodWhen="down"
        points={[18, 24, 20, null, 30, 26].map((value, i) => ({ date: \`2026-12-0\${i + 1}\`, value }))}
      />
    </div>
  ),
  /** The same names come round again: two days, written by the hour. */
  twice: () => {
    const hours = ["8:00", "12:00", "16:00"]
    return (
      <StatRow>
        <StatTile label="Visitors" points={[...hours, ...hours].map((date, i) => ({ date, value: 10 + i }))} />
        <StatTile label="Orders" points={[...hours, ...hours].map((date, i) => ({ date, value: 50 + i }))} />
        <StatTile label="Today only" points={hours.map((date, i) => ({ date, value: 90 + i }))} />
      </StatRow>
    )
  },
  rtl: () => <div dir="rtl" className="w-full"><Playground /></div>,
  arriving: () => {
    const [here, setHere] = React.useState(false)
    return (
      <div className="flex w-full max-w-80 flex-col gap-3">
        <button className="hidden" data-testid="arrive" onClick={() => setHere(true)} />
        <StatTile label="Open tickets" loading={!here} points={here ? orders : []} />
      </div>
    )
  },
}
`;export{e as default};
