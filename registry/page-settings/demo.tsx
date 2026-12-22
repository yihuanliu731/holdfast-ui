import * as React from "react"

import { Checkbox } from "@/registry/base-nova/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/base-nova/ui/select"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { DangerAction, DangerZone, PageSettings, SettingsGroup } from "@/registry/base-nova/components/holdfast-ui/page-settings"

import { Frame } from "../page-shell/demo"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The saved values, the values on screen, and what a group needs to know about them. */
function useGroup<T extends object>(initial: T, fails: () => boolean) {
  const [saved, setSaved] = React.useState(initial)
  const [draft, setDraft] = React.useState(initial)
  return {
    draft,
    set: (change: Partial<T>) => setDraft((old) => ({ ...old, ...change })),
    group: {
      dirty: JSON.stringify(draft) !== JSON.stringify(saved),
      onReset: () => setDraft(saved),
      onSave: async () => {
        await wait(400)
        if (fails()) throw new Error("The server did not answer.")
        setSaved(draft)
      },
    },
  }
}

const options = (...labels: string[]) => labels.map((label) => ({ value: label, label }))

function Pick({ control, value, items, onChange }: { control: object; value: string; items: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(String(next))}>
      <SelectTrigger {...control} className="w-full sm:w-64">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function Settings({ outcome = "success", text = "" }: { outcome?: string; text?: string }) {
  const tries = React.useRef(0)
  const fails = () => outcome === "failure" || (outcome === "once" && tries.current++ === 0)
  const general = useGroup({ language: "English", zone: "UTC" }, fails)
  const email = useGroup({ digest: true, mentions: true, frequency: "Every day" }, fails)
  const [done, setDone] = React.useState<string[]>([])

  return (
    <Frame at="#/settings" width="form">
      <PageSettings title="Settings" description={text || "Each group is saved on its own."}>
        <SettingsGroup title="Region" description="How dates and texts are shown to you." {...general.group}>
          <FormRow label="Language" labelPosition="left">
            {(control) => <Pick control={control} value={general.draft.language} items={options("English", "中文", text || "Deutsch")} onChange={(language) => general.set({ language })} />}
          </FormRow>
          <FormRow label="Time zone" labelPosition="left">
            {(control) => <Pick control={control} value={general.draft.zone} items={options("UTC", "Europe/London", "Asia/Shanghai")} onChange={(zone) => general.set({ zone })} />}
          </FormRow>
        </SettingsGroup>
        <SettingsGroup title={text || "Email"} {...email.group}>
          <FormRow label="Weekly digest" hint={text || "What changed, every Monday."} labelPosition="left">
            {(control) => <Checkbox {...control} className="mt-1.5" checked={email.draft.digest} onCheckedChange={(digest) => email.set({ digest })} />}
          </FormRow>
          <FormRow label="Mentions" labelPosition="left">
            {(control) => <Checkbox {...control} className="mt-1.5" checked={email.draft.mentions} onCheckedChange={(mentions) => email.set({ mentions })} />}
          </FormRow>
          <FormRow label="Run reports" labelPosition="left">
            {(control) => <Pick control={control} value={email.draft.frequency} items={options("Every day", "Only failures", "Never")} onChange={(frequency) => email.set({ frequency })} />}
          </FormRow>
        </SettingsGroup>
        <DangerZone>
          <DangerAction
            title="Clear run history"
            description={text || "Removes the logs of every finished run."}
            actionLabel="Clear history"
            ask={{ title: "Clear all run history?", consequences: ["1,284 logs"], confirmText: "Clear history" }}
            run={async () => {
              await wait(200)
              setDone((all) => [...all, "history"])
            }}
          />
          <DangerAction
            title="Delete workspace"
            description="Everything in it goes, for everyone."
            actionLabel={text ? `Delete ${text}` : "Delete workspace"}
            ask={{ title: "Delete the workspace?", consequences: ["23 projects", "Access for 4 teammates"], confirmText: "Delete workspace" }}
            run={() => setDone((all) => [...all, "workspace"])}
          />
        </DangerZone>
      </PageSettings>
      <p className="sr-only" data-testid="done">{done.join(" ")}</p>
    </Frame>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ outcome = "success" }: { outcome?: string }) {
  return <Settings outcome={outcome} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  failingOnce: () => <Settings outcome="once" />,
  worst: () => <Settings text={"Pneumonoultramicroscopicsilicovolcanoconiosis".repeat(2)} />,
}
