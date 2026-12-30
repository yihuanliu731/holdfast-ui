const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { ActivityGrid, type ActivityDay, type ActivitySpan } from "@/registry/base-nova/components/holdfast-ui/activity-grid"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const TODAY = "2026-12-24"
/** A year of somebody's work, the same one every time: quiet weekends, two weeks off in August, and a push before each release. */
const year: ActivityDay[] = Array.from({ length: 371 }, (_, i) => {
  const time = Date.UTC(2026, 11, 24) - (370 - i) * 86400000, weekday = new Date(time).getUTCDay()
  const chance = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1, push = 9 * Math.exp(-((((i + 20) % 62) - 45) ** 2) / 60)
  const away = i > 222 && i < 238
  return { date: new Date(time).toISOString().slice(0, 10), count: away ? 0 : Math.max(0, Math.round((weekday % 6 ? 3 + chance * 5 + push : chance * 4 - 2) - (chance < 0.14 ? 9 : 0))) }
})

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ weeks = 53, weekStart = "1" }: { weeks?: number; weekStart?: string }) {
  const t = useT()
  return <ActivityGrid label={t("Merged changes", "合并的改动")} data={year} today={TODAY} weeks={weeks} weekStart={weekStart === "0" ? 0 : 1} />
}

const some = [{ date: "2026-12-14", count: 3 }, { date: "2026-12-16", count: 1 }, { date: "2026-12-22", count: 7 }]

function One() {
  const [value, setValue] = React.useState<ActivitySpan | null>(null)
  const [log, setLog] = React.useState<string[]>([])
  const [off, setOff] = React.useState(false)
  const write = (v: ActivitySpan | null) => v?.join(" to ") ?? "none"
  return (
    <div className="flex w-full flex-col gap-3">
      <ActivityGrid label="Runs" weekStart={1} data={some} today={TODAY} weeks={20} value={value} onValueChange={setValue} onValueCommitted={(v) => setLog((l) => [...l, write(v)])} disabled={off} />
      <output data-testid="value">{write(value)}</output>
      <output data-testid="saved">{log.join(", ")}</output>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" className="self-start pointer-coarse:min-h-11" onClick={() => setValue(null)}>Clear</Button>
        <Button size="sm" variant="outline" className="self-start pointer-coarse:min-h-11" onClick={() => setOff((o) => !o)}>Lock</Button>
      </div>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => {
    const t = useT()
    return (
      <div className="flex w-full flex-col gap-6">
        <ActivityGrid label={t("Everything that everybody in every team has changed, in every project they have access to", "所有团队的所有人在他们有权限的所有项目里做过的全部改动")} data={year.map((d, i) => ({ ...d, count: i === 100 ? 1284312 : d.count * 1371 }))} today={TODAY} defaultValue={["2026-01-05", "2026-11-28"]} />
        <ActivityGrid label={t("Twelve weeks", "十二周")} className="max-w-sm" data={year} today={TODAY} weeks={12} />
      </div>
    )
  },
  empty: () => {
    const t = useT()
    return <ActivityGrid label={t("Merged changes", "合并的改动")} data={[]} today={TODAY} />
  },
  one: () => <One />,
  rtl: () => <div dir="rtl" className="w-full"><One /></div>,
}
`;export{e as default};
