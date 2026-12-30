const e=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { TagInput } from "@/registry/base-nova/components/holdfast-ui/tag-input"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

const team = [["ada.park@kelp.example", "Ada Park, design", "林夏，设计"], ["bruno@kelp.example", "Bruno Costa, support", "周远，客服"], ["chen.wei@kelp.example", "Chen Wei, platform", "沈南，平台"], ["dana@kelp.example", "Dana Okafor, design", "顾青林，设计"], ["ferry-desk@harbour.example", "Everyone at the ferry desk", "渡轮前台所有人"]]

function useMail() {
  const t = useT()
  return {
    validate: (tag: string) => (/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(tag) ? undefined : tag.includes("@") ? t("the part after the @ is not complete", "@ 后面没写完整") : t("not an address", "不是邮箱地址")),
    suggestions: team.map(([value, en, zh]) => ({ value: value!, detail: t(en!, zh!) })),
  }
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ collapse = 12, suggest = true, disabled = false }: { collapse?: number; suggest?: boolean; disabled?: boolean }) {
  const t = useT(), { validate, suggestions } = useMail()
  return (
    <div className="flex w-full max-w-lg flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="to" className="font-medium">{t("To", "收件人")}</label>
        <TagInput id="to" label={t("To", "收件人")} defaultValue={["ada.park@kelp.example", "chen.wei@kelp.example", "harbour@kelp"]} placeholder={t("name@example.com", "name@example.com")} {...{ validate, disabled, collapse }} {...(suggest && { suggestions })} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="topics" className="font-medium">{t("Labels", "标签")}</label>
        <TagInput id="topics" label={t("Labels", "标签")} defaultValue={t("Checkout, Winter release, Bug, Needs design, Accessibility, Payments, Phone, Follow up, Docs, Copy, Search, Speed, Onboarding, Emails, Invoices, Tax, Refunds, Reports", "结账流程, 冬季版本, 缺陷, 等设计, 无障碍, 支付, 手机端, 要跟进, 文档, 文案, 搜索, 速度, 新手引导, 邮件, 发票, 税率, 退款, 报表").split(", ")} {...{ disabled, collapse }} />
      </div>
    </div>
  )
}

function Worst() {
  const t = useT(), { validate } = useMail()
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <TagInput label={t("Tags", "标签")} collapse={0} defaultValue={["Donaudampfschifffahrtsgesellschaftskapitaensmuetzenabzeichen", t("the longest tag that anybody has ever put into one single field of a form", "有人往一个输入框里放过的最长最长最长最长最长最长最长最长的一枚标签"), "a", ...Array.from({ length: 60 }, (_, i) => t(\`Tag \${i + 1}\`, \`标签 \${i + 1}\`))]} />
      <TagInput label={t("Addresses", "地址")} collapse={2} validate={validate} defaultValue={["ada.park@kelp.example", "bruno@kelp.example", "chen", "dana@", "ferry-desk@harbour.example"]} />
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  empty: () => { const t = useT(); return <div className="w-full max-w-sm"><TagInput label={t("To", "收件人")} placeholder={t("Type an address and press Enter", "输入邮箱，回车确认")} /></div> },
  one: () => {
    const [value, setValue] = React.useState(["alpha", "beta", "gamma"])
    const [log, setLog] = React.useState(0)
    return (
      <div className="flex w-full max-w-sm flex-col gap-3">
        <TagInput aria-label="Tags" name="tags" value={value} collapse={5} validate={(tag) => (tag.length > 8 ? "too long" : undefined)} onValueChange={(tags) => { setValue(tags); setLog((n) => n + 1) }} />
        <output data-testid="value">{value.join("|")}</output>
        <output data-testid="changes">{log}</output>
      </div>
    )
  },
  /** In a form, with a row around it. The parent takes three at most. */
  form: () => {
    const [value, setValue] = React.useState<string[]>([])
    const [sent, setSent] = React.useState<string>()
    return (
      <form className="flex w-full max-w-sm flex-col gap-1" onSubmit={(event) => { event.preventDefault(); setSent(JSON.stringify([...new FormData(event.currentTarget)])) }}>
        <FormRow label="Topics" hint="Three at most." required error={sent && !value.length ? "Add at least one topic." : undefined}>
          {(control) => <TagInput {...control} name="topic" value={value} onValueChange={(tags) => setValue(tags.slice(0, 3))} />}
        </FormRow>
        <FormRow label="Old topics">{(control) => <TagInput {...control} name="old" defaultValue={["archive"]} disabled />}</FormRow>
        <Button type="submit" className="self-start">Save</Button>
        <output data-testid="sent">{sent}</output>
      </form>
    )
  },
  mail: () => { const { validate, suggestions } = useMail(); return <div className="w-full max-w-md"><TagInput label="To" {...{ validate, suggestions }} /></div> },
}
`;export{e as default};
