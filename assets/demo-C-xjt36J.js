const n=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { RangeHistogram } from "@/registry/base-nova/components/holdfast-ui/range-histogram"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** Second-hand lamps and chairs: most cost little, a few cost a lot. The same ones every time. */
const prices = Array.from({ length: 1240 }, (_, i) => {
  const q = ((i * 0.61803398875) % 1) * 0.98 + 0.01, z = Math.log(q / (1 - q)) / 1.7
  return Math.round(Math.min(i % 4 ? Math.exp(5.35 + z * 0.42) : Math.exp(6.35 + z * 0.16), 990))
})
/** Flights, in minutes: the direct ones, and those with one stop. */
const minutes = Array.from({ length: 412 }, (_, i) => {
  const q = ((i * 0.61803398875) % 1) * 0.98 + 0.01, z = Math.log(q / (1 - q)) / 1.7
  return Math.round(i % 5 < 2 ? 135 + z * 9 : Math.min(330 + z * 70, 590))
})

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ bars = 40, step = 10 }: { bars?: number; step?: number }) {
  const t = useT()
  return (
    <RangeHistogram
      className="max-w-md"
      label={t("Price", "价格")}
      values={prices}
      min={0}
      max={1000}
      defaultValue={[120, 480]}
      format={(n) => \`\${t("$", "¥")}\${n.toLocaleString("en")}\`}
      {...{ bars, step }}
    />
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="grid w-full items-start gap-6 md:grid-cols-2">
      <RangeHistogram label={t("The price of one night, with breakfast, taxes and everything else that is added at the end", "一晚的价格，已经包含早餐、税费和最后才会加上去的其他所有费用")} values={prices.map((n) => n * 1234)} step={1000} defaultValue={[1000000, 1100000]} bars={60} format={(n) => \`$\${n.toLocaleString("en")}.00\`} />
      <RangeHistogram label={t("Travel time", "路上的时间")} values={minutes} min={90} max={600} step={5} bars={51} defaultValue={[90, 160]} format={(n) => t(\`\${Math.floor(n / 60)} h \${n % 60} min\`, \`\${Math.floor(n / 60)} 小时 \${n % 60} 分\`)} labels={{ items: (n) => t(\`\${n} flights\`, \`\${n} 个航班\`) }} />
      <RangeHistogram label={t("Both ends in one place", "两头在同一个位置")} values={prices} max={1000} defaultValue={[300, 300]} />
      <RangeHistogram label={t("One item only", "只有一件")} values={[42]} min={0} max={100} />
    </div>
  )
}

const hundred = Array.from({ length: 100 }, (_, i) => i + 0.5)

/** The page has the last word: it takes nothing above 70, and moves the range itself as well. */
function Capped() {
  const [value, setValue] = React.useState<[number, number]>([20, 60])
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-110 flex-col gap-3">
      <Button size="sm" variant="outline" className="self-start pointer-coarse:min-h-11" onClick={() => setValue([33, 57])}>Set to 33–57</Button>
      <RangeHistogram label="Price" values={hundred} min={0} max={100} step={5} bars={20} value={value} onValueChange={([a, b]) => setValue([Math.min(a, 70), Math.min(b, 70)])} onValueCommitted={(v) => setLog((l) => [...l, v.join("-")])} />
      <output data-testid="value">{value.join("-")}</output>
      <output data-testid="saved">{log.join(",")}</output>
    </div>
  )
}

function Form() {
  const [sent, setSent] = React.useState("")
  const [wrong, setWrong] = React.useState(false)
  const [off, setOff] = React.useState(false)
  return (
    <form
      className="flex w-full max-w-110 flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setSent([...new FormData(event.currentTarget)].map(([key, value]) => \`\${key}=\${String(value)}\`).join("&") || "nothing")
      }}
    >
      <FormRow label="Price" required hint="Without shipping." error={wrong ? "Choose at least 50 wide." : undefined}>
        {(control) => <RangeHistogram {...control} name="price" values={hundred} min={0} max={100} bars={20} defaultValue={[20, 60]} disabled={off} />}
      </FormRow>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" variant="outline" className="pointer-coarse:min-h-11">Send</Button>
        <Button size="sm" variant="outline" className="pointer-coarse:min-h-11" onClick={() => setWrong((w) => !w)}>Complain</Button>
        <Button size="sm" variant="outline" className="pointer-coarse:min-h-11" onClick={() => setOff((o) => !o)}>Lock</Button>
      </div>
      <output data-testid="sent">{sent}</output>
    </form>
  )
}

function One() {
  const [value, setValue] = React.useState<[number, number]>([20, 60])
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-110 flex-col gap-3">
      <RangeHistogram label="Price" values={hundred} min={0} max={100} bars={20} value={value} onValueChange={setValue} onValueCommitted={(v) => setLog((l) => [...l, v.join("-")])} />
      <output data-testid="value">{value.join("-")}</output>
      <output data-testid="saved">{log.join(",")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => {
    const t = useT()
    return <RangeHistogram className="max-w-md" label={t("Price", "价格")} values={[]} min={0} max={1000} format={(n) => \`\${t("$", "¥")}\${n.toLocaleString("en")}\`} />
  },
  one: () => <One />,
  capped: () => <Capped />,
  form: () => <Form />,
  rtl: () => <div dir="rtl" className="w-full"><One /></div>,
}
`;export{n as default};
