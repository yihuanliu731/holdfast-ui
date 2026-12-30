const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { DataView, useAsyncData } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { touch } from "@/registry/base-nova/lib/holdfast-ui/motion"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const people = {
  en: ["Ada Park", "Bruno Costa", "Chen Wei", "Dana Levi", "Emeka Obi"],
  zh: ["林夏", "周远", "沈南", "顾青", "陆一鸣"],
}

/** A pretend endpoint on a timer. It gives up if the request is aborted. */
const later = <T,>(value: () => T, ms: number, signal: AbortSignal) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      try { resolve(value()) } catch (error) { reject(error) }
    }, ms)
    signal.addEventListener("abort", () => clearTimeout(timer))
  })

function Names({ names }: { names: string[] }) {
  return (
    <ul className="divide-y rounded-xl border bg-card text-sm text-card-foreground">
      {names.map((name, i) => <li key={i} className="px-3 py-2 wrap-anywhere">{name}</li>)}
    </ul>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "flaky", delay = 900 }: { outcome?: string; delay?: number }) {
  const [only, setOnly] = React.useState(false)
  const calls = React.useRef(0)
  const t = useT()
  const names = people[useLocale()]
  const members = useAsyncData((signal) => {
    const call = ++calls.current
    return later(() => {
      // Flaky: the first answer works, then two in three fail.
      if (outcome === "failure" || (outcome === "flaky" && call % 3 !== 1)) throw new Error("network")
      return outcome === "empty" || only ? [] : names
    }, delay, signal)
  }, [only, outcome, delay])

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className={touch} onClick={() => void members.reload()}>{t("Reload", "刷新")}</Button>
        <Button variant="outline" className={touch} aria-pressed={only} onClick={() => setOnly(!only)}>{t("Only admins", "只看管理员")}</Button>
      </div>
      <DataView {...members} filtered={only} onClearFilters={() => setOnly(false)}>
        {(names) => <Names names={names} />}
      </DataView>
    </div>
  )
}

interface Call { resolve: (value: string[]) => void; reject: (error: Error) => void }

/** The test decides when each request ends, and how. */
function Manual() {
  const [query, setQuery] = React.useState("")
  const calls = React.useRef<Call[]>([])
  React.useEffect(() => void Object.assign(window, { __calls: calls.current }), [])
  const list = useAsyncData(() => new Promise<string[]>((resolve, reject) => void calls.current.push({ resolve, reject })), [query])
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className={touch} onClick={() => setQuery("a")}>Search a</Button>
        <Button variant="outline" className={touch} onClick={() => setQuery("b")}>Search b</Button>
        <Button variant="outline" className={touch} onClick={() => void list.reload()}>Reload</Button>
        <Button variant="outline" className={touch} onClick={() => void list.reload({ background: true })}>Poll</Button>
      </div>
      <DataView {...list} filtered={query !== ""} onClearFilters={() => setQuery("")}>
        {(names) => <Names names={names} />}
      </DataView>
    </div>
  )
}

const crowd = (first: string, member: (n: number) => string) => Array.from({ length: 1000 }, (_, i) => (i === 0 ? first : member(i + 1)))
const many = {
  en: crowd("Pneumonoultramicroscopicsilicovolcanoconiosis".repeat(4), (n) => \`Member \${n} of a team with a rather long and descriptive name\`),
  zh: crowd("名字长得一行放不下的成员".repeat(12), (n) => \`成员 \${n}，来自一个名字相当长、写得相当详细的团队\`),
}

function Worst() {
  const rows = many[useLocale()]
  return (
    <div className="flex w-full flex-col gap-4">
      <DataView status="ready" data={rows.slice(0, 1)} error="down" attempt={12} failedAt={Date.UTC(2026, 0, 1, 12)} onRetry={() => {}}>
        {(names) => <Names names={names} />}
      </DataView>
      <DataView status="ready" data={rows}>{(names) => <Names names={names} />}</DataView>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <DataView status="ready" data={[] as string[]}>{(names) => <Names names={names} />}</DataView>,
  failed: () => <DataView status="error" data={undefined as string[] | undefined} error="down" attempt={1} onRetry={() => {}}>{(names) => <Names names={names} />}</DataView>,
  manual: () => <Manual />,
}
`;export{e as default};
