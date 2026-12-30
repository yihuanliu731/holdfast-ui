const e=`import * as React from "react"

import { SlideConfirm } from "@/registry/base-nova/components/holdfast-ui/slide-confirm"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "success", tone = "default", disabled = false }: { outcome?: "success" | "failure"; tone?: "default" | "danger"; disabled?: boolean }) {
  const t = useT()
  const lines = [[t("Two nights, 14 to 16 May", "两晚，5 月 14 日至 16 日"), "€228.00"], [t("Breakfast for two", "双人早餐"), "€36.00"], [t("City tax", "城市税"), "€4.50"]]
  return (
    <div className="w-full max-w-sm rounded-2xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-card">
      <div className="flex flex-col gap-3 rounded-xl bg-card p-4 shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/6">
        {lines.map(([name, price]) => <div key={name} className="flex justify-between gap-3 text-sm text-muted-foreground"><span>{name}</span><span className="tabular-nums">{price}</span></div>)}
        <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-foreground/12 pt-3"><span className="text-sm font-medium">{t("Total", "合计")}</span><span className="text-xl font-semibold tabular-nums">€268.50</span></div>
        <SlideConfirm
          successDuration={2400}
          labels={{ release: t("Let go to pay", "松手付款"), pending: t("Paying…", "正在付款…"), success: t("Paid €268.50", "已付 €268.50") }}
          action={async () => {
            await wait(1400)
            if (outcome === "failure") throw new Error(t("The bank said no. No money was taken, so you can slide again.", "银行没有通过，钱没有扣，可以再滑一次。"))
          }}
          {...{ tone, disabled }}
        >
          {t("Slide to pay €268.50", "滑动付款 €268.50")}
        </SlideConfirm>
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <SlideConfirm action={() => wait(600)} labels={{ success: t("Published to all 1,284 people who follow this project", "已发布给关注这个项目的全部 1,284 人") }}>
        {t("Slide to publish this to all 1,284 people who follow this extremely long project name", "滑动发布给关注这个名字长得不得了的项目的全部 1,284 个人，发出去就收不回来了")}
      </SlideConfirm>
      <SlideConfirm tone="danger">Donaudampfschifffahrtsgesellschaftskapitänsmütze</SlideConfirm>
      <div dir="rtl"><SlideConfirm labels={{ release: "اترك للدفع", pending: "جارٍ الدفع…", success: "تم الدفع" }} action={() => wait(600)}>اسحب للدفع</SlideConfirm></div>
      <SlideConfirm disabled>{t("Not now", "暂不可用")}</SlideConfirm>
    </div>
  )
}

function Counted({ outcome = "success", successDuration, rtl = false, delay = 400 }: { outcome?: "success" | "failure"; successDuration?: number; rtl?: boolean; delay?: number }) {
  const [runs, setRuns] = React.useState(0)
  return (
    <div dir={rtl ? "rtl" : "ltr"} className="flex w-full max-w-80 flex-col gap-3">
      <SlideConfirm successDuration={successDuration} action={async () => { setRuns((n) => n + 1); await wait(delay); if (outcome === "failure") throw new Error("The card was declined.") }}>Slide to pay</SlideConfirm>
      <output data-testid="runs">{runs}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  counted: () => <Counted />,
  failing: () => <Counted outcome="failure" />,
  quick: () => <Counted delay={30} />,
  rtl: () => <Counted rtl />,
}
`;export{e as default};
