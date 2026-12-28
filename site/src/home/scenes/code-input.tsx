import * as React from "react"
import { CodeInput } from "@/registry/base-nova/components/holdfast-ui/code-input"
import { useT } from "../../lib/i18n"
import { Round, Scene } from "../scene"

export const blurb: [string, string] = ["A wrong code falls apart", "输错会散开摇摇头"]

export default function CodeInputScene() {
  const t = useT()
  const [round, setRound] = React.useState(0)
  const box = React.useRef<HTMLDivElement>(null)
  // The stage is inert, so nothing can really be typed. The field gets the same events as from a keyboard.
  const field = () => box.current?.querySelector("input")
  const enter = (text: string) => {
    const input = field()
    if (!input) return
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, text)
    input.dispatchEvent(new Event("input", { bubbles: true }))
  }
  return (
    <Scene className="flex size-full flex-col items-center justify-center px-8" play={async (s) => {
      await s.press("input")
      field()?.dispatchEvent(new FocusEvent("focusin", { bubbles: true }))
      await s.point("[data-aside]")
      await s.type("", "246819", enter)
      await s.wait(3000)
      await s.type("", "246813", enter)
      await s.wait(3600)
      setRound((n) => n + 1)
      await s.wait(700)
    }}>
      <span data-aside className="absolute right-8 bottom-10 size-2" />
      <Round round={round}>
        <div ref={box} className="flex w-full max-w-72 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-base font-semibold">{t("Check your phone", "看一下手机")}</span>
            <span className="text-muted-foreground">{t("The code is 246 813", "验证码是 246 813")}</span>
          </div>
          <div className="min-h-24">
            <CodeInput group={3} onComplete={async (code) => { await new Promise((done) => setTimeout(done, 1100)); return code === "246813" }} />
          </div>
        </div>
      </Round>
    </Scene>
  )
}
