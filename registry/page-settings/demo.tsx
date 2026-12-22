import * as React from "react"

import { Checkbox } from "@/registry/base-nova/ui/checkbox"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/base-nova/ui/select"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { DangerAction, DangerZone, PageSettings, SettingsGroup } from "@/registry/base-nova/components/holdfast-ui/page-settings"

import { Frame } from "../page-shell/demo"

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

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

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
  const t = useT()
  // What is saved stays the same in both languages; only what is read changes.
  const zones = [{ value: "UTC", label: "UTC" }, { value: "Europe/London", label: t("Europe/London", "伦敦") }, { value: "Asia/Shanghai", label: t("Asia/Shanghai", "上海") }]
  const frequencies = [{ value: "Every day", label: t("Every day", "每天") }, { value: "Only failures", label: t("Only failures", "仅失败时") }, { value: "Never", label: t("Never", "从不") }]
  const general = useGroup({ language: t("English", "中文"), zone: "UTC" }, fails)
  const email = useGroup({ digest: true, mentions: true, frequency: "Every day" }, fails)
  const [done, setDone] = React.useState<string[]>([])

  return (
    <Frame at="#/settings" width="form">
      <PageSettings title={t("Settings", "设置")} description={text || t("Each group is saved on its own.", "每一组设置单独保存。")}>
        <SettingsGroup title={t("Region", "语言和地区")} description={t("How dates and texts are shown to you.", "日期和文字的显示方式。")} {...general.group}>
          <FormRow label={t("Language", "语言")} labelPosition="left">
            {(control) => <Pick control={control} value={general.draft.language} items={options("English", "中文", text || "Deutsch")} onChange={(language) => general.set({ language })} />}
          </FormRow>
          <FormRow label={t("Time zone", "时区")} labelPosition="left">
            {(control) => <Pick control={control} value={general.draft.zone} items={zones} onChange={(zone) => general.set({ zone })} />}
          </FormRow>
        </SettingsGroup>
        <SettingsGroup title={text || t("Email", "邮件通知")} {...email.group}>
          <FormRow label={t("Weekly digest", "每周摘要")} hint={text || t("What changed, every Monday.", "每周一汇总上周的变化。")} labelPosition="left">
            {(control) => <Checkbox {...control} className="mt-1.5" checked={email.draft.digest} onCheckedChange={(digest) => email.set({ digest })} />}
          </FormRow>
          <FormRow label={t("Mentions", "提及我时")} labelPosition="left">
            {(control) => <Checkbox {...control} className="mt-1.5" checked={email.draft.mentions} onCheckedChange={(mentions) => email.set({ mentions })} />}
          </FormRow>
          <FormRow label={t("Run reports", "运行报告")} labelPosition="left">
            {(control) => <Pick control={control} value={email.draft.frequency} items={frequencies} onChange={(frequency) => email.set({ frequency })} />}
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
            }}
          />
          <DangerAction
            title={t("Delete workspace", "删除工作区")}
            description={t("Everything in it goes, for everyone.", "里面的所有内容都会删除，对所有人生效。")}
            actionLabel={text ? t(`Delete ${text}`, `删除${text}`) : t("Delete workspace", "删除工作区")}
            ask={{ title: t("Delete the workspace?", "删除这个工作区？"), consequences: [t("23 projects", "23 个项目"), t("Access for 4 teammates", "4 位成员的访问权限")], confirmText: t("Delete workspace", "删除工作区") }}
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

function Worst() {
  const t = useT()
  return <Settings text={t("Pneumonoultramicroscopicsilicovolcanoconiosis".repeat(2), "名字长得一行放不下".repeat(8))} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  failingOnce: () => <Settings outcome="once" />,
  worst: () => <Worst />,
}
