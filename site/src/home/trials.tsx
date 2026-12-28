import * as React from "react"
import { MoveHorizontalIcon } from "lucide-react"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import trials from "../../data/trials.json"
import { BASE, href, useT } from "../lib/i18n"
import { link, More, Section } from "../parts/rich"

const picture = "w-full rounded-lg border bg-card"

/** One picture on top of the other, and an edge to drag. */
function Compare({ before, after, label }: { before: string; after: string; label: string }) {
  const t = useT()
  const [at, setAt] = React.useState(46)
  const tag = "absolute bottom-3 rounded-full bg-popover/90 px-2.5 py-1 text-xs font-medium shadow-xs ring-1 ring-foreground/10"
  return (
    <div className="relative overflow-hidden rounded-xl bg-card shadow-lg ring-1 ring-foreground/10 select-none">
      <img src={after} width={1440} height={600} loading="lazy" alt="" className="block w-full" />
      <img src={before} width={1440} height={600} loading="lazy" alt="" className="absolute inset-0 h-full w-full" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }} />
      <span className={`${tag} left-3`}>{t("Before", "改前")}</span>
      <span className={`${tag} right-3`}>{t("After", "改后")}</span>
      {/* holdfast-ui-ignore H3: the whole picture is the slider, which no part offers */}
      <input type="range" min={0} max={100} value={at} onChange={(event) => setAt(Number(event.target.value))} aria-label={label} className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0" />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary peer-focus-visible:w-1" style={{ left: `${at}%` }}>
        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg"><MoveHorizontalIcon className="size-4" /></span>
      </span>
    </div>
  )
}

/** Three sites that existed before, each converted by one agent. */
export function OldSites({ more = false }: { more?: boolean }) {
  const t = useT()
  const locale = useLocale()
  const [id, setId] = React.useState(trials.sites[0].id)
  const site = trials.sites.find((s) => s.id === id)!
  return (
    <section aria-labelledby="old-sites" className="flex min-w-0 flex-col gap-10">
      <div className="flex max-w-2xl flex-col gap-3">
        {/* holdfast-ui-ignore H6: headline of a landing page */}
        <h2 id="old-sites" className="font-display text-3xl leading-tight">{t("Three sites, before and after", "三个网站，改前改后")}</h2>
        <p className="text-base text-balance text-muted-foreground">{t("“Bring this whole site to our design standard.” One AI with the Skill did the rest. The three sites were made for this test, to look the way old projects do.", "「用我们的设计标准把这个网站整站改一遍。」装了 Skill 的 AI 接着做完了。三个样例网站是为这次测试照老项目的样子做的。")}</p>
      </div>
      <div className="grid gap-6 rounded-2xl bg-(--foam) p-3 sm:p-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <fieldset className="flex flex-col gap-1">
          <legend className="sr-only">{t("Site", "网站")}</legend>
          {trials.sites.map((s) => (
            <label key={s.id} className="flex cursor-pointer flex-col gap-1 rounded-xl p-3 text-sm text-muted-foreground has-checked:bg-card has-checked:text-foreground has-checked:shadow-xs has-checked:ring-1 has-checked:ring-foreground/8 has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
              <input type="radio" name="old-site" autoComplete="off" className="sr-only" checked={s.id === id} onChange={() => setId(s.id)} />
              <span className="font-medium">{s.name[locale]}</span>
              <span className="tabular-nums">{t(`${s.before} places off the standard → ${s.after}`, `不合标准 ${s.before} 处 → ${s.after} 处`)}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{t(`${s.pages} pages, its own ${s.tests} tests still pass`, `${s.pages} 页，自带的 ${s.tests} 条测试照样通过`)}</span>
            </label>
          ))}
        </fieldset>
        <Compare key={site.id} before={`${BASE}trials/${site.id}-before.webp`} after={`${BASE}trials/${site.id}-after.webp`} label={t(`${site.name.en}: how much of the old one to show`, `${site.name.zh}：露出多少改前的样子`)} />
      </div>
      {more && <p><More href={href(locale, "skill/")}>{t("How to use the Skill, and all results", "Skill 怎么用，以及全部实测结果")}</More></p>}
    </section>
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
      intro={t(`Three requests, three agents each with the Skill and three without. ${trials.model}, ${trials.date}, in a small and tidy project. Every run is shown. This was version 0.1, and it has not been run again since: the look and many rules have changed.`, `三句话，装了的三个 AI，没装的三个 AI。${trials.model}，${trials.date}，放在一个小而整齐的项目里。每一次都在这里。当时是 0.1 版，之后外观和不少规则都改过，这组没有重跑。`)}
    >
      <div className="flex max-w-3xl flex-col gap-3 text-sm">
        <p>{t("On the basics there is no difference. In a project this small, a strong model handles a failed request without help.", "基本功没有差别。项目这么小，强模型不用帮忙也会处理失败。")}</p>
        <p>{t("The pages are another matter. Another AI (the same model, looking only at the pictures and not told which set was which) compared nine pages with nine. Its verdict: with the Skill they are “much more” consistent and “clearly” better, most of all on a phone. Without it, three of nine lose columns off the edge there, and one of the three pages for chasing payments loses its overdue marks. That is one AI’s opinion of pictures you can see below.", "页面本身就不一样了。另一个 AI（同样的模型，只看图，不知道哪组是哪组）比较了两组各 9 页，结论是：装了的那组一致得多，页面也明显更好，手机上尤其明显。没装的 9 页里有 3 页在手机上看不全，三个催款页里有一个连「逾期」的标记都没了。这只是一个 AI 看图的意见，图都在下面，你可以自己比。")}</p>
        <p className="text-muted-foreground">{t("What it held against the pages with the Skill: wording and small placements still differ, some toolbars wrap on a phone, and one page shows a name twice.", "它对装了的那组也有意见：文案和按钮的小位置仍有出入，手机上有的工具条会折行，有一页把名字显示了两遍。")}</p>
      </div>
      <div tabIndex={0} role="group" aria-label={t("Results", "结果表")} className="overflow-x-auto rounded-xl border bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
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
      <p className="text-sm text-muted-foreground">{t("One round, one model. The agents imitated how Claude Code loads a Skill; no other tool was tried. The tests that measure were corrected once, because they did not recognise some ways of saying that something failed. All eighteen were then measured again.", "只跑了一轮，只用了一个模型。AI 是模拟 Claude Code 加载 Skill 的方式做的，别的工具没试过。测量用的测试改过一次，因为有几种「失败了」的说法它认不出来；改完 18 份全部重新量过。")} <a className={link} href="https://github.com/yihuanliu731/holdfast-ui/tree/main/tests/trials">{t("Method and raw results", "做法和原始结果")}</a></p>
    </Section>
  )
}
