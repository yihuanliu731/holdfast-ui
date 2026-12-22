import * as React from "react"

import { SearchSelect, type SearchSelectOption } from "@/registry/base-nova/components/holdfast-ui/search-select"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

const people: SearchSelectOption[] = [
  { value: "u1", label: "Alice Chen", description: "Design" },
  { value: "u2", label: "Alan Brooks", description: "Platform" },
  { value: "u3", label: "Bruno Silva", description: "Support" },
  { value: "u4", label: "Chiara Rossi", description: "Finance" },
  { value: "u5", label: "Dana Okafor", description: "Design" },
  { value: "u6", label: "Emre Yildiz", description: "Platform", disabled: true },
]
const match = (query: string) => people.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()))

function Field({ children }: { children: (id: string) => React.ReactNode }) {
  const id = React.useId()
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">Reviewer</label>
      {children(id)}
    </div>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ source = "server", outcome = "success", delay = 600, disabled = false }: { source?: string; outcome?: string; delay?: number; disabled?: boolean }) {
  const [value, setValue] = React.useState<string | null>(null)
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
              return outcome === "empty" ? [] : match(query)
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
      <output data-testid="calls" className="sr-only">{JSON.stringify(calls)}</output>
    </>
  )
}

function Local({ options }: { options: SearchSelectOption[] }) {
  const [value, setValue] = React.useState<string | null>(null)
  return (
    <>
      <Field>{(id) => <SearchSelect id={id} options={options} value={value} onValueChange={setValue} />}</Field>
      <p className="text-sm text-muted-foreground">Chosen: <output data-testid="value">{value ?? "none"}</output></p>
    </>
  )
}

const many: SearchSelectOption[] = [
  { value: "long", label: "Pneumonoultramicroscopicsilicovolcanoconiosisresearchandpreventionworkinggroup", description: "A team whose description goes on for a long while, about everything it is responsible for and everyone it reports to, across every region." },
  ...Array.from({ length: 1000 }, (_, i) => ({ value: `n${i}`, label: `Project ${i + 1}`, description: i % 2 ? "Archived last year" : undefined })),
]

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Local options={people} />,
  worst: () => <Local options={many} />,
  empty: () => <Local options={[]} />,
  remote: () => <Logged answer={async (query) => (await wait(150), match(query))} />,
  slow: () => <Logged answer={async (query) => (await wait(1500), match(query))} />,
  // The first request is the slowest and ignores the abort signal.
  race: () => <Logged answer={async (query) => (await wait(query === "al" ? 900 : 50), match(query))} />,
  failing: () => <Logged answer={async (query, call) => { await wait(100); if (call === 1) throw new Error("network"); return match(query) }} />,
  saved: () => <Logged saved={{ value: "u9", label: "Zoë Martin" }} answer={async (query) => (await wait(100), match(query))} />,
}
