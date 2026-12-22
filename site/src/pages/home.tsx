import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { cliAdd } from "../config"
import { Danger } from "../home/danger"
import { Members } from "../home/members"
import { Merge } from "../home/merge"
import { href, useT } from "../lib/i18n"
import { components } from "../lib/registry"
import { Command } from "../parts/code"
import { Requirements } from "../parts/requires"
import { link } from "../parts/rich"

export default function Home() {
  const t = useT()
  const locale = useLocale()
  // The command names a component that is really there.
  const first = components.find((c) => c.name === "confirm") ?? components[0]
  return (
    <div className="flex flex-col gap-8 sm:gap-12">
      <div className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-2xl leading-tight font-semibold sm:text-3xl">{t("React components that finish the job", "把一件事办完的 React 组件")}</h1>
        <p className="text-muted-foreground">
          {t("Confirming, loading, filtering, retrying. The code is copied into your project, and your edits survive updates.", "确认、加载、筛选、失败重试。代码装进你的项目归你改，以后更新，改动还在。")}
        </p>
        <Command label={t("Install command", "安装命令")}>{cliAdd(first.name)}</Command>
        <Requirements />
        <p className="hidden text-sm sm:block">
          <a className={link} href={href(locale, "components/")}>{t("See the components", "看全部组件")}</a>
          <span className="mx-2 text-muted-foreground">·</span>
          <a className={link} href={href(locale, "standard/")}>{t("Read the design standard", "看设计标准")}</a>
        </p>
      </div>
      <section aria-labelledby="try" className="flex flex-col gap-4">
        <h2 id="try" className="sr-only">{t("Try it", "动手试试")}</h2>
        <div className="grid items-start gap-3 md:grid-cols-2">
          <Danger />
          <Members />
        </div>
      </section>
      <Merge />
    </div>
  )
}
