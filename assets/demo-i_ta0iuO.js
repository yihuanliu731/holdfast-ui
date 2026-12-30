const e=`import * as React from "react"

import { DiffReview, type DiffLine, type DiffResult, type DiffReviewProps } from "@/registry/base-nova/components/holdfast-ui/diff-review"
import { Button } from "@/registry/base-nova/ui/button"
import { Input } from "@/registry/base-nova/ui/input"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
type T = ReturnType<typeof useT>

const before = (t: T) => \`import { db } from "./db"
import { sendMail } from "./mail"

const DAY = 24 * 60 * 60 * 1000

/** \${t("Invoices that are not paid yet.", "还没付清的账单。")} */
export async function openInvoices() {
  return db.invoice.findMany({ where: { paidAt: null } })
}

export function daysLate(dueAt: Date, now = new Date()) {
  return Math.floor((now.getTime() - dueAt.getTime()) / DAY)
}

export function formatAmount(cents: number) {
  return "$" + (cents / 100).toFixed(2)
}

export function greeting(name: string) {
  return \\\`\${t("Hello \${name},", "\${name}，您好：")}\\\`
}

export async function remind() {
  const invoices = await openInvoices()
  for (const invoice of invoices) {
    if (daysLate(invoice.dueAt) > 0) {
      await sendMail(invoice.email, "Invoice overdue")
    }
  }
}

export async function markPaid(id: string) {
  // TODO: check the amount
  await db.invoice.update({ where: { id }, data: { paidAt: new Date() } })
}\`

const after = (t: T) => \`import { db } from "./db"
import { sendMail } from "./mail"
import { log } from "./log"

const DAY = 24 * 60 * 60 * 1000

/** \${t("Invoices that are not paid yet.", "还没付清的账单。")} */
export async function openInvoices() {
  return db.invoice.findMany({ where: { paidAt: null }, orderBy: { dueAt: "asc" } })
}

export function daysLate(dueAt: Date, now = new Date()) {
  return Math.floor((now.getTime() - dueAt.getTime()) / DAY)
}

export function formatAmount(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en", { style: "currency", currency }).format(cents / 100)
}

export function greeting(name: string) {
  return \\\`\${t("Hello \${name},", "\${name}，您好：")}\\\`
}

/** \${t("Three reminders at most, a week apart.", "最多提醒三次，每次隔一周。")} */
export function isDue(late: number) {
  return late > 0 && late % 7 === 1 && late < 21
}

export async function remind() {
  const invoices = await openInvoices()
  for (const invoice of invoices) {
    if (isDue(daysLate(invoice.dueAt))) {
      await sendMail(invoice.email, \\\`Invoice over \\\${formatAmount(invoice.total)} is overdue\\\`)
      log("reminded", invoice.id)
    }
  }
}

export async function markPaid(id: string) {
  await db.invoice.update({ where: { id }, data: { paidAt: new Date() } })
}\`

/** Strings and comments in a colour of their own. A real project would call its highlighter here. */
function colour(part: string, { text, from }: DiffLine) {
  const runs: React.ReactNode[] = []
  let at = 0
  for (const run of text.split(/(\\/\\*\\*.*\\*\\/|\\/\\/.*|"[^"]*"|\`[^\`]*\`|\\b(?:import|from|export|async|function|return|const|await|for|of|if|new)\\b)/)) {
    const shown = part.slice(Math.max(at - from, 0), Math.max(at + run.length - from, 0))
    if (shown) runs.push(<span key={at} className={/^["\`]/.test(run) ? "text-success" : /^\\/[/*]/.test(run) ? "italic" : /^[a-z]+$/.test(run) && runs.length % 2 ? "text-info" : undefined}>{shown}</span>)
    at += run.length
  }
  return runs
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ view = "unified", context = 3, colours = false, shortcuts = true }: { view?: string; context?: number; colours?: boolean; shortcuts?: boolean }) {
  const t = useT()
  return <DiffReview key={view} title="send-reminders.ts" before={before(t)} after={after(t)} defaultView={view as "unified"} {...{ context, shortcuts }} renderLine={colours ? colour : undefined} className="max-w-4xl" />
}

/** A thousand lines, sixty changes, one line without a single space in it. */
function Worst() {
  const t = useT()
  const rows = Array.from({ length: 1000 }, (_, i) => t(\`Line \${i + 1} of the agreement: both sides answer within \${(i % 9) + 2} days.\`, \`协议第 \${i + 1} 条：双方都要在 \${(i % 9) + 2} 天内答复。\`))
  const next = rows.flatMap((row, i) => (i % 17 !== 5 ? [row] : i % 3 === 0 ? [] : i % 3 === 1 ? [row.replace(/\\d+(?=\\D*$)/, "30")] : [row, "https://example.com/" + "a-very-long-address-without-any-space".repeat(6)]))
  const [said, setSaid] = React.useState("")
  return (
    <div className="flex w-full flex-col gap-3">
      <DiffReview
        title={\`\${"quarterly_agreement_final_".repeat(8)}v2.md\`}
        before={rows.join("\\n")}
        after={next.join("\\n")}
        // It says whether what comes out is what went in.
        onFinish={({ text, accepted }) => setSaid(text === (accepted ? next : rows).join("\\n") ? t("Exactly the new text.", "和新版本一字不差。") : t("Something else.", "和新版本不一样。"))}
      />
      <output data-testid="result" className="text-sm">{said}</output>
    </div>
  )
}

/** Writes down what it was told, for the tests. */
function Logged(props: Partial<DiffReviewProps>) {
  const [log, setLog] = React.useState<string[]>([])
  const [result, setResult] = React.useState<DiffResult>()
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <DiffReview
        title={<label className="flex items-center gap-2">menu.txt <Input data-testid="note" className="w-24" /></label>}
        before={"soup\\nbread\\nold fish\\nrice\\ntea\\nsalad\\nbeans\\npasta\\ncake\\ncoffee\\nmint\\nwater"}
        after={"soup\\nbread\\nfresh fish\\nrice\\ntea\\nsalad\\nbeans\\npasta\\ncoffee\\nmint\\nwater\\nlemonade"}
        onDecide={({ index }, decision) => setLog((all) => [...all, \`\${index}:\${decision ?? "open"}\`])}
        onFinish={setResult}
        {...props}
      />
      <output data-testid="log" className="text-sm">{log.join(" ")}</output>
      <output data-testid="result" className="text-sm whitespace-pre-wrap">{result && \`\${result.accepted}/\${result.rejected} \${result.text.replaceAll("\\n", ",")}\`}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <DiffReview className="max-w-xl" title="menu.txt" before="soup" after="soup" />,
  split: () => <Playground view="split" />,
  one: () => <Logged />,
  silent: () => <Logged shortcuts={false} />,
  /** A file that is indented with tabs, in a narrow place. */
  tabs: () => <DiffReview className="max-w-sm" title="main.go" before={"func main() {\\n\\tfor _, order := range orders {\\n\\t\\tsend(order.Customer, order.Total, time.Now())\\n\\t}\\n}"} after={"func main() {\\n\\tfor _, order := range orders {\\n\\t\\tsend(order.Customer, order.Total, clock.Now())\\n\\t}\\n}"} />,
  /** Taken hold of from outside, the way a page would that scrolls to it. */
  held: () => {
    const ref = React.useRef<HTMLElement>(null)
    const [said, setSaid] = React.useState("")
    return (
      <div className="flex w-full max-w-xl flex-col items-start gap-3">
        <Button onClick={() => ref.current?.querySelector<HTMLElement>("[role=region]")?.focus()}>Go to the review</Button>
        <Logged ref={ref} onFocus={() => setSaid((now) => \`\${now}focus \`)} onKeyDown={(event) => setSaid((now) => \`\${now}\${event.key} \`)} />
        <output data-testid="said" className="text-sm">{said}</output>
      </div>
    )
  },
}
`;export{e as default};
