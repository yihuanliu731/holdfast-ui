import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { Input } from "@/registry/base-nova/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/base-nova/ui/select"
import { Textarea } from "@/registry/base-nova/ui/textarea"
import { FormRow, FormSummary, type FormRowProps } from "@/registry/base-nova/components/holdfast-ui/form-row"

const roles = [{ value: "viewer", label: "Viewer" }, { value: "editor", label: "Editor" }]

function RoleSelect({ control }: { control: Parameters<FormRowProps["children"]>[0] }) {
  return (
    <Select items={roles}>
      <SelectTrigger {...control} className="w-full">
        <SelectValue placeholder="Pick a role" />
      </SelectTrigger>
      <SelectContent>
        {roles.map((role) => <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

function InviteForm({ labelPosition, late = false }: { labelPosition?: "top" | "left"; late?: boolean }) {
  const [name, setName] = React.useState("")
  const [note, setNote] = React.useState("")
  const [attempt, setAttempt] = React.useState(0)
  const [checked, setChecked] = React.useState(false)
  const errors = checked
    ? [
        ...(name.trim() ? [] : [{ id: "invite-name", label: "Name", message: "Enter a name." }]),
        ...(note.length >= 3 ? [] : [{ id: "invite-note", label: "Note", message: "Write at least 3 characters." }]),
      ]
    : []
  const error = (id: string) => errors.find((e) => e.id === id)?.message
  return (
    <form
      noValidate
      className="flex w-full max-w-xl flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const fail = () => { setChecked(true); if (!name.trim() || note.length < 3) setAttempt((n) => n + 1) }
        // `late` stands for a server check: the count goes up first, the errors arrive afterwards.
        if (late) { setAttempt((n) => n + 1); setTimeout(() => setChecked(true), 200) } else fail()
      }}
    >
      <FormSummary errors={errors} attempt={attempt} />
      <FormRow id="invite-name" label="Name" required error={error("invite-name")} labelPosition={labelPosition}>
        {(control) => <Input {...control} value={name} onChange={(e) => setName(e.target.value)} />}
      </FormRow>
      <FormRow id="invite-note" label="Note" hint="Sent with the invitation." error={error("invite-note")} labelPosition={labelPosition}>
        {(control) => <Textarea {...control} value={note} onChange={(e) => setNote(e.target.value)} />}
      </FormRow>
      <FormRow label="Role" labelPosition={labelPosition}>
        {(control) => <RoleSelect control={control} />}
      </FormRow>
      <Button type="submit" className="self-start">Send invitation</Button>
    </form>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ showError = false, required = true, labelPosition, ...props }: { showError?: boolean } & Partial<FormRowProps>) {
  return (
    <FormRow
      label="Email"
      hint="We only use it to sign you in."
      {...props}
      required={required}
      labelPosition={labelPosition}
      error={showError ? "Enter an address like name@example.com." : undefined}
    >
      {(control) => <Input {...control} type="email" />}
    </FormRow>
  )
}

function Toggled({ labelPosition, message }: { labelPosition?: "top" | "left"; message: string }) {
  const [wrong, setWrong] = React.useState(false)
  const error = wrong ? message : undefined
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Button variant="outline" className="self-start" onClick={() => setWrong((w) => !w)}>Toggle errors</Button>
      <FormRow label="Name" required hint="As on your badge." error={error} labelPosition={labelPosition}>{(control) => <Input {...control} />}</FormRow>
      <FormRow label="Note" error={error} labelPosition={labelPosition}>{(control) => <Textarea {...control} />}</FormRow>
      <FormRow label="Role" error={error} labelPosition={labelPosition}>{(control) => <RoleSelect control={control} />}</FormRow>
      <p data-testid="after">After the form</p>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <InviteForm />,
  left: () => <InviteForm labelPosition="left" />,
  late: () => <InviteForm late />,
  toggled: () => <Toggled message="Fill this in." />,
  toggledLeft: () => <Toggled labelPosition="left" message="Fill this in." />,
  long: () => <Toggled message="This value is already used by another project in your organisation. Pick a different one, or ask an owner to archive the old project first." />,
  worst: () => (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <FormSummary attempt={1} errors={[{ id: "worst", label: "Pneumonoultramicroscopicsilicovolcanoconiosis_identifier", message: "Use fewer than 64 characters, without spaces, slashes or any of the reserved words listed in the naming guide." }]} />
      {(["top", "left"] as const).map((position) => (
        <FormRow
          key={position}
          id={position === "top" ? "worst" : undefined}
          labelPosition={position}
          required
          label={`The name everyone will see on invoices, emails and the public status page (${position})`}
          hint="https://example.com/a/very/long/address/that/does/not/break/anywhere/at/all/because/it/has/no/spaces"
          error="Pneumonoultramicroscopicsilicovolcanoconiosispneumonoultramicroscopicsilicovolcanoconiosis is too long."
        >
          {(control) => <Input {...control} defaultValue="Pneumonoultramicroscopicsilicovolcanoconiosis" />}
        </FormRow>
      ))}
    </div>
  ),
  empty: () => <FormRow label="Nickname">{(control) => <Input {...control} />}</FormRow>,
}
