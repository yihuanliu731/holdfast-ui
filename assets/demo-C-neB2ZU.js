const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { UsageMeter } from "@/registry/base-nova/components/holdfast-ui/usage-meter"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

function useParts(scale = 1) {
  const t = useT()
  const round = (n: number) => Math.round(n * scale * 10) / 10
  return [
    { key: "photos", label: t("Photos", "照片"), value: round(31.2) },
    { key: "videos", label: t("Videos", "视频"), value: round(24.6) },
    { key: "files", label: t("Documents", "文档"), value: round(11.4) },
    { key: "trash", label: t("Trash", "回收站"), value: round(5.2) },
  ]
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ look = "bar", used = 72, label }: { look?: "bar" | "cells"; used?: number; label?: string }) {
  const t = useT()
  return (
    <UsageMeter
      className="max-w-md"
      label={label ?? t("Storage", "存储空间")}
      limit={100}
      unit=" GB"
      parts={useParts(used / 72.4)}
      look={look}
      note={t("Trash empties on 1 January", "回收站 1 月 1 日清空")}
      action={<Button size="sm" variant={used > 85 ? "default" : "outline"}>{t("Get more", "扩容")}</Button>}
    />
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="grid w-full items-start gap-6 md:grid-cols-2">
      <UsageMeter
        label={t("Requests of all projects of the whole organisation in the current month", "整个组织的全部项目在本月里发出的所有请求")}
        limit={1000000000}
        unit={t(" requests", " 次请求")}
        parts={[["Donaudampfschifffahrtsgesellschaft", 712345678], [t("The project with the longest name that anybody has ever given to one", "名字起得最长最长最长最长的那一个项目"), 301234567], [t("Tests", "测试"), 1200], [t("Not used", "没用过"), 0], [t("Everything else", "其他"), 120000000]].map(([label, value], i) => ({ key: String(i), label: String(label), value: Number(value) }))}
        note={t("Starts again on 1 January 2027 at midnight, in the time zone of the organisation", "2027 年 1 月 1 日零点重新开始计算，以组织所在时区为准")}
        action={<Button size="sm">{t("Raise the limit", "提高上限")}</Button>}
      />
      <UsageMeter label={t("Seats", "席位")} limit={10} look="cells" parts={[{ key: "a", label: t("Members", "成员"), value: 9 }, { key: "b", label: t("Guests", "访客"), value: 4 }]} />
      <UsageMeter label={t("Exactly full", "刚好用完")} limit={10} parts={[{ key: "a", label: t("Members", "成员"), value: 10 }]} />
      <UsageMeter label={t("Almost full", "快用完了")} limit={100} unit=" GB" look="cells" parts={[{ key: "a", label: t("Photos", "照片"), value: 80 }, { key: "b", label: t("Notes", "笔记"), value: 0.1 }, { key: "c", label: t("Videos", "视频"), value: 12 }]} />
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => {
    const t = useT()
    return <UsageMeter className="max-w-md" label={t("Storage", "存储空间")} limit={100} unit=" GB" parts={useParts(0)} />
  },
  cells: () => <Playground look="cells" used={88} />,
  over: () => <Playground used={112} />,
  rtl: () => <div dir="rtl" className="flex w-full flex-col gap-5"><Playground /><Playground look="cells" label="Backup" /></div>,
  one: () => {
    const [photos, setPhotos] = React.useState(40)
    const [log, setLog] = React.useState<string[]>([])
    return (
      <div className="flex w-full max-w-md flex-col gap-3">
        <UsageMeter
          label="Storage"
          limit={100}
          unit=" GB"
          parts={[{ key: "photos", label: "Photos", value: photos }, { key: "videos", label: "Videos", value: 30 }]}
          onPartPress={(key) => setLog((l) => [...l, key])}
          action={<Button size="sm" onClick={() => setPhotos((n) => n + 20)}>Add 20 GB of photos</Button>}
        />
        <output data-testid="log">{log.join(",")}</output>
      </div>
    )
  },
}
`;export{e as default};
