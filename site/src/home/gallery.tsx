// Every component as a picture that is really the component, on a quiet stage.
import * as React from "react"
import { ArrowRightIcon, CheckIcon, MinusIcon } from "lucide-react"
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
const row = "flex h-11 items-center gap-2.5"

const PICTURES: Record<string, (t: T) => React.ReactNode> = {
  // Things that open on a press are drawn open.
  confirm: (t) => (
    <Card className="w-78 shadow-xl">
      <CardHeader><CardTitle>{t("Delete Harbour site?", "删除「港湾官网」？")}</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="flex flex-col gap-1.5">{[t("12 pages and their history", "12 个页面和历史记录"), t("Access for 4 teammates", "4 位成员的访问权限")].map((x) => <li key={x} className="flex items-center gap-2"><MinusIcon className="size-4 text-destructive" />{x}</li>)}</ul>
        <div className="flex justify-end gap-2"><Button variant="outline">{t("Cancel", "取消")}</Button><Button variant="destructive">{t("Delete project", "删除项目")}</Button></div>
      </CardContent>
    </Card>
  ),
  "adaptive-dialog": (t) => (
    <div className="relative h-58 w-80">
      <Card className="absolute top-4 left-0 w-62 shadow-xl">
        <CardHeader><CardTitle>{t("Edit project", "编辑项目")}</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3"><Input readOnly value={t("Harbour site", "港湾官网")} /><Input readOnly value="harbour" /><div className="flex gap-2"><Button>{t("Save", "保存")}</Button><Button variant="outline">{t("Cancel", "取消")}</Button></div></CardContent>
      </Card>
      <div className="absolute right-0 bottom-0 flex h-54 w-28 flex-col justify-end overflow-hidden rounded-2xl bg-secondary shadow-xl ring-4 ring-foreground">
        <div className="flex flex-col gap-1.5 rounded-t-xl bg-card p-2.5"><span className="mx-auto h-1 w-7 rounded-full bg-border" /><span className="text-xs font-medium">{t("Edit project", "编辑项目")}</span><span className="h-6 rounded-md ring-1 ring-input" /><span className="h-6 rounded-md ring-1 ring-input" /><span className="grid h-7 place-items-center rounded-md bg-primary text-xs font-medium text-primary-foreground">{t("Save", "保存")}</span></div>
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
    <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {list.map((c) => (
        <li key={c.name} className="group relative flex min-w-0 flex-col rounded-2xl bg-card p-1.5 shadow-xs ring-1 ring-foreground/8 transition-shadow duration-200 hover:shadow-lg has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
          <div aria-hidden inert className="flex h-72 items-center justify-center overflow-hidden rounded-xl bg-muted text-sm ring-1 ring-foreground/5 ring-inset">
            <div className="flex shrink-0 justify-center transition-transform duration-200 group-hover:scale-102 motion-reduce:transition-none max-sm:scale-90">{PICTURES[c.name]?.(t)}</div>
          </div>
          <div className="flex items-start gap-3 p-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-medium">
                {/* holdfast-ui-ignore H12: the whole card shows the focus ring */}
                <a className="focus-visible:outline-none after:absolute after:inset-0" href={href(locale, `components/${c.name}/`)}>{c.title[locale]}</a>
              </h3>
              <p className="line-clamp-2 text-sm text-muted-foreground">{c.summary[locale].replaceAll("`", "")}</p>
            </div>
            <ArrowRightIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </div>
        </li>
      ))}
    </ul>
  )
}
