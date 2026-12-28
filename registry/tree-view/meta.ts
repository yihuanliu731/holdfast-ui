import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "tree-view",
  title: { en: "Tree view", zh: "目录树" },
  summary: {
    en: "Folders in folders. Children slide out from under their folder while the guide line is drawn, and a file held over a closed folder opens it.",
    zh: "文件夹套文件夹。展开时子项从下面滑出来，引导线跟着画下去；拖着文件在文件夹上停一下，它会自己打开。",
  },
  group: "arrange",
  requires: ["input"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Files, categories, departments: things that lie inside each other.", zh: "文件、分类、部门这类一层套一层的东西。" },
    { en: "People tidy it up themselves: rename, move, sort into folders.", zh: "需要用户自己整理：改名、移动、归到文件夹里。" },
  ],
  whenNotToUse: [
    { en: "One level only. Use `sortable-list`, or a plain list.", zh: "只有一层时，用 `sortable-list` 或普通列表。" },
    { en: "The way around an app. A sidebar with a few links is found faster.", zh: "应用的主导航。放几个链接的侧栏更好找。" },
  ],
  usage: `import { changeNode, moveNodes, TreeView } from "@/components/holdfast-ui/tree-view"

<TreeView
  label="Files"
  items={files}
  query={search}
  onLoad={async (node) => { const children = await api.list(node.id); setFiles((now) => changeNode(now, node.id, { children })) }}
  onRename={async (node, name) => { await api.rename(node.id, name); setFiles((now) => changeNode(now, node.id, { name })) }}
  onMove={async (ids, to) => { await api.move(ids, to); setFiles((now) => moveNodes(now, ids, to)) }}
/>`,
  props: [{
    of: "TreeView",
    items: [
      { name: "label", type: "string", description: { en: "Names the tree for screen readers.", zh: "这棵树的名字，给读屏软件念。" } },
      { name: "items", type: "TreeNode[]", description: { en: "`{ id, name, children?, lazy?, data? }`. `children: []` is an empty folder, `lazy` one that is fetched when it opens.", zh: "`{ id, name, children?, lazy?, data? }`。`children: []` 是空文件夹，`lazy` 表示打开时再取。" } },
      { name: "open", type: "string[]", description: { en: "Ids of the open folders, when you keep them yourself.", zh: "打开着的文件夹，自己管理时传。" } },
      { name: "defaultOpen", type: "string[]", default: "[]", description: { en: "Which are open at the start.", zh: "一开始打开哪些。" } },
      { name: "onOpenChange", type: "(open: string[]) => void", description: { en: "When a folder opens or closes.", zh: "展开或收起时调用。" } },
      { name: "selected", type: "string[]", description: { en: "Ids of what is selected, when you keep it yourself.", zh: "选中的项，自己管理时传。" } },
      { name: "defaultSelected", type: "string[]", default: "[]", description: { en: "What is selected at the start.", zh: "一开始选中哪些。" } },
      { name: "onSelectedChange", type: "(selected: string[]) => void", description: { en: "When something is selected.", zh: "选中的项变了时调用。" } },
      { name: "multiple", type: "boolean", default: "false", description: { en: "Several can be selected, with Ctrl or ⌘ and with Shift.", zh: "可以多选：按住 Ctrl 或 ⌘ 加选，按住 Shift 连选。" } },
      { name: "onLoad", type: "(node) => Promise", description: { en: "Fetches the children of a `lazy` folder and puts them into `items`. If it fails, the folder offers to try again.", zh: "取 `lazy` 文件夹的内容并放进 `items`。失败时文件夹里会给「重试」。" } },
      { name: "onRename", type: "(node, name) => void | Promise", description: { en: "Allows renaming. If the promise fails, the field stays open and shows the reason.", zh: "传了就能改名。promise 失败时输入框留着，并写出原因。" } },
      { name: "onMove", type: "(ids, { parent, index }) => void | Promise", description: { en: "Allows moving. `parent` is null at the top level.", zh: "传了就能移动。放到最外层时 `parent` 是 null。" } },
      { name: "query", type: "string", description: { en: "Leaves only names that contain this, and the folders on the way to them.", zh: "搜索词。只留下名字里有它的项，和通向它们的文件夹。" } },
      { name: "icon", type: "(node, open) => ReactNode", description: { en: "Another icon than file and folder.", zh: "不用默认的文件和文件夹图标时传。" } },
      { name: "detail", type: "(node) => ReactNode", description: { en: "Stands at the right end of a row, for example a count.", zh: "每行最右边的内容，比如数量。" } },
      { name: "maxHeight", type: "number | string", description: { en: "As high as this, then it scrolls inside.", zh: "最高这么高，再多就在里面滚动。" } },
      { name: "labels", type: "{ failed, retry, nothing, noMatches, matches, rename, notSaved, moved, several }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "↑ ↓", does: { en: "To the row above or below. With Shift, selects on the way.", zh: "上一行、下一行。按住 Shift 会一路选中。" } },
    { keys: "→ / ←", does: { en: "Opens a folder, then goes into it. Closes it, then goes to its parent.", zh: "→ 展开，再按进入；← 收起，再按回到上一层。" } },
    { keys: "Home / End", does: { en: "To the first or last row.", zh: "到第一行或最后一行。" } },
    { keys: "Enter / Space", does: { en: "Selects. Enter also opens or closes a folder; with `multiple`, Space adds to the selection.", zh: "选中。Enter 同时展开或收起文件夹；多选时空格是加选。" } },
    { keys: "A–Z", does: { en: "Jumps to the next name that begins with what is typed.", zh: "打几个字，跳到以它开头的下一项。" } },
    { keys: "*", does: { en: "Opens all folders on this level.", zh: "展开同一级的所有文件夹。" } },
    { keys: "F2", does: { en: "Renames. Enter saves, Escape forgets it.", zh: "改名。Enter 保存，Escape 放弃。" } },
    { keys: "Alt + ↑ ↓ ← →", does: { en: "Moves the row among its neighbours, out of its folder, or into the one above.", zh: "移动这一项：上下换位，← 移出文件夹，→ 移进上面的文件夹。" } },
    { keys: "Ctrl / ⌘ + A", does: { en: "Selects every row, with `multiple`.", zh: "多选时，全部选中。" } },
    { keys: "Escape", does: { en: "During a drag: puts everything back, and closes what opened on the way.", zh: "拖动时：全部复原，途中自动打开的文件夹也收回去。" } },
  ],
  reducedMotion: { en: "Folders open and close at once, the highlight and moved rows are simply there.", zh: "展开、收起、高亮和移动都直接到位。" },
  knobs: [
    { prop: "multiple", kind: "toggle", default: true, label: { en: "Several at once", zh: "可以多选" } },
    { prop: "counts", kind: "toggle", default: true, label: { en: "Counts", zh: "显示数量" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
