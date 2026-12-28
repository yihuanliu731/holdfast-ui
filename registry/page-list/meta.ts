import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "page-list",
  title: { en: "List page", zh: "列表页" },
  summary: {
    en: "A page of many things: ready views, search and filters, a table that becomes cards on phones, boxes to do something with several at once, and a row that opens beside the list instead of on a page of its own.",
    zh: "很多条东西的页面：现成的几种看法、搜索和筛选、手机上变卡片的表格，勾几行一起办，点一行就在旁边打开，不用离开列表。",
  },
  group: "page",
  requires: ["button", "checkbox", "dropdown-menu", "table"],
  uses: ["adaptive-dialog", "confirm", "data-grid", "data-view", "filter-bar", "page-shell", "pager", "segmented", "selection-bar"],
  npm: ["cn", "lucide-react"],
  whenToUse: [{ en: "Projects, orders, members: things people search, open and remove one at a time.", zh: "项目、订单、成员：要搜、要点开、要一条条删的东西。" }],
  whenNotToUse: [
    { en: "Editing many cells at once: use a data grid.", zh: "要成批改单元格：用表格编辑器。" },
    { en: "Fewer than about five fixed entries: put them in `page-settings`.", zh: "固定的几项：放进 `page-settings`。" },
  ],
  usage: `import { useAsyncData } from "@/components/holdfast-ui/data-view"
import { MainAction } from "@/components/holdfast-ui/main-action"
import { PageList } from "@/components/holdfast-ui/page-list"

const projects = useAsyncData((signal) => api.projects({ page, signal }), [page])

// On a phone the button floats: the box that scrolls needs the class mainActionSpace.
<PageList
  title="Projects"
  action={<MainAction label="New project" icon={<PlusIcon />} onSelect={create} />}
  list={{ ...projects, data: projects.data?.rows }}
  onRefresh={() => void projects.reload()}
  columns={[{ id: "name", header: "Name", cell: (p) => p.name }]}
  rowKey={(p) => p.id}
  rowName={(p) => p.name}
  detail={(p) => <ProjectSummary project={p} />}
  bulkActions={(rows) => [{ id: "deploy", label: "Deploy", onSelect: () => api.deploy(rows === "all" ? { page: "all" } : rows.map((p) => p.id)) }]}
  remove={{
    label: "Delete project",
    ask: (p) => ({ title: \`Delete \${p.name}?\`, confirmText: "Delete project" }),
    run: async (p) => { await api.remove(p.id); await projects.reload() },
  }}
/>`,
  props: [{
    of: "PageList",
    items: [
      { name: "title", type: "ReactNode", description: { en: "Page title.", zh: "页面标题。" } },
      { name: "description", type: "ReactNode", description: { en: "One line under it.", zh: "标题下面一句话。" } },
      { name: "action", type: "ReactNode", description: { en: "The main button.", zh: "主按钮。" } },
      { name: "list", type: "{ status, data, error?, attempt?, failedAt?, refreshing?, onRetry? }", description: { en: "The state of the request. `data` is the rows.", zh: "请求的状态，`data` 是行数组。" } },
      { name: "columns", type: "{ id, header, cell(row), align?, priority?, sortable?, width? }[]", description: { en: "The first names the row. One with `priority: \"low\"` steps aside while a row is open beside the list.", zh: "第一列是这一行的名字。写了 `priority: \"low\"` 的，旁边打开详情时先让开。" } },
      { name: "rowKey", type: "(row) => string", description: { en: "A stable key.", zh: "稳定的键。" } },
      { name: "rowName", type: "(row) => string", description: { en: "Names the row’s menu.", zh: "用来给这一行的菜单起名。" } },
      { name: "rowActions", type: "{ label, icon?, onSelect(row) }[]", description: { en: "Menu items above delete.", zh: "菜单里删除以外的项。" } },
      { name: "remove", type: "{ label, ask(row), run(row) }", description: { en: "Delete, with a confirmation.", zh: "删除，带确认。" } },
      { name: "filter", type: "FilterBarProps", description: { en: "Passed to `filter-bar`.", zh: "传给 `filter-bar`。" } },
      { name: "pager", type: "PagerProps", description: { en: "Passed to `pager`.", zh: "传给 `pager`。" } },
      { name: "views", type: "{ value, label, count? }[]", description: { en: "Ways to look at the list, two to five, all in sight.", zh: "几种现成的看法，两到五个，都摆在眼前。" } },
      { name: "view", type: "string", description: { en: "The one in force.", zh: "现在是哪一种。" } },
      { name: "onViewChange", type: "(view) => void", description: { en: "Another one was picked.", zh: "换了一种。" } },
      { name: "table", type: '"plain" | "grid"', default: '"plain"', description: { en: "`grid` draws it with `data-grid`: columns can be moved, resized and hidden, rows made compact, ticked and sorted. Every row is one line high there.", zh: "`grid` 用 `data-grid` 来画：列能拖动、改宽、隐藏，行能变紧凑、勾选、排序。这时每行只有一行高。" } },
      { name: "bulkActions", type: '(rows: Row[] | "all") => DataGridBulkAction[]', description: { en: "Puts a box in front of every row, and offers this for the ticked ones. `\"all\"` stands for all pages. Turns the table into a `grid`.", zh: "传了，每行前面就有勾选框，返回的操作对勾上的几行生效。`\"all\"` 表示所有页。会用 `grid` 来画。" } },
      { name: "sort", type: "{ column, down } | null", description: { en: "For a `grid`: by which column the rows are sorted. They have to arrive in that order.", zh: "用 `grid` 时：现在按哪一列排。数据要按这个顺序给。" } },
      { name: "onSortChange", type: "(sort) => void", description: { en: "A heading was pressed. Load the rows again.", zh: "点了表头。按新的顺序重新取。" } },
      { name: "detail", type: "(row) => ReactNode", description: { en: "What opens beside the list when a row is pressed; below 1280 px on top of it.", zh: "点一行时在旁边打开什么；窗口不到 1280 像素时盖在上面。" } },
      { name: "onRefresh", type: "() => void", description: { en: "Shows a Refresh button.", zh: "传了就有刷新按钮。" } },
      { name: "empty", type: "ReactNode", description: { en: "What an empty list offers.", zh: "列表为空时给什么。" } },
      { name: "labels", type: "{ refresh, actions, views, … }", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "className", type: "string", description: { en: "Added to the outer element.", zh: "加在最外层。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter", does: { en: "On a row’s name, opens it beside the list.", zh: "在一行的名字上，把它在旁边打开。" } },
    { keys: "↑ ↓", does: { en: "Goes on to the next row, and what is open goes along.", zh: "到下一行，打开的详情跟着换。" } },
    { keys: "Enter / Space", does: { en: "On a row’s menu button, opens the menu.", zh: "在行的菜单按钮上打开菜单。" } },
    { keys: "Escape", does: { en: "Closes the menu, the open row or the confirmation; focus returns to the row. After a delete it moves to the next row.", zh: "关掉菜单、详情或确认框，焦点回到这一行；删掉后到下一行。" } },
  ],
  reducedMotion: { en: "Spinners and placeholders stand still, and a row opens without sliding in.", zh: "转圈和占位块停住不动，详情直接出现。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Loading", zh: "加载结果" } },
    { prop: "delay", kind: "range", min: 0, max: 4000, step: 200, unit: "ms", default: 300, label: { en: "Takes", zh: "耗时" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "Views, boxes with actions for several rows, a row that opens beside the list, and with `bulkActions` a table whose columns can be moved, resized and hidden. It stands on a tray with its search and its pages.", zh: "加了几种看法、勾选几行一起办、点一行在旁边打开；有 `bulkActions` 时，列能拖动、改宽、隐藏。表格和它的搜索、翻页放在同一个托盘里。" } }, { version: "0.2.0", date: "2026-12-23", note: { en: "New look: a quieter table head.", zh: "新外观：表头更安静。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
