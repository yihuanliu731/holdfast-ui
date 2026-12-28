import * as React from "react"
import { AvatarStack, type Person } from "@/registry/base-nova/components/holdfast-ui/avatar-stack"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["The neighbours make room", "旁边的人会让出位置"]

const all: [string, string, string, Person["status"]][] = [["ada", "Ada Park", "林夏", "online"], ["chen", "Chen Wei", "顾青林", "busy"], ["bruno", "Bruno Costa", "周远", "online"], ["mina", "Mina Holm", "沈南", "away"], ["dana", "Dana Okafor", "欧阳小满", "online"], ["ravi", "Ravi Nair", "陆一鸣", "online"], ["lena", "Lena Fuchs", "何苗", undefined], ["omar", "Omar Haddad", "白川", undefined]]

export default function AvatarStackScene() {
  const t = useT()
  const [ids, setIds] = React.useState(["ada", "chen", "bruno", "mina", "dana", "lena", "omar"])
  const people = React.useMemo(() => ids.map((id) => all.find((one) => one[0] === id)!).map(([id, en, zh, status]): Person => ({ id, name: t(en, zh), status })), [ids]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Scene className="grid size-full place-items-center" play={async (s) => {
      await s.hover("[data-person=ada]", { x: 128 }, 2000); await s.wait(700)
      await s.hover("[data-person=ada]", { x: -88 }, 1300); await s.wait(900)
      await s.point("[data-rest]"); await s.wait(300)
      setIds(["ravi", "ada", "chen", "bruno", "mina", "dana", "lena", "omar"]); await s.wait(1300)
      setIds(["ravi", "ada", "bruno", "mina", "dana", "lena", "omar"]); await s.wait(1300)
      setIds(["ada", "chen", "bruno", "mina", "dana", "lena", "omar"]); await s.wait(1200)
    }}>
      <div className="pt-6">
        {/* Half as large again, so that the cuts can be seen. */}
        <div className="scale-150"><AvatarStack people={people} size="lg" label={t("On this page", "正在看这一页")} /></div>
      </div>
      <span data-rest className="absolute right-10 bottom-10 size-4" />
    </Scene>
  )
}
