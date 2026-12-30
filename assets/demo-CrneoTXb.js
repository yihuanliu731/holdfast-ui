const n=`import * as React from "react"

import { QuestionCard, type Question, type QuestionAnswers } from "@/registry/base-nova/components/holdfast-ui/question-card"
import { Button } from "@/registry/base-nova/ui/button"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}
type T = ReturnType<typeof useT>

const questionsFor = (t: T): Question[] => [
  {
    id: "empty",
    ask: t("What should the empty dashboard show?", "空的仪表盘上放什么？"),
    why: t("A new account has no orders yet, and the page is blank.", "新账号还没有订单，整页是白的。"),
    other: true,
    options: [
      { value: "checklist", label: t("A setup checklist", "一份上手清单"), detail: t("Three steps to the first order.", "三步做出第一张订单。"), recommended: t("the page fills up by itself as the steps get done.", "步骤做完，页面自然就有内容了。") },
      { value: "sample", label: t("Sample data", "示例数据"), detail: t("Charts filled with invented orders, marked as such.", "用编出来的订单把图表填满，并标明是示例。") },
      { value: "plain", label: t("A short line and one button", "一句话加一个按钮") },
    ],
  },
  {
    id: "channels",
    ask: t("Where should the weekly report go?", "周报发到哪里？"),
    many: true,
    other: true,
    options: [
      { value: "mail", label: t("Email", "邮件") },
      { value: "chat", label: t("The team channel", "团队群") },
      { value: "page", label: t("A page in the app", "应用里的一页") },
    ],
  },
  {
    id: "when",
    ask: t("When does it run?", "什么时候跑？"),
    options: [
      { value: "monday", label: t("Monday at 9:00", "周一 9:00") },
      { value: "friday", label: t("Friday at 17:00", "周五 17:00") },
    ],
  },
]

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "success", delay = 900, later = true }: { outcome?: string; delay?: number; later?: boolean }) {
  const t = useT()
  return (
    <QuestionCard
      className="max-w-xl"
      questions={questionsFor(t)}
      onAnswer={async () => { await wait(delay); if (outcome === "failure") throw new Error("offline") }}
      onLater={later ? () => {} : undefined}
    />
  )
}

function Logged({ delay = 60, failFirst = false, count }: { delay?: number; failFirst?: boolean; count?: number }) {
  const t = useT()
  const [log, setLog] = React.useState<string[]>([])
  const tries = React.useRef(0)
  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <QuestionCard
        questions={questionsFor(t).slice(0, count)}
        onLater={() => {}}
        onAnswer={async (answers: QuestionAnswers) => {
          setLog((all) => [...all, Object.entries(answers).map(([id, a]) => \`\${id}=\${[...a.values, ...(a.other ? [a.other] : [])].join("+")}\`).join(" ")])
          await wait(delay)
          if (failFirst && tries.current++ === 0) throw new Error("offline")
        }}
      />
      <output data-testid="log" className="text-sm wrap-anywhere">{log.join(" | ")}</output>
      <Button variant="outline">{t("Elsewhere", "别处")}</Button>
    </div>
  )
}

function Worst() {
  const t = useT()
  const many = (id: string, ask: string): Question => ({
    id,
    ask,
    why: t("Because everything that follows depends on it, and changing it later means doing the work twice over. ", "因为后面的每一步都依赖它，以后再改就要把活重做一遍。").repeat(2),
    other: true,
    options: Array.from({ length: 9 }, (_, i) => ({
      value: \`v\${i}\`,
      label: i === 1 ? \`Donaudampfschifffahrtsgesellschaftskapitaensmuetze_\${"x".repeat(40)}\` : t(\`Option \${i + 1}: keep the old address working and send everyone on to the new one for a year\`, \`方案 \${i + 1}：旧地址继续能用，访问的人自动转到新地址，保留整整一年\`),
      detail: i < 3 ? t("Costs a little more to run, nothing breaks for people who saved a link, and the search results keep pointing somewhere sensible.", "运行成本略高一点，收藏过链接的人不会打不开，搜索结果也还能指到正确的地方，过渡期内两边的数据保持一致。") : undefined,
      recommended: i === 0 ? t("it is the only one that can be undone without telling anyone.", "只有这个方案不用通知任何人就能撤回。") : undefined,
    })),
  })
  return (
    <QuestionCard
      className="max-w-xl"
      onAnswer={() => wait(600)}
      onLater={() => {}}
      questions={[
        many("a", t("How should the move to the new address be handled for people who still have the old one?", "还在用旧地址的人，搬到新地址这件事要怎么处理才好？")),
        ...[2, 3, 4, 5].map((n) => many(\`q\${n}\`, t(\`Question number \${n}, with a fairly long wording of its own\`, \`第 \${n} 个问题，措辞本身就比较长，需要折行\`))),
      ]}
    />
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  logged: () => <Logged />,
  one: () => <Logged count={1} />,
  slow: () => <Logged count={1} delay={900} />,
  flaky: () => <Logged count={1} failFirst />,
}
`;export{n as default};
