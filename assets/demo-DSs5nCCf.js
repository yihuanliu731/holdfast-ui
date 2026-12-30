const e=`import * as React from "react"
import { Volume2Icon } from "lucide-react"

import { MessageAction, MessageActions, VersionText, type MessageRating } from "@/registry/base-nova/components/holdfast-ui/message-actions"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
type T = ReturnType<typeof useT>

const versionsOf = (t: T) => [
  t(
    "Version 2.4 adds shared workspaces, makes sync twice as fast and fixes the export bug on Windows. Existing projects move over by themselves the first time you open them.",
    "2.4 版增加了共享工作区，同步速度快了一倍，并修好了 Windows 上的导出问题。老项目在第一次打开时会自动迁移过去。"
  ),
  t(
    "Version 2.4 lets a whole team work in one workspace, cuts sync time from 9 seconds to 4 and fixes the CSV export on Windows. Existing projects move over by themselves the first time you open them; nothing to do.",
    "2.4 版让整个团队在同一个工作区里干活，同步时间从 9 秒降到 4 秒，并修好了 Windows 上的 CSV 导出。老项目在第一次打开时会自动迁移过去，不用做任何事。"
  ),
]

const older = (t: T) => t("The release notes are in the shared folder, under 2.4. I can summarise them for you.", "发布说明在共享文件夹的 2.4 目录里，我可以帮你概括一下。")

function Turn({ children }: { children: React.ReactNode }) {
  return <p className="max-w-[80%] self-end rounded-2xl rounded-ee-md bg-muted px-3 py-2 text-sm leading-6 wrap-anywhere">{children}</p>
}

/** A short conversation: an older answer, and the newest one with its versions. */
function Chat({ regenerate = true, delay = 700, fail = false, log }: { regenerate?: boolean; delay?: number; fail?: boolean; log?: (line: string) => void }) {
  const t = useT()
  const [versions, setVersions] = React.useState<string[]>(() => versionsOf(t))
  const [at, setAt] = React.useState(1)
  const rate = async (rating: MessageRating | null, reason?: string) => {
    log?.([rating ?? "none", reason].filter(Boolean).join(":"))
    await wait(delay / 4)
    if (fail) throw new Error("offline")
  }
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="group/message flex flex-col gap-2">
        <p className="text-sm leading-6">{older(t)}</p>
        <MessageActions past text={older(t)} onRate={rate} />
      </div>
      <Turn>{t("Summarise the 2.4 release notes.", "概括一下 2.4 版的发布说明。")}</Turn>
      <div className="group/message flex flex-col gap-2">
        <VersionText versions={versions} version={at} />
        <MessageActions
          versions={versions}
          version={at}
          onVersionChange={setAt}
          onRate={rate}
          onRegenerate={regenerate ? async () => {
            log?.("regenerate")
            await wait(delay)
            if (fail) throw new Error("offline")
            setVersions((all) => [...all, t(
              "Shared workspaces arrive in 2.4. Sync now takes 4 seconds instead of 9, and CSV export works on Windows again. You do not have to move anything.",
              "2.4 版带来共享工作区。同步从 9 秒缩短到 4 秒，Windows 上的 CSV 导出也恢复正常。你什么都不用搬。"
            )])
            setAt(versions.length)
          } : undefined}
        >
          <MessageAction label={t("Read aloud", "朗读")}><Volume2Icon aria-hidden /></MessageAction>
        </MessageActions>
      </div>
    </div>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "success", delay = 900, regenerate = true }: { outcome?: string; delay?: number; regenerate?: boolean }) {
  return <Chat delay={delay} regenerate={regenerate} fail={outcome === "failure"} />
}

function Logged({ fail = false, delay = 80 }: { fail?: boolean; delay?: number }) {
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Chat delay={delay} fail={fail} log={(line) => setLog((all) => [...all, line])} />
      <output data-testid="log" className="text-sm wrap-anywhere">{log.join(" ")}</output>
    </div>
  )
}

function Worst() {
  const t = useT()
  const long = t(
    \`Here is everything that changed, with the long name \${"averyveryverylongunbrokenfilename".repeat(3)}.csv left as it is. \` + "The team asked for the export to keep the order of the columns, the dates in the local format and the empty cells empty, and all three are done. ".repeat(8),
    \`下面是全部改动，超长的文件名 \${"这是一个特别特别长的导出文件名".repeat(5)}.csv 保持原样。\` + "团队要求导出时保留列的顺序、日期按本地格式写、空格子保持空白，这三件都做好了。".repeat(12)
  )
  const versions = React.useMemo(() => Array.from({ length: 12 }, (_, i) => (i === 11 ? long : \`\${i + 1}. \${long.replaceAll(t("team", "团队"), t("whole team", "整个团队"))}\`)), [long, t])
  const [at, setAt] = React.useState(11)
  return (
    <div className="group/message flex w-full max-w-md flex-col gap-2">
      <VersionText versions={versions} version={at} />
      <MessageActions
        versions={versions}
        version={at}
        onVersionChange={setAt}
        onRate={async () => {}}
        onRegenerate={async () => {}}
        reasons={[t("It left out most of what I had asked about in the first place", "一开始问的大部分内容都被漏掉了没有回答"), t("Too long", "太长了"), t("Wrong tone for a customer", "给客户看语气不对"), "Donaudampfschifffahrtsgesellschaftskapitaen", t("Made something up", "编造内容"), t("Old information", "信息过时")]}
      >
        <MessageAction label={t("Read aloud", "朗读")}><Volume2Icon aria-hidden /></MessageAction>
      </MessageActions>
    </div>
  )
}

/** Markdown drawn by the page itself: the tint still finds the words. */
function Rich() {
  const t = useT()
  const versions = [
    t("**Cheaper:** North Shore\\n- 300 parcels: $222\\n- no contract", "**更便宜：** 北岸\\n- 300 单：2220 元\\n- 不签合同"),
    t("**Cheaper:** Hill & Dale\\n- 600 parcels: $416\\n- three months' contract", "**更便宜：** 群山\\n- 600 单：4160 元\\n- 签三个月合同"),
  ]
  const [at, setAt] = React.useState(1)
  const bold = (line: string) => line.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))
  return (
    <div className="group/message flex w-full max-w-md flex-col gap-2">
      <VersionText
        versions={versions}
        version={at}
        render={(text) => {
          const [head, ...rest] = text.split("\\n")
          return <><p>{bold(head!)}</p><ul className="list-disc ps-5">{rest.map((line) => <li key={line}>{line.slice(2)}</li>)}</ul></>
        }}
      />
      <MessageActions versions={versions} version={at} onVersionChange={setAt} />
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  logged: () => <Logged />,
  slow: () => <Logged delay={900} />,
  flaky: () => <Logged fail />,
  rich: () => <Rich />,
}
`;export{e as default};
