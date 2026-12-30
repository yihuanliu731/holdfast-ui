const n=`import * as React from "react"
import { RocketIcon, Trash2Icon } from "lucide-react"

import { HoldButton } from "@/registry/base-nova/components/holdfast-ui/hold-button"
import { Button } from "@/registry/base-nova/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/base-nova/ui/tooltip"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ duration = 1200, outcome = "success", fallback = true, disabled = false }: { duration?: number; outcome?: "success" | "failure"; fallback?: boolean; disabled?: boolean }) {
  const t = useT()
  const action = async () => {
    await wait(1300)
    if (outcome === "failure") throw new Error("offline")
  }
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="rounded-xl bg-secondary p-1 ring-1 ring-foreground/6 dark:bg-card">
        <div className="flex flex-col gap-1 rounded-lg bg-card p-4 shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/6">
          <span className="text-sm font-medium">{t("Delete Harbor?", "删除项目「海港」？")}</span>
          <span className="text-sm text-muted-foreground">{t("214 deployments and 3 domains go with it. There is no way back.", "214 次部署和 3 个域名会一起删除，不能恢复。")}</span>
        </div>
        <div className="p-3">
          <HoldButton className="w-full" icon={<Trash2Icon aria-hidden />} successDuration={1800} labels={{ pending: t("Deleting…", "正在删除…"), success: t("Deleted", "已删除") }} {...{ action, duration, fallback, disabled }}>
            {t("Hold to delete", "按住删除")}
          </HoldButton>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 px-4">
        <span className="min-w-0 text-sm text-muted-foreground">{t("Version 2.4 is ready", "2.4 版已经准备好")}</span>
        <HoldButton size="sm" tone="default" icon={<RocketIcon aria-hidden />} successDuration={1800} labels={{ pending: t("Publishing…", "正在发布…"), success: t("Published", "已发布") }} {...{ action, duration, fallback, disabled }}>
          {t("Hold to publish", "按住发布")}
        </HoldButton>
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <HoldButton icon={<Trash2Icon aria-hidden />} action={() => wait(600)}>
        {t("Hold to delete this workspace, its 1,284 projects and everything that anybody has ever uploaded to them", "按住删除这个工作区，连同里面的 1,284 个项目，以及所有人传上去过的所有东西")}
      </HoldButton>
      <HoldButton duration={12500}>Donaudampfschifffahrtsgesellschaftskapitänsmütze</HoldButton>
      <HoldButton disabled icon={<Trash2Icon aria-hidden />}>{t("Not now", "暂不可用")}</HoldButton>
    </div>
  )
}

function Counted({ fail = false, delay = 400, successDuration }: { fail?: boolean; delay?: number; successDuration?: number }) {
  const [runs, setRuns] = React.useState(0)
  return (
    <div className="flex items-center gap-3">
      <HoldButton duration={600} successDuration={successDuration} action={async () => { setRuns((n) => n + 1); await wait(delay); if (fail) throw new Error("offline") }}>Delete</HoldButton>
      <output data-testid="runs">{runs}</output>
    </div>
  )
}

/** What would be deleted can change while the colour is still running out, and while the button is held. */
function Changing() {
  const [name, setName] = React.useState("A")
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex flex-col items-start gap-3">
      <HoldButton duration={600} successDuration={200} action={() => setLog((l) => [...l, name])}>{\`Delete \${name}\`}</HoldButton>
      <Button variant="outline" onClick={() => setName((n) => (n === "A" ? "B" : "C"))}>Choose the next one</Button>
      <output data-testid="log">{log.join(",")}</output>
    </div>
  )
}

/** Somebody else wants the button's ref and events as well. */
function Shared() {
  const own = React.useRef<HTMLButtonElement>(null)
  const [log, setLog] = React.useState<string[]>([])
  const note = (what: string) => setLog((l) => [...l, what])
  return (
    <TooltipProvider>
      <div className="flex flex-col items-start gap-3">
        <Tooltip>
          <TooltipTrigger render={<HoldButton duration={400} action={() => note("tip")}>With a tip</HoldButton>} />
          <TooltipContent>There is no way back.</TooltipContent>
        </Tooltip>
        <HoldButton ref={own} duration={400} onPointerDown={() => note("down")} onKeyDown={() => note("key")} action={() => note(own.current?.tagName ?? "nothing")}>With a ref</HoldButton>
        <output data-testid="log">{log.join(",")}</output>
      </div>
    </TooltipProvider>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  counted: () => <Counted />,
  failing: () => <Counted fail />,
  quick: () => <Counted delay={30} successDuration={700} />,
  changing: () => <Changing />,
  shared: () => <Shared />,
}
`;export{n as default};
