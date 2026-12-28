import * as React from "react"
import { CalendarPlusIcon, FileTextIcon, FolderIcon, FolderInputIcon, LanguagesIcon, MoonIcon } from "lucide-react"
import { CommandPanel, type Command } from "@/registry/base-nova/components/holdfast-ui/command-menu"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["Two letters and you are there", "打两个字就到"]

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms))

export default function CommandMenuScene() {
  const t = useT()
  const box = React.useRef<HTMLDivElement>(null)
  // The stage cannot be focused, so the keys are sent to the field, as a keyboard would.
  const key = (name: string) => box.current?.querySelector("input")?.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }))
  const write = (text: string) => {
    const field = box.current?.querySelector("input")
    if (!field) return
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, text)
    field.dispatchEvent(new Event("input", { bubbles: true }))
  }
  const create = t("Create", "新建"), project = t("Project", "项目"), app = t("Settings", "设置")
  const commands: Command[] = [
    { id: "doc", label: t("New document", "新建文档"), icon: <FileTextIcon />, group: create, shortcut: "mod+n" },
    { id: "event", label: t("New event", "新建日程"), icon: <CalendarPlusIcon />, group: create },
    { id: "switch", label: t("Switch project…", "切换项目…"), icon: <FolderIcon />, group: project, page: {
      title: t("Switch project", "切换项目"), placeholder: t("Which one?", "找哪个？"),
      commands: [["Harbour site", "港湾官网"], ["Lighthouse app", "灯塔应用"], ["Tide tables", "潮汐表"], ["Ferry booking", "渡轮订票"]].map(([en, zh]) => ({ id: en!, label: t(en!, zh!), icon: <FolderIcon />, onSelect: () => pause(1100) })),
    } },
    { id: "move", label: t("Move to another project", "移到别的项目"), icon: <FolderInputIcon />, group: project },
    { id: "theme", label: t("Dark mode", "深色模式"), icon: <MoonIcon />, group: app, shortcut: "mod+shift+l" },
    { id: "language", label: t("Switch language", "切换语言"), icon: <LanguagesIcon />, group: app },
  ]
  return (
    <Scene className="flex size-full justify-center px-4 pt-6" play={async (s) => {
      for (const name of ["ArrowDown", "ArrowDown", "ArrowUp"]) { key(name); await s.wait(420) }
      await s.type("", t("switch", "切换"), write); await s.wait(900)
      key("Enter"); await s.wait(1300)
      await s.type("", t("tide", "潮"), write); await s.wait(700)
      key("Enter"); await s.wait(3400)
    }}>
      <div ref={box} className="w-full max-w-96 [--hf-height:24.5rem]"><CommandPanel commands={commands} className="shadow-xl" /></div>
    </Scene>
  )
}
