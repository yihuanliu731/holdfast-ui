import type { Meta } from "../lib/meta"

const shared: Meta["props"][number]["items"] = [
  { name: "title", type: "ReactNode", description: { en: "The question.", zh: "要问的问题。" } },
  { name: "description", type: "ReactNode", description: { en: "A line or two of context.", zh: "一两句背景说明。" } },
  { name: "consequences", type: "ReactNode[]", description: { en: "What will be lost, one line each.", zh: "会失去什么，一条一行。" } },
  { name: "confirmText", type: "string", default: '"Confirm"', description: { en: "Name the action: “Delete project”, not “OK”.", zh: "写清动作：「删除项目」，别写「确定」。" } },
  { name: "cancelText", type: "string", default: '"Cancel"', description: { en: "The way out.", zh: "反悔按钮上的字。" } },
  { name: "tone", type: '"default" | "danger"', default: '"default"', description: { en: "`danger` turns the button red and starts the focus on Cancel.", zh: "`danger` 时按钮变红，默认焦点在取消上。" } },
  { name: "returnFocus", type: "HTMLElement | RefObject | () => HTMLElement", description: { en: "Where focus goes afterwards, instead of back to what opened the dialog. Pass it when the opener will be removed.", zh: "关掉后焦点去哪，不传就回到打开它的地方。触发处会被删掉时传它。" } },
  { name: "labels", type: "{ confirm, cancel, pending, retry, failed }", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
]

export const meta: Meta = {
  name: "confirm",
  title: { en: "Confirm", zh: "确认" },
  summary: {
    en: "`await confirm()` asks before something irreversible, runs the work inside the dialog, and if it fails stays open with the reason and a retry.",
    zh: "`await confirm()` 在做不可撤销的事之前问一句，事情就在对话框里执行；没办成就停在原地，写明原因，可以重试。",
  },
  group: "finish",
  requires: ["alert-dialog"],
  uses: ["async-button"],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Deleting, revoking, sending to many people, paying: anything that cannot be taken back.", zh: "删除、撤销授权、群发、付款这类收不回来的事。" },
    { en: "`<ConfirmDialog>` when the dialog needs extra input, such as typing the name of what is being deleted.", zh: "对话框里还要填东西（比如输入要删的名字）时，用 `<ConfirmDialog>`。" },
  ],
  whenNotToUse: [
    { en: "Anything that can be undone. Just do it and offer Undo in a toast.", zh: "能撤销的事直接做，再用轻提示给个“撤销”。" },
    { en: "A form with several fields. Use `adaptive-dialog`.", zh: "要填好几项的表单，用 `adaptive-dialog`。" },
    { en: "Telling the user something. A question needs two answers.", zh: "只是告诉用户一件事。确认框得有两种回答才用。" },
  ],
  usage: `import { confirm, ConfirmHost } from "@/components/holdfast-ui/confirm"

// once, near the root
<ConfirmHost />

const deleted = await confirm({
  title: "Delete this project?",
  consequences: ["12 pages and their history", "Access for 4 teammates"],
  confirmText: "Delete project",
  tone: "danger",
  // Throw an Error with a message a person can act on.
  onConfirm: () => api.deleteProject(id),
})`,
  props: [
    {
      of: "ConfirmDialog",
      items: [
        ...shared,
        { name: "open", type: "boolean", description: { en: "Whether it is showing.", zh: "是否显示。" } },
        { name: "onOpenChange", type: "(open: boolean) => void", description: { en: "Called on Cancel or Escape, never while `busy`. Close it yourself after success.", zh: "点取消或按 Esc 时调用，`busy` 时不会调用。成功后要自己关。" } },
        { name: "onConfirm", type: "() => unknown", description: { en: "The confirm button was pressed.", zh: "按下了确认按钮。" } },
        { name: "busy", type: "boolean", default: "false", description: { en: "The action is running: nothing closes the dialog.", zh: "正在执行：对话框关不掉。" } },
        { name: "error", type: "ReactNode", description: { en: "Why the last try failed. The button turns into “Try again”.", zh: "上次为什么没成。按钮变成「重试」。" } },
        { name: "confirmDisabled", type: "boolean", default: "false", description: { en: "Holds the confirm button back, without taking its focus away.", zh: "暂时不让点确认，焦点不丢。" } },
        { name: "children", type: "ReactNode", description: { en: "Extra content above the buttons.", zh: "按钮上面的额外内容。" } },
      ],
    },
    {
      of: "Confirm",
      items: [
        ...shared,
        { name: "onConfirm", type: "() => unknown", description: { en: "The work itself. The dialog stays while it runs; if it throws, its message is shown and the user can retry.", zh: "要办的事。执行时对话框不关；抛错就显示错误信息，可以重试。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Escape", does: { en: "Answers no. Ignored while the action runs.", zh: "等于取消。执行中按了没反应。" } },
    { keys: "Tab / Shift + Tab", does: { en: "Moves between the two buttons and anything else inside.", zh: "在两个按钮和里面的内容之间移动。" } },
    { keys: "Enter / Space", does: { en: "Presses the focused button. A dangerous question starts on Cancel.", zh: "按下焦点所在的按钮。危险操作默认停在取消上。" } },
  ],
  reducedMotion: { en: "Appears and disappears in place, and the spinner stands still.", zh: "直接出现和消失，转圈图标不转。" },
  knobs: [
    { prop: "tone", kind: "choice", options: ["danger", "default"], default: "danger", label: { en: "Tone", zh: "语气" } },
    { prop: "outcome", kind: "choice", options: ["success", "once", "failure"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "delay", kind: "range", min: 0, max: 4000, step: 200, unit: "ms", default: 800, label: { en: "Takes", zh: "耗时" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "What will be lost appears line by line. Text on a sheet, buttons on the tray.", zh: "会失去的东西一条条浮现。文字在白板上，按钮在托盘里。" } }, { version: "0.2.0", date: "2026-12-23", note: {en: "New look: an icon for danger, what is lost in a block of its own, a solid button. A press while the dialog closes can no longer do it twice.", zh: "新外观：危险操作带图标，会失去什么单独一块，按钮是实心的。 弹窗关上的那一刻再点，不会再做一遍。"} }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
