const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { DateRange, DateRangeCalendar, type DateRangeValue } from "@/registry/base-nova/components/holdfast-ui/date-range"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

const today = "2026-12-24"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ mode = "range", weekStartsOn = "1", presets = true, disabled = false }: { mode?: "range" | "single"; weekStartsOn?: string; presets?: boolean; disabled?: boolean }) {
  const t = useT()
  const [value, setValue] = React.useState<DateRangeValue>({ from: "2026-12-08", to: "2026-12-24" })
  const shown = mode === "single" ? { from: value.to, to: value.to } : value
  const own = { mode, value: shown, onValueChange: setValue, today, weekStartsOn: Number(weekStartsOn) as 0 | 1, ...(!presets && { presets: [] }) }
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-5">
      <DateRange label={t("Orders from", "订单日期")} disabled={disabled} {...own} />
      <DateRangeCalendar {...own} />
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-5">
      {/* Two years, most days closed, and names longer than their column. */}
      <DateRange label={t("Closing dates of all accounts", "所有账户的结算日期")} defaultValue={{ from: "2024-09-28", to: "2027-11-29" }} today={today} />
      <DateRangeCalendar
        today={today}
        min="2026-11-09"
        max="2027-01-20"
        defaultValue={{ from: "2026-11-11", to: "2027-01-15" }}
        isDisabled={(day) => [0, 6].includes(new Date(\`\${day}T00:00:00Z\`).getUTCDay()) || day === "2026-12-25"}
        presets={[
          { label: t("From the first order until the last day of the season", "从第一笔订单到这一季的最后一天"), range: () => ({ from: "2026-11-11", to: "2027-01-15" }) },
          { label: "Donaudampfschifffahrt", range: () => ({ from: "2026-12-01", to: "2026-12-04" }) },
        ]}
      />
    </div>
  )
}

function One({ mode, months }: { mode?: "range" | "single"; months?: 1 | 2 }) {
  const [value, setValue] = React.useState<DateRangeValue | null>({ from: mode === "single" ? "2026-12-17" : "2026-12-08", to: "2026-12-17" })
  const [saved, setSaved] = React.useState<string[]>([])
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-3">
      <DateRangeCalendar {...{ mode, months, value, today }} isDisabled={(day) => day === "2026-12-22"} onValueChange={setValue} onValueCommitted={(v) => setSaved((l) => [...l, \`\${v.from}/\${v.to}\`])} />
      <output data-testid="value">{value ? \`\${value.from}/\${value.to}\` : ""}</output>
      <output data-testid="saved">{saved.join(" ")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => (
    <div className="flex w-full min-w-0 flex-col items-start gap-5">
      <DateRange today={today} />
      <DateRangeCalendar today={today} />
    </div>
  ),
  one: () => <One />,
  day: () => <One mode="single" months={1} />,
  /** One month at a time, so that both edges are near. */
  narrow: () => <One months={1} />,
  bar: () => <Bar first={{ from: "2026-12-08", to: "2026-12-17" }} />,
  /** Never more than a week, whatever is asked for. */
  settled: () => <Settled />,
  week: () => <Bar first={{ from: "2026-12-08", to: "2026-12-10" }} limit={6} />,
  /** What comes out of an empty field, out of a database, and out of a mistake. */
  odd: () => (
    <div className="flex w-full min-w-0 flex-col items-start gap-3">
      <DateRange label="Empty" value={{ from: "", to: "" }} today={today} min="" />
      <DateRange label="With a time" value={{ from: "2026-12-08T09:30:00.000Z", to: "2026-12-17T23:59:59+08:00" }} today={\`\${today}T08:00:00Z\`} />
      <DateRange label="Impossible" value={{ from: "2026-02-31", to: "soon" }} today={today} />
      <DateRangeCalendar label="In the page" value={{ from: "2026-12-08", to: "" }} today={today} />
    </div>
  ),
  form: () => <Booking />,
}

/** Listens for the end of it only. */
function Settled() {
  const [value, setValue] = React.useState<DateRangeValue>({ from: "2026-12-08", to: "2026-12-10" })
  return <><DateRange label="Stay" today="2026-12-24" value={value} onValueCommitted={setValue} /><p data-testid="saved">{value.from}/{value.to}</p></>
}

function Bar({ first, limit = 9999 }: { first: DateRangeValue; limit?: number }) {
  const [value, setValue] = React.useState(first)
  const [saved, setSaved] = React.useState<string[]>([])
  const last = (from: string) => new Date(Date.parse(from) + limit * 864e5).toISOString().slice(0, 10)
  return (
    <div className="flex flex-col items-start gap-3">
      <DateRange aria-label="Stay" value={value} today={today} min="2026-11-01" onValueChange={(next) => setValue(next.to > last(next.from) ? { from: next.from, to: last(next.from) } : next)} onValueCommitted={(v) => setSaved((l) => [...l, \`\${v.from}/\${v.to}\`])} />
      <output data-testid="value">{\`\${value.from}/\${value.to}\`}</output>
      <output data-testid="saved">{saved.join(" ")}</output>
    </div>
  )
}

function Booking() {
  const [value, setValue] = React.useState<DateRangeValue | null>(null)
  const [sent, setSent] = React.useState<string>()
  return (
    <form className="flex w-full max-w-sm flex-col gap-1" onSubmit={(event) => { event.preventDefault(); setSent(JSON.stringify([...new FormData(event.currentTarget)])) }}>
      <FormRow label="Travel dates" hint="Both days count." required error={sent && !value ? "Pick the first and the last day." : undefined}>
        {(control) => <DateRange {...control} name="travel" value={value} onValueChange={setValue} today={today} className="w-full" />}
      </FormRow>
      <FormRow label="Last year">{(control) => <DateRange {...control} name="last" defaultValue={{ from: "2025-12-01", to: "2025-12-05" }} disabled today={today} />}</FormRow>
      <Button type="submit" className="self-start">Book</Button>
      <output data-testid="sent">{sent}</output>
    </form>
  )
}
`;export{e as default};
