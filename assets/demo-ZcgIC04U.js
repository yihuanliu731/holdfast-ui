const e=`import * as React from "react"

import { Checkbox } from "@/registry/base-nova/ui/checkbox"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { Input } from "@/registry/base-nova/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/registry/base-nova/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/base-nova/ui/select"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { NumberScrub } from "@/registry/base-nova/components/holdfast-ui/number-scrub"
import { DangerAction, DangerZone, PageSettings, SettingsGroup } from "@/registry/base-nova/components/holdfast-ui/page-settings"

import { Frame, say, useT } from "../page-shell/demo"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** The saved values, the values on screen, and what a group needs to know about them. */
function useGroup<T extends object>(initial: T, fails: () => boolean) {
  const t = useT()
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
        if (fails()) throw new Error(t("The server did not answer.", "服务器没有响应。"))
        setSaved(draft)
      },
    },
  }
}

const options = (...labels: string[]) => labels.map((label) => ({ value: label, label }))

function Pick({ control, value, items, onChange }: { control: object; value: string; items: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(String(next))}>
      <SelectTrigger {...control} className="max-w-full sm:w-52">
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
  const t = useT()
  // What is saved stays the same in both languages; only what is read changes.
  const zones = [{ value: "UTC", label: "UTC" }, { value: "Europe/London", label: t("Europe/London", "伦敦") }, { value: "Asia/Shanghai", label: t("Asia/Shanghai", "上海") }]
  const frequencies = [{ value: "Every day", label: t("Every day", "每天") }, { value: "Only failures", label: t("Only failures", "仅失败时") }, { value: "Never", label: t("Never", "从不") }]
  const general = useGroup({ language: t("English", "中文"), zone: "UTC" }, fails)
  const email = useGroup({ digest: true, mentions: true, frequency: "Every day" }, fails)
  const workspace = useGroup({ name: "Kelp", address: "kelp" }, fails)
  const team = useGroup({ role: "member", invite: true, twice: true }, fails)
  const builds = useGroup({ auto: true, minutes: 500, keep: "30" }, fails)
  const bill = useGroup({ to: "billing@kelp.example", limit: 1200 }, fails)
  const roles = [{ value: "member", label: t("Can publish", "可以发布") }, { value: "viewer", label: t("Can look", "只能看") }, { value: "admin", label: t("Can do everything", "什么都能做") }]
  const spans = ["7", "30", "90"].map((value) => ({ value, label: t(\`\${value} days\`, \`\${value} 天\`) }))
  const [done, setDone] = React.useState<string[]>([])

  return (
    <Frame at="#/settings" width="wide">
      <PageSettings outline title={t("Settings", "设置")} description={text || t("Each group is saved on its own.", "每一组设置单独保存。")}>
        <SettingsGroup title={t("Workspace", "工作区")} description={t("What your team and your customers see.", "同事和客户看到的名字和地址。")} {...workspace.group}>
          <FormRow label={t("Name", "名称")} labelPosition="apart">
            {(control) => <Input {...control} className="sm:w-72" value={workspace.draft.name} onChange={(event) => workspace.set({ name: event.target.value })} />}
          </FormRow>
          <FormRow label={t("Address", "地址")} hint={t("Links from before keep working for 30 days.", "改了以后，旧链接还能用 30 天。")} labelPosition="apart">
            {(control) => (
              <InputGroup className="sm:w-72 pointer-coarse:h-11.5 pointer-coarse:[&>input]:h-full">
                <InputGroupInput {...control} value={workspace.draft.address} onChange={(event) => workspace.set({ address: event.target.value })} />
                <InputGroupAddon align="inline-end"><InputGroupText>.example</InputGroupText></InputGroupAddon>
              </InputGroup>
            )}
          </FormRow>
        </SettingsGroup>
        <SettingsGroup title={t("Region", "语言和地区")} description={t("How dates and texts are shown to you.", "日期和文字的显示方式。")} {...general.group}>
          <FormRow label={t("Language", "语言")} labelPosition="apart">
            {(control) => <Pick control={control} value={general.draft.language} items={options("English", "中文", text || "Deutsch")} onChange={(language) => general.set({ language })} />}
          </FormRow>
          <FormRow label={t("Time zone", "时区")} labelPosition="apart">
            {(control) => <Pick control={control} value={general.draft.zone} items={zones} onChange={(zone) => general.set({ zone })} />}
          </FormRow>
        </SettingsGroup>
        <SettingsGroup title={text || t("Email", "邮件通知")} {...email.group}>
          <FormRow label={t("Weekly digest", "每周摘要")} hint={text || t("What changed, every Monday.", "每周一汇总上周的变化。")} labelPosition="apart">
            {(control) => <Checkbox {...control} checked={email.draft.digest} onCheckedChange={(digest) => email.set({ digest })} />}
          </FormRow>
          <FormRow label={t("Mentions", "提及我时")} labelPosition="apart">
            {(control) => <Checkbox {...control} checked={email.draft.mentions} onCheckedChange={(mentions) => email.set({ mentions })} />}
          </FormRow>
          <FormRow label={t("Run reports", "运行报告")} labelPosition="apart">
            {(control) => <Pick control={control} value={email.draft.frequency} items={frequencies} onChange={(frequency) => email.set({ frequency })} />}
          </FormRow>
        </SettingsGroup>
        <SettingsGroup title={t("Team", "成员")} description={t("4 people, 3 seats free.", "4 人，还有 3 个空位。")} {...team.group}>
          <FormRow label={t("New people", "新来的人")} hint={t("What somebody may do right after joining.", "刚加入时能做什么。")} labelPosition="apart">
            {(control) => <Pick control={control} value={team.draft.role} items={roles} onChange={(role) => team.set({ role })} />}
          </FormRow>
          <FormRow label={t("Everybody may invite", "谁都可以邀请")} hint={t("Otherwise only admins can.", "不勾的话，只有管理员可以。")} labelPosition="apart">
            {(control) => <Checkbox {...control} checked={team.draft.invite} onCheckedChange={(invite) => team.set({ invite })} />}
          </FormRow>
          <FormRow label={t("Sign in with two steps", "登录要两步验证")} hint={t("Linus has not set it up and would be asked next time.", "沈南还没设置，下次登录时会要求他设置。")} labelPosition="apart">
            {(control) => <Checkbox {...control} checked={team.draft.twice} onCheckedChange={(twice) => team.set({ twice })} />}
          </FormRow>
        </SettingsGroup>
        <SettingsGroup title={t("Builds", "构建")} description={t("412 of 500 minutes are used this month.", "这个月用了 412 分钟，共 500 分钟。")} {...builds.group}>
          <FormRow label={t("Build every push", "推送后自动构建")} labelPosition="apart">
            {(control) => <Checkbox {...control} checked={builds.draft.auto} onCheckedChange={(auto) => builds.set({ auto })} />}
          </FormRow>
          <FormRow label={t("Most minutes a month", "每月最多")} hint={t("Builds wait once it is reached.", "用完后，新的构建会排队等着。")} labelPosition="apart">
            {(control) => <NumberScrub {...control} className="sm:w-52" value={builds.draft.minutes} onValueChange={(minutes) => builds.set({ minutes: minutes ?? 0 })} min={0} max={5000} step={50} unit={t("min", "分钟")} />}
          </FormRow>
          <FormRow label={t("Keep previews for", "预览保留")} labelPosition="apart">
            {(control) => <Pick control={control} value={builds.draft.keep} items={spans} onChange={(keep) => builds.set({ keep })} />}
          </FormRow>
        </SettingsGroup>
        <SettingsGroup title={t("Billing", "账单")} description={t("Team plan, $599 a month. The next bill comes on Jan 1.", "团队版，每月 ¥599，下一张账单在 1 月 1 日。")} {...bill.group}>
          <FormRow label={t("Bills go to", "账单寄给")} labelPosition="apart">
            {(control) => <Input {...control} type="email" className="sm:w-72" value={bill.draft.to} onChange={(event) => bill.set({ to: event.target.value })} />}
          </FormRow>
          <FormRow label={t("Tell me from", "超过这个数提醒我")} labelPosition="apart">
            {(control) => <NumberScrub {...control} className="sm:w-52" value={bill.draft.limit} onValueChange={(limit) => bill.set({ limit: limit ?? 0 })} min={0} max={20000} step={100} format={{ style: "currency", currency: t("USD", "CNY"), maximumFractionDigits: 0 }} />}
          </FormRow>
        </SettingsGroup>
        <DangerZone>
          <DangerAction
            title={t("Clear run history", "清空运行记录")}
            description={text || t("Removes the logs of every finished run.", "删除所有已结束运行的日志。")}
            actionLabel={t("Clear history", "清空记录")}
            ask={{ title: t("Clear all run history?", "清空全部运行记录？"), consequences: [t("1,284 logs", "1,284 条日志")], confirmText: t("Clear history", "清空记录") }}
            run={async () => {
              await wait(200)
              setDone((all) => [...all, "history"])
              say(t("Run history cleared", "运行记录已清空"))
            }}
          />
          <DangerAction
            title={t("Delete workspace", "删除工作区")}
            description={t("Everything in it goes, for everyone.", "里面的所有内容都会删除，对所有人生效。")}
            actionLabel={text ? t(\`Delete \${text}\`, \`删除\${text}\`) : t("Delete workspace", "删除工作区")}
            ask={{ title: t("Delete the workspace?", "删除这个工作区？"), consequences: [t("23 projects", "23 个项目"), t("Access for 4 teammates", "4 位成员的访问权限")], confirmText: t("Delete workspace", "删除工作区") }}
            run={() => {
              setDone((all) => [...all, "workspace"])
              say(t("Workspace deleted. The example goes on as before.", "工作区已删除，示例照旧能用"))
            }}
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

/** Two groups need no list beside them. */
function Short() {
  const t = useT(), one = useGroup({ on: true }, () => false)
  return (
    <Frame at="#/settings" width="form">
      <PageSettings title={t("Settings", "设置")}>
        <SettingsGroup title={t("Email", "邮件通知")} {...one.group}>
          <FormRow label={t("Weekly digest", "每周摘要")} labelPosition="apart">{(control) => <Checkbox {...control} checked={one.draft.on} onCheckedChange={(on) => one.set({ on })} />}</FormRow>
        </SettingsGroup>
      </PageSettings>
    </Frame>
  )
}

function Worst() {
  const t = useT()
  return <Settings text={t("Pneumonoultramicroscopicsilicovolcanoconiosis".repeat(2), "名字长得一行放不下".repeat(8))} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  short: () => <Short />,
  failingOnce: () => <Settings outcome="once" />,
  worst: () => <Worst />,
}
`;export{e as default};
