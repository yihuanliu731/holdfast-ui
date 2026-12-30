const t=`import * as React from "react"

import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { AsyncButton, type AsyncButtonProps } from "@/registry/base-nova/components/holdfast-ui/async-button"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "success", delay = 1200, ...props }: { outcome?: string; delay?: number } & AsyncButtonProps) {
  const t = useT()
  return (
    <AsyncButton {...props} action={async () => { await wait(delay); if (outcome === "failure") throw new Error("network") }}>
      {t("Save changes", "保存修改")}
    </AsyncButton>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full flex-wrap gap-3">
      <AsyncButton action={() => wait(300)} labels={{ pending: t("Uploading 1,284 attachments…", "正在上传 1,284 个附件…") }} className="h-auto max-w-full py-1.5 whitespace-normal">
        {t("Save and notify everyone who follows this extremely long project name", "保存，并通知所有关注这个名字长得不得了的项目的成员")}
      </AsyncButton>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  failing: () => <Playground outcome="failure" delay={200} />,
  quick: () => {
    const [runs, setRuns] = React.useState(0)
    return (
      <div className="flex items-center gap-3">
        <AsyncButton action={async () => { setRuns((n) => n + 1); await wait(30) }}>Send</AsyncButton>
        <output data-testid="runs">{runs}</output>
      </div>
    )
  },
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
`;export{t as default};
