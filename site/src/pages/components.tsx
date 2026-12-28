import * as React from "react"
import { SearchField } from "@/registry/base-nova/components/holdfast-ui/search-field"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { Gallery } from "../home/gallery"
import { useT } from "../lib/i18n"
import { parts, SHELVES } from "../lib/registry"
import { Cover } from "../parts/cover"
import { Jump } from "../parts/docs"
import { Mark } from "../parts/mark"
import { Section } from "../parts/rich"

export default function Components() {
  const t = useT(), locale = useLocale()
  const [text, setText] = React.useState("")
  const all = parts.length, words = text.trim().toLowerCase().split(/\s+/).filter(Boolean)
  // What it is called, in both languages, and what it is for.
  const found = words.length ? parts.filter((c) => { const about = [c.name, c.title.en, c.title.zh, c.summary[locale], ...c.whenToUse.map((x) => x[locale])].join(" ").toLowerCase(); return words.every((word) => about.includes(word)) }) : null
  const shelves = SHELVES.map(({ group, en, zh }) => ({ group, title: t(en, zh), names: parts.filter((c) => c.group === group).map((c) => c.name) })).filter(({ names }) => names.length)
  return (
    <div className="flex flex-col gap-12">
      <Cover title={t("Components", "组件")} actions={<SearchField label={t("Search the components", "搜组件")} placeholder={t("A name, or what you need: table, delete, date", "名字，或者你要做的事：表格、删除、日期")} value={text} onValueChange={setText} collapse={false} className="w-full max-w-md" />}>
        {t(`${all} of them. Each handles the whole of a small job, down to how it feels under your hand and what happens when it goes wrong.`, `一共 ${all} 个。每个管好一件小事的全过程：手感怎么样，出错了怎么办，都算在内。`)}
      </Cover>
      {found ? (
        <Section id="found" title={found.length ? t(`${found.length} found`, `找到 ${found.length} 个`) : t("Nothing found", "没有找到")} intro={found.length ? undefined : t("Try a shorter word, or look through all of them.", "换个短一点的词，或者清空了从头看。")}>
          {found.length > 0 ? <Gallery names={found.map((c) => c.name)} /> : <Mark className="size-24" />}
        </Section>
      ) : (
        <>
          <Jump contents={shelves.map(({ group, title, names }) => [group, `${title} ${names.length}`] as const)} className="-mt-6" />
          {shelves.map(({ group, title, names }) => <Section key={group} id={group} title={title}><Gallery names={names} /></Section>)}
        </>
      )}
    </div>
  )
}
