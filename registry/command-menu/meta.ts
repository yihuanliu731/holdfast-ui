import type { Meta } from "../lib/meta"

const shared: Meta["props"][number]["items"] = [
  { name: "commands", type: "Command[]", description: { en: "`{ id, label, icon, detail, group, keywords, shortcut, disabled, page, onSelect }`. With `page` a command goes one level deeper; when `onSelect` returns a promise, or anything else that can be awaited, its row shows the work.", zh: "`{ id, label, icon, detail, group, keywords, shortcut, disabled, page, onSelect }`。有 `page` 就进入下一层；`onSelect` 返回 promise（或别的能 await 的东西）时，那一行自己显示处理中。" } },
  { name: "onSearch", type: "(query, signal) => Promise<Command[]>", description: { en: "Asks your server as well. What it finds stands below the commands. Pass `signal` on to `fetch`.", zh: "同时去服务器找，结果排在命令下面。把 `signal` 传给 `fetch`。" } },
  { name: "fallback", type: "(query: string) => Command[]", description: { en: "Offered when nothing matches, for example “Create ‘…’”.", zh: "什么都没找到时给出的命令，比如「新建…」。" } },
  { name: "placeholder", type: "string", description: { en: "The words in the empty box.", zh: "输入框空着时的提示。" } },
  { name: "recent", type: "string[]", description: { en: "Ids of the commands used lately, newest first. The first three stand on top.", zh: "最近用过的命令 id，新的在前，头三个排在最上面。" } },
  { name: "onRecentChange", type: "(ids: string[]) => void", description: { en: "Keep them somewhere if they should survive a reload.", zh: "想刷新后还在，就在这里存起来。" } },
  { name: "labels", type: "Partial<typeof commandMenuLabels.en>", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
  { name: "className", type: "string", description: { en: "For the outer element.", zh: "加在最外层。" } },
]

export const meta: Meta = {
  name: "command-menu",
  title: { en: "Command menu", zh: "命令面板" },
  summary: {
    en: "Press ⌘K, type a few letters, press Enter. The list closes in on what matches, commands can open a page of their own, and one that takes a moment shows its work in its row.",
    zh: "按 ⌘K，打几个字，回车就执行。列表跟着收拢到匹配的几项；命令可以带下一层；要等的命令在自己那一行显示进度。",
  },
  group: "enter",
  requires: ["button", "dialog", "input", "kbd"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "An app with more actions than fit into its menus, used every day by the same people.", zh: "功能多到菜单放不下，而且同一批人天天在用。" },
    { en: "Jumping to a project, a person or a page by name.", zh: "按名字跳到某个项目、某个人、某一页。" },
    { en: "`CommandPanel` is the same thing inside a page, without the popup.", zh: "想直接摆在页面里，用 `CommandPanel`。" },
  ],
  whenNotToUse: [
    { en: "As the only way to do something. Every command needs a visible place as well.", zh: "不能是唯一的入口，每个命令在界面上还要有看得见的地方。" },
    { en: "Choosing a value for a form. Use `search-select`.", zh: "给表单选一个值，用 `search-select`。" },
  ],
  usage: `import { CommandMenu } from "@/components/holdfast-ui/command-menu"

<CommandMenu
  commands={[
    { id: "new", label: "New document", group: "Create", shortcut: "mod+n", onSelect: createDocument },
    { id: "switch", label: "Switch project…", page: { title: "Switch project", commands: projects } },
  ]}
/>`,
  props: [
    { of: "CommandMenu", items: [
      ...shared,
      { name: "hotkey", type: "string | false", default: '"mod+k"', description: { en: "Opens and closes it from anywhere on the page. `mod` is ⌘ on a Mac and Ctrl elsewhere. An editor that uses the key itself keeps it, and of several menus with one key only one opens. `false` switches it off.", zh: "在页面任何地方打开和关上。`mod` 在 Mac 上是 ⌘，别处是 Ctrl。编辑器自己用了这个键就让给它；几个菜单用同一个键时只开一个。传 `false` 关掉。" } },
      { name: "trigger", type: "ReactElement", description: { en: "The element that opens it. Focus returns to it on close.", zh: "点它打开，关上后焦点回到它。" } },
      { name: "open", type: "boolean", description: { en: "Whether it is open, when you keep that yourself.", zh: "自己管理开关时传。" } },
      { name: "defaultOpen", type: "boolean", default: "false", description: { en: "Open from the start.", zh: "一开始就打开。" } },
      { name: "onOpenChange", type: "(open: boolean) => void", description: { en: "It opened or closed.", zh: "打开或关上时调用。" } },
    ] },
    { of: "CommandPanel", items: [...shared, { name: "onDone", type: "() => void", description: { en: "A command has done its work.", zh: "一个命令执行完时调用。" } }] },
  ],
  keyboard: [
    { keys: "⌘K / Ctrl K", does: { en: "Opens and closes it.", zh: "打开或关上。" } },
    { keys: "↑ ↓", does: { en: "To the next or previous command, around the ends.", zh: "上一项、下一项，到头会绕回去。" } },
    { keys: "Enter", does: { en: "Runs the command, or opens its page.", zh: "执行，或进入下一层。" } },
    { keys: "Backspace", does: { en: "In an empty box: one level back.", zh: "输入框空着时：退回上一层。" } },
    { keys: "Escape", does: { en: "One level back, then closes.", zh: "先退回上一层，再关上。" } },
  ],
  reducedMotion: { en: "The highlight, the rows, the height and the pages change at once.", zh: "高亮、各行、高度和换页都直接到位。" },
  knobs: [
    { prop: "people", kind: "toggle", default: true, label: { en: "Search people on a server too", zh: "同时到服务器找人" } },
    { prop: "recent", kind: "toggle", default: true, label: { en: "Used lately on top", zh: "最近用过的放前面" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
