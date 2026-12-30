const t=`import * as React from "react"
import { ArrowLeftIcon } from "lucide-react"

import { Button } from "@/registry/base-nova/ui/button"
import { StepTrack, type Step } from "@/registry/base-nova/components/holdfast-ui/step-track"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

function useSteps(): Step[] {
  const t = useT()
  return [
    { id: "account", title: t("Account", "账号"), description: t("ada@kelp.example", "ada@kelp.example") },
    { id: "company", title: t("Company", "公司信息"), description: t("Name and tax number", "名称和税号") },
    { id: "papers", title: t("Papers", "上传材料"), description: t("3 of 5 uploaded", "已传 3 份，共 5 份"), progress: 0.6 },
    { id: "review", title: t("Review", "等待审核"), description: t("Takes about a day", "大约一天") },
    { id: "ready", title: t("Ready", "开通"), description: t("Invite your team", "邀请同事加入") },
  ]
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ orientation = "horizontal", pressable = true, trouble = false, skip = false, start = 2 }: { orientation?: "horizontal" | "vertical"; pressable?: boolean; trouble?: boolean; skip?: boolean; start?: number }) {
  const t = useT()
  const steps = useSteps()
  const [at, setAt] = React.useState(start)
  if (trouble) steps[2] = { ...steps[2]!, status: "error", progress: undefined, description: t("The licence is out of date. Upload a new one.", "营业执照已过期，请重新上传。") }
  if (skip) steps[1] = { ...steps[1]!, status: "skipped", description: undefined }
  return (
    <div className="flex w-full flex-col gap-8">
      <StepTrack steps={steps} current={steps[at]?.id ?? null} orientation={orientation} onStepSelect={pressable ? (id) => setAt(steps.findIndex((step) => step.id === id)) : undefined} />
      <div className="flex gap-2">
        <Button variant="outline" size="lg" className="px-3" disabled={at === 0} focusableWhenDisabled onClick={() => setAt(Math.max(at - 1, 0))}><ArrowLeftIcon />{t("Back", "上一步")}</Button>
        <Button size="lg" className="px-3" disabled={at === steps.length} focusableWhenDisabled onClick={() => setAt(Math.min(at + 1, steps.length))}>{at >= steps.length - 1 ? t("Finish", "完成") : t("Next", "下一步")}</Button>
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  const names = [
    [t("Terms", "条款"), ""], ["Donaudampfschifffahrtsgesellschaft", t("The longest word a step was ever called", "有人给步骤起过的最长的名字")], [t("Who is allowed to sign for the company, and since when", "谁可以代表公司签字，从什么时候开始可以"), t("The tax number has nine digits, and this one has eight. It stands at the top right of every letter from the tax office.", "税号应该是 18 位，这里只有 17 位。税务局寄来的每封信右上角都有。")],
    [t("Bank", "银行账户"), ""], [t("Papers", "上传材料"), t("12 of 40", "40 份中的 12 份")], [t("Review", "审核"), ""], [t("Ready", "开通"), ""],
  ]
  const steps = names.map(([title, description], i): Step => ({ id: String(i), title: title!, description: description || undefined, status: i === 2 ? "error" : i === 3 ? "skipped" : undefined, progress: i === 4 ? 0.3 : undefined }))
  return (
    <div className="flex w-full flex-col gap-10">
      <StepTrack steps={steps} current="4" onStepSelect={() => {}} />
      <StepTrack steps={steps} current="4" onStepSelect={() => {}} orientation="vertical" className="max-w-sm" />
      <StepTrack steps={Array.from({ length: 14 }, (_, i) => ({ id: String(i), title: t(\`Part \${i + 1}\`, \`第 \${i + 1} 部分\`) }))} current="8" onStepSelect={() => {}} />
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  vertical: () => <Playground orientation="vertical" skip />,
  trouble: () => <Playground trouble skip />,
  one: () => <Playground start={0} />,
  finished: () => <Playground start={5} />,
  unknown: () => {
    const [current, setCurrent] = React.useState("acount")
    return (
      <div className="flex w-full flex-col items-start gap-8">
        <StepTrack steps={useSteps()} current={current} onStepSelect={setCurrent} />
        <Button variant="outline" onClick={() => setCurrent("company")}>Begin</Button>
      </div>
    )
  },
  rtl: () => <div dir="rtl" className="w-full"><Playground skip /></div>,
}
`;export{t as default};
