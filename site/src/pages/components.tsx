import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { href, useT } from "../lib/i18n"
import { components } from "../lib/registry"
import { card, PageHeader, Rich, Section } from "../parts/rich"

export default function Components() {
  const t = useT()
  const locale = useLocale()
  const groups = [
    ["finish", t("Finishing a task", "把事情办完")],
    ["agent", t("Agent screens", "Agent 界面")],
  ] as const
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={t("Components", "组件")}>{t("Each one handles the whole of a small job, including the ways it goes wrong.", "每个组件管好一件小事的全过程，出错的时候也算在内。")}</PageHeader>
      {groups.map(([group, title]) => {
        const list = components.filter((c) => c.group === group)
        if (!list.length) return null
        return (
          <Section key={group} id={group} title={title}>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => (
                <li key={c.name} className={`${card} relative flex flex-col gap-2 hover:border-ring has-focus-visible:border-ring has-focus-visible:ring-2 has-focus-visible:ring-ring/50`}>
                  <h3 className="text-base font-medium">
                    {/* holdfast-ui-ignore H12: the whole card shows the focus ring */}
                    <a className="focus-visible:outline-none after:absolute after:inset-0" href={href(locale, `components/${c.name}/`)}>{c.title[locale]}</a>
                  </h3>
                  <p className="font-mono text-xs text-muted-foreground">{c.name}</p>
                  <p className="text-sm text-muted-foreground"><Rich>{c.summary[locale]}</Rich></p>
                </li>
              ))}
            </ul>
          </Section>
        )
      })}
    </div>
  )
}
