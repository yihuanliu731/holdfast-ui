import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { shadcnAdd } from "../config"
import { useT } from "../lib/i18n"
import { layouts } from "../lib/registry"
import { Command } from "../parts/code"
import { card, PageHeader, Rich } from "../parts/rich"

export default function Layouts() {
  const t = useT()
  const locale = useLocale()
  const planned = [
    [t("List", "列表页"), t("Filters on top, results below, paging at the end.", "上面筛选，中间结果，末尾翻页。")],
    [t("Form", "表单页"), t("One column, errors next to their fields.", "单栏，报错写在字段旁边。")],
    [t("Settings", "设置页"), t("Groups of settings, each saved on its own.", "按组排列，每组单独保存。")],
    [t("Dashboard", "控制台"), t("The few things to look at first, then the details.", "先放最要看的几样，再放细节。")],
  ]
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={t("Page layouts", "页面版式")}>{t("Whole pages inside one application frame, installed like any component.", "整页的版式，共用一个应用外框，像组件一样安装。")}</PageHeader>
      {layouts.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {layouts.map((layout) => (
            <li key={layout.name} className={`${card} flex min-w-0 flex-col gap-3`}>
              <h2 className="text-base font-medium">{layout.title[locale]}</h2>
              {layout.summary && <p className="text-sm text-muted-foreground"><Rich>{layout.summary[locale]}</Rich></p>}
              <Command label={`${layout.title[locale]}: ${t("install", "安装")}`}>{shadcnAdd(layout.name)}</Command>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="text-sm">{t("None is in the repository yet. These four are planned:", "仓库里还没有。计划做这四种：")}</p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {planned.map(([name, does]) => (
              <li key={name} className="rounded-xl border border-dashed p-4">
                <h2 className="text-base font-medium">{name}</h2>
                <p className="text-sm text-muted-foreground">{does}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
