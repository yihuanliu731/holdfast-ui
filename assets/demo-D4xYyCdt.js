const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { Checkbox } from "@/registry/base-nova/ui/checkbox"
import { Input } from "@/registry/base-nova/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/base-nova/ui/select"
import { Textarea } from "@/registry/base-nova/ui/textarea"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { FormRow, FormSummary, type FormRowProps } from "@/registry/base-nova/components/holdfast-ui/form-row"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

function RoleSelect({ control }: { control: Parameters<FormRowProps["children"]>[0] }) {
  const t = useT()
  const roles = [{ value: "viewer", label: t("Viewer", "查看者") }, { value: "editor", label: t("Editor", "编辑者") }]
  return (
    <Select items={roles}>
      <SelectTrigger {...control} className="w-full">
        <SelectValue placeholder={t("Pick a role", "选择角色")} />
      </SelectTrigger>
      <SelectContent>
        {roles.map((role) => <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

function InviteForm({ labelPosition, late = false }: { labelPosition?: FormRowProps["labelPosition"]; late?: boolean }) {
  const [name, setName] = React.useState("")
  const [note, setNote] = React.useState("")
  const [attempt, setAttempt] = React.useState(0)
  const [checked, setChecked] = React.useState(false)
  const t = useT()
  const errors = checked
    ? [
        ...(name.trim() ? [] : [{ id: "invite-name", label: t("Name", "姓名"), message: t("Enter a name.", "请填写姓名。") }]),
        ...(note.length >= 3 ? [] : [{ id: "invite-note", label: t("Note", "附言"), message: t("Write at least 3 characters.", "至少写 3 个字。") }]),
      ]
    : []
  const error = (id: string) => errors.find((e) => e.id === id)?.message
  return (
    <form
      noValidate
      className="flex w-full max-w-xl flex-col gap-1"
      onSubmit={(event) => {
        event.preventDefault()
        const fail = () => { setChecked(true); if (!name.trim() || note.length < 3) setAttempt((n) => n + 1) }
        // \`late\` stands for a server check: the count goes up first, the errors arrive afterwards.
        if (late) { setAttempt((n) => n + 1); setTimeout(() => setChecked(true), 200) } else fail()
      }}
    >
      <FormSummary errors={errors} attempt={attempt} />
      <FormRow id="invite-name" label={t("Name", "姓名")} required error={error("invite-name")} labelPosition={labelPosition}>
        {(control) => <Input {...control} value={name} onChange={(e) => setName(e.target.value)} />}
      </FormRow>
      <FormRow id="invite-note" label={t("Note", "附言")} hint={t("Sent with the invitation.", "随邀请一起发送。")} error={error("invite-note")} labelPosition={labelPosition}>
        {(control) => <Textarea {...control} value={note} onChange={(e) => setNote(e.target.value)} />}
      </FormRow>
      <FormRow label={t("Role", "角色")} labelPosition={labelPosition}>
        {(control) => <RoleSelect control={control} />}
      </FormRow>
      <Button type="submit" className="self-start">{t("Send invitation", "发送邀请")}</Button>
    </form>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ showError = false, required = true, labelPosition, ...props }: { showError?: boolean } & Partial<FormRowProps>) {
  const t = useT()
  return (
    <FormRow
      label={t("Email", "邮箱")}
      hint={t("We only use it to sign you in.", "仅用于登录。")}
      {...props}
      required={required}
      labelPosition={labelPosition}
      error={showError ? t("Enter an address like name@example.com.", "请输入类似 name@example.com 的邮箱地址。") : undefined}
    >
      {(control) => <Input {...control} type="email" />}
    </FormRow>
  )
}

function Toggled({ labelPosition, message }: { labelPosition?: FormRowProps["labelPosition"]; message: string }) {
  const [wrong, setWrong] = React.useState(false)
  const error = wrong ? message : undefined
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <Button variant="outline" className="self-start" onClick={() => setWrong((w) => !w)}>Toggle errors</Button>
      <FormRow label="Name" required hint="As on your badge." error={error} labelPosition={labelPosition}>{(control) => <Input {...control} />}</FormRow>
      <FormRow label="Note" error={error} labelPosition={labelPosition}>{(control) => <Textarea {...control} />}</FormRow>
      <FormRow label="Role" error={error} labelPosition={labelPosition}>{(control) => <RoleSelect control={control} />}</FormRow>
      <p data-testid="after">After the form</p>
    </div>
  )
}

/** Rows of a settings page. */
function Apart() {
  const t = useT()
  const [wrong, setWrong] = React.useState(false)
  const error = wrong ? t("Pick at least one.", "至少选一个。") : undefined
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Button variant="outline" className="self-start" onClick={() => setWrong((w) => !w)}>{t("Toggle errors", "切换报错")}</Button>
      <div className="flex flex-col">
        <FormRow label={t("Role", "角色")} labelPosition="apart">{(control) => <RoleSelect control={control} />}</FormRow>
        <FormRow label={t("Weekly digest", "每周摘要")} hint={t("Every Monday.", "每周一。")} error={error} labelPosition="apart">{(control) => <Checkbox {...control} />}</FormRow>
        <FormRow label={t("Mentions", "提及我时")} labelPosition="apart">{(control) => <Checkbox {...control} defaultChecked />}</FormRow>
      </div>
    </div>
  )
}

function Worst() {
  const t = useT()
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <FormSummary attempt={1} errors={[{ id: "worst", label: t("Pneumonoultramicroscopicsilicovolcanoconiosis_identifier", "名字长得一行放不下的项目唯一标识".repeat(3)), message: t("Use fewer than 64 characters, without spaces, slashes or any of the reserved words listed in the naming guide.", "长度要少于 64 个字符，不能包含空格、斜杠，也不能使用命名规范里列出的任何保留字。") }]} />
      {(["top", "left"] as const).map((position) => (
        <FormRow
          key={position}
          id={position === "top" ? "worst" : undefined}
          labelPosition={position}
          required
          label={t(\`The name everyone will see on invoices, emails and the public status page (\${position})\`, \`所有人都会在发票、邮件和公开状态页上看到的名称（标签在\${position === "top" ? "上方" : "左侧"}）\`)}
          hint="https://example.com/a/very/long/address/that/does/not/break/anywhere/at/all/because/it/has/no/spaces"
          error={t("Pneumonoultramicroscopicsilicovolcanoconiosispneumonoultramicroscopicsilicovolcanoconiosis is too long.", \`“\${"长得过分的名称".repeat(10)}”太长了。\`)}
        >
          {(control) => <Input {...control} defaultValue={t("Pneumonoultramicroscopicsilicovolcanoconiosis", "长得过分的名称".repeat(8))} />}
        </FormRow>
      ))}
    </div>
  )
}

function Empty() {
  const t = useT()
  return <FormRow label={t("Nickname", "昵称")}>{(control) => <Input {...control} />}</FormRow>
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <InviteForm />,
  left: () => <InviteForm labelPosition="left" />,
  late: () => <InviteForm late />,
  toggled: () => <Toggled message="Fill this in." />,
  toggledLeft: () => <Toggled labelPosition="left" message="Fill this in." />,
  long: () => <Toggled message="This value is already used by another project in your organisation. Pick a different one, or ask an owner to archive the old project first." />,
  apart: () => <Apart />,
  worst: () => <Worst />,
  empty: () => <Empty />,
}
`;export{e as default};
