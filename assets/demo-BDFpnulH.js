const e=`import * as React from "react"
import { FileTextIcon, FolderIcon, LanguagesIcon, ListChecksIcon, SearchIcon, UserRoundIcon } from "lucide-react"

import { PromptBox, type PromptAttachment, type PromptBoxProps, type PromptMessage } from "@/registry/base-nova/components/holdfast-ui/prompt-box"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { motion } from "@/registry/base-nova/lib/holdfast-ui/motion"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** Commands, mentions and models that could really stand there. */
function useWords(): Pick<PromptBoxProps, "commands" | "mentions" | "models"> {
  const t = useT()
  return {
    commands: [
      { value: t("summarize", "总结"), hint: t("The main points, in five lines", "五行以内说清要点"), icon: <ListChecksIcon className="size-4" /> },
      { value: t("translate", "翻译"), hint: t("Into another language", "换成另一种语言"), icon: <LanguagesIcon className="size-4" /> },
      { value: t("research", "查资料"), hint: t("Search the web, with sources", "上网查，附上来源"), icon: <SearchIcon className="size-4" /> },
    ],
    mentions: [
      { value: t("feedback-week-51.csv", "第51周反馈.csv"), hint: t("312 rows", "312 行"), icon: <FileTextIcon className="size-4" /> },
      { value: t("pricing.md", "定价说明.md"), hint: t("Changed yesterday", "昨天改过"), icon: <FileTextIcon className="size-4" /> },
      { value: t("support-replies", "客服回复"), hint: t("Folder, 48 files", "文件夹，48 个文件"), icon: <FolderIcon className="size-4" /> },
      { value: t("mira", "林晓"), hint: t("Support lead", "客服负责人"), icon: <UserRoundIcon className="size-4" /> },
    ],
    models: [
      { value: "quick", label: t("Quick", "快速"), hint: t("Short questions, answered at once", "小问题，马上答") },
      { value: "balanced", label: t("Balanced", "均衡"), hint: t("For most of the day", "平时用这个") },
      { value: "deep", label: t("Deep", "深入"), hint: t("Thinks longer before it answers", "想得更久再答") },
    ],
  }
}

/** Pretends to send a file somewhere. A name with "broken" in it fails. */
const upload: NonNullable<PromptBoxProps["onUpload"]> = async (file, report, signal) => {
  for (let share = 0; share <= 1; share += 0.07) {
    await wait(110)
    if (signal.aborted) return
    if (share > 0.5 && file.name.includes("broken")) throw new Error("offline")
    report(share)
  }
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ queue = true, outcome = "success", maxRows = 8, longPaste = 1000 }: { queue?: boolean; outcome?: string; maxRows?: number; longPaste?: number }) {
  const t = useT()
  const [thread, setThread] = React.useState<{ mine: string; files: number; answer?: string }[]>([
    { mine: t("What did customers complain about this week?", "这周客户主要在抱怨什么？"), files: 0, answer: t("Mostly delivery: 41 of 312 messages ask where a parcel is. Refunds come second, with 23.", "主要是物流：312 条里有 41 条在问包裹到哪了。其次是退款，23 条。") },
  ])
  const [busy, setBusy] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const finish = (answer: string) => {
    clearTimeout(timer.current)
    setBusy(false)
    setThread((all) => all.map((one, i) => (i === all.length - 1 ? { ...one, answer } : one)))
  }
  const send = async ({ text, attachments }: PromptMessage) => {
    if (outcome === "failure") {
      await wait(900)
      throw new Error(t("The connection dropped.", "网络断开了。"))
    }
    setThread((all) => [...all.slice(-1), { mine: text, files: attachments.length }])
    setBusy(true)
    timer.current = setTimeout(() => finish(t("Done. I put the three most common questions at the top, each with a draft reply.", "整理好了。最常问的三个问题放在最前面，每个都附了一份回复草稿。")), 3200)
  }
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <div className="flex min-h-40 flex-col justify-end gap-3 text-sm">
        {thread.map((one, i) => (
          <React.Fragment key={\`\${one.mine}\${i}\`}>
            <p className="ml-auto max-w-4/5 animate-hf-rise rounded-xl bg-secondary px-3 py-2 whitespace-pre-wrap wrap-anywhere first:animate-none motion-reduce:animate-none">
              {one.mine}
              {one.files > 0 && <span className="text-muted-foreground"> {t(\`+ \${one.files} attached\`, \`+ \${one.files} 个附件\`)}</span>}
            </p>
            {one.answer ? <p className="max-w-4/5 wrap-anywhere">{one.answer}</p> : <p className="animate-hf-rise text-muted-foreground [animation-delay:260ms] motion-reduce:animate-none"><span className={\`inline-block \${motion.shimmer}\`}>{t("Reading the messages", "正在看这些消息")}</span></p>}
          </React.Fragment>
        ))}
      </div>
      <PromptBox {...useWords()} {...{ busy, queue, maxRows, longPaste }} onUpload={upload} onSend={send} onStop={() => finish(t("Stopped.", "已停止。"))} placeholder={t("Ask about the messages, / for commands, @ for files", "问问这些消息，/ 出命令，@ 引用文件")} />
    </div>
  )
}

function Worst() {
  const t = useT()
  const long = t("Every order that was placed before the move to the new warehouse still shows the old address, and nobody can tell which of the two is right. ", "搬到新仓库之前下的每一笔订单，现在显示的都还是旧地址，没有人说得清两个地址里哪一个才是对的。")
  const attached: PromptAttachment[] = Array.from({ length: 9 }, (_, i) =>
    i % 3 === 2 ? { id: \`p\${i}\`, name: t("Pasted text", "粘贴的文字"), text: Array.from({ length: 40 + i }, (_, n) => long.slice(0, 10 + ((n * 23) % 60))).join("\\n") } : { id: \`f\${i}\`, name: i ? t(\`minutes-\${i}.pdf\`, \`会议记录-\${i}.pdf\`) : \`\${"quarterly_report_final_".repeat(6)}v2.xlsx\`, file: new File(["x".repeat(4200 * (i + 1) ** 3)], "f") })
  return (
    <PromptBox
      className="max-w-xl"
      {...useWords()}
      models={[{ value: "a", label: t("The longest name that anybody has ever given to a model", "有人给模型起过的最长最长最长最长最长的名字") }]}
      defaultValue={\`/\${t("summarize", "总结")} @\${t("feedback-week-51.csv", "第51周反馈.csv")} \${long.repeat(6)}\${"Donaudampfschifffahrtsgesellschaft".repeat(4)}\`}
      defaultAttachments={attached}
      onSend={() => wait(500)}
    />
  )
}

/** A box that writes down what it was asked to do, for the tests. */
function Logged({ delay = 60, failFirst = false, answer = 0, ...props }: { delay?: number; failFirst?: boolean; answer?: number } & Partial<PromptBoxProps>) {
  const [log, setLog] = React.useState<string[]>([])
  const [busy, setBusy] = React.useState(false)
  const tries = React.useRef(0)
  const say = (line: string) => setLog((all) => [...all, line])
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <PromptBox
        {...useWords()}
        busy={busy}
        onSend={async ({ text, attachments, commands, mentions, model }) => {
          say(["sent", text, ...attachments.map((one) => \`[\${one.name} \${one.text?.length ?? one.file?.size}]\`), ...commands.map((c) => \`/\${c}\`), ...mentions.map((m) => \`@\${m}\`), model].join("|"))
          await wait(delay)
          if (failFirst && !tries.current++) throw new Error("The connection dropped.")
          if (answer) { setBusy(true); setTimeout(() => setBusy(false), answer) }
        }}
        onStop={() => { say("stopped"); setBusy(false) }}
        {...props}
      />
      <output data-testid="log" className="text-sm whitespace-pre-wrap wrap-anywhere">{log.join("\\n")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <PromptBox className="max-w-xl" onSend={() => wait(500)} />,
  one: () => <Logged />,
  failing: () => <Logged failFirst delay={300} />,
  answering: () => <Logged queue answer={1200} />,
  uploading: () => <Logged onUpload={upload} />,
  /** The parent takes ten letters, and nothing beyond. */
  limited: () => {
    const [value, setValue] = React.useState("")
    return <Logged value={value} onValueChange={(next) => { if (next.length <= 10) setValue(next) }} />
  },
  /** The server's own number for a file comes back with the message. */
  filed: () => {
    const [log, setLog] = React.useState("")
    return (
      <div className="flex w-full max-w-md flex-col gap-3">
        <PromptBox label="Question" onUpload={async (file, report) => { report(0.5); await wait(100); return { id: \`file-\${file.size}\` } }} onSend={({ attachments }) => setLog(attachments.map((one) => \`\${one.name}: \${one.result?.id.toUpperCase()}\`).join(", "))} />
        <output data-testid="log">{log}</output>
      </div>
    )
  },
  /** The list of models comes from a server, after the box is there. */
  late: () => {
    const { models } = useWords(), [there, setThere] = React.useState(false)
    React.useEffect(() => { const timer = setTimeout(() => setThere(true), 300); return () => clearTimeout(timer) }, [])
    return <Logged models={there ? models : undefined} />
  },
  draft: () => <SavedDraft />,
  off: () => <PromptBox className="max-w-xl" disabled {...useOff()} onSend={() => {}} />,
}

const chart = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M0 31 9 24 17 27 27 13 40 17V40H0Z" fill="currentColor"/></svg>'

/** A picture from a saved draft: its address belongs to the page around the box. */
function SavedDraft() {
  const [url, setUrl] = React.useState<string>()
  React.useEffect(() => {
    const made = URL.createObjectURL(new Blob([chart], { type: "image/svg+xml" }))
    setUrl(made)
    return () => URL.revokeObjectURL(made)
  }, [])
  return url ? <PromptBox className="max-w-xl" defaultAttachments={[{ id: "a", name: "returns.svg", url }]} onSend={() => {}} /> : null
}

function useOff() {
  const t = useT()
  return { placeholder: t("This conversation is closed", "这段对话已经结束"), models: useWords().models, defaultAttachments: [{ id: "a", name: t("returns.svg", "退货趋势.svg"), url: \`data:image/svg+xml,\${encodeURIComponent(chart)}\` }] }
}
`;export{e as default};
