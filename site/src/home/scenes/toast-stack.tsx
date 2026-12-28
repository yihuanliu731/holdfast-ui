import * as React from "react"
import { createToast, ToastStack } from "@/registry/base-nova/components/holdfast-ui/toast-stack"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Fans out when you look", "看的时候才展开"]

export default function ToastStackScene() {
  const t = useT()
  const [toast] = React.useState(createToast)
  const box = React.useRef<HTMLDivElement>(null)
  const words = React.useRef(t)
  const invite = React.useCallback(() => {
    const t = words.current
    toast({ id: "invite", figure: <span className="grid size-full place-items-center bg-info-vivid/14 text-base font-medium">{t("M", "南")}</span>, title: t("Mina joined the project", "沈南加入了项目"), description: t("She can edit from now on", "现在起可以编辑"), timeout: 0 })
  }, [toast])
  const tests = React.useCallback(() => {
    const t = words.current
    toast({ id: "tests", figure: <span className="grid grid-cols-5 gap-1">{Array.from({ length: 20 }, (_, i) => <span key={i} className="size-1 rounded-full bg-success-vivid" />)}</span>, title: t("Tests passed", "测试通过"), description: t("20 checks in 1 min 12 s", "20 项，用时 1 分 12 秒"), timeout: 0 })
  }, [toast])
  React.useEffect(() => { invite(); tests() }, [invite, tests])
  // From one toast to the next the pointer never leaves the stack, and the visitor's own mouse, somewhere else on the page, is no reason to fold it up either.
  const looking = React.useRef(false)
  React.useEffect(() => {
    const stay = (event: MouseEvent) => { if (looking.current && (event.isTrusted || event.type === "mouseout")) box.current?.querySelector("[data-slot=toast]")?.dispatchEvent(new MouseEvent("mousemove", { bubbles: true })) }
    window.addEventListener("mouseover", stay)
    window.addEventListener("mouseout", stay)
    return () => {
      window.removeEventListener("mouseover", stay)
      window.removeEventListener("mouseout", stay)
    }
  }, [])
  return (
    <Scene className="size-full" play={async (s) => {
      toast.loading({ id: "up", title: t("Uploading 4 photos", "正在上传 4 张照片"), progress: 0 })
      for (let part = 0.12; part < 1; part += 0.16) { await s.wait(220); toast.update("up", { progress: part }) }
      await s.wait(260)
      toast.success({ id: "up", title: t("4 photos uploaded", "已上传 4 张照片"), description: t("Now in Spring album. The six people in the project can see them there.", "已放进「春季画册」。项目里的 6 个人都能看到，也可以接着往里添。"), timeout: 0 })
      await s.wait(1300)
      toast({ id: "bin", title: t("Moved to the bin", "已移到回收站"), description: "invoice-11.pdf", action: { label: t("Undo", "撤销"), within: 7000, onClick: () => {} } })
      await s.wait(1100)
      looking.current = true
      await s.hover("[data-slot=toast]", { y: -12 }, 300)
      await s.wait(1300)
      await s.drag("[data-slot=toast]:nth-of-type(3)", { x: 155 }, 340)
      await s.wait(900)
      looking.current = false
      box.current?.querySelector("[data-slot=toast]")?.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }))
      await s.hover("[data-rest]", {}, 200)
      await s.wait(1200)
      toast.dismiss("up")
      invite(); tests()
      await s.wait(900)
    }}>
      <span data-rest className="absolute top-12 left-1/2 size-4" />
      <div ref={box} className="absolute inset-x-2 inset-y-8 isolate" />
      <ToastStack toast={toast} container={box} align="center" className="bottom-0" />
    </Scene>
  )
}
