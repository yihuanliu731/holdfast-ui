// Every component as a picture that is really the component, on a quiet stage.
import * as React from "react"
import { CheckIcon, MinusIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "cn"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"
import { ApprovalCard } from "@/registry/base-nova/components/holdfast-ui/approval-card"
import { AsyncButton } from "@/registry/base-nova/components/holdfast-ui/async-button"
import { DataView } from "@/registry/base-nova/components/holdfast-ui/data-view"
import { FilterBar } from "@/registry/base-nova/components/holdfast-ui/filter-bar"
import { FormRow } from "@/registry/base-nova/components/holdfast-ui/form-row"
import { Pager } from "@/registry/base-nova/components/holdfast-ui/pager"
import { PlanReview } from "@/registry/base-nova/components/holdfast-ui/plan-review"
import { RunTimeline } from "@/registry/base-nova/components/holdfast-ui/run-timeline"
import { StatusTag } from "@/registry/base-nova/components/holdfast-ui/status-tag"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { href, useT } from "../lib/i18n"
import { parts } from "../lib/registry"
import { Face } from "./wall"

type T = ReturnType<typeof useT>
const nothing = () => {}
/** One line each. The whole story is on the component's own page. */
const BLURBS: Record<string, [string, string]> = {
  "adaptive-dialog": ["Centred on a desk, docked on a phone", "电脑上居中，手机上贴底"], "async-button": ["Working, done, or try again", "处理中、完成、重试都在按钮上"], confirm: ["Says what will be lost, then does it", "写明会失去什么，再动手"],
  "data-view": ["A failed refresh keeps your list", "刷新失败，正在看的内容还在"], "filter-bar": ["Every condition is a chip you can drop", "选了什么一目了然，点掉就没"], "form-row": ["Errors never push the page down", "报错出现时页面不跳"],
  pager: ["Pages or load more, with retry", "翻页或加载更多，失败能重试"], "search-select": ["Search a list too long to scroll", "列表太长时，搜着选"], "status-tag": ["Colour, shape and word together", "颜色、形状、文字一起说"],
  "approval-card": ["The agent asks before it acts", "agent 动手前先问你"], "plan-review": ["Approve or skip, step by step", "计划一步步批准或跳过"], "run-timeline": ["Follow a long run as it happens", "长任务走到哪一步，跟着看"],
}
const row = "flex h-11 items-center gap-2.5"

const PICTURES: Record<string, (t: T) => React.ReactNode> = {
  // Things that open on a press are drawn open.
  confirm: (t) => (
    <Card className="w-78 shadow-xl">
      <CardHeader className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg border border-destructive/20 bg-destructive/8 text-destructive"><TriangleAlertIcon className="size-4.5" /></span><CardTitle>{t("Delete Harbour site?", "删除「港湾官网」？")}</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="flex flex-col gap-1.5 rounded-lg bg-muted px-3 py-2.5">{[t("12 pages and their history", "12 个页面和历史记录"), t("Access for 4 teammates", "4 位成员的访问权限")].map((x) => <li key={x} className="flex items-center gap-2"><MinusIcon className="size-4 text-destructive" />{x}</li>)}</ul>
        <div className="flex justify-end gap-2"><Button variant="outline" className="px-3">{t("Cancel", "取消")}</Button><Button variant="destructive" className="bg-destructive px-3 text-background shadow-xs dark:bg-destructive">{t("Delete project", "删除项目")}</Button></div>
      </CardContent>
    </Card>
  ),
  "adaptive-dialog": (t) => (
    <div className="relative h-58 w-80">
      <Card className="absolute top-4 left-0 w-62 shadow-xl">
        <CardHeader><CardTitle>{t("Edit project", "编辑项目")}</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3"><Input readOnly value={t("Harbour site", "港湾官网")} /><Input readOnly value="harbour" /><div className="flex gap-2"><Button>{t("Save", "保存")}</Button><Button variant="outline">{t("Cancel", "取消")}</Button></div></CardContent>
      </Card>
      <div className="absolute right-0 bottom-0 h-56 w-29 rounded-2xl bg-foreground p-1 shadow-xl">
        <div className="relative flex h-full flex-col justify-end overflow-hidden rounded-xl bg-background">
          <span className="absolute top-1.5 left-1/2 h-2 w-7 -translate-x-1/2 rounded-full bg-foreground" />
          <span className="absolute inset-x-2.5 top-6 flex flex-col gap-1.5">{[70, 45, 60].map((w) => <span key={w} className="h-1.5 rounded-full bg-muted" style={{ width: `${w}%` }} />)}</span>
          <span className="absolute inset-0 bg-foreground/12" />
          <div className="relative flex flex-col gap-1.5 rounded-t-xl bg-card p-2.5 shadow-lg"><span className="mx-auto -mt-1 h-0.75 w-6 rounded-full bg-border" /><span className="text-xs font-medium">{t("Edit project", "编辑项目")}</span><span className="flex h-6 items-center rounded-md border border-input px-1.5 text-xs">{t("Harbour site", "港湾官网")}</span><span className="flex h-6 items-center rounded-md border border-input px-1.5 text-xs">harbour</span><span className="grid h-7 place-items-center rounded-md bg-primary text-xs font-medium text-primary-foreground">{t("Save", "保存")}</span></div>
        </div>
      </div>
    </div>
  ),
  "async-button": (t) => (
    <div className="grid grid-cols-2 gap-3">
      <AsyncButton size="lg">{t("Save changes", "保存修改")}</AsyncButton><AsyncButton size="lg" status="pending">{t("Save changes", "保存修改")}</AsyncButton>
      <AsyncButton size="lg" status="success">{t("Save changes", "保存修改")}</AsyncButton><AsyncButton size="lg" variant="outline" status="error">{t("Save changes", "保存修改")}</AsyncButton>
    </div>
  ),
  "data-view": (t) => (
    <Card className="w-78"><CardContent>
      <DataView status="ready" data={[["Ada Park", "林夏"], ["Bruno Costa", "周远"], ["Chen Wei", "沈南"]]} error="network" attempt={1} onRetry={nothing}>
        {(people) => <ul className="flex flex-col divide-y">{people.map(([en, zh], i) => <li key={en} className={row}><Face name={t(en, zh)} at={i} /><span className="flex-1 font-medium">{t(en, zh)}</span><span className="text-xs text-muted-foreground">{t("Member", "成员")}</span></li>)}</ul>}
      </DataView>
    </CardContent></Card>
  ),
  "filter-bar": (t) => (
    <Card className="w-86"><CardContent>
      <FilterBar
        filters={[{ type: "select", id: "status", label: t("Status", "状态"), options: [{ value: "open", label: t("Open", "待处理") }] }, { type: "select", id: "team", label: t("Team", "团队"), options: [{ value: "design", label: t("Design", "设计") }] }]}
        value={{ status: "open", team: "design" }}
        onChange={nothing}
        search={{ value: "", onChange: nothing, placeholder: t("Search tickets", "搜索工单") }}
      />
    </CardContent></Card>
  ),
  "form-row": (t) => (
    <Card className="w-78"><CardContent className="flex flex-col gap-1">
      <FormRow label={t("Name", "名称")} required>{(control) => <Input {...control} readOnly value={t("Harbour site", "港湾官网")} />}</FormRow>
      <FormRow label={t("Email", "邮箱")} error={t("Add the part after the @.", "@ 后面还没写完。")}>{(control) => <Input {...control} readOnly value="ada@" />}</FormRow>
    </CardContent></Card>
  ),
  pager: () => <Card className="w-86"><CardContent><Pager page={3} total={240} pageSize={20} onPageChange={nothing} /></CardContent></Card>,
  "search-select": (t) => (
    <div className="flex w-72 flex-col gap-2">
      <Input readOnly value={t("a", "林")} className="bg-card" />
      <Card className="shadow-xl [--card-spacing:--spacing(1)]"><CardContent className="flex flex-col">
        {[["Alice Chen", "林夏", "Design", "设计"], ["Alan Brooks", "林知远", "Platform", "平台"], ["Dana Okafor", "顾青林", "Design", "设计"]].map(([en, zh, team, teamZh], i) => <span key={en} className={cn("flex items-center gap-2.5 rounded-lg px-2 py-1.5", i === 0 && "bg-accent")}><Face name={t(en, zh)} at={i + 1} className="size-6" /><span className="flex-1">{t(en, zh)}</span><span className="text-xs text-muted-foreground">{t(team, teamZh)}</span>{i === 0 && <CheckIcon className="size-4" />}</span>)}
      </CardContent></Card>
    </div>
  ),
  "status-tag": (t) => (
    <div className="flex max-w-64 flex-wrap justify-center gap-2">
      <StatusTag tone="success">{t("Live", "已上线")}</StatusTag><StatusTag tone="progress">{t("Building", "构建中")}</StatusTag><StatusTag tone="warning">{t("Needs review", "待审核")}</StatusTag><StatusTag tone="danger">{t("Failed", "失败")}</StatusTag><StatusTag tone="info">{t("Beta", "测试版")}</StatusTag><StatusTag>{t("Draft", "草稿")}</StatusTag><StatusTag tone="success" trend="up">14.8%</StatusTag><StatusTag tone="danger" trend="down">3.2%</StatusTag>
    </div>
  ),
  "approval-card": (t) => <ApprovalCard className="w-80" request={{ id: "x", title: t("Run the database migration", "执行数据库迁移"), command: "npm run db:migrate --prod", risks: [t("Locks the orders table for a minute", "会锁住订单表大约一分钟")] }} onDecide={nothing} />,
  "plan-review": (t) => <PlanReview className="w-92" title={t("Plan", "执行计划")} steps={[{ id: "a", title: t("Add a due date column", "新增到期日期一列") }, { id: "b", title: t("Show it in the form", "在表单里显示") }, { id: "c", title: t("Remind a day before", "提前一天提醒") }]} defaultDecisions={{ a: "approved", b: "approved" }} onRun={nothing} />,
  "run-timeline": (t) => <RunTimeline className="w-80" title={t("Add due dates", "给订单加到期日")} steps={[{ id: "a", title: t("Read the project", "读取项目文件"), detail: t("42 files", "42 个文件"), time: "1.8 s", status: "done" }, { id: "b", title: t("Edit the order form", "修改订单表单"), detail: "order-form.tsx", time: "12.6 s", status: "done" }, { id: "c", title: t("Run the tests", "运行测试"), detail: "128", status: "running" }, { id: "d", title: t("Open a preview", "打开预览"), status: "queued" }]} />,
}

export function Gallery({ names }: { names?: string[] }) {
  const locale = useLocale()
  const t = useT()
  const list = names ? parts.filter((p) => names.includes(p.name)) : parts
  return (
    <ul className="grid gap-x-5 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
      {list.map((c) => (
        <li key={c.name} className="group relative flex min-w-0 flex-col gap-3 rounded-2xl has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:ring-offset-4 has-focus-visible:ring-offset-background">
          <div aria-hidden inert className="flex h-84 items-center justify-center overflow-hidden rounded-2xl bg-muted text-sm transition-colors duration-200 group-hover:bg-secondary">
            <div className="flex shrink-0 justify-center transition-transform duration-200 ease-out group-hover:-translate-y-0.5 motion-reduce:transition-none max-sm:scale-90">{PICTURES[c.name]?.(t)}</div>
          </div>
          <div className="flex items-baseline justify-between gap-4 px-1">
            <h3 className="text-sm font-medium">
              {/* holdfast-ui-ignore H12: the whole card shows the focus ring */}
              <a className="focus-visible:outline-none after:absolute after:inset-0" href={href(locale, `components/${c.name}/`)}>{c.title[locale]}</a>
            </h3>
            <p className="min-w-0 truncate text-sm text-muted-foreground">{t(...BLURBS[c.name])}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
