import * as React from "react"
import { Segmented } from "@/registry/base-nova/components/holdfast-ui/segmented"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { BASE, href, useT } from "../lib/i18n"
import { layouts } from "../lib/registry"
import { Cover } from "../parts/cover"
import { More, Rich } from "../parts/rich"

/** One at a time: each is a whole application, and six of them at once is more than a page should fetch. */
export default function Layouts() {
  const t = useT()
  const locale = useLocale()
  const [name, setName] = React.useState(layouts[0]!.name)
  React.useEffect(() => {
    const asked = () => { const to = location.hash.slice(1); if (layouts.some((l) => l.name === to)) setName(to) }
    asked()
    addEventListener("hashchange", asked)
    return () => removeEventListener("hashchange", asked)
  }, [])
  const layout = layouts.find((l) => l.name === name)!
  const alone = `${BASE}${locale === "zh" ? "zh/" : ""}components/${name}/preview/`
  return (
    <div className="flex flex-col gap-10">
      <Cover title={t("Layouts", "版式")}>{t("Whole pages, installed like any component. Each comes with its loading, empty and failed states. All of them sit in one frame.", "整页的版式，像组件一样安装。加载、为空、失败都带着，共用一个外框。")}</Cover>
      <section aria-label={t("The layouts, live", "版式，都能操作")} className="flex min-w-0 flex-col gap-5">
        <Segmented
          label={t("Layout", "版式")}
          value={name}
          onValueChange={(to) => { setName(to); history.replaceState(null, "", `#${to}`) }}
          options={layouts.map((l) => ({ value: l.name, label: l.title[locale] }))}
          className="max-w-full self-start"
        />
        <p className="max-w-3xl text-base text-pretty text-muted-foreground"><Rich>{layout.summary[locale]}</Rich></p>
        <iframe key={name} src={alone} title={`${layout.title[locale]}: ${t("live example", "可以操作的例子")}`} className="h-[40rem] w-full rounded-2xl border bg-background shadow-sm lg:h-[50rem]" />
        <div className="flex flex-wrap gap-2">
          <More href={alone}>{t("Open it on its own", "单独打开")}</More>
          <More href={href(locale, `components/${name}/`)}>{t("Install, props and source", "安装、参数和源码")}</More>
        </div>
      </section>
    </div>
  )
}
