const e=`import * as React from "react"
import { GitBranchIcon, GlobeIcon, LockIcon } from "lucide-react"
import { cn } from "cn"

import { Input } from "@/registry/base-nova/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/registry/base-nova/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/base-nova/ui/select"
import { Textarea } from "@/registry/base-nova/ui/textarea"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { NumberScrub } from "@/registry/base-nova/components/holdfast-ui/number-scrub"
import { FormSection, PageForm } from "@/registry/base-nova/components/holdfast-ui/page-form"
import { Segmented } from "@/registry/base-nova/components/holdfast-ui/segmented"
import { Digits } from "@/registry/base-nova/lib/holdfast-ui/chart"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

import { Frame, useT } from "../page-shell/demo"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const blank = { name: "", address: "", about: "", repo: "kelp/harbour-site", branch: "main", command: "npm run build", region: "fra", plan: "pro", traffic: 2, visibility: "private" }
type Draft = typeof blank
const prices = { starter: 49, pro: 199, team: 599 }

const board = "rounded-2xl bg-secondary p-1 text-sm ring-1 ring-foreground/6 dark:bg-background dark:ring-foreground/10"
const sheet = "rounded-xl bg-card shadow-sm ring-1 ring-foreground/6 dark:ring-foreground/10"

/** What the project will look like and cost, while it is being filled in. */
function Preview({ draft }: { draft: Draft }) {
  const t = useT(), zh = useLocale() === "zh", money = (n: number) => \`\${zh ? "¥" : "$"}\${n.toLocaleString("en-US")}\`
  const plan = prices[draft.plan as keyof typeof prices], total = plan + draft.traffic * 120, Eye = draft.visibility === "private" ? LockIcon : GlobeIcon
  return (
    <div className="flex flex-col gap-6">
      <section className={board}>
        <div className="flex min-h-10 items-center justify-between gap-3 px-3"><h2 className="font-medium">{t("Preview", "预览")}</h2><span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Eye aria-hidden className="size-3.5" />{draft.visibility === "private" ? t("Only the team", "仅团队成员") : t("Anyone with the link", "知道链接的任何人")}</span></div>
        <div className={cn(sheet, "overflow-hidden")}>
          <div className="flex items-center gap-2 border-b border-foreground/7 bg-muted px-3 py-2">
            <span aria-hidden className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-foreground/15" />)}</span>
            <span className="min-w-0 flex-1 truncate rounded-md bg-card px-2.5 py-1 text-xs text-muted-foreground ring-1 ring-foreground/6">kelp.example/<span className="text-foreground">{draft.address}</span></span>
          </div>
          <div className="flex h-44 flex-col gap-2 overflow-hidden px-5 pt-6">
            <p className={cn("line-clamp-2 text-xl leading-tight font-semibold tracking-tight wrap-anywhere", !draft.name && "text-muted-foreground")}>{draft.name || t("Name of the project", "项目名称")}</p>
            <p className="line-clamp-2 text-muted-foreground wrap-anywhere">{draft.about || t("What you write under About stands here.", "写在简介里的话，会出现在这里。")}</p>
            <span aria-hidden className="mt-2 grid flex-1 grid-cols-3 gap-2">{[0, 1, 2].map((i) => <span key={i} className="rounded-t-lg bg-foreground/5" />)}</span>
          </div>
        </div>
      </section>
      <section className={board}>
        <div className="flex min-h-10 items-center px-3"><h2 className="font-medium">{t("Every month", "每月")}</h2></div>
        <div className={sheet}>
          <dl className="flex flex-col gap-2 p-3">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t({ starter: "Starter", pro: "Pro", team: "Team" }[draft.plan]!, { starter: "入门版", pro: "专业版", team: "团队版" }[draft.plan]!)}</dt><dd className="tabular-nums">{money(plan)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t(\`Extra traffic, \${draft.traffic} × 100 GB\`, \`流量包，\${draft.traffic} × 100 GB\`)}</dt><dd className="tabular-nums">{money(draft.traffic * 120)}</dd></div>
          </dl>
          <p className="flex items-baseline justify-between gap-3 border-t border-foreground/7 px-3 py-2.5"><span>{t("Total", "合计")}</span><Digits text={money(total)} className="text-xl font-semibold tracking-tight" /></p>
        </div>
        <p className="flex items-center gap-1.5 px-3 pt-2 pb-1.5 text-xs text-muted-foreground"><GitBranchIcon aria-hidden className="size-3.5 shrink-0" /><span className="min-w-0 wrap-anywhere">{t(\`Then built from \${draft.branch}, in about 40 s\`, \`保存后从 \${draft.branch} 构建，约 40 秒\`)}</span></p>
      </section>
    </div>
  )
}

function Choice({ control, value, items, onChange, className }: { control: object; value: string; items: { value: string; label: string }[]; onChange: (value: string) => void; className?: string }) {
  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(String(next))}>
      <SelectTrigger {...control} className={cn("w-full", className)}><SelectValue /></SelectTrigger>
      <SelectContent>{items.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
    </Select>
  )
}

function NewProject({ initial = blank, outcome = "success", delay = 500, hint }: { initial?: Draft; outcome?: string; delay?: number; hint?: string }) {
  const [saved, setSaved] = React.useState(initial)
  const [draft, setDraft] = React.useState(initial)
  const [saves, setSaves] = React.useState(0)
  const [cancelled, setCancelled] = React.useState(false)
  const tries = React.useRef(0)
  const t = useT()
  const set = <K extends keyof Draft>(key: K) => (value: Draft[K]) => setDraft((old) => ({ ...old, [key]: value }))

  return (
    <Frame width="wide" at="#/projects" trail={[{ label: t("Projects", "项目"), href: "#/projects" }, { label: t("New project", "新建项目") }]}>
      <PageForm
        title={t("New project", "新建项目")}
        description={t("Four parts. You can change all of this later.", "一共四部分，以后都能修改。")}
        dirty={JSON.stringify(draft) !== JSON.stringify(saved)}
        sections={[
          { id: "basics", label: t("Basics", "基本信息"), fields: ["project-name", "project-address"] },
          { id: "code", label: t("Code", "代码"), fields: ["project-branch"] },
          { id: "size", label: t("Size", "规格") },
          { id: "access", label: t("Access", "谁能看") },
        ]}
        aside={<Preview draft={draft} />}
        labels={{ submit: t("Create project", "创建项目"), pending: t("Creating…", "正在创建…"), success: t("Created", "已创建") }}
        validate={() => [
          ...(draft.name.trim() ? [] : [{ id: "project-name", label: t("Name", "名称"), message: t("Enter a name.", "请填写名称。") }]),
          ...(/^[a-z0-9-]*$/.test(draft.address) ? [] : [{ id: "project-address", label: t("Address", "地址"), message: t("Use small letters, numbers and dashes.", "只能用小写字母、数字和连字符。") }]),
          ...(draft.branch.trim() ? [] : [{ id: "project-branch", label: t("Branch", "分支"), message: t("Say which branch to build.", "写明从哪个分支构建。") }]),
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
            <FormSection id="basics" title={t("Basics", "基本信息")}>
              <div className="grid gap-x-4 gap-y-1 @md:grid-cols-2">
                <FormRow id="project-name" label={t("Name", "名称")} required error={error("project-name")}>
                  {(control) => <Input {...control} placeholder={t("Harbour site", "港湾官网")} value={draft.name} onChange={(e) => set("name")(e.target.value)} />}
                </FormRow>
                <FormRow id="project-address" label={t("Address", "地址")} hint={hint} error={error("project-address")}>
                  {(control) => (
                    <InputGroup className="pointer-coarse:h-11.5 pointer-coarse:[&>input]:h-full">
                      <InputGroupAddon><InputGroupText>kelp.example/</InputGroupText></InputGroupAddon>
                      <InputGroupInput {...control} className="pl-0.5!" value={draft.address} onChange={(e) => set("address")(e.target.value)} />
                    </InputGroup>
                  )}
                </FormRow>
              </div>
              <FormRow label={t("About", "简介")}>{(control) => <Textarea {...control} value={draft.about} onChange={(e) => set("about")(e.target.value)} />}</FormRow>
            </FormSection>
            <FormSection id="code" title={t("Code", "代码")} description={t("Every push to this branch is built and published.", "推送到这个分支，就会构建并发布。")}>
              <div className="grid gap-x-4 gap-y-1 @md:grid-cols-2">
                <FormRow label={t("Repository", "仓库")}>{(control) => <Choice control={control} value={draft.repo} items={["kelp/harbour-site", "kelp/tide-table", "kelp/ferry"].map((value) => ({ value, label: value }))} onChange={set("repo")} />}</FormRow>
                <FormRow id="project-branch" label={t("Branch", "分支")} error={error("project-branch")}>{(control) => <Input {...control} value={draft.branch} onChange={(e) => set("branch")(e.target.value)} />}</FormRow>
              </div>
              <FormRow label={t("Build command", "构建命令")}>{(control) => <Input {...control} className="font-mono" value={draft.command} onChange={(e) => set("command")(e.target.value)} />}</FormRow>
            </FormSection>
            <FormSection id="size" title={t("Size", "规格")} description={t("The amount on the right follows.", "右边的金额会跟着变。")}>
              <FormRow label={t("Plan", "套餐")}>{(control) => <Segmented {...control} value={draft.plan} onValueChange={set("plan")} options={[{ value: "starter", label: t("Starter", "入门版") }, { value: "pro", label: t("Pro", "专业版") }, { value: "team", label: t("Team", "团队版") }]} />}</FormRow>
              <div className="grid gap-x-4 gap-y-1 @md:grid-cols-2">
                <FormRow label={t("Region", "区域")}>{(control) => <Choice control={control} value={draft.region} items={[{ value: "fra", label: t("Frankfurt", "法兰克福") }, { value: "sin", label: t("Singapore", "新加坡") }, { value: "iad", label: t("Virginia", "弗吉尼亚") }]} onChange={set("region")} />}</FormRow>
                <FormRow label={t("Extra traffic", "流量包")}>{(control) => <NumberScrub {...control} icon={<GlobeIcon aria-hidden />} value={draft.traffic} onValueChange={(n) => set("traffic")(n ?? 0)} min={0} max={20} unit="× 100 GB" />}</FormRow>
              </div>
            </FormSection>
            <FormSection id="access" title={t("Access", "谁能看")}>
              <FormRow label={t("Who can see it", "谁可以查看")}>{(control) => <Choice control={control} value={draft.visibility} items={[{ value: "private", label: t("Only the team", "仅团队成员") }, { value: "public", label: t("Anyone with the link", "知道链接的任何人") }]} onChange={set("visibility")} />}</FormRow>
            </FormSection>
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

/** The way it was used before there were parts and a preview: a few rows, one button. */
function Short() {
  const [name, setName] = React.useState(""), t = useT()
  return (
    <Frame width="form">
      <PageForm title={t("Rename", "改名")} dirty={name !== ""} onSubmit={() => wait(300)}>
        {() => <FormRow label={t("Name", "名称")}>{(control) => <Input {...control} value={name} onChange={(e) => setName(e.target.value)} />}</FormRow>}
      </PageForm>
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
  return <NewProject initial={{ ...blank, name: long.repeat(3), address: t("NOT allowed", "不允许的 地址"), about: \`\${long} \`.repeat(40), branch: long.repeat(2), traffic: 20, visibility: "public" }} hint={long.repeat(4)} />
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  filled: () => <NewProject initial={{ ...blank, name: "Harbour site", address: "harbour", about: "Opening hours, the menu, and a table for tonight." }} />,
  failingOnce: () => <NewProject outcome="once" delay={200} />,
  quick: () => <NewProject delay={30} />,
  short: () => <Short />,
  worst: () => <Worst />,
  empty: () => <NewProject />,
}
`;export{e as default};
