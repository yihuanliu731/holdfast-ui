import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "slide-confirm",
  title: { en: "Slide to confirm", zh: "滑动确认" },
  summary: {
    en: "Push the knob to the end to pay or publish. It gets lighter on the way, the end pulls it in, and what happens next comes to light behind it. Let go earlier and it runs back.",
    zh: "把滑块推到头才算确认，用来付款、发布。越往后越轻，最后一段会被吸过去，身后露出下一步要做什么；没推到头就弹回去。",
  },
  group: "control",
  requires: ["button"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Paying, publishing, sending: things that should not happen by a slip of the thumb.", zh: "付款、发布、发送：不能因为手滑就发生的事。" },
    { en: "The one last step at the end of a page on a phone.", zh: "手机页面最底下的最后一步。" },
  ],
  whenNotToUse: [
    { en: "Something people do many times a day. Use `async-button`.", zh: "一天要做很多次的事，用 `async-button`。" },
    { en: "Deleting on a desktop. `hold-button` takes less room and no aim.", zh: "桌面上的删除，用 `hold-button`，占地小，也不用瞄准。" },
  ],
  usage: `import { SlideConfirm } from "@/components/holdfast-ui/slide-confirm"

<SlideConfirm
  action={() => api.pay(order.id)}
  labels={{ release: "Let go to pay", pending: "Paying…", success: "Paid €268.50" }}
>
  Slide to pay €268.50
</SlideConfirm>`,
  props: [{
    of: "SlideConfirm",
    items: [
      { name: "children", type: "ReactNode", description: { en: "Stands on the track, and names the knob for screen readers.", zh: "写在轨道上，也是读屏软件念的名字。" } },
      { name: "action", type: "() => unknown", description: { en: "The work to do, once the knob is let go at the end. Throw an `Error` and its message is shown below.", zh: "推到头松手后做的事，可以返回 promise。抛出 `Error` 时，它的文字会显示在下面。" } },
      { name: "onStatusChange", type: "(status) => void", description: { en: "`idle`, `armed`, `pending`, `success` or `error`.", zh: "状态变化时调用：`idle`、`armed`、`pending`、`success`、`error`。" } },
      { name: "onError", type: "(error: unknown) => void", description: { en: "Gets what `action` threw.", zh: "`action` 抛出错误时调用。" } },
      { name: "icon", type: "ReactNode", description: { en: "On the knob, instead of the arrow.", zh: "滑块上的图标，默认是箭头。" } },
      { name: "successDuration", type: "number", description: { en: "How long the result stays before it can be used again, in milliseconds. Without it, it stays for good.", zh: "结果显示多久后可以再滑，单位毫秒。不传就一直停在完成。" } },
      { name: "tone", type: "\"default\" | \"danger\"", default: "\"default\"", description: { en: "`danger` is for what cannot be undone.", zh: "`danger` 用在不能反悔的事上。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Cannot be moved.", zh: "不能滑。" } },
      { name: "labels", type: "{ release, how, again, pending, success, failed }", description: { en: "Replace the built-in texts. `release` is what comes to light behind the knob.", zh: "换掉自带的文字。`release` 是滑块身后露出来的那句。" } },
    ],
  }],
  keyboard: [
    { keys: "Enter / Space", does: { en: "Gives the knob a push and asks “Press Enter again to confirm”. The second press confirms.", zh: "把滑块推出一小段，并提示「再按一次 Enter 确认」；再按一次就执行。" } },
    { keys: "Escape", does: { en: "Takes it back, also in the middle of a drag.", zh: "退回，拖动途中也一样。" } },
  ],
  reducedMotion: { en: "The knob follows the hand. Everything else is at its place at once.", zh: "滑块仍然跟手，其余一切直接到位。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "tone", kind: "choice", options: ["default", "danger"], default: "default", label: { en: "Tone", zh: "语气" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
