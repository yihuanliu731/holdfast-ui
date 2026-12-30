const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { TrendChart, type TrendLine } from "@/registry/base-nova/components/holdfast-ui/trend-chart"
import { Glide } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const LAST = Date.UTC(2026, 11, 24), DAY = 86400000
const dates = Array.from({ length: 180 }, (_, i) => new Date(LAST - (179 - i) * DAY).toISOString().slice(0, 10))
/** Half a year of days, the same ones every time: a slow climb, a weekly rhythm, and one good week in November. */
const days = (from: number, to: number, week: number, seed: number, push = 0) =>
  dates.map((_, i) => Math.round(from + ((to - from) * i) / 179 + Math.sin(((i + seed) / 7) * Math.PI * 2) * week + Math.sin(i * 0.31 + seed) * week * 0.9 + Math.sin(i * 1.7 + seed * 3) * week * 0.4 + push * Math.exp(-(((i - 137) / 4) ** 2))))
const visits = days(2400, 4600, 260, 1, 1900), search = days(1300, 2100, 140, 4, 300), mail = days(500, 1250, 110, 2, 900)

function Ranges({ value, onChange }: { value: number; onChange: (days: number) => void }) {
  const t = useT()
  return (
    <div role="group" aria-label={t("Time range", "时间范围")} className="relative isolate flex">
      <Glide to="[aria-pressed=true]" className="rounded-md bg-card shadow-sm ring-1 ring-foreground/8 dark:bg-foreground/12" />
      {[7, 30, 90].map((n) => (
        <Button key={n} data-range={n} variant="ghost" size="sm" aria-pressed={value === n} onClick={() => onChange(n)} className={\`\${touch} text-muted-foreground hover:bg-transparent aria-pressed:text-foreground dark:hover:bg-transparent\`}>{t(\`\${n} days\`, \`\${n} 天\`)}</Button>
      ))}
    </div>
  )
}

function useLines(range: number, count: number, compare: boolean) {
  const t = useT()
  const named: [string, string, number[]][] = [["direct", count > 1 ? t("Direct", "直接访问") : t("These days", "这段时间"), visits], ["search", t("Search", "搜索"), search], ["mail", t("Newsletter", "邮件"), mail]]
  return named.slice(0, count).map(([key, label, values]): TrendLine => ({ key, label, values: values.slice(-range), ...(compare && { before: values.slice(-range * 2, -range) }) }))
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ lines = 1, compare = true, steps = false, height = 220 }: { lines?: number; compare?: boolean; steps?: boolean; height?: number }) {
  const t = useT()
  const [range, setRange] = React.useState(30)
  return (
    <TrendChart
      className="max-w-3xl"
      label={t("Visits to the shop", "店铺访问量")}
      dates={dates.slice(-range)}
      lines={useLines(range, lines, compare)}
      beforeLabel={t(\`the \${range} days before\`, \`之前 \${range} 天\`)}
      steps={steps}
      height={height}
      actions={<Ranges value={range} onChange={setRange} />}
    />
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full flex-col gap-6">
      <TrendChart
        label={t("Everything that every region has sold in every shop since the beginning of the year", "全部大区的全部门店从年初到现在的全部销售额，包括已经退掉的订单")}
        dates={Array.from({ length: 365 }, (_, i) => new Date(LAST - (364 - i) * DAY).toISOString().slice(0, 10))}
        lines={["Donaudampfschifffahrtsgesellschaft", t("The region with the longest name", "名字最长最长最长的一个大区"), t("South", "华南")].map((label, k) => ({ key: String(k), label, values: Array.from({ length: 365 }, (_, i) => (k === 1 && i > 120 && i < 170 ? null : Math.round(1e9 + Math.sin(i / 40 + k * 0.2) * 4e8 + i * 1e6 + Math.sin(i * 1.3 + k) * 3e7))), before: Array.from({ length: 365 }, (_, i) => Math.round(8e8 + Math.sin(i / 40 + k * 0.2) * 3e8)) }))}
        beforeLabel={t("the same days of the year before last", "前年的同一段日子")}
        format={(n) => \`$\${n.toLocaleString("en")}.00\`}
      />
      <TrendChart label={t("One day only", "只有一天")} dates={["2026-12-24"]} lines={[{ key: "a", label: t("Orders", "订单"), values: [12] }]} height={120} />
      <TrendChart label={t("Below zero, with a gap", "有负数，也有缺口")} dates={["Q1", "Q2", "Q3", "Q4", "Q5"]} lines={[{ key: "a", label: t("Profit", "利润"), values: [-40, 25, null, -10, 60] }]} height={120} />
    </div>
  )
}

function One() {
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <TrendChart
        label="Orders"
        dates={Array.from({ length: 11 }, (_, i) => \`2026-11-\${String(i + 1).padStart(2, "0")}\`)}
        lines={[{ key: "shop", label: "Shop", values: [100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200] }, { key: "app", label: "App", values: [10, 20, 30, null, 50, 40, 30, 20, 10, 20, 30] }]}
        onStretch={(s) => setLog((l) => [...l, s ? \`\${s.from}>\${s.to}\` : "none"])}
      />
      <output data-testid="log">{log.join(",")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => {
    const t = useT()
    return <TrendChart className="max-w-3xl" label={t("Visits to the shop", "店铺访问量")} dates={[]} lines={[]} actions={<Ranges value={7} onChange={() => {}} />} />
  },
  three: () => <Playground lines={3} compare={false} />,
  one: () => <One />,
  /** Two weeks, named only by their weekdays. */
  repeated: () => <TrendChart className="max-w-xl" label="Orders" dates={[..."MTWTFSSMTWTFSS"]} lines={[{ key: "shop", label: "Shop", values: Array.from({ length: 14 }, (_, i) => 100 + i * 10) }]} />,
  /** What came in so far this month. */
  steps: () => <TrendChart className="max-w-xl" label="Paid so far" steps dates={Array.from({ length: 11 }, (_, i) => \`2026-12-\${String(i + 1).padStart(2, "0")}\`)} lines={[{ key: "paid", label: "This month", values: [0, 0, 100, 100, 100, 100, 100, 150, 150, 150, 150], before: [50, 50, 50, 50, 90, 90, 90, 90, 90, 90, 200] }]} />,
  rtl: () => <div dir="rtl" className="w-full"><One /></div>,
}
`;export{e as default};
