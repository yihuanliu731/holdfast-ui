import { CheckIcon, XIcon } from "lucide-react"
import { cn } from "cn"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { shadcnAdd, SITE_URL } from "../config"
import { BASE, href, useT, type Text } from "../lib/i18n"
import { components } from "../lib/registry"
import { Docs, line, rows } from "../parts/docs"
import { Specimens } from "../home/specimens"
import { CopyButton } from "../parts/code"
import { FileSheet } from "../parts/file"
import { link, Rich, Section } from "../parts/rich"
import { Cover } from "../parts/cover"
import { figures } from "../parts/figures"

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

/** Words are set in the face for words. */
const isCode = (text: string) => /[<{=]|^[\w./:-]+$/.test(text) && !/[\u4e00-\u9fff]/.test(text)

export default function Standard() {
  const t = useT()
  const locale = useLocale()
  const say = (sample: Sample) => (typeof sample === "string" ? sample : sample[locale])
  const { sections = [], needs = [] } = rules
  const kinds = { ours: t("our component", "用我们的组件"), shadcn: t("shadcn/ui part", "用 shadcn/ui 官方件"), rules: t("build it by these rules", "按规则自己写") }
  return (
    <Docs cover={<Cover title={t("Design standard", "设计标准")} actions={<>
        <CopyButton text={t(`Write all interface code by this standard: ${SITE_URL}/DESIGN.md`, `写界面时一律照这套标准：${SITE_URL}/DESIGN.md`)} label={t("Copy for my AI", "复制给 AI")} className="h-9 px-4" />
        <FileSheet url={`${BASE}DESIGN.md`} name="DESIGN.md" about={t("The whole standard in one file.", "整套标准，一个文件。")} label={t("Read it as one file", "看单文件版")} className="border-transparent" />
      </>}>
        {t("Colour, type, spacing, motion, states and wording, rule by rule. Each has a number. Those that can be counted are checked by a command, which reports them by it.", "颜色、字号、间距、动效、状态、文案，一条条写清楚。每条有编号。能数出来的由检查命令来查，报问题时给的就是编号。")}
      </Cover>} contents={[["look", t("At a glance", "一眼看完")], ...sections.map((s) => [s.id, s.title[locale]] as const), ...(needs.length ? [["needs", t("What to use for what", "什么需求用什么")] as const] : [])]}>
      <Section id="look" title={t("At a glance", "一眼看完")}><Specimens /></Section>
      {sections.map((section) => (
        <Section key={section.id} id={section.id} title={section.title[locale]}>
          <ol className="flex flex-col gap-px overflow-hidden rounded-2xl border bg-border">
            {section.rules.map((rule) => {
              const drawn = figures[rule.id]?.(t)
              const samples = [["good", drawn?.[0], rule.good, t("Like this", "这样"), CheckIcon], ["bad", drawn?.[1], rule.bad, t("Not like this", "别这样"), XIcon]] as const
              return (
                <li key={rule.id} className="grid gap-px lg:grid-cols-10">
                  <div className="flex flex-col gap-3 bg-card p-5 lg:col-span-4 lg:p-6">
                    <p className="flex items-center gap-2 text-xs text-muted-foreground"><span className="font-mono font-medium text-foreground">{rule.id}</span>{rule.checkable && t("checked by the command", "检查命令会查")}</p>
                    <p className="text-sm leading-6"><Rich>{rule.text[locale]}</Rich></p>
                  </div>
                  <dl className="grid gap-px sm:grid-cols-2 lg:col-span-6">
                    {samples.map(([kind, picture, sample, label, Icon]) => (
                      <div key={kind} className="flex min-w-0 flex-col bg-card">
                        <dt className={cn("order-2 flex items-center gap-1.5 border-t-2 px-4 py-2.5 text-xs font-medium", kind === "good" ? "border-(--good)" : "border-(--bad)")}><Icon aria-hidden className={cn("size-3.5 stroke-3", kind === "good" ? "text-(--good)" : "text-(--bad-ink)")} />{label}</dt>
                        {/* The picture is for the eyes. The words say the same to everybody else. */}
                        <dd className="grid min-h-44 flex-1 place-items-center overflow-hidden bg-(--foam) p-5">
                          {picture ? <><div aria-hidden inert className="max-w-full">{picture}</div>{sample && <span className="sr-only">{say(sample)}</span>}</> : sample && <span className={cn("max-w-full break-words whitespace-pre-wrap", isCode(say(sample)) ? "font-mono text-xs leading-5" : "text-sm text-pretty")}>{say(sample)}</span>}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </li>
              )
            })}
          </ol>
        </Section>
      ))}
      {needs.length > 0 && (
        <Section id="needs" title={t("What to use for what", "什么需求用什么")} intro={t("For everything a site commonly needs there is one answer, so an AI does not have to invent one.", "网站里常见的需求各有一个明确答案，AI 不用自己想。")}>
          <dl className={rows}>
            {needs.map(({ need, answer }) => (
              <div key={need.en} className={`${line} sm:grid-cols-10`}>
                <dt className="text-sm font-medium sm:col-span-4">{need[locale]}</dt>
                <dd className="flex min-w-0 flex-col gap-1.5 text-sm sm:col-span-6">
                  <span>
                    {kinds[answer.kind]}
                    {answer.name && <>{" "}{components.some((c) => c.name === answer.name) && answer.kind === "ours"
                      ? <a className={link} href={href(locale, `components/${answer.name}/`)}>{answer.name}</a>
                      : <code className="font-mono text-xs">{answer.name}</code>}</>}
                  </span>
                  {answer.note && <span className="text-muted-foreground"><Rich>{answer.note[locale]}</Rich></span>}
                  {install(answer) && <code className="font-mono text-xs break-words text-muted-foreground">{install(answer)}</code>}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
    </Docs>
  )
}
