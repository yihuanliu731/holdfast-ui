import * as React from "react"

import { Input } from "@/registry/base-nova/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/base-nova/ui/select"
import { Textarea } from "@/registry/base-nova/ui/textarea"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { PageForm } from "@/registry/base-nova/components/holdfast-ui/page-form"

import { Frame } from "../page-shell/demo"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const visibility = [
  { value: "private", label: "Only the team" },
  { value: "public", label: "Anyone with the link" },
]
const blank = { name: "", address: "", about: "", visibility: "private" }

function NewProject({ initial = blank, outcome = "success", delay = 500, hint }: { initial?: typeof blank; outcome?: string; delay?: number; hint?: string }) {
  const [saved, setSaved] = React.useState(initial)
  const [draft, setDraft] = React.useState(initial)
  const [saves, setSaves] = React.useState(0)
  const [cancelled, setCancelled] = React.useState(false)
  const tries = React.useRef(0)
  const set = (key: keyof typeof blank) => (value: string) => setDraft((old) => ({ ...old, [key]: value }))

  return (
    <Frame width="form">
      <PageForm
        title="New project"
        description="You can change all of this later."
        dirty={JSON.stringify(draft) !== JSON.stringify(saved)}
        validate={() => [
          ...(draft.name.trim() ? [] : [{ id: "project-name", label: "Name", message: "Enter a name." }]),
          ...(/^[a-z0-9-]*$/.test(draft.address) ? [] : [{ id: "project-address", label: "Address", message: "Use small letters, numbers and dashes." }]),
        ]}
        onSubmit={async () => {
          await wait(delay)
          if (outcome === "failure" || (outcome === "once" && tries.current++ === 0)) throw new Error("The server did not answer.")
          if (draft.address === "taken") return [{ id: "project-address", label: "Address", message: "That address is taken. Pick another one." }]
          setSaved(draft)
          setSaves((n) => n + 1)
        }}
        onCancel={() => {
          setDraft(saved)
          setCancelled(true)
        }}
      >
        {(error) => (
          <>
            <FormRow id="project-name" label="Name" required error={error("project-name")}>
              {(control) => <Input {...control} value={draft.name} onChange={(e) => set("name")(e.target.value)} />}
            </FormRow>
            <FormRow id="project-address" label="Address" hint={hint ?? "The last part of the public link."} error={error("project-address")}>
              {(control) => <Input {...control} value={draft.address} onChange={(e) => set("address")(e.target.value)} />}
            </FormRow>
            <FormRow label="About">{(control) => <Textarea {...control} value={draft.about} onChange={(e) => set("about")(e.target.value)} />}</FormRow>
            <FormRow label="Who can see it">
              {(control) => (
                <Select items={visibility} value={draft.visibility} onValueChange={(value) => set("visibility")(String(value))}>
                  <SelectTrigger {...control} className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {visibility.map((option) => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </FormRow>
          </>
        )}
      </PageForm>
      <p className="sr-only">
        <span data-testid="saves">{saves}</span>
        <span data-testid="cancelled">{String(cancelled)}</span>
      </p>
    </Frame>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "success", delay = 500 }: { outcome?: string; delay?: number }) {
  return <NewProject outcome={outcome} delay={delay} />
}

const long = "Pneumonoultramicroscopicsilicovolcanoconiosis"

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  failingOnce: () => <NewProject outcome="once" delay={200} />,
  worst: () => <NewProject initial={{ name: long.repeat(3), address: "NOT allowed", about: `${long} `.repeat(40), visibility: "public" }} hint={long.repeat(4)} />,
  empty: () => <NewProject />,
}
