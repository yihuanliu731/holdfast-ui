# The components

Version 0.2.0. Import from `@/components/holdfast-ui/<name>`. Use only the props listed here.

The built-in texts ("Loading…", "Try again", "Required") are in English and Chinese. They follow the page once the app is wrapped:

```tsx
import { HoldfastLocale } from "@/lib/holdfast-ui/labels"

<HoldfastLocale locale="zh"><App /></HoldfastLocale>
```

For any other language, or to change one text, pass `labels` to the component.

## adaptive-dialog

One dialog that sits in the middle or at the side of a wide screen and docks to the bottom of a narrow one. Resizing keeps what you typed, and the footer stays above the phone keyboard.

Use it for: Forms and details that should not take the user away from the page. `placement="side"` when the list behind stays useful while you edit one of its rows.
Use something else for: A yes-or-no question before doing something. Use `confirm`. Long, multi-step work, or anything that deserves a link. Give it a page. A short list of actions next to a button. Use shadcn/ui's dropdown menu or popover.

```tsx
import { AdaptiveDialog } from "@/components/holdfast-ui/adaptive-dialog"
import { Button } from "@/components/ui/button"
import { DialogClose } from "@/components/ui/dialog"
import { confirm, ConfirmHost } from "@/components/holdfast-ui/confirm"

// once, near the root
<ConfirmHost />

<AdaptiveDialog
  trigger={<Button>Edit project</Button>}
  title="Edit project"
  // DialogClose goes through beforeClose; calling setOpen(false) yourself does not.
  footer={<><DialogClose render={<Button variant="outline" />}>Cancel</DialogClose><Button>Save</Button></>}
  beforeClose={() => !dirty || confirm({ title: "Discard your changes?", confirmText: "Discard" })}
>
  <ProjectForm />
</AdaptiveDialog>
```

AdaptiveDialog: `open` boolean; `onOpenChange` (open: boolean) => void; `trigger` ReactElement; `title` ReactNode; `description` ReactNode; `footer` ReactNode; `placement` "center" | "side" = "center"; `size` "sm" | "md" | "lg" | "xl" = "md"; `className` string; `bodyClassName` string; `initialFocus` boolean | RefObject | function; `beforeClose` () => boolean | Promise<boolean>; `labels` { close }

## approval-card

A card for an agent that stops to ask: the exact command, the reason and the risks, then approve once, always allow a stated scope, or deny with a reason. A stray press does not approve anything.

Use it for: An agent or automation waits for a person before it runs a command, writes a file or calls a service. Several requests can pile up: use `ApprovalList`, which moves focus on to the next one.
Use something else for: A person asked for the action themselves. Use `confirm`. Approving a whole list of planned steps. Use `plan-review`.

```tsx
import { ApprovalList } from "@/components/holdfast-ui/approval-card"

<ApprovalList
  requests={requests}
  onDecide={(id, decision, note) => agent.answer(id, decision, note)}
/>
```

ApprovalCard: `request` { id, title, command, reason?, risks?, scope? }; `onDecide` (decision: "once" | "always" | "deny", note: string) => unknown; `labels` Partial<labels>; `className` string

ApprovalList: `requests` ApprovalRequest[]; `onDecide` (id, decision, note) => unknown; `labels` Partial<labels>; `className` string

## async-button

A button that runs your async work and tells the whole story itself: working, done, or failed with a retry. It never changes width, and a double click runs it once.

Use it for: Saving, sending, exporting: anything the user waits for after one click. Forms: pass `type="submit"` and drive `status` from the form.
Use something else for: Deleting or paying. Ask first with `confirm`. Work that takes more than about ten seconds. Let it run in the background and report later.

```tsx
import { AsyncButton } from "@/components/holdfast-ui/async-button"

<AsyncButton action={() => api.save(draft)}>Save changes</AsyncButton>
```

AsyncButton: `action` () => unknown; `status` "idle" | "pending" | "success" | "error"; `onStatusChange` (status) => void; `onError` (error) => void; `successDuration` number = 1600; `...props` Button props; `labels` { pending, success, error, failed }; `size` "default" | "sm" | "lg" | "touch" = "default"; `disabled` boolean = false

## confirm

`await confirm()` asks before something irreversible, runs the work inside the dialog, and if it fails stays open with the reason and a retry.

Use it for: Deleting, revoking, sending to many people, paying: anything that cannot be taken back. `<ConfirmDialog>` when the dialog needs extra input, such as typing the name of what is being deleted.
Use something else for: Anything that can be undone. Just do it and offer Undo in a toast. A form with several fields. Use `adaptive-dialog`. Telling the user something. A question needs two answers.

```tsx
import { confirm, ConfirmHost } from "@/components/holdfast-ui/confirm"

// once, near the root
<ConfirmHost />

const deleted = await confirm({
  title: "Delete this project?",
  consequences: ["12 pages and their history", "Access for 4 teammates"],
  confirmText: "Delete project",
  tone: "danger",
  // Throw an Error with a message a person can act on.
  onConfirm: () => api.deleteProject(id),
})
```

ConfirmDialog: `title` ReactNode; `description` ReactNode; `consequences` ReactNode[]; `confirmText` string = "Confirm"; `cancelText` string = "Cancel"; `tone` "default" | "danger" = "default"; `returnFocus` HTMLElement | RefObject | () => HTMLElement; `labels` { confirm, cancel, pending, retry, failed }; `open` boolean; `onOpenChange` (open: boolean) => void; `onConfirm` () => unknown; `busy` boolean = false; `error` ReactNode; `confirmDisabled` boolean = false; `children` ReactNode

Confirm: `title` ReactNode; `description` ReactNode; `consequences` ReactNode[]; `confirmText` string = "Confirm"; `cancelText` string = "Cancel"; `tone` "default" | "danger" = "default"; `returnFocus` HTMLElement | RefObject | () => HTMLElement; `labels` { confirm, cancel, pending, retry, failed }; `onConfirm` () => unknown

## data-view

A region that shows fetched data through loading, refreshing, failing and being empty, and never clears what you were reading because a later request failed.

Use it for: Lists, tables and panels that wait on a server. Screens that refresh or poll while someone is reading them.
Use something else for: One click that saves or sends. Use `async-button`. Data that is already on the page. Render it directly.

```tsx
import { DataView, useAsyncData } from "@/components/holdfast-ui/data-view"

const members = useAsyncData((signal) => api.members(query, { signal }), [query])

<DataView {...members} filtered={query !== ""} onClearFilters={() => setQuery("")}>
  {(list) => <MemberList list={list} />}
</DataView>

// Polling shows no sign of itself:
useEffect(() => {
  const timer = setInterval(() => void members.reload({ background: true }), 30_000)
  return () => clearInterval(timer)
}, [members.reload])

// With TanStack Query:
// it has no "failures in a row", so count them where the request is made.
const failures = useRef(0)
const q = useQuery({
  queryKey: ["members", query],
  queryFn: async ({ signal }) => {
    try {
      const list = await api.members(query, { signal })
      failures.current = 0
      return list
    } catch (error) {
      failures.current += 1
      throw error
    }
  },
  placeholderData: keepPreviousData,
  retry: false,
})

<DataView
  status={q.isPending ? "loading" : q.isError ? "error" : "ready"}
  data={q.data}
  // If you also set refetchInterval, leave those fetches out of this flag.
  refreshing={q.isFetching}
  error={q.error}
  attempt={failures.current}
  failedAt={q.errorUpdatedAt}
  onRetry={() => void q.refetch()}
>
  {(list) => <MemberList list={list} />}
</DataView>
```

DataView: `status` "loading" | "ready" | "error"; `data` T | undefined; `children` (data: T) => ReactNode; `isEmpty` boolean | (data: T) => boolean; `filtered` boolean = false; `onClearFilters` () => void; `refreshing` boolean = false; `error` unknown; `attempt` number = 0; `failedAt` number; `onRetry` () => void; `skeleton` ReactNode; `empty` ReactNode; `labels` Partial<typeof dataViewLabels.en>; `className` string

## filter-bar

Search and filters above a list. On wide screens each condition is a dropdown that applies at once; on phones they fold into one button and apply when you say so.

Use it for: A list or table that people narrow down by a few known conditions. The same screen has to work on a phone.
Use something else for: One condition with two or three values. Use `tabs` or `toggle-group` from shadcn/ui. Building queries with and/or. Write a query builder. A form that saves something. Use `form-row`.

```tsx
import { FilterBar, type FilterDefinition } from "@/components/holdfast-ui/filter-bar"

type Filters = { status: "open" | "closed"; tags: string[] }

const filters: FilterDefinition<Filters>[] = [
  { type: "select", id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }] },
  { type: "select", id: "tags", label: "Tags", multiple: true, options: tagOptions },
]

const [value, setValue] = useState<Partial<Filters>>({})

<FilterBar filters={filters} value={value} onChange={setValue} resultCount={rows.length} />
```

FilterBar: `filters` FilterDefinition<Values>[]; `value` Partial<Values>; `onChange` (value) => void; `search` { value, onChange, placeholder?, debounce? }; `resultCount` number | (value) => number | undefined; `onReset` () => void; `labels` object; `className` string

## form-row

A label, a hint, a control and its error, wired together for screen readers. The line for the error is reserved, so the page does not jump when one appears.

Use it for: Any field with a name: Input, Textarea, Select, a search select. Long forms: add `FormSummary` so a failed submit lists what is wrong.
Use something else for: A single checkbox or switch whose text sits beside it. Use shadcn/ui `field`. A group of radio buttons or checkboxes. It needs a `fieldset` and a legend; use `field`.

```tsx
import { FormRow, FormSummary } from "@/components/holdfast-ui/form-row"
import { Input } from "@/components/ui/input"

<FormSummary errors={errors} attempt={failedSubmits} />
{/* Rows sit close together: each one already keeps a line free for its message. */}
<div className="flex flex-col gap-1">
  <FormRow id="email" label="Email" required error={errors.find((e) => e.id === "email")?.message}>
    {(control) => <Input {...control} type="email" />}
  </FormRow>
</div>
```

FormRow: `label` ReactNode; `children` (control) => ReactNode; `hint` ReactNode; `error` ReactNode; `required` boolean = false; `id` string; `labelPosition` "top" | "left" | "apart" = "top"; `labels` { required, summary }

FormSummary: `errors` { id, label, message }[]; `attempt` number; `labels` { required, summary }

## page-console

A page for watching work that is running: questions waiting for you on top, the tasks on the left, and the plan and run of the selected one. One column on phones.

Use it for: Agents, builds, imports: several long jobs that sometimes stop to ask.
Use something else for: A history of finished jobs: use `page-list`. One job inside another page: put a `run-timeline` there.

```tsx
import { PageConsole } from "@/components/holdfast-ui/page-console"

<PageConsole
  title="Runs"
  tasks={tasks}
  selected={id}
  onSelect={setId}
  approvals={{ requests, onDecide: (request, decision, note) => api.decide(request, decision, note) }}
  timeline={{ steps }}
/>
```

PageConsole: `title` ReactNode; `description` ReactNode; `actions` ReactNode; `tasks` { status, data, error?, attempt?, failedAt?, refreshing?, onRetry? }; `selected` string; `onSelect` (id) => void; `approvals` ApprovalListProps; `plan` PlanReviewProps; `timeline` RunTimelineProps; `empty` ReactNode; `labels` { tasks }; `className` string

## page-form

A page for creating or editing one thing: your fields, a list of what to fix, a Save button that reports the outcome, and a question before unsaved changes are lost.

Use it for: One thing to fill in, saved with one button.
Use something else for: Unrelated settings saved separately: use `page-settings`. Fewer than about eight fields next to a list: use `adaptive-dialog`.

```tsx
import { PageForm } from "@/components/holdfast-ui/page-form"
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Input } from "@/components/ui/input"

const [saved, setSaved] = useState("")
const [name, setName] = useState(saved)

<PageForm
  title="New project"
  dirty={name !== saved}
  validate={() => (name ? [] : [{ id: "name", label: "Name", message: "Enter a name." }])}
  onSubmit={async () => { await api.create({ name }); setSaved(name) }}
>
  {(error) => (
    <FormRow id="name" label="Name" error={error("name")}>
      {(control) => <Input {...control} value={name} onChange={(e) => setName(e.target.value)} />}
    </FormRow>
  )}
</PageForm>
```

PageForm: `title` ReactNode; `description` ReactNode; `children` (error: (id) => string | undefined) => ReactNode; `validate` () => FormSummaryError[]; `onSubmit` () => unknown; `dirty` boolean; `onCancel` () => void; `labels` { submit, pending, success, error, cancel, unsaved, failed }; `className` string

## page-list

A page of many things: search and filters, a table that becomes cards on phones, paging, a menu on every row, and every state from loading to failed refresh.

Use it for: Projects, orders, members: things people search, open and remove one at a time.
Use something else for: Editing many cells at once: use a data grid. Fewer than about five fixed entries: put them in `page-settings`.

```tsx
import { useAsyncData } from "@/components/holdfast-ui/data-view"
import { PageList } from "@/components/holdfast-ui/page-list"

const projects = useAsyncData((signal) => api.projects({ page, signal }), [page])

<PageList
  title="Projects"
  list={{ ...projects, data: projects.data?.rows }}
  onRefresh={() => void projects.reload()}
  columns={[{ id: "name", header: "Name", cell: (p) => p.name }]}
  rowKey={(p) => p.id}
  rowName={(p) => p.name}
  remove={{
    label: "Delete project",
    ask: (p) => ({ title: `Delete ${p.name}?`, confirmText: "Delete project" }),
    run: async (p) => { await api.remove(p.id); await projects.reload() },
  }}
/>
```

PageList: `title` ReactNode; `description` ReactNode; `action` ReactNode; `list` { status, data, error?, attempt?, failedAt?, refreshing?, onRetry? }; `columns` { id, header, cell(row), align? }[]; `rowKey` (row) => string; `rowName` (row) => string; `rowActions` { label, icon?, onSelect(row) }[]; `remove` { label, ask(row), run(row) }; `filter` FilterBarProps; `pager` PagerProps; `onRefresh` () => void; `empty` ReactNode; `labels` { refresh, actions, actionsColumn, deleted }; `className` string

## page-settings

Settings in groups, each saved on its own, with a danger zone that asks first and a question before unsaved changes are lost.

Use it for: Many small choices that have little to do with each other.
Use something else for: Creating or editing one thing: use `page-form`. A single switch that applies at once: put it where it is used.

```tsx
import { PageSettings, SettingsGroup, DangerZone, DangerAction } from "@/components/holdfast-ui/page-settings"
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Checkbox } from "@/components/ui/checkbox"

const [saved, setSaved] = useState(true)
const [digest, setDigest] = useState(saved)

<PageSettings title="Settings">
  <SettingsGroup title="Email" dirty={digest !== saved} onSave={async () => { await api.save({ digest }); setSaved(digest) }}>
    <FormRow label="Weekly digest" labelPosition="apart">{(control) => <Checkbox {...control} checked={digest} onCheckedChange={setDigest} />}</FormRow>
  </SettingsGroup>
  <DangerZone>
    <DangerAction title="Delete workspace" actionLabel="Delete workspace" ask={{ title: "Delete the workspace?", consequences: ["12 projects", "Access for 4 teammates"] }} run={api.remove} />
  </DangerZone>
</PageSettings>
```

PageSettings: `title` ReactNode; `description` ReactNode; `children` ReactNode; `className` string

SettingsGroup: `title` ReactNode; `description` ReactNode; `dirty` boolean; `onSave` () => unknown; `onReset` () => void; `children` ReactNode; `labels` { save, pending, success, error, discard, unsaved, failed }; `className` string

DangerZone: `children` ReactNode; `labels` { danger }; `className` string

DangerAction: `title` ReactNode; `description` ReactNode; `actionLabel` string; `ask` { title, description?, consequences?, confirmText? }; `run` () => unknown

## page-shell

The one frame around every page: a sidebar that becomes a drawer on phones, a top bar, a skip link and three content widths.

Use it for: Once per site, around every signed-in page. The other layouts sit inside it.
Use something else for: The project already has a frame. Keep that one and put the layouts inside it. A sign-in page or a landing page: they have no navigation.

```tsx
import { PageShell, PageHeader } from "@/components/holdfast-ui/page-shell"

<PageShell brand="Kelp" nav={[{ items: [{ label: "Projects", href: "/projects" }] }]} current={pathname} width="list">
  <PageHeader title="Projects" />
</PageShell>
```

PageShell: `brand` ReactNode; `nav` { label?, items: { label, href, icon?, badge? }[] }[]; `current` string; `renderLink` (item) => ReactElement; `footer` ReactNode; `location` ReactNode; `actions` ReactNode; `width` "form" | "detail" | "list" = "detail"; `labels` { skip, navigation, menu, … }; `className` string

PageHeader: `title` ReactNode; `description` ReactNode; `actions` ReactNode

## pager

Page numbers or “load more”, with busy, failure and retry built in, and keyboard focus that stays put after the page turns.

Use it for: Page numbers when people jump around or come back to a spot. “Load more” for feeds that are read from the top.
Use something else for: A list short enough to show at once. `auto` on a page with a footer people need to reach. Leave it off.

```tsx
import { Pager } from "@/components/holdfast-ui/pager"

<Pager page={page} total={total} pageSize={20} onPageChange={setPage} busy={isFetching} />

<Pager hasMore={hasMore} loaded={items.length} onLoadMore={loadMore} busy={isFetching} error={error} auto />

// Two pagers on one page need different names:
<Pager labels={{ region: "Pages of comments" }} page={page} pageCount={8} onPageChange={setPage} />
```

Pager: `page` number; `pageCount` number; `total` number; `pageSize` number; `onPageChange` (page: number) => void; `pageSizeOptions` number[]; `onPageSizeChange` (pageSize: number) => void; `hasMore` boolean; `onLoadMore` () => void; `loaded` number; `auto` boolean = false; `busy` boolean = false; `error` unknown; `onRetry` () => void; `labels` Partial<typeof pagerLabels.en>; `className` string

## plan-review

A plan you approve or skip step by step before it runs. The run button says why it is unavailable, and while it runs the total stays at the number you approved.

Use it for: An agent proposes several steps and a person should choose which of them run.
Use something else for: One action. Use `approval-card`. Nothing to decide, only to watch. Use `run-timeline`.

```tsx
import { PlanReview } from "@/components/holdfast-ui/plan-review"

<PlanReview steps={plan.steps} running={plan.running} onRun={(ids) => agent.run(ids)} />
```

PlanReview: `steps` { id, title, detail?, status? }[]; `decisions` Record<string, "approved" | "skipped">; `defaultDecisions` PlanDecisions = {}; `onDecisionsChange` (decisions) => void; `running` boolean = false; `onRun` (approvedIds: string[]) => unknown; `title` string = "Plan"; `labels` Partial<labels>; `className` string

## run-timeline

The steps of a long run in a box of fixed height that follows the current one, and stops following as soon as you scroll back.

Use it for: An agent, a deploy or an import that goes through named steps while someone watches.
Use something else for: One wait with no steps. Use `async-button`. Steps that still need a person’s yes. Use `plan-review` first.

```tsx
import { RunTimeline } from "@/components/holdfast-ui/run-timeline"

<RunTimeline steps={run.steps} paused={run.paused} onPause={run.pause} onResume={run.resume} />
```

RunTimeline: `steps` { id, title, detail?, time?, status }[]; `onPause` () => void; `onResume` () => void; `paused` boolean = false; `maxHeight` number | string = 320; `title` string = "Run"; `labels` Partial<labels>; `className` string

## search-select

Pick one item by typing, from a list you pass or from your server. Searching, nothing found and failed each get their own row, and the chosen name stays put while results change.

Use it for: Choosing a person, project or customer out of more than you can scan. The list lives on a server and is searched there.
Use something else for: Fewer than about seven fixed choices. Use `select` or `radio-group` from shadcn/ui. Choosing several. Use the multiple `combobox` from shadcn/ui. Free text that only gets suggestions. Use `combobox` or a plain input.

```tsx
import { SearchSelect } from "@/components/holdfast-ui/search-select"

<SearchSelect
  aria-label="Owner"
  value={ownerId}
  selectedOption={owner && { value: owner.id, label: owner.name }}
  onValueChange={setOwnerId}
  onSearch={(query, signal) => api.searchPeople(query, { signal })}
/>
```

SearchSelect: `value` string | null; `onValueChange` (value, option) => void; `selectedOption` SearchSelectOption | null; `options` SearchSelectOption[]; `onSearch` (query, signal) => Promise<SearchSelectOption[]>; `labels` object; `id` string; `name` string; `placeholder` string; `disabled` boolean = false; `required` boolean = false; `aria-label` string; `aria-labelledby` string; `aria-describedby` string; `aria-invalid` boolean; `className` string

## status-tag

A small tag that says how something is going with a colour and a shape together, and keeps “went up or down” apart from “good or bad”.

Use it for: The state of a row, a card or a job. A change in a number: `trend` for the direction, `tone` for whether that is good.
Use something else for: Something the user can press or remove. Use a button. Categories and labels with no state. Use shadcn/ui `badge`.

```tsx
import { StatusTag } from "@/components/holdfast-ui/status-tag"

<StatusTag tone="success">Paid</StatusTag>
<StatusTag tone="danger" trend="up">+8% errors</StatusTag>
```

StatusTag: `tone` "success" | "warning" | "danger" | "info" | "progress" | "neutral" = "neutral"; `trend` "up" | "down"; `labels` { up, down }
