const e=`import * as React from "react"

import { AnswerStream, type AnswerSource, type AnswerStatus } from "@/registry/base-nova/components/holdfast-ui/answer-stream"
import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
type T = ReturnType<typeof useT>

const answer = (t: T) => t(
  \`Of the two offers, **North Shore is the better one**, as long as you stay below 400 parcels a month [1].

| Parcels a month | North Shore | Hill & Dale |
| --- | ---: | ---: |
| 200 | $148 | $192 |
| 400 | $296 | $304 |
| 600 | $474 | $416 |

From the 401st parcel on, North Shore adds a *peak surcharge* of nine cents each [2]. Hill & Dale has no such clause [3].

### What I would do

1. Sign with North Shore for three months, for \\\`300\\\` parcels and without an upper limit.
2. Add one sentence: a new surcharge has to be announced 30 days ahead. As it stands, it can change at any time [2].
3. Look at the real numbers again in March:

\\\`\\\`\\\`js
const cheaper = parcels <= 400 ? "north" : "hill"
\\\`\\\`\\\`\`,
  \`两份报价里，**北岸物流更划算**，前提是每月不超过 400 单 [1]。

| 每月单量 | 北岸 | 群山 |
| --- | ---: | ---: |
| 200 | 1,480 元 | 1,920 元 |
| 400 | 2,960 元 | 3,040 元 |
| 600 | 4,740 元 | 4,160 元 |

从第 401 单起，北岸每单要多收 0.9 元的*旺季附加费* [2]，群山没有这一条 [3]。

### 我的建议

1. 先跟北岸签三个月，单量写 \\\`300\\\`，不写上限。
2. 合同里加一句：附加费变动要提前 30 天通知。现在的条款是随时可以调整 [2]。
3. 三月份按实际单量再算一次：

\\\`\\\`\\\`js
const cheaper = parcels <= 400 ? "north" : "hill"
\\\`\\\`\\\`\`
)

const sourcesOf = (t: T): AnswerSource[] => [
  { title: t("Offer from North Shore, page 2", "北岸物流报价单，第 2 页"), url: "https://north.example.com/offer.pdf", quote: t("$0.74 per parcel up to 400 parcels in one calendar month.", "单个自然月内 400 单以内，每单 7.4 元。") },
  { title: t("Terms and surcharges, 2027", "2027 年附加费说明"), url: "https://north.example.com/terms", quote: t("A peak surcharge of $0.09 applies from the 401st parcel of a month. It may change at any time.", "当月第 401 单起，每单加收旺季附加费 0.9 元。标准可随时调整。") },
  { title: t("Offer from Hill & Dale", "群山快运报价单"), url: "https://hill.example.com/offer", quote: t("Our price is the price. There are no seasonal surcharges.", "报价即全部费用，不收旺季附加费。") },
]
const thoughtsOf = (t: T) => [
  t("Reading both offers and noting the price per parcel.", "先看两份报价，记下每单的价格。"),
  t("North Shore is cheaper, but page 4 mentions a surcharge.", "北岸便宜一些，不过第 4 页提到附加费。"),
  t("Working out the month in which it stops being cheaper.", "算一下单量到多少就不划算了。"),
]

/** Speaks in gusts, the way a model does over a bad line: a lot at once, then nothing for a while. */
function useModel(full: string, thoughts: string[], { gust = 34, breakAt, start = "done" }: { gust?: number; breakAt?: number; start?: AnswerStatus } = {}) {
  const [state, setState] = React.useState<{ status: AnswerStatus; length: number; thought: number }>({ status: start, length: start === "done" ? full.length : breakAt ?? 0, thought: thoughts.length })
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const write = (length: number, until?: number) => {
    const end = until ?? full.length
    if (length >= end) return setState((old) => ({ ...old, status: end < full.length ? "failed" : "done", length: end }))
    setState((old) => ({ ...old, status: "writing", length }))
    timer.current = setTimeout(() => write(length + Math.round(gust * (0.3 + ((length * 7) % 10) / 6)), until), 120 + ((length * 13) % 7) * 95)
  }
  const think = (thought: number) => {
    setState({ status: "thinking", length: 0, thought })
    timer.current = setTimeout(() => (thought < thoughts.length ? think(thought + 1) : write(0, breakAt)), 1000)
  }
  return {
    text: full.slice(0, state.length),
    status: state.status,
    thinking: thoughts.slice(0, state.thought).join("\\n"),
    begin: () => { clearTimeout(timer.current); think(1) },
    stop: () => { clearTimeout(timer.current); setState((old) => ({ ...old, status: "stopped" })) },
    resume: () => { clearTimeout(timer.current); write(state.length) },
  }
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ gust = 34, outcome = "done" }: { gust?: number; outcome?: string }) {
  const t = useT(), full = answer(t)
  const model = useModel(full, thoughtsOf(t), { gust, breakAt: outcome === "failed" ? 260 : undefined, start: "done" })
  return (
    <AnswerStream
      className="max-w-xl"
      text={model.text}
      status={model.status}
      thinking={model.thinking}
      thoughtFor={model.status === "done" ? 3 : undefined}
      sources={sourcesOf(t)}
      error={t("The connection was lost.", "连接中断了。")}
      onStop={model.stop}
      onResume={model.resume}
      onRewrite={model.begin}
      onRate={() => {}}
    />
  )
}

function Worst() {
  const t = useT(), long = "averyveryverylongunbrokenword".repeat(8)
  const text = \`# \${t("Everything at once", "什么都有")} \${long}\\n\\n\${t("A paragraph with", "这一段里有")} \\\`\${long}\\\` \${t("and a", "，还有一个")} [\${t("link with a very long name", "名字特别长的链接").repeat(5)}](https://example.com/\${long}) \${t("and **bold _and slanted_** words", "和**又粗_又斜_**的字")} [1][2][3][12].\\n\\n- \${t("One", "一")}\\n  - \${t("Two", "二")}\\n    1. \${t("Three, and a long sentence that has to wrap several times on a narrow screen because nobody made it shorter", "三，再加上一句特别长的话，在窄屏上要折好几行，因为没有人把它改短一点")}\\n    2. \${long}\\n\\n> \${t("Somebody said this.", "有人这么说过。")}\\n> - \${t("And this", "还有这个")}\\n\\n| \${Array.from({ length: 8 }, (_, i) => t(\`Column \${i + 1}\`, \`第 \${i + 1} 列\`)).join(" | ")} |\\n|\${" --- |".repeat(8)}\\n\${Array.from({ length: 4 }, (_, i) => \`| \${Array.from({ length: 8 }, (_, j) => (i * 8 + j) ** 3).join(" | ")} |\`).join("\\n")}\\n\\n---\\n\\n\\\`\\\`\\\`\\nconst line = "\${long}"\\n<script>alert("never")<\/script>\\n\\\`\\\`\\\`\\n\\n<img src=x onerror=alert(1)> [\${t("no such address", "没有这种地址")}](javascript:alert(1))\`
  const all = Array.from({ length: 12 }, (_, i): AnswerSource => ({ title: i ? t(\`Report \${i + 1}\`, \`报告 \${i + 1}\`) : t("The longest title that anybody has ever given to one single report", "有人给一份报告起过的最长最长最长最长最长的标题"), url: \`https://\${i ? "example.com" : \`\${"long-".repeat(12)}name.example.com\`}/\${i}\` }))
  return <AnswerStream className="max-w-xl" text={text} status="failed" error={t("The other side did not answer for five minutes, so the connection was closed.", "对方五分钟没有回应，连接已经关闭。")} thinking={long} thoughtFor={312} sources={all} onResume={() => {}} onRewrite={() => {}} onRate={() => {}} />
}

/** The same model, started by hand, for the tests. */
function Driven({ height, plain, ...options }: { height?: number; gust?: number; breakAt?: number; plain?: boolean }) {
  const t = useT(), [rated, setRated] = React.useState("")
  const model = useModel(plain ? t("The van leaves at seven and comes back before noon. ", "货车七点出发，中午前回来。").repeat(12) : answer(t), thoughtsOf(t).slice(0, 1), { gust: options.gust ?? 120, breakAt: options.breakAt, start: "stopped" })
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Button className="self-start" onClick={model.begin}>{t("Ask", "提问")}</Button>
      <AnswerStream text={model.text} status={model.text || model.status !== "stopped" ? model.status : "done"} thinking={model.thinking} sources={sourcesOf(t)} error="The connection was lost." maxHeight={height} onStop={model.stop} onResume={model.resume} onRewrite={model.begin} onRate={(rating) => setRated(String(rating))} />
      <output data-testid="arrived" className="sr-only">{model.text.length}</output>
      <output data-testid="rated" className="text-xs">{rated}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  driven: () => <Driven />,
  even: () => <Driven plain gust={40} />,
  boxed: () => <Driven height={180} gust={60} />,
  breaking: () => <Driven breakAt={240} />,
  /** A sentence whose number comes before its full stop. The test lets it go on: a button would take the pointer away from the number. */
  growing: () => {
    const t = useT(), [more, setMore] = React.useState(false)
    React.useEffect(() => {
      const go = () => setMore(true)
      window.addEventListener("go-on", go)
      return () => window.removeEventListener("go-on", go)
    }, [])
    const text = t("The price holds for 400 parcels a month [1]", "这个价格每月 400 单以内有效 [1]")
    return <AnswerStream className="max-w-lg" text={more ? text + t(". Above that, nine cents are added.", "。再往上每单加 0.9 元。") : text} status="writing" sources={sourcesOf(t)} />
  },
  /** Two sources in one sentence, and a number in the middle of another. The last sentence has none. */
  parts: () => {
    const t = useT()
    return <AnswerStream className="max-w-lg" text={t("North Shore asks 0.74 a parcel [1], while Hill & Dale never adds a surcharge [3]. The terms [2] can change at any time. I would sign for three months.", "北岸每单 7.4 元 [1]，群山从不加收附加费 [3]。按现在的条款 [2]，标准随时可以调整。我会先签三个月。")} status="done" sources={sourcesOf(t)} />
  },
  /** Taken hold of from outside, the way a page would that leads to the newest answer. */
  held: () => {
    const ref = React.useRef<HTMLDivElement>(null)
    return (
      <div className="flex w-full max-w-lg flex-col gap-3">
        <Button className="self-start" onClick={() => ref.current?.focus()}>Go to the answer</Button>
        <AnswerStream ref={ref} text="The van leaves at seven." status="done" />
      </div>
    )
  },
}
`;export{e as default};
