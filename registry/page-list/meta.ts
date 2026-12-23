import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "page-list",
  title: { en: "List page", zh: "列表页" },
  summary: {
    en: "A page of many things: search and filters, a table that becomes cards on phones, paging, a menu on every row, and every state from loading to failed refresh.",
    zh: "很多条东西的页面：搜索和筛选、手机上变卡片的表格、翻页、每行一个操作菜单，从加载到刷新失败的状态都有。",
  },
  group: "page",
  requires: ["button", "dropdown-menu", "table"],
  uses: ["confirm", "data-view", "filter-bar", "page-shell", "pager"],
  npm: ["cn", "lucide-react"],
  whenToUse: [{ en: "Projects, orders, members: things people search, open and remove one at a time.", zh: "项目、订单、成员：要搜、要点开、要一条条删的东西。" }],
  whenNotToUse: [
    { en: "Editing many cells at once: use a data grid.", zh: "要成批改单元格：用表格编辑器。" },
    { en: "Fewer than about five fixed entries: put them in `page-settings`.", zh: "固定的几项：放进 `page-settings`。" },
  ],
  usage: `import { useAsyncData } from "@/components/holdfast-ui/data-view"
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
      { name: "columns", type: "{ id, header, cell(row), align? }[]", description: { en: "The first names the row.", zh: "第一列是这一行的名字。" } },
      { name: "rowKey", type: "(row) => string", description: { en: "A stable key.", zh: "稳定的键。" } },
      { name: "rowName", type: "(row) => string", description: { en: "Names the row’s menu.", zh: "用来给这一行的菜单起名。" } },
      { name: "rowActions", type: "{ label, icon?, onSelect(row) }[]", description: { en: "Menu items above delete.", zh: "菜单里删除以外的项。" } },
      { name: "remove", type: "{ label, ask(row), run(row) }", description: { en: "Delete, with a confirmation.", zh: "删除，带确认。" } },
      { name: "filter", type: "FilterBarProps", description: { en: "Passed to `filter-bar`.", zh: "传给 `filter-bar`。" } },
      { name: "pager", type: "PagerProps", description: { en: "Passed to `pager`.", zh: "传给 `pager`。" } },
      { name: "onRefresh", type: "() => void", description: { en: "Shows a Refresh button.", zh: "传了就有刷新按钮。" } },
      { name: "empty", type: "ReactNode", description: { en: "What an empty list offers.", zh: "列表为空时给什么。" } },
      { name: "labels", type: "{ refresh, actions, actionsColumn, deleted }", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "className", type: "string", description: { en: "Added to the outer element.", zh: "加在最外层。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter / Space", does: { en: "On a row’s menu button, opens the menu.", zh: "在行的菜单按钮上打开菜单。" } },
    { keys: "Escape", does: { en: "Closes the menu or the confirmation; focus returns to the row. After a delete it moves to the next row.", zh: "关掉菜单或确认框，焦点回到这一行；删掉后到下一行。" } },
  ],
  reducedMotion: { en: "Spinners and placeholders stand still.", zh: "转圈和占位块停住不动。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Loading", zh: "加载结果" } },
    { prop: "delay", kind: "range", min: 0, max: 4000, step: 200, unit: "ms", default: 300, label: { en: "Takes", zh: "耗时" } },
  ],
  credits: [],
  changelog: [{ version: "0.2.0", date: "2026-12-23", note: { en: "New look: a quieter table head.", zh: "新外观：表头更安静。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
