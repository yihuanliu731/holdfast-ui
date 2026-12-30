const e=`import * as React from "react"

import { SessionTide, type SessionTideProps } from "@/registry/base-nova/components/holdfast-ui/session-tide"
import { Button } from "@/registry/base-nova/ui/button"
import { Input } from "@/registry/base-nova/ui/input"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const later = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** A stretch of page for the card to come up over. */
function Stage({ children, tall = false }: { children: React.ReactNode; tall?: boolean }) {
  return <div className={tall ? "relative h-112 w-full max-w-md overflow-hidden rounded-xl border" : "relative h-96 w-full max-w-md overflow-hidden rounded-xl border"}>{children}</div>
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ start = 108, warnAt = 120, fails = false }: { start?: number; warnAt?: number; fails?: boolean }) {
  const t = useT()
  const [endsAt, setEndsAt] = React.useState(() => Date.now() + start * 1000)
  return (
    <Stage>
      <div className="flex flex-col items-start gap-2 p-4">
        <p className="text-sm font-medium">{t("Quarterly stock count", "季度盘点")}</p>
        <Button variant="outline" size="sm" onClick={() => setEndsAt(Date.now() + start * 1000)}>{t("Run it again", "再来一次")}</Button>
      </div>
      <SessionTide
        className="absolute"
        endsAt={endsAt}
        warnAt={warnAt * 1000}
        detail={t("What you have not saved will be lost.", "没保存的内容会丢掉。")}
        leaveLabel={t("Sign out", "退出登录")}
        onLeave={() => setEndsAt(Date.now())}
        onExtend={async () => {
          await later(900)
          if (fails) throw new Error(t("The server did not answer.", "服务器没有回应。"))
          return Date.now() + 30 * 60_000
        }}
      />
    </Stage>
  )
}

function Fixed({ after, tall, ...props }: { after: number; tall?: boolean } & Omit<SessionTideProps, "endsAt" | "onExtend">) {
  const [endsAt] = React.useState(() => Date.now() + after)
  return (
    <Stage tall={tall}>
      <SessionTide className="absolute" endsAt={endsAt} onExtend={async () => { await later(900); return Date.now() + 30 * 60_000 }} {...props} />
    </Stage>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full flex-col gap-3">
      <Fixed tall after={3_750_000} warnAt={4_000_000} title={t("Your hold on seats 14C, 14D, 15C and 15D for the Saturday evening performance in the main hall is about to be given up", "您为周六晚场大厅演出保留的 14 排 C 座、14 排 D 座、15 排 C 座和 15 排 D 座即将放掉")} detail="Donaudampfschifffahrtsgesellschaftskapitaensmuetzenbandbefestigung" leaveLabel={t("Give the seats up now", "现在就放掉这些座位")} onLeave={() => {}} />
      <Fixed after={-60_000} labels={{ ended: t("You have been signed out", "已经退出"), endedDetail: t("Sign in again to carry on.", "重新登录后接着做。") }} />
      <Fixed after={5_000_000} warnAt={6_000_000} title={t("The edit lock runs out", "编辑锁快到时间了")} />
    </div>
  )
}

function Close({ after }: { after: number }) {
  const t = useT()
  return <Fixed after={after} detail={t("What you have not saved will be lost.", "没保存的内容会丢掉。")} leaveLabel={t("Sign out", "退出登录")} onLeave={() => {}} />
}

/** For the tests. Times are on the page's own clock, which a test can wind forward. */
function Watched({ after = 100_000, warnAt = 60_000, answer = "time" }: { after?: number; warnAt?: number; answer?: "time" | "nothing" | "fail" | "hang" }) {
  const [endsAt, setEndsAt] = React.useState(() => Date.now() + after)
  const [calls, setCalls] = React.useState(0)
  const [ends, setEnds] = React.useState(0)
  const [left, setLeft] = React.useState(0)
  return (
    <div className="relative flex min-h-112 w-full max-w-md flex-col items-start gap-2">
      <Input aria-label="Notes" className="pointer-coarse:min-h-11" />
      <Button variant="outline" size="sm" onClick={() => setEndsAt(Date.now() + 600_000)}>Renewed in another tab</Button>
      <output data-testid="calls">{calls}</output>
      <output data-testid="ends">{ends}</output>
      <output data-testid="left">{left}</output>
      <SessionTide
        className="absolute"
        endsAt={endsAt}
        warnAt={warnAt}
        onEnd={() => setEnds((n) => n + 1)}
        onLeave={() => setLeft((n) => n + 1)}
        onExtend={async () => {
          setCalls((n) => n + 1)
          if (answer === "hang") return new Promise(() => {})
          await later(500)
          // Fails once, then works.
          if (answer === "fail" && calls === 0) throw new Error("The server did not answer.")
          if (answer !== "nothing") return Date.now() + 1_800_000
        }}
      />
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <Playground start={600} />,
  watched: () => <Watched />,
  fail: () => <Watched answer="fail" after={50_000} />,
  quiet: () => <Watched answer="nothing" after={50_000} />,
  // For looking at it close up.
  half: () => <Close after={60_000} />,
  last: () => <Close after={8_000} />,
}
`;export{e as default};
