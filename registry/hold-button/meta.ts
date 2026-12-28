import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "hold-button",
  title: { en: "Hold button", zh: "按住确认" },
  summary: {
    en: "A button for what cannot be undone. It fills like a glass while you hold it, runs when it is full, and empties again if you let go too early.",
    zh: "用在不能反悔的事情上。按住时颜色像水一样漫上来，满了才执行，提前松手水就退回去。",
  },
  group: "control",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Deleting, publishing or stopping something, when a dialog would be too much and a single click too little.", zh: "删除、发布、停掉某样东西：弹窗问一遍太重，点一下就做又太轻。" },
    { en: "The last step in a dialog that already says what will be lost.", zh: "弹窗里已经写清会失去什么，作为最后一步。" },
  ],
  whenNotToUse: [
    { en: "What can be undone. Do it at once, and offer to undo it.", zh: "能撤销的事，直接做，再给一个撤销。" },
    { en: "When people have to read a list of what will be lost first. Use `confirm`.", zh: "要先看清会失去什么的，用 `confirm`。" },
    { en: "Paying on a phone. `slide-confirm` is easier with a thumb.", zh: "手机上付款，用 `slide-confirm`，拇指更顺手。" },
  ],
  usage: `import { HoldButton } from "@/components/holdfast-ui/hold-button"

<HoldButton icon={<Trash2Icon />} action={() => api.deleteProject(id)} labels={{ pending: "Deleting…", success: "Deleted" }}>
  Hold to delete
</HoldButton>`,
  props: [{
    of: "HoldButton",
    items: [
      { name: "children", type: "ReactNode", description: { en: "What it says. Say that it has to be held: “Hold to delete”.", zh: "按钮上的字，写明要按住，比如「按住删除」。" } },
      { name: "action", type: "() => unknown", description: { en: "The work to do, once the button has been held long enough. The button follows the promise it returns.", zh: "按满之后做的事。返回 promise，按钮会跟着显示处理中、完成或失败。" } },
      { name: "onStatusChange", type: "(status) => void", description: { en: "`idle`, `holding`, `armed`, `pending`, `success` or `error`.", zh: "状态变化时调用：`idle`、`holding`、`armed`、`pending`、`success`、`error`。" } },
      { name: "onError", type: "(error: unknown) => void", description: { en: "Gets what `action` threw.", zh: "`action` 抛出错误时调用。" } },
      { name: "icon", type: "ReactNode", description: { en: "Stands before the text.", zh: "放在文字前面的图标。" } },
      { name: "duration", type: "number", default: "1200", description: { en: "How long to hold, in milliseconds.", zh: "要按住多久，单位毫秒。" } },
      { name: "successDuration", type: "number", description: { en: "How long the result stays before the button is ready again. Without it, it stays for good.", zh: "结果显示多久后可以再按，单位毫秒。不传就一直停在完成。" } },
      { name: "tone", type: "\"danger\" | \"default\"", default: "\"danger\"", description: { en: "`danger` is for what cannot be undone.", zh: "`danger` 用在不能反悔的事上。" } },
      { name: "fallback", type: "boolean", default: "true", description: { en: "For people who cannot hold a button down: a short press by keyboard or screen reader asks for a second one.", zh: "给没法长按的人：用键盘或读屏软件短按一次，会变成「再按一次确认」。" } },
      { name: "size", type: "\"sm\" | \"default\"", default: "\"default\"", description: { en: "`sm` is as high as a normal button.", zh: "`sm` 和普通按钮一样高。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Cannot be pressed.", zh: "不能按。" } },
      { name: "labels", type: "{ seconds, how, again, pending, success, error, failed }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "Space / Enter, held", does: { en: "The same as holding the mouse button. Letting go early takes it back.", zh: "和按住鼠标一样，提前松开就退回。" } },
    { keys: "Space / Enter, twice", does: { en: "A short press asks “Press again to confirm”, the second one runs it.", zh: "短按一次变成「再按一次确认」，再按一次执行。" } },
    { keys: "Escape", does: { en: "Takes it back.", zh: "退回。" } },
  ],
  reducedMotion: { en: "The colour still rises to show the time, but flat and without waves. Letting go empties it at once.", zh: "颜色仍会上升，用来表示时间，但水面是平的；松手直接清空。" },
  knobs: [
    { prop: "duration", kind: "range", min: 600, max: 3000, step: 200, unit: "ms", default: 1200, label: { en: "Hold for", zh: "按住多久" } },
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "fallback", kind: "toggle", default: true, label: { en: "Two presses instead", zh: "可以按两次代替" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
