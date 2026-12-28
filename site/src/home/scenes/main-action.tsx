import * as React from "react"
import { PlusIcon } from "lucide-react"
import { MainAction, mainActionSpace } from "@/registry/base-nova/components/holdfast-ui/main-action"
import { Button } from "@/registry/base-nova/ui/button"
import { Input } from "@/registry/base-nova/ui/input"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["The button grows into the form", "按钮自己长成表单"]

export default function MainActionScene() {
  const t = useT()
  const phone = React.useRef<HTMLDivElement>(null), list = React.useRef<HTMLDivElement>(null)
  const [who, setWho] = React.useState(""), [own, setOwn] = React.useState<string[]>([])
  const rows = [...own, t("Harbour Books", "海港书屋"), t("Corner Bakery", "街角面包房"), t("Studio North", "北窗工作室"), t("Pine Lane Clinic", "松巷诊所"), t("Tidal Swimming Club", "潮汐游泳馆"), t("Osmanthus Tea House", "桂花茶馆"), t("Old Town Tailor", "老城裁缝铺"), t("Lakeside Hostel", "湖边旅舍")]
  const scroll = async (wait: (ms: number) => Promise<void>, by: number) => {
    for (let i = 0; i < 24; i++) { list.current?.scrollBy(0, by / 24); await wait(16) }
  }
  return (
    <Scene className="flex size-full justify-center" play={async (s) => {
      await scroll(s.wait, 150); await s.wait(700)
      await scroll(s.wait, -150); await s.wait(700)
      await s.press("[data-slot=main-action]"); await s.wait(700)
      await s.type("", t("Lin's Flower Shop", "林记花店"), setWho); await s.wait(350)
      await s.press("[data-save]"); await s.wait(1700)
      setOwn([]); setWho(""); await s.wait(500)
    }}>
      {/* `contain-layout`: what is fixed to the screen is fixed to this one. */}
      <div ref={phone} className="absolute inset-y-4 w-72 overflow-clip rounded-2xl bg-card shadow-lg ring-1 ring-foreground/8 contain-layout">
        <div ref={list} className={`h-full overflow-y-auto px-4 pt-4 [scrollbar-width:none] ${mainActionSpace}`}>
          <p className="pb-2 text-xl font-semibold">{t("Orders", "订单")}</p>
          {rows.map((name, i) => <p key={name} className="flex h-11 items-center border-b border-foreground/6 last:border-0"><span className="flex-1 truncate">{name}</span><span className="text-xs text-muted-foreground tabular-nums">{2041 + own.length - i}</span></p>)}
        </div>
        <MainAction label={t("New order", "新建订单")} icon={<PlusIcon />} floatBelow={Infinity} container={phone}>
          {(close) => (
            <div className="flex flex-col gap-3">
              <span className="font-medium">{t("Customer", "客户")}</span>
              <Input aria-label={t("Customer", "客户")} value={who} onChange={(event) => setWho(event.target.value)} />
              <Button data-save className="self-end" onClick={() => { setOwn([who]); close() }}>{t("Create order", "建立订单")}</Button>
            </div>
          )}
        </MainAction>
      </div>
    </Scene>
  )
}
