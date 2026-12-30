const e=`import * as React from "react"

import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { SearchSelect, type SearchSelectOption } from "@/registry/base-nova/components/holdfast-ui/search-select"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const people: SearchSelectOption[] = [
  { value: "u1", label: "Alice Chen", description: "Design" },
  { value: "u2", label: "Alan Brooks", description: "Platform" },
  { value: "u3", label: "Bruno Silva", description: "Support" },
  { value: "u4", label: "Chiara Rossi", description: "Finance" },
  { value: "u5", label: "Dana Okafor", description: "Design" },
  { value: "u6", label: "Emre Yildiz", description: "Platform", disabled: true },
]
const chinese = [["林夏", "设计"], ["林知远", "平台"], ["周远", "客服"], ["沈南", "财务"], ["顾青", "设计"], ["陆一鸣", "平台"]]
const peopleIn = {
  en: people,
  zh: people.map((p, i) => ({ ...p, label: chinese[i][0], description: chinese[i][1] })),
}
const match = (query: string, from = people) => from.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()))

function Field({ children }: { children: (id: string) => React.ReactNode }) {
  const id = React.useId()
  const t = useT()
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{t("Reviewer", "审阅人")}</label>
      {children(id)}
    </div>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ source = "server", outcome = "success", delay = 600, disabled = false }: { source?: string; outcome?: string; delay?: number; disabled?: boolean }) {
  const [value, setValue] = React.useState<string | null>(null)
  const people = peopleIn[useLocale()]
  return (
    <Field>
      {(id) =>
        source === "local" ? (
          <SearchSelect id={id} disabled={disabled} options={outcome === "empty" ? [] : people} value={value} onValueChange={setValue} />
        ) : (
          <SearchSelect
            key={outcome}
            id={id}
            disabled={disabled}
            value={value}
            onValueChange={setValue}
            onSearch={async (query) => {
              await wait(delay)
              if (outcome === "failure") throw new Error("network")
              return outcome === "empty" ? [] : match(query, people)
            }}
          />
        )
      }
    </Field>
  )
}

/** A server that writes down what it was asked, for the tests. */
function Logged({ answer, saved }: { answer: (query: string, call: number) => Promise<SearchSelectOption[]>; saved?: SearchSelectOption }) {
  const [value, setValue] = React.useState<string | null>(saved?.value ?? null)
  const [calls, setCalls] = React.useState<string[]>([])
  const count = React.useRef(0)
  return (
    <>
      <Field>
        {(id) => (
          <SearchSelect
            id={id}
            value={value}
            onValueChange={setValue}
            selectedOption={saved}
            onSearch={(query) => {
              setCalls((all) => [...all, query])
              return answer(query, ++count.current)
            }}
          />
        )}
      </Field>
      <p className="text-sm text-muted-foreground">Chosen: <output data-testid="value">{value ?? "none"}</output></p>
      <output data-testid="calls" hidden>{JSON.stringify(calls)}</output>
    </>
  )
}

function Local({ options }: { options: SearchSelectOption[] }) {
  const [value, setValue] = React.useState<string | null>(null)
  const t = useT()
  return (
    <>
      <Field>{(id) => <SearchSelect id={id} options={options} value={value} onValueChange={setValue} />}</Field>
      <p className="text-sm text-muted-foreground">{t("Chosen: ", "已选：")}<output data-testid="value">{value ?? t("none", "无")}</output></p>
    </>
  )
}

const crowd = (long: string, about: string, project: string, archived: string): SearchSelectOption[] => [
  { value: "long", label: long, description: about },
  ...Array.from({ length: 1000 }, (_, i) => ({ value: \`n\${i}\`, label: \`\${project} \${i + 1}\`, description: i % 2 ? archived : undefined })),
]
const many = {
  en: crowd("Pneumonoultramicroscopicsilicovolcanoconiosisresearchandpreventionworkinggroup", "A team whose description goes on for a long while, about everything it is responsible for and everyone it reports to, across every region.", "Project", "Archived last year"),
  zh: crowd("名字长得一行放不下的研究与预防联合工作小组".repeat(3), "这个团队的介绍写得很长，从它负责的每一件事，到它向哪些人汇报，覆盖了所有地区，一直说个没完。", "项目", "去年已归档"),
}

function Normal() {
  return <Local options={peopleIn[useLocale()]} />
}

function Worst() {
  return <Local options={many[useLocale()]} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Normal />,
  worst: () => <Worst />,
  empty: () => <Local options={[]} />,
  remote: () => <Logged answer={async (query) => (await wait(150), match(query))} />,
  slow: () => <Logged answer={async (query) => (await wait(1500), match(query))} />,
  // The first request is the slowest and ignores the abort signal.
  race: () => <Logged answer={async (query) => (await wait(query === "al" ? 900 : 50), match(query))} />,
  failing: () => <Logged answer={async (query, call) => { await wait(100); if (call === 1) throw new Error("network"); return match(query) }} />,
  saved: () => <Logged saved={{ value: "u9", label: "Zoë Martin" }} answer={async (query) => (await wait(100), match(query))} />,
}
`;export{e as default};
