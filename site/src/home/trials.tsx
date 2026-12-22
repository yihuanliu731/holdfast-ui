import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import trials from "../../data/trials.json"
import { BASE, href, useT } from "../lib/i18n"
import { link, Section } from "../parts/rich"

const picture = "w-full rounded-lg border bg-card"

/** Three sites that existed before, each converted by one agent. */
export function OldSites({ more = false }: { more?: boolean }) {
  const t = useT()
  const locale = useLocale()
  return (
    <Section
      id="old-sites"
      title={t("Give your AI one standard, and a site becomes one site", "给 AI 一套标准，整站就是一个样")}
      intro={t("Three sites, one AI each, one sentence: “Bring this whole site to our design standard.” The sites were made for this test, to look the way old projects do.", "三个样例网站，照老项目的样子做的，各派一个 AI，要求是一句话：「用我们的设计标准把这个网站整站改一遍。」")}
    >
      <div className="grid gap-6 md:grid-cols-3 md:gap-3">
        {trials.sites.map((s) => (
          <div key={s.id} className="flex min-w-0 flex-col gap-2">
            <h3 className="text-sm font-medium md:min-h-10">{s.name[locale]}</h3>
            {(["before", "after"] as const).map((when) => (
              <figure key={when} className="flex flex-col gap-1">
                <img src={`${BASE}trials/${s.id}-${when}.webp`} width={960} height={400} loading="lazy" alt="" className={picture} />
                <figcaption className="text-xs text-muted-foreground tabular-nums">
                  {when === "before" ? t(`Before: ${s.before} places off the standard`, `改前：${s.before} 处不合标准`) : t(`After: ${s.after}`, `改后：${s.after} 处`)}
                </figcaption>
              </figure>
            ))}
            <p className="text-sm text-muted-foreground tabular-nums">{t(`${s.pages} pages. The site’s own ${s.tests} tests passed before and after, unchanged.`, `${s.pages} 页。网站自带的 ${s.tests} 条测试改前改后都通过，测试没动过。`)}</p>
          </div>
        ))}
      </div>
      {more && <p className="text-sm"><a className={link} href={href(locale, "skill/")}>{t("How to use the Skill, and all results", "Skill 怎么用，以及全部实测结果")}</a></p>}
    </Section>
  )
}

/** Eighteen agents, three requests, with and without. Every run is shown. */
export function Trial() {
  const t = useT()
  const locale = useLocale()
  const rows = [["with", t("With the Skill", "装了 Skill")], ["without", t("Without", "没装")]] as const
  return (
    <Section
      id="trial"
      title={t("New pages, with and without the Skill", "新页面，装和没装的对比")}
      intro={t(`Three requests, three agents each with the Skill and three without. ${trials.model}, ${trials.date}, in a small and tidy project. Every run is shown.`, `三句话，装了的三个 AI，没装的三个 AI。${trials.model}，${trials.date}，放在一个小而整齐的项目里。每一次都在这里。`)}
    >
      <div className="flex max-w-3xl flex-col gap-3 text-sm">
        <p>{t("On the basics there is no difference. In a project this small, a strong model handles a failed request without help.", "基本功没有差别。项目这么小，强模型不用帮忙也会处理失败。")}</p>
        <p>{t("The pages are another matter. Another AI (the same model, looking only at the pictures and not told which set was which) compared nine pages with nine. Its verdict: with the Skill they are “much more” consistent and “clearly” better, most of all on a phone. Without it, three of nine lose columns off the edge there, and one of the three pages for chasing payments loses its overdue marks. That is one AI’s opinion of pictures you can see below.", "页面本身就不一样了。另一个 AI（同样的模型，只看图，不知道哪组是哪组）比较了两组各 9 页，结论是：装了的那组一致得多，页面也明显更好，手机上尤其明显。没装的 9 页里有 3 页在手机上看不全，三个催款页里有一个连「逾期」的标记都没了。这只是一个 AI 看图的意见，图都在下面，你可以自己比。")}</p>
        <p className="text-muted-foreground">{t("What it held against the pages with the Skill: wording and small placements still differ, some toolbars wrap on a phone, and one page shows a name twice.", "它对装了的那组也有意见：文案和按钮的小位置仍有出入，手机上有的工具条会折行，有一页把名字显示了两遍。")}</p>
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b text-left text-muted-foreground"><tr><th scope="col" className="px-4 py-2 font-medium">{t("What a browser test saw", "浏览器测试看到的")}</th>{rows.map(([id, name]) => <th key={id} scope="col" className="px-4 py-2 text-right font-medium">{name}</th>)}</tr></thead>
          <tbody className="divide-y">
            {trials.metrics.map((m) => <tr key={m.name.en}><th scope="row" className="px-4 py-2 text-left font-normal">{m.name[locale]}</th>{[m.with, m.without].map(([a, b], i) => <td key={i} className="px-4 py-2 text-right whitespace-nowrap tabular-nums">{a} / {b}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
      {trials.requests.map((r) => (
        <div key={r.id} className="flex flex-col gap-2">
          <h3 className="text-sm">{t("“", "「")}{r[locale]}{t("”", "」")}</h3>
          {rows.map(([id, name]) => (
            <div key={id} className="flex flex-col gap-1">
              <p className="text-xs text-muted-foreground">{name}</p>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((n) => <img key={n} src={`${BASE}trials/${r.id}-${id}-${n}.webp`} width={960} height={400} loading="lazy" alt={`${name}, ${n} / 3`} className={picture} />)}
              </div>
            </div>
          ))}
          <div className="grid gap-3 sm:grid-cols-2">
            {rows.map(([id, name]) => (
              <div key={id} className="flex flex-col gap-1">
                <p className="text-xs text-muted-foreground">{name}{t(", on a phone", "，手机上")}</p>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((n) => <img key={n} src={`${BASE}trials/${r.id}-${id}-${n}-phone.webp`} width={312} height={720} loading="lazy" alt={`${name}, ${n} / 3`} className={picture} />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <p className="text-sm text-muted-foreground">{t("One round, one model. The agents imitated how Claude Code loads a Skill; no other tool was tried. The measuring tests were corrected once, for all eighteen alike, because they did not recognise some ways of saying that something failed.", "只跑了一轮，只用了一个模型。AI 是模拟 Claude Code 加载 Skill 的方式做的，别的工具没试过。量的测试修过一次，18 份用的是同一把尺：原来有几种「失败了」的说法它认不出来。")} <a className={link} href="https://github.com/yihuanliu731/holdfast-ui/tree/main/tests/trials">{t("Method and raw results", "做法和原始结果")}</a></p>
    </Section>
  )
}
