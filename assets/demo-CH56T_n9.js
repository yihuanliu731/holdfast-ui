const n=`import * as React from "react"

import { CodeBlock, Terminal } from "@/registry/base-nova/components/holdfast-ui/code-block"
import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return React.useCallback((en: string, cn: string) => (zh ? cn : en), [zh])
}
type T = ReturnType<typeof useT>

const sample = (t: T) => \`import { rates, type Parcel } from "./carriers"

/* \${t("The cheapest carrier that still arrives in time.", "能按时送到的里面，挑最便宜的。")} */
export async function quote(parcel: Parcel, days = 2) {
  const offers = await rates(parcel, { timeout: 4000, currency: "EUR" })
  const inTime = offers.filter((offer) => offer.days <= days)
  if (!inTime.length) throw new Error("no carrier arrives in time")
  // \${t("Ties go to the faster one.", "价格一样时取更快的。")}
  return inTime.sort((a, b) => a.price - b.price || a.days - b.days)[0]
}\`

const green = (s: string) => \`\\x1b[32m\${s}\\x1b[0m\`, red = (s: string) => \`\\x1b[31m\${s}\\x1b[0m\`, dim = (s: string) => \`\\x1b[2m\${s}\\x1b[0m\`, bold = (s: string) => \`\\x1b[1m\${s}\\x1b[0m\`

/** A test run of \`n\` files. With \`fail\`, one of them breaks near the middle. */
function testRun(t: T, n: number, fail: boolean) {
  const names = ["quote", "carriers", "parcel", "labels", "invoice", "returns", "address", "customs"]
  const out = [bold("$ vitest run"), dim(t("Looking for test files", "正在找测试文件")), \`\\x1b[36m\${t("Found", "找到")}\\x1b[0m \${n} \${t("files", "个文件")}\`, ""]
  for (let i = 0; i < n; i++) {
    const file = \`src/\${names[i % names.length]}/\${names[(i * 3 + 1) % names.length]}-\${i + 1}.test.ts\`
    if (fail && i === Math.floor(n * 0.45)) out.push(\`\${red("✗")} \${file}\`, red(\`  AssertionError: expected 11.2 to equal 10.9\`), dim(\`    at \${file}:42:18\`))
    else out.push(\`\${green("✓")} \${file} \${dim(\`\${20 + ((i * 37) % 180)} ms\`)}\`)
  }
  out.push("", \`\${t("Files", "文件")}  \${green(\`\${fail ? n - 1 : n} passed\`)}\${fail ? \`  \${red("1 failed")}\` : ""}\`, \`\${t("Time", "用时")}   4.1 s\`)
  return out
}

const BASE = 1_700_000_000_000

/** A command that runs while you watch, at a few lines a tick. */
function useRun(lines: string[], fail: boolean) {
  const [run, setRun] = React.useState<{ at: number; started: number; ended?: number; stopped?: boolean } | null>(null)
  const going = run !== null && run.ended === undefined
  React.useEffect(() => {
    if (!going) return
    const timer = setInterval(() => setRun((r) => {
      if (!r || r.ended !== undefined) return r
      const at = Math.min(r.at + 3, lines.length)
      return { ...r, at, ended: at === lines.length ? Date.now() : undefined }
    }), 90)
    return () => clearInterval(timer)
  }, [going, lines.length])
  const start = () => setRun({ at: 0, started: Date.now() })
  const stop = () => setRun((r) => r && { ...r, ended: Date.now(), stopped: true })
  const props = !run
    ? { output: lines.join("\\n"), exitCode: fail ? 1 : 0, startedAt: BASE, endedAt: BASE + 4100 }
    : { output: lines.slice(0, run.at).join("\\n"), exitCode: run.ended !== undefined && !run.stopped ? (fail ? 1 : 0) : undefined, startedAt: run.started, endedAt: run.ended }
  return { props, start, stop }
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ wrap = false, fail = true, maxHeight = 320 }: { wrap?: boolean; fail?: boolean; maxHeight?: number }) {
  const t = useT()
  const lines = React.useMemo(() => testRun(t, 60, fail), [t, fail])
  const { props, start, stop } = useRun(lines, fail)
  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-4">
      <CodeBlock filename="src/quote.ts" language="ts" code={sample(t)} highlight={["6-7"]} wrap={wrap} />
      <Button variant="outline" onClick={start}>{t("Run the tests", "跑测试")}</Button>
      <Terminal command="pnpm vitest run --reporter=verbose" {...props} onStop={stop} maxHeight={maxHeight} />
    </div>
  )
}

const huge = Array.from({ length: 50_000 }, (_, i) => (i % 9973 === 500 ? \`\\x1b[31merror\\x1b[0m row \${i + 1}: checksum does not match\` : \`row \${i + 1}  ok\`)).join("\\n")

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <CodeBlock
        filename="packages/warehouse/src/adapters/legacy/very-long-folder-name/DonaudampfschifffahrtsgesellschaftsAdapter.generated.ts"
        language="ts"
        code={[\`export const token = "\${"abcdefgh".repeat(30)}"\`, ...Array.from({ length: 119 }, (_, i) => \`const line\${i + 2} = \${i + 2}\`)].join("\\n")}
        highlight={[1, "3-4", 99]}
        maxHeight={220}
      />
      <Terminal command={\`node scripts/import.mjs --source ./exports/2026/12 --destination postgres://localhost/warehouse \${"--verbose ".repeat(6)}\`} output={huge} exitCode={137} startedAt={BASE} endedAt={BASE + 754_000} />
      <Terminal command={t("true", "true")} output="" exitCode={0} />
    </div>
  )
}

const hostile = [
  "plain <img src=x onerror=alert(1)>",
  "\\x1b]0;title\\x07\\x1b[2J\\x1b[31;1mred\\x1b[0m \\x1b[38;5;208morange\\x1b[0m \\x1b(Bdone",
  "downloading 10%\\rdownloading 55%\\rdownloading 100%",
  "windows line\\r",
  "0 errors, 0 failed",
].join("\\n")

/** Buttons that move a command along, for the tests. */
function Driven() {
  const [n, setN] = React.useState(30)
  const [code, setCode] = React.useState<number>()
  const [stops, setStops] = React.useState(0)
  const output = Array.from({ length: n }, (_, i) => (i === 39 ? "error: something broke" : \`line \${i + 1}\`)).join("\\n")
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setN((x) => x + 50)}>Print 50 lines</Button>
        <Button variant="outline" onClick={() => setCode(1)}>End</Button>
      </div>
      <Terminal command="make build" output={output} exitCode={code} onStop={() => { setStops((s) => s + 1); return new Promise((_, no) => setTimeout(() => no(new Error("no")), 400)) }} maxHeight={200} />
      <output data-testid="stops">{stops}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => <div className="w-full max-w-lg"><Terminal command="git status --porcelain" output="" exitCode={0} /></div>,
  driven: () => <Driven />,
  hostile: () => <div className="w-full max-w-lg"><Terminal command="curl -O https://example.com/data.csv" output={hostile} exitCode={0} /></div>,
  code: () => <div className="w-full max-w-md"><CodeBlock filename="quote.ts" language="ts" code={"const a = 1\\nconst long = \\"" + "x".repeat(120) + "\\"\\nexport default a"} highlight={[2]} /></div>,
}
`;export{n as default};
