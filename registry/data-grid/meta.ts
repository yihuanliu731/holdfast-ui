import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "data-grid",
  title: { en: "Data grid", zh: "数据表格" },
  summary: {
    en: "A table for work: give it columns and rows. Pull a column and a line follows your hand through every row; drag its heading and the whole column lifts off.",
    zh: "干活用的表格，给出列和行就能用。拖列宽时一条细线贯穿所有行跟着手走；拖表头，整列抬起来换位置。",
  },
  group: "arrange",
  requires: ["button", "checkbox", "dropdown-menu", "input"],
  uses: ["selection-bar", "tip-group"],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Records people compare, sort, pick out and correct: orders, customers, stock.", zh: "要比较、排序、挑选、改正的记录：订单、客户、库存。" },
    { en: "Up to a few thousand rows at once. Only those in sight are drawn.", zh: "一次最多几千行，只画看得见的那些。" },
  ],
  whenNotToUse: [
    { en: "A few rows to read and nothing to do with them. The plain `table` is enough.", zh: "只有几行、看看就好的，用普通的 `table`。" },
    { en: "Loading, failed, nothing found. Put `data-view` around it.", zh: "加载中、失败、筛不到这些状态，在外面套 `data-view`。" },
  ],
  usage: `import { DataGrid, type DataGridColumn } from "@/components/holdfast-ui/data-grid"

const columns: DataGridColumn<Order>[] = [
  { accessor: "customer", header: "Customer" },
  { accessor: "discount", header: "Discount", type: "number", onEdit: (discount, order) => api.save(order.id, { discount }) }, // null when it was cleared
  { id: "each", header: "Per item", accessor: (order) => order.amount / order.items },
]

<DataGrid label="Orders" rows={orders} columns={columns} rowKey={(order) => order.id} selectable />

// What can be done with one row, and with many. 50 of 1,284 are loaded, so with all 50 ticked it asks whether you mean all.
<DataGrid
  label="Orders" rows={orders} columns={columns} rowKey={(order) => order.id} selectable
  total={1284}
  rowActions={(order) => [
    { id: "edit", label: "Edit", icon: <PencilIcon />, onSelect: () => edit(order) },
    { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, onSelect: () => api.delete([order.id]) },
  ]}
  bulkActions={(some) => [
    { id: "export", label: "Export", icon: <DownloadIcon />, keep: true, onSelect: () => api.export(some === "all" ? "all" : some.map((order) => order.id)) },
  ]}
/>`,
  props: [{
    of: "DataGrid",
    items: [
      { name: "label", type: "string", description: { en: "Names the table for screen readers.", zh: "表格的名字，给读屏软件念。" } },
      { name: "rows", type: "Row[]", description: { en: "The data.", zh: "数据。" } },
      { name: "columns", type: "DataGridColumn<Row>[]", description: { en: "`{ accessor, header, cell?, width?, align?, sortable?, compare?, type?, onEdit?, parse? }`. `accessor` is a key of the row, or a function together with an `id`. The first column names the row. In a column of numbers only a number is taken, and a cleared one arrives in `onEdit` as `null`; say `type: \"number\"` when the column may be all empty. To refuse a value, throw an error with the reason.", zh: "`{ accessor, header, cell?, width?, align?, sortable?, compare?, type?, onEdit?, parse? }`。`accessor` 写行里的字段名；要算出来的值就给函数，再加一个 `id`。第一列是这一行的名字。数字列只收数字，清空后 `onEdit` 收到 `null`；整列可能都是空的，就写上 `type: \"number\"`。不想接受某个值，抛一个写明原因的错误。" } },
      { name: "rowKey", type: "(row: Row) => string", description: { en: "What tells one row from another.", zh: "每行不重复的标识。" } },
      { name: "sort", type: "{ column, down } | null", description: { en: "How it is sorted, when you keep that yourself.", zh: "按哪列排序，自己管理时传。" } },
      { name: "defaultSort", type: "{ column, down } | null", default: "null", description: { en: "How it is sorted at the start.", zh: "一开始怎么排。" } },
      { name: "onSortChange", type: "(sort) => void", description: { en: "When a heading was pressed.", zh: "点了表头后调用。" } },
      { name: "presorted", type: "boolean", default: "false", description: { en: "The rows arrive in the right order already, for example from a server.", zh: "行已经排好了（比如服务器排的），表格不再排。" } },
      { name: "selectable", type: "boolean", default: "false", description: { en: "Puts a box in front of every row.", zh: "每行前面加一个勾选框。" } },
      { name: "selected", type: "string[]", description: { en: "Keys of the selected rows, when you keep them yourself.", zh: "选中的行，自己管理时传。" } },
      { name: "defaultSelected", type: "string[]", default: "[]", description: { en: "Selected at the start.", zh: "一开始选中的行。" } },
      { name: "onSelectedChange", type: "(selected: string[]) => void", description: { en: "When the selection changes.", zh: "选中的行变了时调用。" } },
      { name: "rowActions", type: "(row: Row) => DataGridRowAction[]", description: { en: "What can be done with one row: `{ id, label, icon, onSelect, danger?, disabled? }`. One or two are icons, three or more go into one menu. With a mouse they take no room: they float over the end of the row while the pointer or the focus is in it, and a table that scrolls sideways goes on far enough to show its last column beside them. On a touch screen, and in a table narrower than 480 px, they are always there, in a place of 44 px: one as its icon, two or more in a “⋯”. They step back while rows are selected. When `onSelect` returns a promise, the button shows the work, and the line below the table says so if it fails.", zh: "对这一行能做什么：`{ id, label, icon, onSelect, danger?, disabled? }`。一两个就放图标，三个以上收进一个菜单。用鼠标时平时不占位，指到这一行、或焦点在这一行时浮在行尾；表格要横向滚动时，滚到头能把最后一列露全。触屏上、或表格窄于 480 像素时，操作一直在，只占 44 像素：一个就放图标，两个以上收进「⋯」。有勾选时先收起来。`onSelect` 返回 promise 时，按钮自己显示处理中，失败了写在表格下面那条里。" } },
      { name: "bulkActions", type: '(rows: Row[] | "all") => DataGridBulkAction[]', description: { en: "What can be done with the selected rows, in the shape `selection-bar` takes: `{ id, label, icon?, onSelect, confirm?, danger?, keep?, doing?, done?, failed? }`. The line below the table turns into them, and follows a promise to its end. `\"all\"` stands for every row there is, also those that are not loaded.", zh: "对勾选的行能做什么，写法和 `selection-bar` 一样：`{ id, label, icon?, onSelect, confirm?, danger?, keep?, doing?, done?, failed? }`。表格下面那条会原地换成它们，处理中、完成、失败也写在那里。收到 `\"all\"` 表示全部，包括还没加载的。" } },
      { name: "total", type: "number", description: { en: "How many there are in all, when `rows` holds only a part. Once that part is selected, the line asks: this page, or all? Needs `bulkActions`.", zh: "一共有多少条，`rows` 只是其中一部分时传。这部分全勾上以后，会问一句：只选这一页，还是全部？要配 `bulkActions`。" } },
      { name: "onSelectAll", type: "(all: boolean) => void", description: { en: "Somebody chose all of them, or went back to those that are loaded.", zh: "选了「全部」，或又回到只选这一页时调用。" } },
      { name: "expand", type: "(row: Row) => ReactNode", description: { en: "What a row shows when it is opened.", zh: "行展开后显示的内容，传了才能展开。" } },
      { name: "freeze", type: "boolean", default: "true", description: { en: "The first column stays in place when the table scrolls sideways. On narrow screens it lets go.", zh: "横向滚动时第一列不动。屏幕太窄时自动放开。" } },
      { name: "layout", type: "{ order?, widths?, hidden?, density? }", description: { en: "How somebody has set the table up, when you keep it yourself.", zh: "列的顺序、宽度、隐藏和密度，自己管理时传。" } },
      { name: "defaultLayout", type: "{ order?, widths?, hidden?, density? }", default: "{}", description: { en: "The layout at the start, and what “Back to the original layout” returns to.", zh: "一开始的样子，「恢复原来的样子」也回到这里。" } },
      { name: "onLayoutChange", type: "(layout) => void", description: { en: "When somebody has changed it. Save it, and hand it back the next time.", zh: "用户调整后调用，存下来下次再传回来。" } },
      { name: "maxHeight", type: "number", default: "480", description: { en: "As high as this, in px, then it scrolls inside.", zh: "最高多少像素，再多就在里面滚动。" } },
      { name: "flush", type: "boolean", default: "false", description: { en: "For a panel that has an edge of its own: no tray, no edge, no shadow.", zh: "放进本来就有边的面板里时用：去掉托盘、边线和阴影。" } },
      { name: "empty", type: "ReactNode", description: { en: "Shown when there are no rows.", zh: "一行都没有时显示。" } },
      { name: "labels", type: "{ selectAll, select, details, rows, selected, view, … }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "↑ ↓ ← →", does: { en: "From cell to cell, and into the headings.", zh: "在格子之间走，也能走到表头。" } },
    { keys: "Home / End", does: { en: "First or last cell of the row. With Ctrl or ⌘, of the table.", zh: "到这一行的头尾。加 Ctrl 或 ⌘ 到整张表的头尾。" } },
    { keys: "Page Up / Page Down", does: { en: "One screen of rows.", zh: "上下翻一屏。" } },
    { keys: "Enter / F2", does: { en: "On a cell: edits it. On a heading: Enter sorts.", zh: "在格子上：开始编辑。在表头上：Enter 排序。" } },
    { keys: "Space", does: { en: "Selects the row. With Shift, all rows since the last one.", zh: "勾选这一行。加 Shift 连选一段。" } },
    { keys: "Ctrl / ⌘ + A", does: { en: "Selects all rows.", zh: "全部勾选。" } },
    { keys: "Shift + ← →", does: { en: "On a heading: narrower or wider.", zh: "在表头上：把列变窄或变宽。" } },
    { keys: "Alt + ← →", does: { en: "On a heading: moves the column.", zh: "在表头上：把列往左或往右移。" } },
    { keys: "→", does: { en: "From the last cell on to the actions of the row. Enter does it, or opens their menu.", zh: "从最后一格再往右，就到这一行的操作。Enter 执行，或打开菜单。" } },
    { keys: "F6", does: { en: "With rows selected: into the line below, and back.", zh: "有勾选时：跳到表格下面那条，再按一次回来。" } },
    { keys: "Escape", does: { en: "Leaves the cell as it was. During a drag, puts the column, its width or the selection back. Otherwise, with `bulkActions`, clears the selection.", zh: "编辑时：放弃修改。拖动时：列、列宽或勾选都复原。平时：有 `bulkActions` 就清除勾选。" } },
  ],
  reducedMotion: { en: "Rows and columns are at once in their new place. Nothing slides or lifts.", zh: "行和列直接到新位置，不滑动也不抬起。" },
  knobs: [
    { prop: "rows", kind: "choice", options: ["8", "1000"], default: "1000", label: { en: "Rows", zh: "行数" } },
    { prop: "density", kind: "choice", options: ["normal", "compact"], default: "normal", label: { en: "Density", zh: "密度" } },
    { prop: "freeze", kind: "toggle", default: true, label: { en: "First column stays", zh: "冻结首列" } },
    { prop: "selectable", kind: "toggle", default: true, label: { en: "Boxes", zh: "勾选" } },
    { prop: "actions", kind: "toggle", default: true, label: { en: "Actions", zh: "行操作和批量操作" } },
    { prop: "details", kind: "toggle", default: true, label: { en: "Rows open", zh: "行可展开" } },
  ],
  credits: [],
  changelog: [
    { version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } },
  ],
}
