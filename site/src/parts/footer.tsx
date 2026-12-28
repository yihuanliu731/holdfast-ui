import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { REPO_URL, VERSION } from "../config"
import { BASE, href, useT } from "../lib/i18n"
import { Mark } from "./mark"

const link = "inline-flex min-h-8 items-center rounded-sm text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"

export function Footer() {
  const t = useT()
  const locale = useLocale()
  const groups: [string, [string, string][]][] = [
    [t("Use", "拿来用"), [[t("Components", "组件"), href(locale, "components/")], [t("Layouts", "版式"), href(locale, "layouts/")], [t("Theme", "主题"), href(locale, "theme/")]]],
    [t("For your AI", "给 AI 用"), [["Skill", href(locale, "skill/")], [t("Standard", "设计标准"), href(locale, "standard/")], ["llms.txt", `${BASE}llms.txt`]]],
    [t("Project", "项目"), [[t("How updates work", "怎么吃到更新"), href(locale, "updates/")], [t("Changes", "更新记录"), `${REPO_URL}/releases`], ["GitHub", REPO_URL]]],
  ]
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-x-16 gap-y-10 px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex max-w-full min-w-0 flex-col items-start gap-4">
          <a href={href(locale)} className="flex items-center gap-2.5 rounded-lg text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"><Mark className="size-8" />Holdfast</a>
          <p className="max-w-64 text-sm text-pretty text-muted-foreground">{t("Open source, MIT. Built on shadcn/ui and Base UI.", "开源，MIT 许可。基于 shadcn/ui 和 Base UI。")}</p>
          <p className="text-sm text-muted-foreground tabular-nums">v{VERSION}</p>
        </div>
        <nav aria-label={t("Footer", "页脚")} className="grid grow grid-cols-3 gap-x-6 sm:grow-0 sm:gap-x-16">
          {groups.map(([title, links]) => (
            <div key={title} className="flex flex-col items-start">
              <p className="mb-2 text-sm font-medium">{title}</p>
              {links.map(([name, to]) => <a key={name} href={to} className={link}>{name}</a>)}
            </div>
          ))}
        </nav>
      </div>
    </footer>
  )
}
