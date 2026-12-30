const e=`import * as React from "react"

import { GhostText, type GhostTextProps } from "@/registry/base-nova/components/holdfast-ui/ghost-text"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** Stands in for a model: it knows how a few sentences end. */
function useSuggest(wait = 250): GhostTextProps["suggest"] {
  const t = useT()
  const lines = [
    t("Thanks for waiting. Your replacement left our warehouse this morning and should reach you by Friday.", "感谢您的耐心等待。换的新件今天早上已经从仓库发出，预计周五之前送到。"),
    t("I checked the order and the refund went through on Tuesday, so it will show on your card within three working days.", "我查了订单，退款周二已经处理完，三个工作日内会回到您的卡上。"),
    t("Could you send us a photo of the label on the underside? Then we can tell which batch it came from.", "能拍一张底部标签的照片发给我们吗？这样可以查到是哪一批货。"),
  ]
  return (text, { signal }) =>
    new Promise((done) => {
      const line = lines.find((one) => one.startsWith(text) && one !== text)
      const timer = setTimeout(() => done(line ? line.slice(text.length) : null), wait)
      signal.addEventListener("abort", () => clearTimeout(timer))
    })
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ delay = 350, rows = 3, disabled = false }: { delay?: number; rows?: number; disabled?: boolean }) {
  const t = useT()
  const suggest = useSuggest()
  const [text, setText] = React.useState("")
  return (
    <div className="w-full max-w-md">
      <FormRow label={t("Reply to the customer", "回复顾客")} hint={t("Start with “Thanks”, “I checked” or “Could you”, then rest.", "打「感谢」「我查了」或「能拍」，然后停一下。")}>
        {(control) => <GhostText {...control} value={text} onValueChange={setText} {...{ suggest, delay, rows, disabled }} />}
      </FormRow>
    </div>
  )
}

function Worst() {
  const t = useT()
  const suggest = useSuggest()
  const long = t("This is a paragraph that somebody has been writing for quite a while without a single line break, and it goes on until the box has to scroll. ", "这是一段有人写了很久、一次都没换行的话，一直写到框里要出现滚动条为止。")
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <GhostText label={t("A long one", "很长的一段")} defaultValue={long.repeat(6)} suggest={() => long} delay={50} maxRows={4} />
      <GhostText label={t("One word", "一个长词")} defaultValue="Donaudampfschifffahrtsgesellschaftskapitaensmuetze" suggest={() => "nbandbefestigungsschraubenzieherhalterung"} delay={50} rows={1} />
      <GhostText label={t("Search", "搜索")} rows={1} placeholder={t("Where is my order", "我的订单到哪了")} suggest={suggest} />
      <GhostText label={t("Closed", "已关闭")} disabled defaultValue={t("This ticket is closed.", "这张工单已经关闭。")} suggest={suggest} />
    </div>
  )
}

/** For the tests: what was asked for, what was given up, and answers that are held back. */
function Watched({ rows = 3, slow = false, fail = false }: { rows?: number; slow?: boolean; fail?: boolean }) {
  const [text, setText] = React.useState("")
  const [asked, setAsked] = React.useState<string[]>([])
  const [aborted, setAborted] = React.useState(0)
  const suggest: GhostTextProps["suggest"] = (now, { signal }) => {
    setAsked((all) => [...all, now])
    signal.addEventListener("abort", () => setAborted((n) => n + 1))
    if (fail) return Promise.reject(new Error("offline"))
    const full = "Thank you for waiting, your parcel is on its way."
    const answer = now === "Hi " ? "there, and welcome back." : full.startsWith(now) ? full.slice(now.length) : null
    // Deaf to the signal on purpose: a slow old answer has to be thrown away by the field.
    return slow ? new Promise((done) => setTimeout(() => done(answer), now === "Thank" ? 900 : 100)) : answer
  }
  return (
    <div className="flex w-full max-w-80 flex-col items-start gap-3">
      <GhostText label="Reply" value={text} onValueChange={setText} suggest={suggest} delay={100} rows={rows} />
      <Button variant="outline" className="pointer-coarse:min-h-11">Send</Button>
      <output data-testid="value">{text}</output>
      <output data-testid="asked">{asked.length}</output>
      <output data-testid="aborted">{aborted}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <Playground rows={1} />,
  watched: () => <Watched />,
  slow: () => <Watched slow />,
  fail: () => <Watched fail />,
  form: () => (
    <div className="w-full max-w-80">
      <FormRow label="Note to the driver" hint="Printed on the parcel." error="Keep it under 40 characters." required>{(control) => <GhostText {...control} name="note" rows={1} defaultValue="Please ring the bell twice and wait a moment" suggest={() => null} />}</FormRow>
    </div>
  ),
}
`;export{e as default};
