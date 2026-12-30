const n=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/base-nova/ui/dropdown-menu"
import { Input } from "@/registry/base-nova/ui/input"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { AdaptiveDialog } from "@/registry/base-nova/components/holdfast-ui/adaptive-dialog"
import { confirm, ConfirmDialog, ConfirmHost, type ConfirmOptions } from "@/registry/base-nova/components/holdfast-ui/confirm"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

function removalFor(t: (en: string, cn: string) => string): ConfirmOptions {
  return {
    title: t("Delete this project?", "删除这个项目？"),
    description: t("This cannot be undone.", "删除后无法恢复。"),
    consequences: [t("12 pages and their history", "12 个页面及其历史记录"), t("Access for 4 teammates", "4 位成员的访问权限"), t("The public share link", "公开分享链接")],
    confirmText: t("Delete project", "删除项目"),
    tone: "danger",
  }
}

function useAnswers() {
  const [answers, setAnswers] = React.useState<string[]>([])
  const ask = async (options: ConfirmOptions) => {
    const answer = await confirm(options)
    setAnswers((all) => [...all, String(answer)])
  }
  return { ask, shown: <output data-testid="answers">{answers.join(" ")}</output> }
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ tone = "danger", outcome = "success", delay = 800 }: { tone?: ConfirmOptions["tone"]; outcome?: string; delay?: number }) {
  const { ask, shown } = useAnswers()
  const tries = React.useRef(0)
  const t = useT()
  const onConfirm = async () => {
    await wait(delay)
    if (outcome === "failure" || (outcome === "once" && tries.current++ === 0)) throw new Error(t("The server did not answer.", "服务器没有响应。"))
  }
  return (
    <>
      <Button variant="outline" onClick={() => ask({ ...removalFor(t), tone, onConfirm })}>
        {t("Delete project", "删除项目")}
      </Button>
      {shown}
      <ConfirmHost />
    </>
  )
}

function Worst() {
  const t = useT()
  const [open, setOpen] = React.useState(true)
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={setOpen}
      onConfirm={() => {}}
      tone="danger"
      title={t(\`Delete \${"averyveryverylongprojectname".repeat(3)}?\`, \`删除\${"名字特别特别长的项目".repeat(5)}？\`)}
      description={t("Somebody wrote a whole paragraph here, explaining at length what is about to happen and why it might be worth a second thought.", "有人在这里写了整整一段话，详细解释接下来会发生什么，以及为什么动手之前值得再想一想。")}
      consequences={Array.from({ length: 30 }, (_, i) => t(\`Thing number \${i + 1}, and everything that hangs off it\`, \`第 \${i + 1} 项内容，以及挂在它下面的所有东西\`))}
      confirmText={t("Delete the project and everything in it", "删除项目和里面的全部内容")}
      cancelText={t("Keep the project as it is", "保留项目，什么都不改")}
      error={t(\`Request failed: \${"x".repeat(200)}\`, \`请求失败：\${"服务器返回了很长的错误信息".repeat(10)}\`)}
    />
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  plain: () => <Playground tone="default" />,
  failingOnce: () => <Playground outcome="once" delay={300} />,
  counted: () => {
    const [runs, setRuns] = React.useState(0)
    const { ask, shown } = useAnswers()
    return (
      <>
        <Button onClick={() => ask({ title: "Publish now?", confirmText: "Publish", onConfirm: async () => (setRuns((n) => n + 1), wait(400)) })}>Publish</Button>
        <output data-testid="runs">{runs}</output>
        {shown}
        <ConfirmHost />
      </>
    )
  },
  /** The caller holds the state, and closes only once the work is done. */
  declared: () => {
    const [open, setOpen] = React.useState(true), [runs, setRuns] = React.useState(0)
    return (
      <>
        <ConfirmDialog open={open} onOpenChange={setOpen} title="Publish now?" confirmText="Publish" onConfirm={async () => { setRuns((n) => n + 1); await wait(50); setOpen(false) }} />
        <output data-testid="runs">{runs}</output>
      </>
    )
  },
  // A page inside an app that also has a host, as in the page layouts. The page's own host mounts first.
  leaving: () => {
    const [page, setPage] = React.useState("settings"), [runs, setRuns] = React.useState(0)
    const { ask, shown } = useAnswers()
    const go = () => setPage("home")
    return (
      <>
        {page === "home" ? <p>Home</p> : (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => ask({ title: "Delete the workspace?", confirmText: "Delete", onConfirm: async () => { setRuns((n) => n + 1); await wait(50); go() } })}>Delete and leave</Button>
            <Button onClick={() => void confirm({ title: "Discard your changes?", confirmText: "Discard" }).then((yes) => yes && go())}>Leave</Button>
            <Button onClick={() => { ask({ title: "Still open?" }); setTimeout(go, 400) }}>Ask, then leave</Button>
            <ConfirmHost />
          </div>
        )}
        <output data-testid="runs">{runs}</output>
        {shown}
        <ConfirmHost />
      </>
    )
  },
  queued: () => {
    const { ask, shown } = useAnswers()
    return (
      <>
        <Button onClick={() => (void ask({ title: "First question?" }), void ask({ title: "Second question?" }))}>Ask twice</Button>
        {shown}
        <ConfirmHost />
      </>
    )
  },
  fromMenu: () => {
    const [rows, setRows] = React.useState(["Draft", "Report"])
    const [fallback, setFallback] = React.useState(false)
    const list = React.useRef<HTMLButtonElement>(null)
    return (
      <>
        <Button ref={list} variant="outline" onClick={() => setFallback(true)}>
          {fallback ? "Falling back here" : "Use this as the fallback"}
        </Button>
        {rows.map((row) => (
          <DropdownMenu key={row}>
            <DropdownMenuTrigger render={<Button variant="outline" />}>{row} actions</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem
                onClick={() =>
                  void confirm({ title: \`Delete \${row}?\`, confirmText: "Delete", tone: "danger", returnFocus: fallback ? list : undefined, onConfirm: () => setRows((all) => all.filter((other) => other !== row)) })
                }
              >
                Delete {row}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ))}
        <ConfirmHost />
      </>
    )
  },
  removedOpener: () => {
    const [there, setThere] = React.useState(true)
    const spare = React.useRef<HTMLButtonElement>(null)
    const [spared, setSpared] = React.useState(false)
    return (
      <>
        <Button ref={spare} variant="outline" onClick={() => setSpared(true)}>
          {spared ? "Spare chosen" : "Choose the spare"}
        </Button>
        {there && <Button onClick={() => void confirm({ title: "Remove the button?", returnFocus: spared ? spare : null, onConfirm: () => setThere(false) })}>Remove me</Button>}
        <ConfirmHost />
      </>
    )
  },
  noHost: () => {
    const [message, setMessage] = React.useState("")
    return (
      <>
        <Button
          onClick={() => {
            try {
              void confirm({ title: "Anyone there?" })
            } catch (error) {
              setMessage((error as Error).message)
            }
          }}
        >
          Ask without a host
        </Button>
        <output data-testid="message">{message}</output>
      </>
    )
  },
  declarative: () => {
    const [open, setOpen] = React.useState(false)
    const [typed, setTyped] = React.useState("")
    const [busy, setBusy] = React.useState(false)
    const [error, setError] = React.useState<string>()
    const [runs, setRuns] = React.useState(0)
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Delete workspace
        </Button>
        <output data-testid="runs">{runs}</output>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title="Delete the workspace?"
          confirmText="Delete workspace"
          tone="danger"
          busy={busy}
          error={error}
          confirmDisabled={typed !== "reef"}
          onConfirm={async () => {
            setRuns((n) => n + 1)
            setBusy(true)
            await wait(300)
            setBusy(false)
            if (runs === 0) return setError("You are offline.")
            setOpen(false)
          }}
        >
          <label className="flex flex-col gap-1.5 text-sm">
            Type reef to confirm
            <Input value={typed} onChange={(event) => setTyped(event.target.value)} />
          </label>
        </ConfirmDialog>
      </>
    )
  },
  unsavedChanges: () => {
    const [open, setOpen] = React.useState(false)
    return (
      <>
        <AdaptiveDialog
          open={open}
          onOpenChange={setOpen}
          title="Edit note"
          trigger={<Button variant="outline">Edit note</Button>}
          beforeClose={() => confirm({ title: "Discard your changes?", confirmText: "Discard", cancelText: "Keep editing", tone: "danger" })}
        >
          <label className="flex flex-col gap-1.5">
            Note
            <Input />
          </label>
        </AdaptiveDialog>
        <ConfirmHost />
      </>
    )
  },
  worst: () => <Worst />,
}
`;export{n as default};
