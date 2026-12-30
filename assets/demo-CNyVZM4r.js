const e=`import * as React from "react"

import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { Pager } from "@/registry/base-nova/components/holdfast-ui/pager"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/** A pretend request: \`busy\` from the press until the timer ends. */
function useRequest(delay: number, fails: boolean) {
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string>()
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const send = (done: () => void, failThis = fails) => {
    setBusy(true)
    setError(undefined)
    timer.current = setTimeout(() => {
      setBusy(false)
      if (failThis) setError("network")
      else done()
    }, delay)
  }
  return { busy, error, send }
}

function Numbers({ start = 1, total = 240, delay = 500, fails = false, region }: { start?: number; total?: number; delay?: number; fails?: boolean; region?: string }) {
  const [page, setPage] = React.useState(start)
  const [pageSize, setPageSize] = React.useState(20)
  const [turns, setTurns] = React.useState(0)
  const request = useRequest(delay, fails)
  const asked = React.useRef(start)
  const t = useT()
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {t("Page ", "当前第 ")}<output data-testid="page">{page}</output>{t(", turns: ", " 页，翻页次数：")}<output data-testid="turns">{turns}</output>
      </p>
      <Pager
        labels={region ? { region } : undefined}
        page={page}
        total={total}
        pageSize={pageSize}
        pageSizeOptions={[10, 20, 50]}
        onPageSizeChange={(size) => { setPageSize(size); setPage(1) }}
        onPageChange={(next) => {
          asked.current = next
          setTurns((n) => n + 1)
          request.send(() => setPage(next))
        }}
        busy={request.busy}
        error={request.error}
        onRetry={() => request.send(() => setPage(asked.current), false)}
      />
    </div>
  )
}

function More({ total = 45, delay = 500, fails = false, auto = false, tall = false }: { total?: number; delay?: number; fails?: boolean; auto?: boolean; tall?: boolean }) {
  const [loaded, setLoaded] = React.useState(Math.min(10, total))
  const [asks, setAsks] = React.useState(0)
  const request = useRequest(delay, fails)
  const t = useT()
  const load = (failThis?: boolean) => {
    setAsks((n) => n + 1)
    request.send(() => setLoaded((n) => Math.min(total, n + 10)), failThis)
  }
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {t("Requests: ", "请求次数：")}<output data-testid="asks">{asks}</output>
      </p>
      <ul className="divide-y rounded-xl border bg-card text-sm text-card-foreground">
        {Array.from({ length: loaded }, (_, i) => <li key={i} className={tall ? "px-3 py-16" : "px-3 py-1"}>{t(\`Item \${i + 1}\`, \`第 \${i + 1} 条\`)}</li>)}
      </ul>
      <Pager hasMore={loaded < total} loaded={loaded} total={total} auto={auto} busy={request.busy} error={request.error} onLoadMore={() => load()} onRetry={() => load(false)} />
    </div>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ mode = "pages", outcome = "success", delay = 500, auto = false }: { mode?: string; outcome?: string; delay?: number; auto?: boolean }) {
  const props = { delay, fails: outcome === "failure" }
  return mode === "more" ? <More {...props} auto={auto} /> : <Numbers {...props} />
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full flex-col gap-8">
      {/* Several pagers on one screen need names of their own. */}
      <Numbers start={50000} total={2_000_000} region={t("Archive pages", "归档翻页")} />
      <Pager labels={{ region: t("Result pages", "结果翻页") }} page={5} pageCount={9} onPageChange={() => {}} error="down" onRetry={() => {}} />
      <Pager labels={{ region: t("More results", "更多结果") }} hasMore loaded={1_000_000} total={123_456_789} onLoadMore={() => {}} error="down" />
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <More total={0} />,
  more: () => <More />,
  failing: () => <Numbers fails delay={150} />,
  "failing-more": () => <More fails delay={150} />,
  // The page does not say when it is busy, and the same error comes back each time.
  stubborn: () => {
    const [asks, setAsks] = React.useState(0)
    return <><Pager hasMore loaded={10} onLoadMore={() => setAsks((n) => n + 1)} error={asks > 0} /><output data-testid="asks">{asks}</output></>
  },
  auto: () => <More auto tall delay={150} />,
}
`;export{e as default};
