import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "adaptive-dialog",
  title: { en: "Adaptive dialog", zh: "自适应对话框" },
  summary: {
    en: "One dialog that sits in the middle or at the side of a wide screen and docks to the bottom of a narrow one. Resizing keeps what you typed, and the footer stays above the phone keyboard.",
    zh: "同一个对话框：宽屏上居中或靠右，窄屏上贴着底部。窗口变宽变窄，填到一半的内容还在；手机键盘弹出时，底部按钮不会被挡住。",
  },
  group: "finish",
  requires: ["button", "dialog"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Forms and details that should not take the user away from the page.", zh: "不想让人离开当前页面的表单和详情。" },
    { en: "`placement=\"side\"` when the list behind stays useful while you edit one of its rows.", zh: "一边改某一行、一边还要看后面的列表时，用 `placement=\"side\"`。" },
  ],
  whenNotToUse: [
    { en: "A yes-or-no question before doing something. Use `confirm`.", zh: "动手前问一句“确定吗”，用 `confirm`。" },
    { en: "Long, multi-step work, or anything that deserves a link. Give it a page.", zh: "步骤多、内容长，或者需要分享链接的事，单开一个页面。" },
    { en: "A short list of actions next to a button. Use shadcn/ui's dropdown menu or popover.", zh: "按钮旁边的几个操作，用 shadcn/ui 的下拉菜单或气泡弹层。" },
  ],
  usage: `import { AdaptiveDialog } from "@/components/holdfast-ui/adaptive-dialog"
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
</AdaptiveDialog>`,
  props: [{
    of: "AdaptiveDialog",
    items: [
      { name: "open", type: "boolean", description: { en: "Leave it out, together with `onOpenChange`, to let `trigger` open the dialog.", zh: "和 `onOpenChange` 一起省略时，由 `trigger` 打开。" } },
      { name: "onOpenChange", type: "(open: boolean) => void", description: { en: "Called when the dialog wants to open or close.", zh: "对话框要打开或关闭时调用。" } },
      { name: "trigger", type: "ReactElement", description: { en: "The element that opens it. Focus returns there on close.", zh: "点它打开，关掉后焦点回到它上面。" } },
      { name: "title", type: "ReactNode", description: { en: "Heading, and the accessible name.", zh: "标题，也是读屏软件念出的名字。" } },
      { name: "description", type: "ReactNode", description: { en: "A line under the title.", zh: "标题下面的一句说明。" } },
      { name: "footer", type: "ReactNode", description: { en: "Buttons that stay at the bottom while the body scrolls.", zh: "固定在底部的按钮，正文滚动时不动。" } },
      { name: "placement", type: '"center" | "side"', default: '"center"', description: { en: "Where it sits on screens 640 px and wider.", zh: "屏幕宽度不小于 640 像素时放在哪。" } },
      { name: "size", type: '"sm" | "md" | "lg" | "xl"', default: '"md"', description: { en: "Width on wide screens.", zh: "宽屏上的宽度。" } },
      { name: "className", type: "string", description: { en: "Classes for the popup.", zh: "加在弹层上的类名。" } },
      { name: "bodyClassName", type: "string", description: { en: "Classes for the scrolling body.", zh: "加在正文滚动区上的类名。" } },
      { name: "initialFocus", type: "boolean | RefObject | function", description: { en: "Passed to Base UI. By default the first field gets the focus.", zh: "传给 Base UI。默认焦点落在第一个输入框。" } },
      { name: "beforeClose", type: "() => boolean | Promise<boolean>", description: { en: "Return `false` to stay open. Asked for Escape, outside presses, the close button and `DialogClose`.", zh: "返回 `false` 就不关。按 Esc、点外面、点叉、点 `DialogClose` 时都会先问它。" } },
      { name: "labels", type: "{ close }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Escape", does: { en: "Closes, unless `beforeClose` says no. Focus returns to what opened it.", zh: "关闭（`beforeClose` 说不行时不关），焦点回到打开它的地方。" } },
    { keys: "Tab / Shift + Tab", does: { en: "Moves inside the dialog only.", zh: "焦点只在对话框里移动。" } },
  ],
  reducedMotion: { en: "Appears and disappears in place, without sliding or zooming.", zh: "直接出现和消失，不滑动、不缩放。" },
  knobs: [
    { prop: "placement", kind: "choice", options: ["center", "side"], default: "center", label: { en: "Placement", zh: "位置" } },
    { prop: "size", kind: "choice", options: ["sm", "md", "lg", "xl"], default: "md", label: { en: "Size", zh: "大小" } },
    { prop: "fields", kind: "range", min: 1, max: 20, step: 1, default: 3, label: { en: "Fields", zh: "输入框个数" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "Content on a sheet, buttons on the tray, and a handle on phones.", zh: "内容在白板上，按钮在托盘里，手机上多一个抓手。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version. The keyboard behaviour is tested with a stand-in viewport, not on a real phone.", zh: "第一版。键盘让位只用模拟的可视区域测过，没在真手机上验过。" } }],
}
