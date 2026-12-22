import * as React from "react"

import { Pager } from "@/registry/base-nova/components/holdfast-ui/pager"

/** A pretend request: `busy` from the press until the timer ends. */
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
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Page <output data-testid="page">{page}</output>, turns: <output data-testid="turns">{turns}</output>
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
  const load = (failThis?: boolean) => {
    setAsks((n) => n + 1)
    request.send(() => setLoaded((n) => Math.min(total, n + 10)), failThis)
  }
  return (
    <div className="flex w-full flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Requests: <output data-testid="asks">{asks}</output>
      </p>
      <ul className="divide-y rounded-xl border bg-card text-sm text-card-foreground">
        {Array.from({ length: loaded }, (_, i) => <li key={i} className={tall ? "px-3 py-16" : "px-3 py-1"}>Item {i + 1}</li>)}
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

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => (
    <div className="flex w-full flex-col gap-8">
      {/* Several pagers on one screen need names of their own. */}
      <Numbers start={50000} total={2_000_000} region="Archive pages" />
      <Pager labels={{ region: "Result pages" }} page={5} pageCount={9} onPageChange={() => {}} error="down" onRetry={() => {}} />
      <Pager labels={{ region: "More results" }} hasMore loaded={1_000_000} total={123_456_789} onLoadMore={() => {}} error="down" />
    </div>
  ),
  empty: () => <More total={0} />,
  more: () => <More />,
  failing: () => <Numbers fails delay={150} />,
  "failing-more": () => <More fails delay={150} />,
  auto: () => <More auto tall delay={150} />,
}
