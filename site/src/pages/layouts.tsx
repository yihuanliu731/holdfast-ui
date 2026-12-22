import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { BASE, href, useT } from "../lib/i18n"
import { layouts } from "../lib/registry"
import { link, PageHeader, Rich, Section } from "../parts/rich"

export default function Layouts() {
  const t = useT()
  const locale = useLocale()
  return (
    <div className="flex flex-col gap-10">
      <PageHeader title={t("Page layouts", "页面版式")}>{t("Whole pages, installed like any component. Each comes with its loading, empty and failed states. All of them sit in one frame.", "整页的版式，像组件一样安装。加载、为空、失败都带着，共用一个外框。")}</PageHeader>
      {layouts.map((layout) => (
        <Section key={layout.name} id={layout.name} title={layout.title[locale]} intro={<Rich>{layout.summary[locale]}</Rich>}>
          <iframe loading="lazy" src={`${BASE}${locale === "zh" ? "zh/" : ""}components/${layout.name}/preview/`} title={`${layout.title[locale]}: ${t("live example", "可以操作的例子")}`} className="h-[36rem] w-full rounded-xl border bg-background" />
          <p className="text-sm"><a className={link} href={href(locale, `components/${layout.name}/`)}>{t(`Install, props and source of ${layout.name}`, `${layout.name} 的安装、参数和源码`)}</a></p>
        </Section>
      ))}
    </div>
  )
}
