import * as React from "react"
import { DiffReview } from "@/registry/base-nova/components/holdfast-ui/diff-review"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["Moves on after every decision", "定完一处自动滑到下一处"]

export default function DiffReviewScene() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  const before = t(
    `name: Corner Bakery
open: 08:00
close: 18:00
days: Mon to Sat
delivery: true
fee: 4.50
fax: 555 0134
rounds: 2
payments:
  - cash
  - card
note: Ring twice.`,
    `店名：街角面包房
开门：08:00
关门：18:00
营业：周一到周六
外送：有
配送费：8 元
传真：555 0134
每天送：2 趟
付款方式：
  - 现金
  - 刷卡
备注：按两下门铃`
  )
  const after = t(
    `name: Corner Bakery
open: 07:30
close: 18:00
days: Mon to Sat
delivery: true
fee: 4.50
rounds: 2
payments:
  - cash
  - card
  - phone
note: Ring twice.`,
    `店名：街角面包房
开门：07:30
关门：18:00
营业：周一到周六
外送：有
配送费：8 元
每天送：2 趟
付款方式：
  - 现金
  - 刷卡
  - 手机支付
备注：按两下门铃`
  )
  return (
    <Scene className="grid size-full place-items-center p-5" play={async (s) => {
      await s.wait(300)
      await s.press("footer button:nth-child(1)")
      await s.wait(1000)
      await s.press("footer button:nth-child(2)")
      await s.wait(1100)
      await s.press("footer button:nth-child(3)")
      await s.wait(1000)
      await s.press("footer button:nth-child(1)")
      await s.wait(1100)
      await s.press("footer button:nth-child(1)")
      await s.wait(1000)
      await s.press("footer button:nth-child(1)")
      await s.wait(1900)
      setRound((n) => n + 1)
      await s.wait(700)
    }}>
      <Round round={round}><DiffReview title={t("shop.yaml", "店铺资料.txt")} before={before} after={after} context={2} maxHeight={188} shortcuts={false} /></Round>
    </Scene>
  )
}
