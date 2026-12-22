import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/base-nova/ui/dropdown-menu"
import { Input } from "@/registry/base-nova/ui/input"
import { AdaptiveDialog } from "@/registry/base-nova/components/holdfast-ui/adaptive-dialog"
import { confirm, ConfirmDialog, ConfirmHost, type ConfirmOptions } from "@/registry/base-nova/components/holdfast-ui/confirm"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

const removal: ConfirmOptions = {
  title: "Delete this project?",
  description: "This cannot be undone.",
  consequences: ["12 pages and their history", "Access for 4 teammates", "The public share link"],
  confirmText: "Delete project",
  tone: "danger",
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
  const onConfirm = async () => {
    await wait(delay)
    if (outcome === "failure" || (outcome === "once" && tries.current++ === 0)) throw new Error("The server did not answer.")
  }
  return (
    <>
      <Button variant="outline" onClick={() => ask({ ...removal, tone, onConfirm })}>
        Delete project
      </Button>
      {shown}
      <ConfirmHost />
    </>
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
                  void confirm({ title: `Delete ${row}?`, confirmText: "Delete", tone: "danger", returnFocus: fallback ? list : undefined, onConfirm: () => setRows((all) => all.filter((other) => other !== row)) })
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
  worst: () => {
    const [open, setOpen] = React.useState(true)
    return (
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={() => {}}
        tone="danger"
        title={`Delete ${"averyveryverylongprojectname".repeat(3)}?`}
        description="Somebody wrote a whole paragraph here, explaining at length what is about to happen and why it might be worth a second thought."
        consequences={Array.from({ length: 30 }, (_, i) => `Thing number ${i + 1}, and everything that hangs off it`)}
        confirmText="Delete the project and everything in it"
        cancelText="Keep the project as it is"
        error={`Request failed: ${"x".repeat(200)}`}
      />
    )
  },
}
