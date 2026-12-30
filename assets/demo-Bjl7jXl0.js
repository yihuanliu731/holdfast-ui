const e=`import * as React from "react"

import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { StatusTag, type StatusTagProps, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const words: Record<"en" | "zh", Record<StatusTone, string>> = {
  en: { success: "Paid", warning: "Due soon", danger: "Overdue", info: "New", progress: "Sending", neutral: "Draft" },
  zh: { success: "已付款", warning: "即将到期", danger: "已逾期", info: "新建", progress: "发送中", neutral: "草稿" },
}
const all = Object.keys(words.en) as StatusTone[]

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ tone = "success", trend, text, ...props }: { text?: string } & Omit<StatusTagProps, "trend"> & { trend?: StatusTagProps["trend"] | "none" }) {
  const locale = useLocale()
  return <StatusTag {...props} tone={tone} trend={trend === "none" ? undefined : trend}>{text ?? words[locale][tone]}</StatusTag>
}

function Tags() {
  const locale = useLocale()
  return (
    <div className="flex flex-wrap items-center gap-2">
      {all.map((tone) => <StatusTag key={tone} tone={tone}>{words[locale][tone]}</StatusTag>)}
    </div>
  )
}

function Normal() {
  const t = useT()
  return (
    <div className="flex w-full flex-col gap-3">
      <Tags />
      <div className="rounded-xl border bg-card p-4"><Tags /></div>
      <div className="flex flex-wrap items-center gap-2">
        <StatusTag tone="success" trend="up">{t("+12% revenue", "收入 +12%")}</StatusTag>
        <StatusTag tone="danger" trend="up">{t("+8% errors", "错误 +8%")}</StatusTag>
        <StatusTag tone="success" trend="down">{t("−30% latency", "延迟 −30%")}</StatusTag>
        <StatusTag trend="down">{t("−2 members", "成员 −2")}</StatusTag>
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full flex-col items-start gap-2">
      <StatusTag tone="warning">{t("Waiting for the second approver, who is out of the office until the end of next week", "正在等第二位审批人，对方外出，要到下周末才回来")}</StatusTag>
      <StatusTag tone="danger" trend="down">{t("Pneumonoultramicroscopicsilicovolcanoconiosispneumonoultramicroscopicsilicovolcanoconiosis", "状态文字写得一行放不下".repeat(8))}</StatusTag>
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: 1000 }, (_, i) => <StatusTag key={i} tone={all[i % all.length]}>{i}</StatusTag>)}
      </div>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Normal />,
  worst: () => <Worst />,
}
`;export{e as default};
