const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { Textarea } from "@/registry/base-nova/ui/textarea"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { ApprovalCard, ApprovalList, type ApprovalRequest } from "@/registry/base-nova/components/holdfast-ui/approval-card"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

function requestsFor(t: (en: string, cn: string) => string): ApprovalRequest[] {
  return [
    {
      id: "migrate",
      title: t("Run the database migration", "执行数据库迁移"),
      command: "npm run db:migrate -- --env staging",
      reason: t("The new orders table has to exist before the tests can run.", "要先建好新的订单表，测试才能运行。"),
      risks: [t("Changes the staging database schema.", "会修改预发布环境的数据库结构。")],
      scope: t("npm run db:migrate in this project", "本项目里的 npm run db:migrate"),
    },
    { id: "install", title: t("Install a package", "安装依赖包"), command: "npm install date-fns", reason: t("Needed to format due dates.", "格式化到期日期要用到它。"), scope: t("npm install in this project", "本项目里的 npm install") },
    { id: "remove", title: t("Delete the build folder", "删除构建目录"), command: "rm -rf dist", risks: [t("Deleted files cannot be restored.", "删掉的文件无法恢复。")] },
  ]
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "success", delay = 900, withScope = true }: { outcome?: string; delay?: number; withScope?: boolean }) {
  const requests = requestsFor(useT())
  return (
    <ApprovalList
      className="max-w-xl"
      requests={requests.map((request) => (withScope ? request : { ...request, scope: undefined }))}
      onDecide={async () => { await wait(delay); if (outcome === "failure") throw new Error("offline") }}
    />
  )
}

function Counted({ delay = 50, failFirst = false }: { delay?: number; failFirst?: boolean }) {
  const [log, setLog] = React.useState<string[]>([])
  const tries = React.useRef(0)
  const requests = requestsFor(useT())
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ApprovalList
        requests={requests}
        onDecide={async (id, decision, note) => {
          setLog((all) => [...all, [id, decision, note].filter(Boolean).join(":")])
          await wait(delay)
          if (failFirst && tries.current++ === 0) throw new Error("offline")
        }}
      />
      <output data-testid="log" className="text-sm wrap-anywhere">{log.join(" ")}</output>
    </div>
  )
}

function Single() {
  const [migrate] = requestsFor(useT())
  return <ApprovalCard className="max-w-xl" request={migrate} onDecide={() => wait(100)} />
}

function Worst() {
  const t = useT()
  return (
    <ApprovalList
      className="max-w-xl"
      onDecide={() => wait(300)}
      requests={Array.from({ length: 20 }, (_, i) => ({
        id: \`r\${i}\`,
        title: i ? t(\`Request \${i + 1}\`, \`请求 \${i + 1}\`) : t(\`Publish_\${"averyveryverylongunbrokenname".repeat(4)}\`, \`发布\${"名字特别特别长的版本".repeat(8)}\`),
        command: i ? \`echo \${i}\` : [\`curl https://example.com/\${"segment".repeat(40)}\`, ...Array.from({ length: 60 }, (_, n) => \`  --header "X-Trace-\${n}: \${n}" \\\\\`)].join("\\n"),
        reason: t("Because the release notes, the changelog and the announcement all have to point at the same build before anyone outside the team can be told about it. ", "因为在通知团队以外的任何人之前，发布说明、更新日志和公告都必须指向同一个构建版本。").repeat(3),
        risks: [t("Everyone who follows the project gets an email that cannot be taken back.", "所有关注这个项目的人都会收到一封无法撤回的邮件。"), t("x".repeat(120), "这条风险提示很长".repeat(15))],
        scope: t(\`any command that starts with curl https://example.com/\${"path".repeat(20)}\`, \`所有以 curl https://example.com/\${"path".repeat(20)} 开头的命令\`),
      }))}
    />
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <ApprovalList requests={[]} onDecide={() => {}} />,
  single: () => <Single />,
  counted: () => <Counted />,
  slow: () => <Counted delay={800} />,
  flaky: () => <Counted failFirst />,
  arriving: () => {
    const [migrate] = requestsFor(useT())
    const [requests, setRequests] = React.useState<ApprovalRequest[]>([])
    return (
      <div className="flex w-full max-w-xl flex-col gap-3">
        <Textarea
          aria-label="Message"
          onChange={(event) => { if (event.target.value.length === 3) setRequests([migrate]) }}
        />
        <ApprovalList requests={requests} onDecide={() => wait(50)} />
      </div>
    )
  },
  shifting: () => {
    const [pushed, setPushed] = React.useState(false)
    return (
      <div className="flex w-full max-w-xl flex-col items-start gap-3">
        <Button variant="outline" onClick={() => setPushed(true)}>Push down</Button>
        {pushed && <div className="h-10" />}
        <Counted />
      </div>
    )
  },
}
`;export{e as default};
