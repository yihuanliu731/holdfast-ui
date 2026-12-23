import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import * as React from "react"
import dates from "virtual:upstream-dates"
import { registryAdd, REPO_URL, cliAdd, shadcnAdd } from "../config"
import { BASE, href, useT } from "../lib/i18n"
import { layouts, parts, type ComponentData } from "../lib/registry"
import { tested } from "../lib/tested"
import { Code, Command, CopyButton } from "../parts/code"
import { Example } from "../parts/example"
import { Requirements } from "../parts/requires"
import { card, link, PageHeader, Rich, Section } from "../parts/rich"

const LOCALE = `import { HoldfastLocale } from "@/lib/holdfast-ui/labels"

<HoldfastLocale locale="zh"><App /></HoldfastLocale>`

const list = "flex list-disc flex-col gap-1.5 pl-5 text-sm"

function CopyMarkdown({ url }: { url: string }) {
  const t = useT()
  const [text, setText] = React.useState("")
  // Fetched ahead of the press: a browser only lets a press itself write to the clipboard.
  React.useEffect(() => {
    // Leaving the page cancels the request, which is not worth a report.
    void fetch(url).then((r) => (r.ok ? r.text() : "")).then(setText, () => {})
  }, [url])
  return <CopyButton text={text} label={t("Copy as Markdown", "复制为 Markdown")} />
}

export default function Component({ data }: { data: ComponentData }) {
  const t = useT()
  const locale = useLocale()
  const { meta, source, promises } = data
  // Written by scripts/gen.mjs, the same file an AI reads.
  const markdown = `${BASE}${locale === "zh" ? "zh/" : ""}c/${meta.name}.md`
  return (
    <div className="grid gap-8 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12">
      <nav aria-label={t("Components", "组件")} className="hidden lg:block">
        <ul className="sticky top-22 flex flex-col gap-0.5">
          {(meta.group === "page" ? layouts : parts).map((c) => (
            <li key={c.name}>
              <a href={href(locale, `components/${c.name}/`)} aria-current={c.name === meta.name ? "page" : undefined} className="block rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground">
                {c.title[locale]}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <article className={`flex min-w-0 flex-col gap-12 ${meta.group === "page" ? "" : "max-w-4xl"}`}>
        <div className="flex flex-col gap-4">
          <PageHeader title={meta.title[locale]}><Rich>{meta.summary[locale]}</Rich></PageHeader>
          <Example data={data} />
        </div>
        <Section id="install" title={t("Install", "安装")}>
          <Requirements />
          <p className="text-sm">{t("With the official shadcn command. Register the address once, then add:", "用 shadcn 官方命令。地址登记一次，然后安装：")}</p>
          <Command label={t("Register and add with shadcn", "用 shadcn 登记并安装")}>{`${registryAdd}\n${shadcnAdd(meta.name)}`}</Command>
          <p className="text-sm">{t("Or with our command. It keeps a copy of the original for later updates, and never asks to overwrite a file you already have:", "或者用我们的命令。它会留一份原版给以后更新用，你已有的文件一律不碰，也不会停下来问要不要覆盖：")}</p>
          <Command label={t("Add with holdfast-ui", "用 holdfast-ui 安装")}>{cliAdd(meta.name)}</Command>
        </Section>
        <Section id="when" title={t("When to use it, and when not", "什么时候用，什么时候别用")}>
          <div className="grid gap-3 md:grid-cols-2">
            <div className={card}>
              <h3 className="mb-2 text-base font-medium">{t("Use it for", "适合")}</h3>
              <ul className={list}>{meta.whenToUse.map((x) => <li key={x.en}><Rich>{x[locale]}</Rich></li>)}</ul>
            </div>
            <div className={card}>
              <h3 className="mb-2 text-base font-medium">{t("Do not use it for", "别用在")}</h3>
              <ul className={list}>{meta.whenNotToUse.map((x) => <li key={x.en}><Rich>{x[locale]}</Rich></li>)}</ul>
            </div>
          </div>
        </Section>
        <Section id="props" title={t("Props", "参数")}>
          {meta.props.map((group) => (
            <div key={group.of} className="overflow-hidden rounded-2xl bg-card shadow-xs ring-1 ring-foreground/8">
              <h3 className="border-b bg-muted/60 px-5 py-2.5 font-mono text-sm font-medium">{group.of}</h3>
              <dl className="divide-y">
                {group.items.map((p) => (
                  <div key={p.name} className="grid gap-1 px-5 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                    <dt className="font-mono text-sm font-medium break-words">{p.name}</dt>
                    <dd className="flex min-w-0 flex-col gap-1 text-sm">
                      <code className="font-mono text-xs break-words text-info">{p.type}</code>
                      <span><Rich>{p.description[locale]}</Rich></span>
                      {p.default && <span className="text-muted-foreground">{t("Default", "默认")} <code className="font-mono text-xs">{p.default}</code></span>}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </Section>
        <Section id="texts" title={t("Built-in texts", "自带的文字")}>
          <p className="text-sm"><Rich>{t("English and Chinese, English by default. Wrap the app once and every component follows. For another language, or to change one text, pass `labels`.", "自带英文和中文，默认英文。在应用最外层包一次，所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。")}</Rich></p>
          <Code code={LOCALE} label={t("Setting the language", "设置语言")} />
        </Section>
        <Section id="keyboard" title={t("Keyboard and motion", "按键和动效")}>
          <dl className="divide-y overflow-hidden rounded-2xl bg-card shadow-xs ring-1 ring-foreground/8">
            {meta.keyboard.map((k) => (
              <div key={k.keys} className="grid gap-1 px-5 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                <dt><kbd className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-xs">{k.keys}</kbd></dt>
                <dd className="text-sm"><Rich>{k.does[locale]}</Rich></dd>
              </div>
            ))}
            <div className="grid gap-1 px-5 py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
              <dt className="text-sm font-medium">{t("Reduced motion", "减少动画时")}</dt>
              <dd className="text-sm"><Rich>{meta.reducedMotion[locale]}</Rich></dd>
            </div>
          </dl>
        </Section>
        <Section id="source" title={t("Source", "源码")} intro={t("The whole file that lands in your project.", "装进你项目的就是这个文件，全文。")}>
          {source ? <Code code={source} label={`${meta.name} component.tsx`} /> : <p className="text-sm text-muted-foreground">{t("Not written yet.", "还没写。")}</p>}
        </Section>
        <Section id="tested" title={t("What is tested, and what is not", "测过什么，没测什么")}>
          <p className="text-sm">{promises.length ? tested.yes[locale] : tested.pending[locale]}</p>
          <p className="text-sm">{tested.no[locale]}</p>
          {promises.length > 0 && (
            <>
              <h3 className="text-sm font-medium">{t("Behaviour the tests hold it to", "测试守着的行为（测试名原文）")}</h3>
              <ul className={list} lang="en">{promises.map((p) => <li key={p}>{p}</li>)}</ul>
            </>
          )}
        </Section>
        <Section id="origin" title={t("Where it comes from", "来源")}>
          <ul className={list}>
            <li>
              {t("Built on these shadcn/ui parts, installed with it:", "基于这些 shadcn/ui 组件，会一起装上：")}{" "}
              {meta.requires.map((r, i) => (
                <span key={r}>
                  {i > 0 && t(", ", "、")}
                  <a className={link} href={`https://ui.shadcn.com/docs/components/base/${r}`}>{r}</a>
                  {dates[r] && <span className="text-muted-foreground"> {t(`(newest upstream version on record: ${dates[r]})`, `（记录到的最新上游版本：${dates[r]}）`)}</span>}
                </span>
              ))}
            </li>
            {meta.uses.length > 0 && (
              <li>
                {t("Uses:", "用到了：")}{" "}
                {meta.uses.map((u, i) => <span key={u}>{i > 0 && ", "}<a className={link} href={href(locale, `components/${u}/`)}>{u}</a></span>)}
              </li>
            )}
            <li>{t("npm packages:", "npm 依赖：")} {meta.npm.join(", ")}</li>
            <li><a className={link} href={`${REPO_URL}/tree/v${meta.changelog[0]?.version}/registry/${meta.name}`}>{t("Folder in the repository", "仓库里的目录")}</a></li>
            {meta.credits.map((c) => <li key={c.url}><a className={link} href={c.url}>{c.name}</a>: <Rich>{c.note[locale]}</Rich></li>)}
          </ul>
        </Section>
        <Section id="changelog" title={t("Changes", "更新记录")}>
          <ul className="flex flex-col gap-1.5 text-sm">
            {meta.changelog.map((c) => <li key={c.version} className="flex flex-wrap gap-x-3"><span className="font-medium tabular-nums">{c.version}</span><span className="text-muted-foreground tabular-nums">{c.date}</span><span><Rich>{c.note[locale]}</Rich></span></li>)}
          </ul>
        </Section>
        <div className="flex flex-wrap items-center gap-3 border-t pt-6">
          <CopyMarkdown url={markdown} />
          <a className={link} href={markdown}>{meta.name}.md</a>
          <p className="text-sm text-muted-foreground">{t("This whole page as text, for your AI.", "整页的文字版，贴给你的 AI 用。")}</p>
        </div>
      </article>
    </div>
  )
}
