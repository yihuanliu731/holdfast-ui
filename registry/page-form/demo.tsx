import * as React from "react"

import { Input } from "@/registry/base-nova/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/registry/base-nova/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/base-nova/ui/select"
import { Textarea } from "@/registry/base-nova/ui/textarea"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { PageForm } from "@/registry/base-nova/components/holdfast-ui/page-form"

import { Frame } from "../page-shell/demo"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const blank = { name: "", address: "", about: "", visibility: "private" }

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

function NewProject({ initial = blank, outcome = "success", delay = 500, hint }: { initial?: typeof blank; outcome?: string; delay?: number; hint?: string }) {
  const [saved, setSaved] = React.useState(initial)
  const [draft, setDraft] = React.useState(initial)
  const [saves, setSaves] = React.useState(0)
  const [cancelled, setCancelled] = React.useState(false)
  const tries = React.useRef(0)
  const t = useT()
  const visibility = [
    { value: "private", label: t("Only the team", "仅团队成员") },
    { value: "public", label: t("Anyone with the link", "知道链接的任何人") },
  ]
  const set = (key: keyof typeof blank) => (value: string) => setDraft((old) => ({ ...old, [key]: value }))

  return (
    <Frame width="form">
      <PageForm
        title={t("New project", "新建项目")}
        description={t("You can change all of this later.", "这些内容以后都能修改。")}
        dirty={JSON.stringify(draft) !== JSON.stringify(saved)}
        validate={() => [
          ...(draft.name.trim() ? [] : [{ id: "project-name", label: t("Name", "名称"), message: t("Enter a name.", "请填写名称。") }]),
          ...(/^[a-z0-9-]*$/.test(draft.address) ? [] : [{ id: "project-address", label: t("Address", "地址"), message: t("Use small letters, numbers and dashes.", "只能用小写字母、数字和连字符。") }]),
        ]}
        onSubmit={async () => {
          await wait(delay)
          if (outcome === "failure" || (outcome === "once" && tries.current++ === 0)) throw new Error(t("The server did not answer.", "服务器没有响应。"))
          if (draft.address === "taken") return [{ id: "project-address", label: t("Address", "地址"), message: t("That address is taken. Pick another one.", "这个地址已被占用，请换一个。") }]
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
            <FormRow id="project-name" label={t("Name", "名称")} required error={error("project-name")}>
              {(control) => <Input {...control} placeholder={t("Harbour site", "港湾官网")} value={draft.name} onChange={(e) => set("name")(e.target.value)} />}
            </FormRow>
            <FormRow id="project-address" label={t("Address", "地址")} hint={hint ?? t("The last part of the public link.", "公开链接的最后一段。")} error={error("project-address")}>
              {(control) => (
                <InputGroup className="pointer-coarse:h-11.5 pointer-coarse:[&>input]:h-full">
                  <InputGroupAddon><InputGroupText>kelp.example/</InputGroupText></InputGroupAddon>
                  <InputGroupInput {...control} className="pl-0.5!" value={draft.address} onChange={(e) => set("address")(e.target.value)} />
                </InputGroup>
              )}
            </FormRow>
            <FormRow label={t("About", "简介")}>{(control) => <Textarea {...control} value={draft.about} onChange={(e) => set("about")(e.target.value)} />}</FormRow>
            <FormRow label={t("Who can see it", "谁可以查看")}>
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

function Worst() {
  const t = useT()
  const long = t("Pneumonoultramicroscopicsilicovolcanoconiosis", "名字长得一行放不下".repeat(4))
  return <NewProject initial={{ name: long.repeat(3), address: t("NOT allowed", "不允许的 地址"), about: `${long} `.repeat(40), visibility: "public" }} hint={long.repeat(4)} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  failingOnce: () => <NewProject outcome="once" delay={200} />,
  quick: () => <NewProject delay={30} />,
  worst: () => <Worst />,
  empty: () => <NewProject />,
}
