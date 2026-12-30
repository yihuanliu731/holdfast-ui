const t=`import * as React from "react"

import { ContextMeter, ContextPanel, type ContextPart } from "@/registry/base-nova/components/holdfast-ui/context-meter"
import { Input } from "@/registry/base-nova/ui/input"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const sum = (items: { tokens: number }[]) => items.reduce((a, b) => a + b.tokens, 0)

function useStart(): ContextPart[] {
  const t = useT()
  const files = [
    { id: "schema", label: "schema.sql", tokens: 9400 },
    { id: "billing", label: "billing.ts", tokens: 21300 },
    { id: "notes", label: "meeting-notes.md", tokens: 15400 },
  ]
  return [
    { id: "system", label: t("Instructions", "系统指令"), tokens: 4200, fixed: true },
    { id: "tools", label: t("Tools", "工具"), tokens: 12800, fixed: true },
    { id: "files", label: t("Files", "文件"), tokens: sum(files), items: files },
    { id: "talk", label: t("Conversation", "对话"), tokens: 61400, compacts: true, fixed: true },
    { id: "search", label: t("Search results", "搜索结果"), tokens: 18600 },
  ]
}

const without = (parts: ContextPart[], id: string) =>
  parts.flatMap((part) => {
    if (part.id === id) return []
    if (!part.items?.some((i) => i.id === id)) return [part]
    const items = part.items.filter((i) => i.id !== id)
    return [{ ...part, items, tokens: sum(items) }]
  })

/** A composer with the small tank beside it, which is where it lives. */
function Composer({ compactAt = 160000, used, wait = 700, fail = false, log = false }: { compactAt?: number; used?: number; wait?: number; fail?: boolean; log?: boolean }) {
  const t = useT(), start = useStart()
  const [parts, setParts] = React.useState(start)
  const [calls, setCalls] = React.useState<string[]>([])
  const scaled = used === undefined ? parts : parts.map((p) => (p.id === "talk" ? { ...p, tokens: Math.max(used * 2000 - sum(parts.filter((o) => o.id !== "talk")), 0) } : p))
  const later = () => new Promise<void>((done, no) => setTimeout(() => (fail ? no(new Error(t("The server did not answer.", "服务器没有回应。"))) : done()), wait))
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <div className="flex items-center gap-1 rounded-xl bg-card p-1.5 shadow-sm ring-1 ring-foreground/8">
        <Input aria-label={t("Message", "消息")} placeholder={t("Ask for a change", "说说要改什么")} className="border-0 bg-transparent bg-none shadow-none dark:bg-transparent" />
        <ContextMeter
          total={200000}
          parts={scaled}
          compactAt={compactAt}
          onRemove={async (id) => { setCalls((c) => [...c, id]); await later(); setParts((p) => without(p, id)) }}
          onCompact={async () => { setCalls((c) => [...c, "compact"]); await later(); setParts((p) => p.map((part) => (part.compacts ? { ...part, tokens: Math.round(part.tokens * 0.18) } : part))) }}
        />
      </div>
      {/* Always as high, so the composer does not move under a hand. */}
      {log && <output data-testid="log" className="block h-5">{calls.join(",")}</output>}
    </div>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ used = 66, compactAt = 80 }: { used?: number; compactAt?: number }) {
  return <Composer key={used} used={used} compactAt={compactAt * 2000} />
}

function Worst() {
  const t = useT()
  const twelve = Array.from({ length: 12 }, (_, i) => ({ id: \`p\${i}\`, label: t(\`Source number \${i + 1}\`, \`第 \${i + 1} 个来源\`), tokens: 9000 }))
  const names = [t("Everything that was ever said in this conversation, from the first greeting to the last question about it", "这次对话里说过的全部内容，从第一句问好一直到最后一个关于它的问题"), "Donaudampfschifffahrtsgesellschaftskapitän.generated.snapshot.test.ts"]
  return (
    <div className="grid w-full items-start gap-6 md:grid-cols-2">
      <ContextPanel total={200000} compactAt={160000} onRemove={() => {}} onCompact={() => {}} parts={[{ id: "a", label: names[0]!, tokens: 188000, compacts: true }, { id: "b", label: names[1]!, tokens: 7500 }, { id: "c", label: t("Nothing", "空的"), tokens: 0 }, { id: "d", label: t("A drop", "一点点"), tokens: 12 }]} />
      <ContextPanel total={128000} parts={twelve} compactAt={120000} onRemove={() => {}} />
      <ContextPanel total={200000} compactAt={160000} parts={[{ id: "a", label: t("Conversation", "对话"), tokens: 231400 }]} onCompact={() => {}} />
      <ContextPanel total={1000000} parts={[{ id: "a", label: t("Conversation", "对话"), tokens: 999400 }]} />
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <div className="flex min-h-120 w-full max-w-md flex-col justify-end"><Composer /></div>,
  worst: () => <Worst />,
  empty: () => <ContextPanel className="max-w-88" total={200000} compactAt={160000} parts={[]} onCompact={() => {}} />,
  one: () => <div className="flex min-h-120 w-full max-w-md flex-col justify-end"><Composer log /></div>,
  fail: () => <div className="flex min-h-120 w-full max-w-md flex-col justify-end"><Composer fail wait={200} log /></div>,
  full: () => <div className="flex min-h-120 w-full max-w-md flex-col justify-end"><Composer used={93} /></div>,
  low: () => <div className="flex min-h-120 w-full max-w-md flex-col justify-end"><Composer used={82} /></div>,
  slow: () => <div className="flex min-h-120 w-full max-w-md flex-col justify-end"><Composer wait={4000} /></div>,
  rtl: () => <div dir="rtl" className="flex min-h-120 w-full max-w-md flex-col justify-end"><Composer log /></div>,
}
`;export{t as default};
