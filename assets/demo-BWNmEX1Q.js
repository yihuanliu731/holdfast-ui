const e=`import * as React from "react"
import { ArchiveIcon, CheckCheckIcon, Columns3Icon, GanttChartIcon, InboxIcon, ListIcon, MessageCircleIcon } from "lucide-react"

import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { Segmented } from "@/registry/base-nova/components/holdfast-ui/segmented"
import { Roll } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const visits = {
  day: { total: "1,284", bars: [22, 14, 9, 12, 31, 58, 76, 84, 71, 66, 49, 33] },
  week: { total: "8,917", bars: [61, 68, 74, 70, 82, 45, 38, 64, 71, 79, 88, 52] },
  month: { total: "36,402", bars: [48, 52, 50, 57, 63, 60, 68, 72, 70, 78, 83, 90] },
  year: { total: "412,650", bars: [20, 26, 31, 30, 38, 45, 52, 58, 64, 71, 80, 92] },
}
type Range = keyof typeof visits

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ equal = false, iconOnly = false, size = "default", disabled = false }: { equal?: boolean; iconOnly?: boolean; size?: "sm" | "default"; disabled?: boolean }) {
  const t = useT()
  const [range, setRange] = React.useState<Range>("week")
  const now = visits[range]
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-xl bg-card p-4 shadow-sm ring-1 ring-foreground/8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">{t("Visits", "访问量")}</span>
            <span className="text-2xl font-semibold tabular-nums"><Roll text={now.total} /></span>
          </div>
          <Segmented
            label={t("Period", "时间范围")}
            value={range}
            onValueChange={setRange}
            options={[{ value: "day", label: t("Day", "日") }, { value: "week", label: t("Week", "周") }, { value: "month", label: t("Month", "月") }, { value: "year", label: t("Year", "年") }]}
            equal
            {...{ size, disabled }}
          />
        </div>
        <div aria-hidden className="flex h-20 items-end gap-1.5">
          {now.bars.map((bar, i) => <span key={i} className={\`flex-1 rounded-sm transition-[height,background-color] duration-400 ease-hf-spring motion-reduce:transition-none \${bar === Math.max(...now.bars) ? "bg-foreground/80" : "bg-foreground/12"}\`} style={{ height: \`\${bar}%\`, transitionDelay: \`\${i * 12}ms\` }} />)}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label={t("Conversations", "会话")}
          defaultValue="waiting"
          options={[
            { value: "all", label: t("All", "全部"), icon: <InboxIcon /> },
            { value: "waiting", label: t("Waiting", "待回复"), icon: <MessageCircleIcon />, count: 12 },
            { value: "done", label: t("Solved", "已解决"), icon: <CheckCheckIcon />, count: 128 },
          ]}
          {...{ equal, iconOnly, size, disabled }}
        />
        <Segmented
          label={t("View", "视图")}
          iconOnly
          options={[
            { value: "list", label: t("List", "列表"), icon: <ListIcon /> },
            { value: "board", label: t("Board", "看板"), icon: <Columns3Icon /> },
            { value: "timeline", label: t("Timeline", "时间线"), icon: <GanttChartIcon /> },
          ]}
          {...{ size, disabled }}
        />
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  const months = t("January February March April May June July August September October November December", "一月 二月 三月 四月 五月 六月 七月 八月 九月 十月 十一月 十二月").split(" ")
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Segmented label={t("Month", "月份")} defaultValue="8" options={months.map((label, i) => ({ value: String(i), label }))} />
      <Segmented
        label={t("Department", "部门")}
        defaultValue="b"
        options={[
          { value: "a", label: "Donaudampfschifffahrtsgesellschaftskapitän", count: 1284000 },
          { value: "b", label: t("The longest name that anybody has ever given to one single choice", "有人给一个选项起过的最长最长最长最长最长的名字") },
          { value: "c", label: t("No", "否"), count: 0 },
        ]}
      />
      <Segmented
        label={t("State", "状态")}
        className="w-full"
        equal
        defaultValue="open"
        options={[{ value: "open", label: t("Open", "进行中") }, { value: "paused", label: t("Paused", "已暂停"), disabled: true }, { value: "archived", label: t("Archived", "已归档"), icon: <ArchiveIcon /> }]}
      />
      <Segmented label={t("Not now", "暂不可用")} disabled options={[{ value: "a", label: t("Left", "左") }, { value: "b", label: t("Middle", "中") }, { value: "c", label: t("Right", "右") }]} />
      <Segmented label={t("Only one", "只有一项")} options={[{ value: "a", label: t("Everything", "全部") }]} />
    </div>
  )
}

const sizes = [{ value: "s", label: "Small" }, { value: "m", label: "Medium" }, { value: "l", label: "Large", disabled: true }, { value: "xl", label: "Extra large" }] as const

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  one: () => {
    const [log, setLog] = React.useState<string[]>([])
    const [sent, setSent] = React.useState("")
    return (
      <form className="flex w-full max-w-md flex-col items-start gap-3" onSubmit={(event) => { event.preventDefault(); setSent(new URLSearchParams([...new FormData(event.currentTarget)] as [string, string][]).toString()) }}>
        <Segmented label="Size" name="size" defaultValue="s" options={sizes} onValueChange={(v) => setLog((l) => [...l, v])} />
        <Segmented label="Nameless" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />
        <output data-testid="log">{log.join(",")}</output>
        <output data-testid="sent">{sent}</output>
      </form>
    )
  },
  form: () => <FormRow label="Paper size" hint="The printer has both." error="A3 is used up." required>{(control) => <Segmented {...control} name="paper" defaultValue="a3" options={[{ value: "a4", label: "A4" }, { value: "a3", label: "A3" }]} />}</FormRow>,
  many: () => (
    <div className="w-72 max-w-full">
      <Segmented label="Week" defaultValue="20" options={Array.from({ length: 30 }, (_, i) => ({ value: String(i), label: \`Week \${i + 1}\` }))} />
    </div>
  ),
}
`;export{e as default};
