import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { CLI } from "../config"
import { Approval } from "../home/approval"
import { Danger } from "../home/danger"
import { Members } from "../home/members"
import { Merge } from "../home/merge"
import { OldSites } from "../home/trials"
import { href, useT } from "../lib/i18n"
import { Command } from "../parts/code"
import { Requirements } from "../parts/requires"
import { link } from "../parts/rich"

export default function Home() {
  const t = useT()
  const locale = useLocale()
  return (
    <div className="flex flex-col gap-8 sm:gap-12">
      <div className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-2xl leading-tight font-semibold sm:text-3xl">{t("React components that finish the job", "把一件事办完的 React 组件")}</h1>
        <p className="text-muted-foreground">
          {t("Twelve components on top of shadcn/ui, a design standard your AI follows, and updates that keep your edits.", "建在 shadcn/ui 上的 12 个组件，一套 AI 会照着做的设计标准，更新时不冲掉你的改动。")}
        </p>
        <Command label={t("Install command", "安装命令")}>{`${CLI} init`}</Command>
        <p className="text-sm">{t("Puts the Skill, the rules and the check into your project. It lists every change first and asks.", "把 Skill、规则和检查命令放进你的项目。先列清单，问过你才动手。")}</p>
        <Requirements />
        <p className="text-sm">
          <a className={link} href={href(locale, "components/")}>{t("See the components", "看全部组件")}</a>
          <span className="mx-2 text-muted-foreground">·</span>
          <a className={link} href={href(locale, "standard/")}>{t("Read the design standard", "看设计标准")}</a>
        </p>
      </div>
      <OldSites more />
      <section aria-labelledby="try" className="flex flex-col gap-4">
        <h2 id="try" className="text-xl font-semibold">{t("Components that finish the job", "把事办完的组件")}</h2>
        <div className="grid items-start gap-3 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-3"><Danger /><Approval /></div>
          <Members />
        </div>
      </section>
      <Merge />
    </div>
  )
}
