import { Glide } from "@/registry/base-nova/lib/holdfast-ui/animate"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import * as React from "react"
import dates from "virtual:upstream-dates"
import { cn } from "cn"
import { registryAdd, REPO_URL, cliAdd, shadcnAdd, SITE_URL } from "../config"
import { BASE, href, useT } from "../lib/i18n"
import { layouts, parts, SHELVES, type ComponentData } from "../lib/registry"
import { tested } from "../lib/tested"
import { Code, Command, CopyButton } from "../parts/code"
import { Example } from "../parts/example"
import { Requirements } from "../parts/requires"
import { FileSheet } from "../parts/file"
import { Jump } from "../parts/docs"
import { card, Detail, link, More, Rich, Section } from "../parts/rich"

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
  const shelf = (group: string) => { const found = SHELVES.find((s) => s.group === group); return found && t(found.en, found.zh) }
  // Written by scripts/gen.mjs, the same file an AI reads.
  const markdown = `${BASE}${locale === "zh" ? "zh/" : ""}c/${meta.name}.md`
  /** Everything an AI has to be told, and nothing it could read for itself. */
  const about = `${SITE_URL}/${locale === "zh" ? "zh/" : ""}c/${meta.name}.md`
  const ask = t(
    `Add the "${meta.title.en}" component to this project.\n1. Read ${about} first: what it is for, its props and an example. Do not guess a prop.\n2. Install it with \`${cliAdd(meta.name)}\`. It never overwrites a file I already have.\n3. Use this project's own colours, words and data, not the ones from the example.\n4. If I have not said where it goes, ask me before you change a page.\n5. Run the project, look at it, and tell me where to see it.`,
    `把「${meta.title.zh}」这个组件加进这个项目。\n1. 先读 ${about}：它管什么、有哪些参数、怎么写。参数不要猜。\n2. 用 \`${cliAdd(meta.name)}\` 安装。它不会覆盖我已有的文件。\n3. 用这个项目自己的颜色、文字和数据，不要用示例里的。\n4. 我没说放在哪的话，先问我，再动页面。\n5. 跑起来看一眼，告诉我去哪里能看到。`,
  )
  const shelfOf = React.useRef<HTMLDivElement>(null)
  // The list is longer than the window: begin where this one stands.
  React.useEffect(() => { const box = shelfOf.current, at = box?.querySelector<HTMLElement>("[aria-current=page]"); if (box && at) box.scrollTop = at.offsetTop - box.clientHeight / 2 }, [meta.name])
  const stamps = meta.requires.flatMap((r) => dates[r] ?? []), oneDate = stamps.length === meta.requires.length && new Set(stamps).size === 1 ? stamps[0] : undefined
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-6">
      <nav aria-label={t("Components", "组件")} className="hidden lg:col-span-2 lg:block">
        <div ref={shelfOf} className="sticky top-24 isolate max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain [scrollbar-width:none]">
        <Glide to="[aria-current=page] [data-dot]" className="z-10 rounded-full bg-(--mark) ring-4 ring-background" />
        <span aria-hidden className="absolute top-4 bottom-4 left-1 w-px bg-border" />
        <ul className="flex flex-col">
          {(meta.group === "page" ? layouts : parts).map((c, i, list) => (
            <li key={c.name} className={cn(i > 0 && list[i - 1].group !== c.group && "mt-6")}>
              {c.group !== "page" && list[i - 1]?.group !== c.group && <p className="mb-1 pl-6 text-xs text-muted-foreground">{shelf(c.group)}</p>}
              <a href={href(locale, `components/${c.name}/`)} aria-current={c.name === meta.name ? "page" : undefined} className="relative flex items-center gap-4 rounded-md py-1.5 pr-2 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:font-medium aria-[current=page]:text-foreground">
                <span data-dot aria-hidden className="size-2.25 shrink-0 rounded-full" />
                {c.title[locale]}
              </a>
            </li>
          ))}
        </ul>
        </div>
      </nav>
      <article className="flex min-w-0 flex-col gap-16 lg:col-span-10 lg:gap-20">
        <Jump contents={[["install", t("Install", "安装")], ["when", t("When", "什么时候用")], ["props", t("Props", "参数")], ["source", t("Source", "源码")], ["more", t("More", "还有这些")]]} className="sticky top-14 z-20 -mx-4 -mt-4 -mb-12 bg-background px-4 py-2 sm:-mx-6 sm:px-6 lg:hidden" />
        <div className="flex flex-col gap-8">
          <header className="flex flex-col gap-3">
            {/* holdfast-ui-ignore H6: name of a chapter */}
            <h1 className="font-display text-4xl leading-tight text-balance sm:text-5xl">{meta.title[locale]}</h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground"><Rich>{meta.summary[locale]}</Rich></p>
            <CopyButton text={ask} label={t("Copy for my AI", "复制给 AI")} className="mt-1 h-9 self-start px-4" />
          </header>
          <Example data={data} />
        </div>
        <Section id="install" title={t("Install", "安装")}>
          <Requirements />
          <p className="text-sm">{t("With the official shadcn command. Register the address once, then add:", "用 shadcn 官方命令。地址登记一次，然后安装：")}</p>
          <Command label={t("Register and add with shadcn", "用 shadcn 登记并安装")}>{`${registryAdd}\n${shadcnAdd(meta.name)}`}</Command>
          <p className="text-sm">{t("Or with our command. It keeps a copy of the original for later updates, and never asks to overwrite a file you already have:", "或者用我们的命令。它会留一份原版给以后更新用，你已有的文件一律不碰，也不会停下来问要不要覆盖：")}</p>
          <Command label={t("Add with holdfast-ui", "用 holdfast-ui 安装")}>{cliAdd(meta.name)}</Command>
        </Section>
        <Section id="when" title={t("When to use it, and when not", "什么时候用")}>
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
        <Section id="source" title={t("Source", "源码")} intro={t("The whole file that lands in your project.", "装进你项目的就是这个文件，全文。")}>
          {source ? <Code code={source} label={`${meta.name} component.tsx`} /> : <p className="text-sm text-muted-foreground">{t("Not written yet.", "还没写。")}</p>}
        </Section>
        <Section id="more" title={t("More about it", "还有这些")}>
        <div className="flex flex-col">
        <Detail id="keyboard" title={t("Keyboard and motion", "按键和动效")}>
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
        </Detail>
        <Detail id="texts" title={t("Built-in texts", "自带的文字")}>
          <p className="text-sm"><Rich>{t("English and Chinese, English by default. Wrap the app once and every component follows. For another language, or to change one text, pass `labels`.", "自带英文和中文，默认英文。在应用最外层包一次，所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。")}</Rich></p>
          <Code code={LOCALE} label={t("Setting the language", "设置语言")} />
        </Detail>
        <Detail id="tested" title={t("What is tested, and what is not", "测过什么，没测什么")}>
          <p className="text-sm">{promises.length ? tested.yes[locale] : tested.pending[locale]}</p>
          <p className="text-sm">{tested.no[locale]}</p>
          {promises.length > 0 && (
            <details className="text-sm">
              <summary className="w-fit cursor-pointer rounded-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">{t(`The ${promises.length} things the tests hold it to`, `测试守着的 ${promises.length} 条行为（英文原文）`)}</summary>
              <ul className={`${list} mt-3`} lang="en">{promises.map((p) => <li key={p}>{p}</li>)}</ul>
            </details>
          )}
        </Detail>
        <Detail id="origin" title={t("Where it comes from", "来源")}>
          <ul className={list}>
            <li>
              {t("Built on these shadcn/ui parts, installed with it:", "基于这些 shadcn/ui 组件，会一起装上：")}{" "}
              {meta.requires.map((r, i) => (
                <span key={r}>
                  {i > 0 && t(", ", "、")}
                  <a className={link} href={`https://ui.shadcn.com/docs/components/base/${r}`}>{r}</a>
                  {dates[r] && !oneDate && <span className="text-muted-foreground"> {dates[r]}</span>}
                </span>
              ))}
              {stamps.length > 0 && <span className="text-muted-foreground"> {oneDate ? t(`(newest upstream version on record: ${oneDate})`, `（记录到的最新上游版本：${oneDate}）`) : t("(with the date of the newest upstream version on record)", "（后面是记录到的最新上游版本的日期）")}</span>}
            </li>
            {meta.uses.length > 0 && (
              <li>
                {t("Uses:", "用到了：")}{" "}
                {meta.uses.map((u, i) => <span key={u}>{i > 0 && ", "}<a className={link} href={href(locale, `components/${u}/`)}>{u}</a></span>)}
              </li>
            )}
            <li>{t("npm packages:", "npm 依赖：")} {meta.npm.join(", ")}</li>
                        {meta.credits.map((c) => <li key={c.url}><a className={link} href={c.url}>{c.name}</a>: <Rich>{c.note[locale]}</Rich></li>)}
          </ul>
          <More href={`${REPO_URL}/tree/v${meta.changelog[0]?.version}/registry/${meta.name}`}>{t("Folder in the repository", "仓库里的目录")}</More>
        </Detail>
        <Detail id="changelog" title={t("Changes", "更新记录")}>
          <ul className="flex flex-col gap-1.5 text-sm">
            {meta.changelog.map((c) => <li key={c.version} className="flex flex-wrap gap-x-3"><span className="font-medium tabular-nums">{c.version}</span><span className="text-muted-foreground tabular-nums">{c.date}</span><span><Rich>{c.note[locale]}</Rich></span></li>)}
          </ul>
        </Detail>
        </div>
        </Section>
        <div className="flex flex-col gap-4 rounded-2xl bg-(--foam) p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div><p className="font-medium">{t("Hand this page to your AI", "把这一页交给你的 AI")}</p><p className="text-sm text-muted-foreground">{t("The same page as plain text, with every prop.", "同一页的文字版，参数都在里面。")}</p></div>
          <div className="flex flex-wrap gap-2"><CopyMarkdown url={markdown} /><FileSheet url={markdown} name={`${meta.name}.md`} about={meta.title[locale]} label={t("Read it here", "在这里看")} /></div>
        </div>
      </article>
    </div>
  )
}
