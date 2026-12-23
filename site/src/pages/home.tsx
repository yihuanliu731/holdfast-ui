import * as React from "react"
import { ArrowRightIcon } from "lucide-react"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { cn } from "cn"
import { buttonVariants } from "@/components/ui/button"
import { CLI, VERSION } from "../config"
import { Gallery } from "../home/gallery"
import { Kelp } from "../home/kelp"
import { Merge } from "../home/merge"
import { Swatches } from "../home/swatches"
import { OldSites } from "../home/trials"
import { Wall } from "../home/wall"
import { href, useT } from "../lib/i18n"
import { DEFAULT_ACCENT, useChosenAccent } from "../lib/theme"
import { CopyButton } from "../parts/code"

const section = "mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 sm:px-6"

function Heading({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      {/* holdfast-ui-ignore H6: headline of a landing page */}
      <h2 id={id} className="text-3xl font-medium tracking-tight sm:text-4xl">{title}</h2>
      <p className="text-base text-muted-foreground">{children}</p>
    </div>
  )
}

export default function Home() {
  const t = useT()
  const locale = useLocale()
  const accent = useChosenAccent()
  const command = `${CLI} init${accent === DEFAULT_ACCENT ? "" : ` --accent "${accent}"`}`
  return (
    <div className="flex flex-col gap-20 pb-24 sm:gap-24">
      <div className="relative">
        <Kelp className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] w-full [--kelp-far:color-mix(in_oklab,var(--kelp,var(--chart-2)),var(--background)_78%)] [--kelp-near:color-mix(in_oklab,var(--kelp,var(--chart-2)),var(--background)_58%)] [mask-image:linear-gradient(to_bottom,black_70%,transparent)]" />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 pt-20 pb-12 text-center sm:pt-24 sm:pb-16">
          <a href={href(locale, "updates/")} className="inline-flex items-center gap-2 rounded-full bg-card py-1 pr-3 pl-1 text-sm text-muted-foreground shadow-xs ring-1 ring-foreground/10 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground tabular-nums">{VERSION}</span>
            {t("Upstream moves on. Your edits stay.", "上游继续更新，你的改动留在原地")}
            <ArrowRightIcon aria-hidden className="size-3.5" />
          </a>
          {/* holdfast-ui-ignore H6: headline of a landing page */}
          <h1 className="text-4xl leading-[1.08] font-medium tracking-tight sm:text-6xl [:lang(zh)_&]:tracking-normal">{t("Components that finish the job", "把一件事办完的组件")}</h1>
          <p className="max-w-2xl text-base leading-relaxed text-balance text-muted-foreground sm:text-xl sm:leading-relaxed">
            {t("Twelve React components for the moments that go wrong: waiting, failing, deleting, approving. With a design standard your AI follows.", "12 个 React 组件，专管最容易出岔子的时刻。")}
            {locale === "zh" && <><br className="max-sm:hidden" />还有一套设计标准，AI 会照着做。</>}
          </p>
          <div className="flex w-full flex-wrap items-center justify-center gap-3">
            <a href={href(locale, "components/")} className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-5 text-base")}>{t("Browse components", "浏览组件")}</a>
            <div className="flex h-11 max-w-full min-w-0 items-center gap-2 rounded-full bg-card pr-1.5 pl-5 shadow-xs ring-1 ring-foreground/10">
              <code className="truncate font-mono text-sm">{command}</code>
              <CopyButton text={command} className="rounded-full border-transparent shadow-none" />
            </div>
          </div>
        </div>
        <div className="relative mx-auto max-w-[96rem] px-2 sm:px-4">
          <div className="max-h-[46rem] overflow-hidden rounded-2xl bg-muted p-3 [mask-image:linear-gradient(to_bottom,black_86%,transparent)] sm:p-5"><Wall /></div>
          <div className="pointer-events-none sticky bottom-6 z-10 -mt-20 flex justify-center max-sm:static max-sm:mt-0"><Swatches command={command} /></div>
        </div>
      </div>

      <section aria-labelledby="all" className={section}>
        <Heading id="all" title={t("Twelve parts every product needs", "每个产品都要用的 12 个组件")}>{t("Copy the source into your project and change anything. They sit on shadcn/ui and Base UI, so the rest of your app already matches.", "源码复制进你的项目，随便改。底下是 shadcn/ui 和 Base UI，跟你应用里别的部分本来就是一套。")}</Heading>
        <Gallery />
      </section>
      <div className={section}><Merge /></div>
      <div className={section}><OldSites more /></div>
    </div>
  )
}
