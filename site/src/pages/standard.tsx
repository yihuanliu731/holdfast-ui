import { CheckIcon, XIcon } from "lucide-react"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { shadcnAdd } from "../config"
import { BASE, href, useT, type Text } from "../lib/i18n"
import { components } from "../lib/registry"
import { card, link, PageHeader, Rich, Section } from "../parts/rich"

type Sample = string | Text
interface Rules {
  sections?: { id: string; title: Text; rules: { id: string; text: Text; good?: Sample; bad?: Sample; checkable?: boolean }[] }[]
  needs?: { need: Text; answer: { kind: "ours" | "shadcn" | "rules"; name?: string; install?: string; note?: Text } }[]
}
// Absent until the standard is written, and the page says so.
const rules: Rules = Object.values(import.meta.glob<Rules>("../../../design/rules.json", { eager: true, import: "default" }))[0] ?? {}

function install({ kind, name, install }: NonNullable<Rules["needs"]>[number]["answer"]) {
  if (install) return install
  if (kind === "shadcn" && name) return `npx shadcn@latest add ${name}`
  // Only what is really in the registry gets a command.
  if (kind === "ours" && components.some((c) => c.name === name)) return shadcnAdd(name!)
}

export default function Standard() {
  const t = useT()
  const locale = useLocale()
  const say = (sample: Sample) => (typeof sample === "string" ? sample : sample[locale])
  const { sections = [], needs = [] } = rules
  const kinds = { ours: t("our component", "用我们的组件"), shadcn: t("shadcn/ui part", "用 shadcn/ui 官方件"), rules: t("build it by these rules", "按规则自己写") }
  return (
    <div className="flex max-w-3xl flex-col gap-10">
      <PageHeader title={t("Design standard", "设计标准")}>
        {t("Colour, type, spacing, motion, states and wording, written down rule by rule. Each rule has a number. The check command reports the number.", "颜色、字号、间距、动效、状态、文案，一条条写清楚，每条有编号。检查命令报问题时给的就是这个编号。")}
      </PageHeader>
      <p className="-mt-6 text-sm">
        <a className={link} href={`${BASE}DESIGN.md`}>{t("The same standard as one file, DESIGN.md", "整套标准的单文件版 DESIGN.md")}</a>
      </p>
      {!sections.length && <p className={`${card} text-sm`}>{t("The rules are being written. They will appear here.", "条文还在写，写好后出现在这里。")}</p>}
      {sections.length > 0 && (
        <nav aria-label={t("Sections", "本页章节")}>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {sections.map((s) => <li key={s.id}><a className={link} href={`#${s.id}`}>{s.title[locale]}</a></li>)}
            {needs.length > 0 && <li><a className={link} href="#needs">{t("What to use for what", "什么需求用什么")}</a></li>}
          </ul>
        </nav>
      )}
      {sections.map((section) => (
        <Section key={section.id} id={section.id} title={section.title[locale]}>
          <ol className="flex flex-col gap-3">
            {section.rules.map((rule) => (
              <li key={rule.id} className={`${card} flex flex-col gap-2`}>
                <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                  <span className="font-mono text-xs font-medium text-primary">{rule.id}</span>
                  {rule.checkable && <span className="rounded-full border px-2 text-xs text-muted-foreground">{t("checked by audit", "audit 会查")}</span>}
                </p>
                <p className="text-sm"><Rich>{rule.text[locale]}</Rich></p>
                {(rule.good || rule.bad) && (
                  <dl className="grid gap-2 sm:grid-cols-2">
                    {([["good", rule.good, t("Do", "这样写"), CheckIcon, "text-success"], ["bad", rule.bad, t("Do not", "别这样"), XIcon, "text-destructive"]] as const).map(([key, sample, label, Icon, colour]) =>
                      sample ? (
                        <div key={key} className="min-w-0 rounded-lg border bg-background p-3">
                          <dt className={`flex items-center gap-1.5 text-xs font-medium ${colour}`}><Icon aria-hidden className="size-4" />{label}</dt>
                          <dd className="mt-1 font-mono text-xs break-words whitespace-pre-wrap">{say(sample)}</dd>
                        </div>
                      ) : null,
                    )}
                  </dl>
                )}
              </li>
            ))}
          </ol>
        </Section>
      ))}
      {needs.length > 0 && (
        <Section id="needs" title={t("What to use for what", "什么需求用什么")} intro={t("For everything a site commonly needs there is one answer, so an AI does not have to invent one.", "网站里常见的需求各有一个明确答案，AI 不用自己发挥。")}>
          <dl className="divide-y rounded-xl border bg-card">
            {needs.map(({ need, answer }) => (
              <div key={need.en} className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
                <dt className="text-sm font-medium">{need[locale]}</dt>
                <dd className="flex min-w-0 flex-col gap-1 text-sm">
                  <span>
                    {kinds[answer.kind]}
                    {answer.name && <>{" "}{components.some((c) => c.name === answer.name) && answer.kind === "ours"
                      ? <a className={link} href={href(locale, `components/${answer.name}/`)}>{answer.name}</a>
                      : <code className="font-mono text-xs">{answer.name}</code>}</>}
                  </span>
                  {answer.note && <span className="text-muted-foreground"><Rich>{answer.note[locale]}</Rich></span>}
                  {install(answer) && <code className="font-mono text-xs break-words">{install(answer)}</code>}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
    </div>
  )
}
