const e=`import * as React from "react"
import { RulerIcon } from "lucide-react"

import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { NumberScrub } from "@/registry/base-nova/components/holdfast-ui/number-scrub"
import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
const yuan = { style: "currency", currency: "CNY" } as const
const dollars = { style: "currency", currency: "USD" } as const

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ step = 1, travel = 6, disabled = false }: { step?: number; travel?: number; disabled?: boolean }) {
  const t = useT(), zh = useLocale() === "zh"
  const [wide, setWide] = React.useState<number | null>(1280)
  const [high, setHigh] = React.useState<number | null>(720)
  const [zoom, setZoom] = React.useState<number | null>(1)
  const [price, setPrice] = React.useState<number | null>(zh ? 1280 : 180)
  const share = (n: number | null) => \`\${Math.min((n ?? 0) / 19.2, 100)}%\`
  return (
    <div className="grid w-full max-w-xl items-center gap-6 sm:grid-cols-[1.2fr_1fr]">
      <div className="relative grid aspect-video w-full place-items-center overflow-clip rounded-lg bg-secondary/60 ring-1 ring-foreground/6">
        <div className="rounded-sm bg-linear-to-br from-foreground/60 to-foreground shadow-lg" style={{ width: share(wide), height: \`\${Math.min((high ?? 0) / 10.8, 100)}%\`, scale: String((zoom ?? 1) * 0.92) }} />
      </div>
      <div className="flex flex-col gap-2">
        <NumberScrub label={t("Width", "宽度")} unit="px" min={80} max={1920} value={wide} onValueChange={setWide} {...{ step, travel, disabled }} />
        <NumberScrub label={t("Height", "高度")} unit="px" min={80} max={1080} value={high} onValueChange={setHigh} {...{ step, travel, disabled }} />
        <NumberScrub label={t("Zoom", "缩放")} min={0.1} max={2} step={0.01} format={{ style: "percent" }} value={zoom} onValueChange={setZoom} {...{ travel, disabled }} />
        <NumberScrub label={t("Price", "报价")} min={0} max={9999} step={0.5} format={zh ? yuan : dollars} value={price} onValueChange={setPrice} {...{ travel, disabled }} />
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full max-w-64 flex-col gap-2">
      <NumberScrub label={t("The longest name that anybody has ever given to a number", "有人给一个数字起过的最长最长最长的名字")} min={-1000000000} max={1000000000} defaultValue={-734512886} />
      <NumberScrub label="Donaudampfschifffahrtsgesellschaft" step={0.001} max={1} min={0} defaultValue={0.333} />
      <NumberScrub label={t("Budget", "预算")} step={0.01} min={0} format={t("en", "zh") === "zh" ? yuan : dollars} defaultValue={1234567.89} />
      <NumberScrub label={t("Limit", "上限")} unit={t("requests per minute", "次请求每分钟")} min={0} max={5000} defaultValue={5000} />
      <NumberScrub label={t("Views", "浏览")} format={{ notation: "compact" }} defaultValue={18400} step={100} />
      <NumberScrub label={t("Not now", "暂不可用")} defaultValue={40} disabled />
    </div>
  )
}

function Form() {
  const t = useT()
  const [amount, setAmount] = React.useState<number | null>(null)
  const [tried, setTried] = React.useState(false)
  return (
    <form className="flex w-full max-w-sm flex-col items-start gap-1" onSubmit={(event) => { event.preventDefault(); setTried(true) }}>
      <FormRow label={t("Refund amount", "退款金额")} hint={t("Up to $480.00", "最多 ¥480.00")} required error={tried && amount === null ? t("Fill in how much goes back.", "填一下要退多少。") : undefined}>
        {(control) => <NumberScrub {...control} name="amount" min={0} max={480} step={0.01} format={t("en", "zh") === "zh" ? yuan : dollars} placeholder="0.00" value={amount} onValueChange={setAmount} />}
      </FormRow>
      <FormRow label={t("Keep the parcel for", "包裹保留")}>{(control) => <NumberScrub {...control} icon={<RulerIcon aria-hidden />} min={1} max={30} unit={t("days", "天")} defaultValue={7} />}</FormRow>
      <button type="submit" className="sr-only">{t("Send", "提交")}</button>
    </form>
  )
}

/** Shows what has been taken and what has been saved. \`most\` is as far as the page goes along. */
function Watched({ start, most = Infinity, ...props }: { start: number; most?: number } & React.ComponentProps<typeof NumberScrub>) {
  const [value, setValue] = React.useState<number | null>(start)
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-64 flex-col gap-12">
      <NumberScrub {...props} value={value} onValueChange={(n) => { if (n === null || n <= most) setValue(n) }} onValueCommitted={(n) => setLog((l) => [...l, String(n)])} />
      <output data-testid="value">{String(value)}</output>
      <output data-testid="saved">{log.join(",")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <NumberScrub label="Seats" placeholder="–" min={1} max={500} />,
  form: () => <Form />,
  large: () => {
    const [total, setTotal] = React.useState<number | null>(980)
    return (
      <div className="flex w-full max-w-72 flex-col items-start gap-3">
        <NumberScrub label="Total" size="lg" min={0} max={99999} step={10} format={dollars} locale="en-US" className="max-w-72" value={total} onValueChange={setTotal} />
        <Button variant="outline" onClick={() => setTotal((n) => (n === 980 ? 12800 : 980))}>Change it from outside</Button>
      </div>
    )
  },
  one: () => <Watched label="Width" unit="px" min={0} max={5000} start={40} />,
  german: () => <Watched label="Preis" locale="de-DE" step={0.01} min={0} format={{ style: "currency", currency: "EUR" }} start={4} />,
  // The page takes nothing above 4.
  refused: () => <Watched label="Seats" min={0} max={20} start={3} most={4} />,
}
`;export{e as default};
