import * as React from "react"
import { TagInput } from "@/registry/base-nova/components/holdfast-ui/tag-input"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Words set into tags in place", "字在原地凝成标签"]

export default function TagInputScene() {
  const t = useT()
  const box = React.useRef<HTMLDivElement>(null)
  const start = [t("Checkout", "结账流程"), t("Winter release", "冬季版本")]
  const [tags, setTags] = React.useState(start)
  // The stage cannot be focused, so the letters are handed to the field, as a keyboard would.
  const write = (text: string) => {
    const field = box.current?.querySelector<HTMLInputElement>("[data-field]")
    if (!field) return
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, text)
    field.dispatchEvent(new Event("input", { bubbles: true }))
  }
  const enter = () => box.current?.querySelector("[data-field]")?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }))
  return (
    <Scene className="flex size-full items-center justify-center px-6" play={async (s) => {
      for (const word of [t("Accessibility", "无障碍"), t("Phone", "手机端")]) {
        await s.type("", word, write); await s.wait(350)
        enter(); await s.wait(1000)
      }
      write(t("Payments, Search, Speed, Docs,", "支付，搜索，速度，文档，")); await s.wait(1600)
      await s.type("", t("Phone", "手机端"), write); await s.wait(300)
      enter(); await s.wait(1300)
      await s.press("[data-tag]:nth-of-type(2) button:last-child"); await s.wait(900)
      await s.press("[data-tag]:nth-of-type(3) button:last-child"); await s.wait(1300)
      setTags(start); await s.wait(1300)
    }}>
      <div ref={box} className="flex min-h-32 w-full max-w-80 flex-col gap-2 [zoom:1.12] max-sm:[zoom:1]">
        <span className="font-medium">{t("Labels", "标签")}</span>
        {/* Without focus there is no caret, so the stage draws one where it would be. */}
        <TagInput value={tags} onValueChange={setTags} collapse={0} aria-label={t("Labels", "标签")} className="[&_[data-typed]]:after:visible [&_[data-typed]]:after:inline-block [&_[data-typed]]:after:h-4 [&_[data-typed]]:after:w-px [&_[data-typed]]:after:translate-y-1.5 [&_[data-typed]]:after:animate-hf-caret [&_[data-typed]]:after:bg-foreground [&_[data-typed]]:after:content-['']" />
      </div>
    </Scene>
  )
}
