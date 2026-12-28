import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "action-bar",
  title: { en: "Action bar", zh: "操作栏" },
  summary: {
    en: "A row of buttons for what is open. When room runs out, the words go first, then the buttons slide one by one into a menu, and come back out when there is room again. The main button always stays.",
    zh: "一排按钮，操作正打开的东西。地方不够时先收起文字，再把末尾的按钮一个个滑进「更多」；地方够了又一个个出来。主按钮一直都在。",
  },
  group: "control",
  requires: ["button", "dropdown-menu", "popover"],
  uses: ["tip-group"],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "Above a list, a document or a folder: what can be done with it.", zh: "列表、文档、文件夹的上方：能对它做什么。" },
    { en: "In a side panel or on a phone, where the same buttons have a third of the room.", zh: "同样一排按钮放进侧滑面板或手机，只剩三分之一的宽度时。" },
  ],
  whenNotToUse: [
    { en: "Actions for rows that have been ticked. Use `selection-bar`.", zh: "对勾选的几行做的事，用 `selection-bar`。" },
    { en: "Only something new to make, nothing else. Use `main-action`.", zh: "只有一个「新建」时，用 `main-action`。" },
    { en: "To search or filter. Use `filter-bar`.", zh: "搜索和筛选，用 `filter-bar`。" },
  ],
  usage: `import { DownloadIcon, PlusIcon, Trash2Icon, UploadIcon } from "lucide-react"
import { ActionBar } from "@/components/holdfast-ui/action-bar"

<ActionBar
  label="Folder"
  groups={[
    { id: "add", items: [{ id: "upload", label: "Upload", icon: <UploadIcon />, shortcut: "⌘U", onSelect: upload }] },
    { id: "folder", items: [
      // A promise: the button shows the work, and says why it failed.
      { id: "get", label: "Download", icon: <DownloadIcon />, onSelect: () => download(folder) },
      { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, onSelect: askToDelete },
    ] },
  ]}
  primary={{ label: "Share", icon: <Share2Icon />, onSelect: share }}
/>`,
  props: [
    {
      of: "ActionBar",
      items: [
        { name: "label", type: "string", description: { en: "What the bar is for, for screen readers: \"Folder\".", zh: "读屏念的名字，说清这一排是操作什么的，比如「文件夹」。" } },
        { name: "groups", type: "ActionBarGroup[]", description: { en: "At most three groups, the most used first: `{ id, label?, items }`. The label is the heading over the group in the menu. Each item has `id`, `label`, `onSelect`, and if you like `icon`, `shortcut` (shown, not listened to), `iconOnly`, `danger` (red, and last in a group of its own), `disabled`, `pressed` (makes it a switch). When `onSelect` returns a promise, the button shows the work, its end, and the message of the error.", zh: "最多三组，常用的在前：`{ id, label?, items }`，`label` 是这一组在「更多」里的小标题。每项有 `id`、`label`、`onSelect`，可选 `icon`、`shortcut`（只负责显示，按键由你的应用来听）、`iconOnly`（只画图标）、`danger`（变红，自己成一组排最后）、`disabled`、`pressed`（传了就是开关）。`onSelect` 返回 promise 时，按钮自己显示处理中、完成，以及错误里写的原因。" } },
        { name: "primary", type: "{ label, icon?, onSelect }", description: { en: "The one that matters most. It stands at the far end and never goes into the menu.", zh: "最要紧的那个。站在最末尾，永远不收进「更多」。" } },
        { name: "labels", type: "{ more, doing, done, failed, why, retry, close }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", does: { en: "Into the bar, to the button that was used last, and out again.", zh: "进到这一排、停在上次用的按钮上，再按就离开。" } },
    { keys: "← →", does: { en: "To the next button, the way the page is read.", zh: "到旁边的按钮，方向和页面的阅读方向一致。" } },
    { keys: "Home / End", does: { en: "To the first button, and to the main button at the end.", zh: "到第一个，和最末尾的主按钮。" } },
    { keys: "Enter / Space / ↓", does: { en: "On “More”: opens the menu, where the rest is.", zh: "在「更多」上：打开菜单，其余的都在里面。" } },
  ],
  reducedMotion: { en: "Words and buttons are there or in the menu at once, without sliding.", zh: "文字和按钮直接出现或收走，不滑动。" },
  knobs: [
    { prop: "width", kind: "range", min: 200, max: 900, step: 10, unit: " px", default: 640, label: { en: "Room", zh: "宽度" } },
    { prop: "primary", kind: "toggle", default: true, label: { en: "Main button", zh: "主按钮" } },
  ],
  credits: [
    { name: "Fluent 2, Toolbar", url: "https://fluent2.microsoft.design/components/web/react/core/toolbar/usage", note: { en: "The rules: one line, groups, what can lose work set apart, words next to the icons in the overflow menu.", zh: "规矩来自这里：只排一行、分组、会弄丢东西的分开放、收进菜单后图标旁边要有文字。" } },
  ],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
