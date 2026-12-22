import { cliAdd, registryAdd, shadcnAdd } from "../config"
import type { Locale } from "./i18n"
import type { ComponentData } from "./registry"
import { tested } from "./tested"

/** One component as plain Markdown, for pasting into an AI or a note. */
export function toMarkdown({ meta, source, promises }: ComponentData, locale: Locale) {
  const t = (en: string, zh: string) => (locale === "zh" ? zh : en)
  const fence = (lang: string, code: string) => "```" + lang + "\n" + code.trimEnd() + "\n```"
  const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n")
  const cell = (text: string) => text.replace(/\|/g, "\\|")
  return [
    `# ${meta.title[locale]} (${meta.name})`,
    meta.summary[locale],
    `## ${t("Install", "安装")}`,
    t("Needs React 19, Tailwind CSS v4 and a base-* style of shadcn/ui.", "需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 base-* 样式。"),
    fence("bash", `${registryAdd}\n${shadcnAdd(meta.name)}`),
    t("Or:", "或者："),
    fence("bash", cliAdd(meta.name)),
    `## ${t("Usage", "用法")}`,
    fence("tsx", meta.usage),
    `## ${t("When to use", "什么时候用")}`,
    list(meta.whenToUse.map((x) => x[locale])),
    `## ${t("When not to use", "什么时候别用")}`,
    list(meta.whenNotToUse.map((x) => x[locale])),
    `## ${t("Props", "参数")}`,
    ...meta.props.flatMap((group) => [
      `### ${group.of}`,
      [`| ${t("Name", "名字")} | ${t("Type", "类型")} | ${t("Default", "默认值")} | ${t("What it does", "作用")} |`, "| --- | --- | --- | --- |",
        ...group.items.map((p) => `| \`${p.name}\` | \`${cell(p.type)}\` | ${p.default ? `\`${cell(p.default)}\`` : ""} | ${cell(p.description[locale])} |`)].join("\n"),
    ]),
    `## ${t("Keyboard", "按键")}`,
    list(meta.keyboard.map((k) => `\`${k.keys}\`: ${k.does[locale]}`)),
    `${t("With reduced motion:", "开启减少动画时：")} ${meta.reducedMotion[locale]}`,
    `## ${t("Tested", "测过什么")}`,
    promises.length ? tested.yes[locale] : tested.pending[locale],
    tested.no[locale],
    ...(source ? [`## ${t("Source", "源码")}`, fence("tsx", source)] : []),
  ].filter(Boolean).join("\n\n") + "\n"
}
