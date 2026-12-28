import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "async-button",
  title: { en: "Async button", zh: "提交按钮" },
  summary: {
    en: "A button that runs your async work and tells the whole story itself: working, done, or failed with a retry. It never changes width, and a double click runs it once.",
    zh: "点一下就去执行的按钮，从处理中、完成到失败重试，都在按钮自己身上说清楚。宽度不跳，连点两下也只执行一次。",
  },
  group: "finish",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Saving, sending, exporting: anything the user waits for after one click.", zh: "保存、发送、导出：点一下之后要等结果的事。" },
    { en: "Forms: pass `type=\"submit\"` and drive `status` from the form.", zh: "表单：用 `type=\"submit\"`，由表单控制 `status`。" },
  ],
  whenNotToUse: [
    { en: "Deleting or paying. Ask first with `confirm`.", zh: "删除、付款这类事，先用 `confirm` 确认。" },
    { en: "Work that takes more than about ten seconds. Let it run in the background and report later.", zh: "要等十秒以上的事，放到后台跑，完成后再通知。" },
  ],
  usage: `import { AsyncButton } from "@/components/holdfast-ui/async-button"

<AsyncButton action={() => api.save(draft)}>Save changes</AsyncButton>`,
  props: [{
    of: "AsyncButton",
    items: [
      { name: "action", type: "() => unknown", description: { en: "The work to do. The button follows the promise it returns.", zh: "要执行的事。按钮跟着它返回的 promise 走。" } },
      { name: "status", type: '"idle" | "pending" | "success" | "error"', description: { en: "Set this to drive the button yourself. It stays on “Try again” until you set `idle` again, so do that when the person changes something.", zh: "自己控制状态时传。出错后会一直停在「重试」，直到你改回 `idle`，所以内容一改就要复位。" } },
      { name: "onStatusChange", type: "(status) => void", description: { en: "Called on every change.", zh: "状态每变一次调用一次。" } },
      { name: "onError", type: "(error) => void", description: { en: "Called with what `action` threw.", zh: "`action` 抛错时调用。" } },
      { name: "successDuration", type: "number", default: "1600", description: { en: "How long “Done” stays, in milliseconds.", zh: "「完成了」停留多少毫秒。" } },
      { name: "...props", type: "Button props", description: { en: "Everything shadcn/ui `Button` takes: `variant`, `type`, `form`, `className`.", zh: "shadcn/ui `Button` 的参数都能传：`variant`、`type`、`form`、`className`。" } },
      { name: "labels", type: "{ pending, success, error, failed }", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
      { name: "size", type: '"default" | "sm" | "lg" | "touch"', default: '"default"', description: { en: "`touch` is 44 px everywhere.", zh: "`touch` 在哪都是 44 像素高。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Blocks the button for reasons other than running.", zh: "因为别的原因不可用时传。" } },
    ],
  }],
  keyboard: [{ keys: "Enter / Space", does: { en: "Runs the action. Ignored while it is running; focus stays on the button.", zh: "执行。执行过程中再按没有反应，焦点一直在按钮上。" } }],
  reducedMotion: { en: "The words change at once and nothing turns.", zh: "文字直接换，不转圈。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "delay", kind: "range", min: 0, max: 4000, step: 200, unit: "ms", default: 1200, label: { en: "Takes", zh: "耗时" } },
    { prop: "size", kind: "choice", options: ["sm", "default", "lg", "touch"], default: "default", label: { en: "Size", zh: "大小" } },
    { prop: "variant", kind: "choice", options: ["default", "outline", "secondary", "destructive"], default: "default", label: { en: "Look", zh: "样子" } },
  ],
  credits: [{ name: "Emil Kowalski’s design engineering skills", url: "https://github.com/emilkowalski/skills", note: { en: "Reserve the width of the longest label.", zh: "按最长的文字预留宽度。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "Its words take turns like a departure board, the tick is drawn, and a failure shakes its head once.", zh: "按钮上的字像翻牌一样换，勾画出来，失败时轻轻摇一下。" } }, { version: "0.2.0", date: "2026-12-23", note: { en: "A press right after the work is done no longer does it again.", zh: "刚做完的那一刻再点，不会再做一遍。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
