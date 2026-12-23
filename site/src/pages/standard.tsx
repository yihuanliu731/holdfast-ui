import { CheckIcon, XIcon } from "lucide-react"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { shadcnAdd } from "../config"
import { BASE, href, useT, type Text } from "../lib/i18n"
import { components } from "../lib/registry"
import { Docs, line, rows } from "../parts/docs"
import { Specimens } from "../home/specimens"
import { link, PageHeader, Rich, Section } from "../parts/rich"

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
    <Docs contents={[["look", t("At a glance", "一眼看完")], ...sections.map((s) => [s.id, s.title[locale]] as const), ...(needs.length ? [["needs", t("What to use for what", "什么需求用什么")] as const] : [])]}>
      <PageHeader title={t("Design standard", "设计标准")}>
        {t("Colour, type, spacing, motion, states and wording, rule by rule. Each has a number, and the check command reports it.", "颜色、字号、间距、动效、状态、文案，一条条写清楚。每条有编号，检查命令报问题时给的就是它。")}
      </PageHeader>
      <Section id="look" title={t("At a glance", "一眼看完")}><Specimens /></Section>
      {sections.map((section) => (
        <Section key={section.id} id={section.id} title={section.title[locale]}>
          <ol className={rows}>
            {section.rules.map((rule) => (
              <li key={rule.id} className={`${line} sm:grid-cols-[2.5rem_minmax(0,1fr)]`}>
                <span className="font-mono text-xs leading-6 font-medium text-muted-foreground">{rule.id}</span>
                <div className="flex min-w-0 flex-col gap-3">
                  <p className="leading-6"><Rich>{rule.text[locale]}</Rich>{rule.checkable && <span className="ml-2 inline-block rounded-full bg-muted px-2 text-xs leading-5 whitespace-nowrap text-muted-foreground">{t("checked by audit", "audit 会查")}</span>}</p>
                  {(rule.good || rule.bad) && (
                    <dl className="grid gap-2 sm:grid-cols-2">
                      {([["good", rule.good, t("Do", "这样写"), CheckIcon, "bg-chart-2 text-background"], ["bad", rule.bad, t("Do not", "别这样"), XIcon, "bg-destructive/12 text-destructive"]] as const).map(([key, sample, label, Icon, colour]) =>
                        sample ? (
                          <div key={key} className="flex min-w-0 gap-2.5 rounded-lg bg-muted px-3 py-2.5">
                            <dt className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full ${colour}`}><Icon aria-hidden className="size-2.5 stroke-[3.5]" /><span className="sr-only">{label}</span></dt>
                            <dd className="min-w-0 font-mono text-xs leading-5 break-words whitespace-pre-wrap">{say(sample)}</dd>
                          </div>
                        ) : null,
                      )}
                    </dl>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      ))}
      {needs.length > 0 && (
        <Section id="needs" title={t("What to use for what", "什么需求用什么")} intro={t("For everything a site commonly needs there is one answer, so an AI does not have to invent one.", "网站里常见的需求各有一个明确答案，AI 不用自己发挥。")}>
          <dl className={rows}>
            {needs.map(({ need, answer }) => (
              <div key={need.en} className={`${line} sm:grid-cols-[14rem_minmax(0,1fr)]`}>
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
      <p className="text-sm"><a className={link} href={`${BASE}DESIGN.md`}>{t("The whole standard in one file, DESIGN.md", "整套标准的单文件版 DESIGN.md")}</a></p>
    </Docs>
  )
}
