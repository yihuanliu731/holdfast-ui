import * as React from "react"

import { AsyncButton, type AsyncButtonProps } from "@/registry/base-nova/components/holdfast-ui/async-button"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "success", delay = 1200, ...props }: { outcome?: string; delay?: number } & AsyncButtonProps) {
  return (
    <AsyncButton {...props} action={async () => { await wait(delay); if (outcome === "failure") throw new Error("network") }}>
      Save changes
    </AsyncButton>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => (
    <div className="flex w-full flex-wrap gap-3">
      <AsyncButton action={() => wait(300)} labels={{ pending: "Uploading 1,284 attachments…" }} className="h-auto max-w-full py-1.5 whitespace-normal">
        Save and notify everyone who follows this extremely long project name
      </AsyncButton>
    </div>
  ),
  failing: () => <Playground outcome="failure" delay={200} />,
  counted: () => {
    const [runs, setRuns] = React.useState(0)
    return (
      <div className="flex items-center gap-3">
        <AsyncButton action={async () => { setRuns((n) => n + 1); await wait(400) }}>Send</AsyncButton>
        <output data-testid="runs">{runs}</output>
      </div>
    )
  },
}
