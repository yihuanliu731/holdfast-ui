const e=`import * as React from "react"
import { UserMinusIcon, UserPlusIcon } from "lucide-react"

import { Button } from "@/registry/base-nova/ui/button"
import { AvatarStack, type Person } from "@/registry/base-nova/components/holdfast-ui/avatar-stack"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

function usePeople(): Person[] {
  const t = useT()
  return [
    { id: "ada", name: t("Ada Park", "林夏"), status: "online", note: t("Editing page 3", "正在改第 3 页") },
    { id: "chen", name: t("Chen Wei", "顾青林"), status: "busy", note: t("In a meeting until 15:00", "开会到 15:00") },
    { id: "bruno", name: t("Bruno Costa", "周远"), status: "online", note: t("Reading the comments", "正在看评论") },
    { id: "mina", name: t("Mina Holm", "沈南"), status: "away" },
    { id: "dana", name: t("Dana Okafor", "欧阳小满"), status: "offline", note: t("Last here yesterday", "昨天来过") },
    { id: "ravi", name: t("Ravi Nair", "陆一鸣"), status: "online" },
    { id: "lena", name: t("Lena Fuchs", "何苗"), status: "online" },
    { id: "tomas", name: t("Tomás Rivera", "宋知行") },
    { id: "yuki", name: t("Yuki Mori", "森由纪") },
    { id: "omar", name: t("Omar Haddad", "白川") },
  ]
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ max = 5, size = "lg", status = true }: { max?: number; size?: "sm" | "default" | "lg"; status?: boolean }) {
  const t = useT()
  const all = usePeople()
  const [ids, setIds] = React.useState(all.slice(0, 8).map((one) => one.id))
  const people = React.useMemo(() => ids.map((id) => all.find((one) => one.id === id)!).map((one) => (status ? one : { ...one, status: undefined })), [ids, status]) // eslint-disable-line react-hooks/exhaustive-deps
  const outside = all.filter((one) => !ids.includes(one.id))
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-10 rounded-xl bg-linear-to-br from-secondary to-card px-4 pt-16 pb-6 ring-1 ring-foreground/6 dark:from-card">
      <AvatarStack people={people} max={max} size={size} label={t("On this page", "正在看这一页")} />
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" disabled={!outside.length} focusableWhenDisabled onClick={() => outside[0] && setIds([outside[0].id, ...ids])}><UserPlusIcon />{t("Somebody joins", "有人加入")}</Button>
        <Button variant="outline" disabled={ids.length < 2} focusableWhenDisabled onClick={() => ids.length > 1 && setIds(ids.filter((_, i) => i !== Math.min(2, ids.length - 1)))}><UserMinusIcon />{t("Somebody leaves", "有人离开")}</Button>
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  const all = usePeople()
  const crowd = React.useMemo(() => Array.from({ length: 1000 }, (_, i): Person => ({ id: String(i), name: i ? \`\${t("Guest", "访客")} \${i}\` : "Donaudampfschifffahrtsgesellschaftskapitän Maximiliane von und zu Hohenstein", status: i % 3 ? "online" : "busy", note: i ? undefined : t("A note that goes on for longer than anybody would like to read in a list", "一条比谁都不想在名单里读到的还要长的备注，长到放不下") })), []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-col items-start gap-6">
      <AvatarStack people={crowd} label={t("Everybody", "所有人")} />
      <AvatarStack people={all} max={7} size="sm" />
      <AvatarStack people={[{ id: "x", name: "Ada Park", src: "/not-there.png", status: "online" }, { id: "q", name: "?" }, { id: "k", name: "이하늘" }]} size="lg" />
      <div className="rounded-lg bg-primary p-3"><AvatarStack people={all.slice(0, 6)} /></div>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  sizes: () => {
    const all = usePeople()
    return <div className="flex flex-col items-start gap-8 pt-8"><AvatarStack people={all} size="sm" /><AvatarStack people={all} /><AvatarStack people={all} size="lg" /></div>
  },
  one: () => {
    const [chosen, setChosen] = React.useState("")
    const all = usePeople()
    return <div className="flex flex-col items-start gap-8 pt-8"><AvatarStack people={all} size="lg" label="Watching" onPersonSelect={(person) => setChosen(person.name)} /><output data-testid="chosen">{chosen}</output></div>
  },
  rtl: () => {
    const all = usePeople()
    return <div dir="rtl" className="flex w-full flex-col items-start gap-8 pt-8"><AvatarStack people={all} size="lg" label="Watching" /><AvatarStack people={Array.from({ length: 40 }, (_, i) => ({ ...all[i % 10]!, id: String(i) }))} size="sm" /></div>
  },
}
`;export{e as default};
