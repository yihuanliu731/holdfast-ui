import * as React from "react"

import { ApprovalCard, ApprovalList, type ApprovalRequest } from "@/registry/base-nova/components/holdfast-ui/approval-card"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

const migrate: ApprovalRequest = {
  id: "migrate",
  title: "Run the database migration",
  command: "npm run db:migrate -- --env staging",
  reason: "The new orders table has to exist before the tests can run.",
  risks: ["Changes the staging database schema."],
  scope: "npm run db:migrate in this session",
}
const install: ApprovalRequest = { id: "install", title: "Install a package", command: "npm install date-fns", reason: "Needed to format due dates.", scope: "npm install in this project" }
const remove: ApprovalRequest = { id: "remove", title: "Delete the build folder", command: "rm -rf dist", risks: ["Deleted files cannot be restored."] }

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "success", delay = 900, withScope = true }: { outcome?: string; delay?: number; withScope?: boolean }) {
  return (
    <ApprovalList
      className="max-w-xl"
      requests={[migrate, install, remove].map((request) => (withScope ? request : { ...request, scope: undefined }))}
      onDecide={async () => { await wait(delay); if (outcome === "failure") throw new Error("offline") }}
    />
  )
}

function Counted({ delay = 50, failFirst = false }: { delay?: number; failFirst?: boolean }) {
  const [log, setLog] = React.useState<string[]>([])
  const tries = React.useRef(0)
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ApprovalList
        requests={[migrate, install, remove]}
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

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => (
    <ApprovalList
      className="max-w-xl"
      onDecide={() => wait(300)}
      requests={Array.from({ length: 20 }, (_, i) => ({
        id: `r${i}`,
        title: i ? `Request ${i + 1}` : `Publish_${"averyveryverylongunbrokenname".repeat(4)}`,
        command: i ? `echo ${i}` : [`curl https://example.com/${"segment".repeat(40)}`, ...Array.from({ length: 60 }, (_, n) => `  --header "X-Trace-${n}: ${n}" \\`)].join("\n"),
        reason: "Because the release notes, the changelog and the announcement all have to point at the same build before anyone outside the team can be told about it. ".repeat(3),
        risks: ["Everyone who follows the project gets an email that cannot be taken back.", "x".repeat(120)],
        scope: `any command that starts with curl https://example.com/${"path".repeat(20)}`,
      }))}
    />
  ),
  empty: () => <ApprovalList requests={[]} onDecide={() => {}} />,
  single: () => <ApprovalCard className="max-w-xl" request={migrate} onDecide={() => wait(100)} />,
  counted: () => <Counted />,
  slow: () => <Counted delay={800} />,
  flaky: () => <Counted failFirst />,
  arriving: () => {
    const [requests, setRequests] = React.useState<ApprovalRequest[]>([])
    return (
      <div className="flex w-full max-w-xl flex-col gap-3">
        <textarea
          aria-label="Message"
          className="rounded-lg border bg-background p-2 text-base"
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
        <button type="button" className="min-h-11 rounded-lg border px-3 text-sm" onClick={() => setPushed(true)}>Push down</button>
        {pushed && <div className="h-10" />}
        <Counted />
      </div>
    )
  },
}
