const n=`import * as React from "react"

import { ChangeLog, type Change } from "@/registry/base-nova/components/holdfast-ui/change-log"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const at = (time: string, day = 24) => \`2026-12-\${day}T\${time}:00Z\`

/** An agent putting up a new price. */
function useStart(): Change[] {
  const t = useT()
  const agent = t("Release agent", "发布助手"), ada = t("Mira", "小米")
  return [
    { id: "mail", at: at("14:12"), by: agent, where: t("Mail", "邮件"), what: t("Sent the price letter to 3,812 customers", "给 3,812 位客户发了调价邮件"), undo: "no", why: t("An email that has arrived cannot be called back", "邮件已经送到，收不回来了"), needs: ["price"] },
    { id: "page", at: at("14:09"), by: agent, where: t("Website", "官网"), what: t("Price on the pricing page", "定价页上的价格"), from: t("$29 per seat", "每人每月 ¥199"), to: t("$34 per seat", "每人每月 ¥229"), needs: ["price"] },
    { id: "deals", at: at("14:06"), by: agent, where: "CRM", what: t("Updated 212 renewals", "改了 212 笔续约"), from: t("$29 per seat", "每人每月 ¥199"), to: t("$34 per seat", "每人每月 ¥229"), needs: ["price"] },
    { id: "coupon", at: at("14:04"), by: agent, where: t("Billing", "账单"), what: t("Coupon for existing customers", "老客户优惠码"), to: "WINTER20" },
    { id: "price", at: at("14:02"), by: agent, where: t("Billing", "账单"), what: t("Price of the Team plan", "团队版价格"), from: t("$29 per month", "每月 ¥199"), to: t("$34 per month", "每月 ¥229") },
    { id: "banner", at: at("11:30"), by: ada, where: t("Website", "官网"), what: t("Removed the autumn banner", "撤下秋季横幅"), from: t("Autumn sale, 15% off", "秋季特惠，八五折") },
    { id: "owner", at: at("17:45", 23), by: ada, where: "CRM", what: t("Owner of Harbour Hotel", "海港旅店的负责人"), from: t("Unassigned", "未分配"), to: t("Mira", "小米"), undo: "done" },
  ]
}

function Log({ changes, wait = 250, fail, log = false, slow }: { changes?: Change[]; wait?: number; fail?: string; log?: boolean; slow?: boolean }) {
  const t = useT(), start = useStart()
  const [calls, setCalls] = React.useState<string[]>([])
  const failed = React.useRef(false)
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <ChangeLog
        timeZone="UTC"
        changes={changes ?? start}
        onUndo={async ([id]) => {
          setCalls((c) => [...c, id!])
          await new Promise((done) => setTimeout(done, slow ? 1500 : wait))
          // It fails once, so that trying again can be seen to work.
          if (id === fail && !failed.current) {
            failed.current = true
            throw new Error(t("The billing system did not answer.", "账单系统没有回应。"))
          }
        }}
      />
      {log && <output data-testid="log" className="wrap-anywhere">{calls.join(",")}</output>}
    </div>
  )
}

/** The live example on the component page. */
export function Playground() {
  return <Log />
}

function Worst() {
  const t = useT()
  const long = t("Put every product of the winter collection that has been out of stock for more than thirty days back on sale at the old price", "把冬季系列里缺货超过三十天的所有商品按原来的价格重新上架")
  const url = "https://example.com/assets/collections/winter/2026/banner-with-a-very-long-file-name"
  const cascade: Change[] = [
    ...Array.from({ length: 30 }, (_, i) => ({ id: \`c\${i}\`, at: at(\`13:\${String(59 - i).padStart(2, "0")}\`), by: "Bot", what: t(\`Row \${30 - i} of the price list\`, \`价目表第 \${30 - i} 行\`), from: "¥199", to: "¥229", needs: ["root"] })),
    { id: "root", at: at("13:00"), by: "Bot", where: "Donaudampfschifffahrtsgesellschaft", what: long, from: \`\${url}-old.png\`, to: \`\${url}-new.png\` },
  ]
  const many: Change[] = Array.from({ length: 300 }, (_, i) => ({ id: \`m\${i}\`, at: new Date(Date.UTC(2026, 11, 24, 12) - i * 37 * 60000), by: i % 2 ? "Mira" : "Bot", what: t(\`Stock of item \${1000 + i}\`, \`货号 \${1000 + i} 的库存\`), from: String(40 + (i % 9)), to: String(52 + (i % 7)) }))
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <Log changes={cascade} wait={0} />
      <ChangeLog timeZone="UTC" onUndo={() => {}} changes={[
        { id: "a", at: at("10:00"), by: "Bot", what: long, to: long, undo: "no", why: t("It has been printed and posted to every one of the branches, so there is nothing left to take back from here", "已经打印出来寄给了每一家分店，这里没有什么可以收回的了") },
        { id: "b", at: at("09:00"), what: t("Payment sent", "付款已发出"), from: "¥0", to: "¥12,800,000", undo: "no", why: t("Money that has left", "钱已经出账") },
      ]} />
      <Log changes={many} wait={0} />
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <ChangeLog className="max-w-xl" changes={[]} onUndo={() => {}} />,
  one: () => <Log log />,
  fail: () => <Log log fail="deals" />,
  slow: () => <Log log slow />,
  read: () => {
    const changes = useStart()
    return <ChangeLog className="max-w-xl" timeZone="UTC" changes={changes} />
  },
  rtl: () => <div dir="rtl" className="w-full max-w-xl"><Log log /></div>,
}
`;export{n as default};
