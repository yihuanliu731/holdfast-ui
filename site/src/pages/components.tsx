import { Gallery } from "../home/gallery"
import { useT } from "../lib/i18n"
import { parts } from "../lib/registry"
import { PageHeader, Section } from "../parts/rich"

export default function Components() {
  const t = useT()
  const groups = [
    ["finish", t("Finishing a task", "把事情办完")],
    ["agent", t("Agent screens", "Agent 界面")],
  ] as const
  return (
    <div className="flex flex-col gap-12">
      <PageHeader title={t("Components", "组件")}>{t("Each one handles the whole of a small job, including the ways it goes wrong.", "每个组件管好一件小事的全过程，出错的时候也算在内。")}</PageHeader>
      {groups.map(([group, title]) => <Section key={group} id={group} title={title}><Gallery names={parts.filter((c) => c.group === group).map((c) => c.name)} /></Section>)}
    </div>
  )
}
