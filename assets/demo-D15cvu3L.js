const e=`import * as React from "react"

import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { TimeWheel, WheelPicker, type WheelColumn } from "@/registry/base-nova/components/holdfast-ui/wheel-picker"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
const numbers = (from: number, to: number, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => ({ value: String(from + i * step), label: String(from + i * step) }))

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ minuteStep = 5, hour12 = false, rows = "5", disabled = false }: { minuteStep?: number; hour12?: boolean; rows?: string; disabled?: boolean }) {
  const t = useT()
  const [time, setTime] = React.useState("07:30")
  const [cook, setCook] = React.useState<Record<string, string>>({ way: "steam", amount: "350" })
  const seen = Number(rows) as 3 | 5 | 7
  const columns: WheelColumn[] = [
    { id: "way", label: t("Way of cooking", "做法"), options: [["bake", "Bake", "烤"], ["steam", "Steam", "清蒸"], ["simmer", "Simmer", "小火炖"], ["fry", "Pan-fry", "香煎"], ["cold", "Serve cold", "凉拌"]].map(([value, en, zh]) => ({ value: value!, label: t(en!, zh!) })) },
    { id: "amount", label: t("Amount", "分量"), unit: "g", options: numbers(50, 1000, 50) },
  ]
  return (
    <div className="flex w-full flex-wrap gap-8">
      <TimeWheel label={t("Wake me at", "叫醒时间")} value={time} onValueChange={setTime} rows={seen} {...{ minuteStep, hour12, disabled }} />
      <WheelPicker label={t("Cooking", "烹饪")} columns={columns} value={cook} onValueChange={setCook} rows={seen} disabled={disabled} />
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full flex-wrap gap-8">
      <WheelPicker
        label={t("Shipment", "发货")}
        rows={7}
        columns={[
          { id: "where", label: t("Where to", "寄到哪里"), options: ["Donaudampfschifffahrtsgesellschaftskapitän", t("The longest name that anybody has ever given to one single warehouse", "有人给一个仓库起过的最长最长最长最长最长的名字"), "A"].map((label, i) => ({ value: String(i), label })) },
          { id: "count", label: t("How many", "多少"), options: numbers(1, 1000), unit: t("pcs", "件") },
        ]}
        defaultValue={{ where: "1", count: "1000" }}
      />
      <WheelPicker label={t("Only one", "只有一个")} rows={3} columns={[{ id: "one", label: t("Choice", "选项"), options: [{ value: "a", label: t("Nothing else", "没有别的") }] }]} />
      <TimeWheel label={t("Not now", "暂不可用")} defaultValue="23:59" hour12 disabled />
    </div>
  )
}

const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
/** A month and a day. Not every month has a 31st. */
function MonthAndDay() {
  const [date, setDate] = React.useState<Record<string, string>>({ month: "1", day: "31" })
  const [log, setLog] = React.useState<string[]>([])
  const write = (d: Record<string, string>) => \`\${d.month}-\${d.day}\`
  return (
    <div className="flex w-full flex-col gap-3">
      <WheelPicker label="Birthday" name="birthday" columns={[{ id: "month", label: "Month", options: numbers(1, 12) }, { id: "day", label: "Day", options: numbers(1, days[Number(date.month) - 1]!) }]} value={date} onValueChange={setDate} onValueCommitted={(d) => setLog((l) => [...l, write(d)])} />
      <output data-testid="value">{write(date)}</output>
      <output data-testid="saved">{log.join(",")}</output>
    </div>
  )
}

function Unset() {
  const [time, setTime] = React.useState("")
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full flex-col gap-3">
      <TimeWheel label="Alarm" value={time} onValueChange={setTime} onValueCommitted={(v) => setLog((l) => [...l, v])} />
      <output data-testid="value">{time}</output>
      <output data-testid="saved">{log.join(",")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  time: () => {
    const [time, setTime] = React.useState("07:30")
    const [log, setLog] = React.useState<string[]>([])
    return (
      <div className="flex w-full flex-col gap-3">
        <TimeWheel label="Alarm" value={time} onValueChange={setTime} onValueCommitted={(v) => setLog((l) => [...l, v])} />
        <output data-testid="value">{time}</output>
        <output data-testid="saved">{log.join(",")}</output>
      </div>
    )
  },
  half: () => {
    const [time, setTime] = React.useState("11:30")
    return (
      <div className="flex w-full flex-col gap-3">
        <TimeWheel label="Alarm" hour12 value={time} onValueChange={setTime} />
        <output data-testid="value">{time}</output>
      </div>
    )
  },
  // Takes nothing after 18:00.
  strict: () => {
    const [time, setTime] = React.useState("17:30")
    const [log, setLog] = React.useState<string[]>([])
    return (
      <div className="flex w-full flex-col gap-3">
        <TimeWheel label="Pick-up" value={time} onValueChange={(next) => { if (next < "18:00") setTime(next) }} onValueCommitted={(v) => setLog((l) => [...l, v])} />
        <output data-testid="value">{time}</output>
        <output data-testid="saved">{log.join(",")}</output>
      </div>
    )
  },
  date: () => <MonthAndDay />,
  unset: () => <Unset />,
  form: () => <FormRow label="Pick-up time" hint="The shop closes at six." error="Choose a time before 18:00." required>{(control) => <TimeWheel {...control} name="time" defaultValue="18:30" />}</FormRow>,
}
`;export{e as default};
