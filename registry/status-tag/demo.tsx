import * as React from "react"

import { StatusTag, type StatusTagProps, type StatusTone } from "@/registry/base-nova/components/holdfast-ui/status-tag"

const words: Record<StatusTone, string> = { success: "Paid", warning: "Due soon", danger: "Overdue", info: "New", progress: "Sending", neutral: "Draft" }
const all = Object.keys(words) as StatusTone[]

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ tone = "success", trend, text, ...props }: { text?: string } & Omit<StatusTagProps, "trend"> & { trend?: StatusTagProps["trend"] | "none" }) {
  return <StatusTag {...props} tone={tone} trend={trend === "none" ? undefined : trend}>{text ?? words[tone]}</StatusTag>
}

const Tags = () => (
  <div className="flex flex-wrap items-center gap-2">
    {all.map((tone) => <StatusTag key={tone} tone={tone}>{words[tone]}</StatusTag>)}
  </div>
)

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => (
    <div className="flex w-full flex-col gap-3">
      <Tags />
      <div className="rounded-xl border bg-card p-4"><Tags /></div>
      <div className="flex flex-wrap items-center gap-2">
        <StatusTag tone="success" trend="up">+12% revenue</StatusTag>
        <StatusTag tone="danger" trend="up">+8% errors</StatusTag>
        <StatusTag tone="success" trend="down">−30% latency</StatusTag>
        <StatusTag trend="down">−2 members</StatusTag>
      </div>
    </div>
  ),
  worst: () => (
    <div className="flex w-full flex-col items-start gap-2">
      <StatusTag tone="warning">Waiting for the second approver, who is out of the office until the end of next week</StatusTag>
      <StatusTag tone="danger" trend="down">Pneumonoultramicroscopicsilicovolcanoconiosispneumonoultramicroscopicsilicovolcanoconiosis</StatusTag>
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: 1000 }, (_, i) => <StatusTag key={i} tone={all[i % all.length]}>{i}</StatusTag>)}
      </div>
    </div>
  ),
}
