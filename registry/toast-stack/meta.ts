import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "toast-stack",
  title: { en: "Toast stack", zh: "通知叠" },
  summary: {
    en: "Short messages in a stack that fans out under the pointer. A toast changes in place from working to done, offers Undo on a ground that runs out with the time, and can be thrown away sideways.",
    zh: "几条通知叠成一摞，鼠标移上去就展开。同一条会从「正在上传」原地变成「已上传」，撤销按钮的底色随着时间退掉，不想看就往旁边甩掉。",
  },
  group: "arrange",
  requires: ["button"],
  uses: [],
  npm: ["@base-ui/react", "cn", "lucide-react"],
  whenToUse: [
    { en: "Something finished that was started a moment ago, and the page itself does not show it.", zh: "刚才发起的事有了结果，而页面上看不出来。" },
    { en: "Something that can be undone: do it at once, and offer Undo.", zh: "能撤销的操作：直接做，再给一个「撤销」。" },
  ],
  whenNotToUse: [
    { en: "A question that needs an answer first. Use `confirm`.", zh: "要先问清楚才能做的，用 `confirm`。" },
    { en: "A mistake in a form. Say it at the field, with `form-row`.", zh: "表单填错了，在那一项下面说，用 `form-row`。" },
    { en: "The result already shows on the button. Then `async-button` is enough.", zh: "按钮自己已经显示了结果，用 `async-button` 就够了。" },
  ],
  usage: `import { toast, ToastStack } from "@/components/holdfast-ui/toast-stack"

// Once, next to the root of the app
<ToastStack />

// Anywhere
toast({ title: "Moved to the bin", action: { label: "Undo", within: 8000, onClick: restore } })
toast.success("Link copied")
toast.promise(upload(files), { loading: "Uploading", success: "Uploaded", error: "Not uploaded" })

// The same toast, changed in place
const id = toast.loading({ title: "Uploading", progress: 0 })
toast.update(id, { progress: 0.6 })
toast.success({ id, title: "Uploaded" })`,
  props: [
    {
      of: "ToastStack",
      items: [
        { name: "toast", type: "ToastFunction", default: "toast", description: { en: "Which toasts to show. Only for a second stack, made with `createToast()`.", zh: "显示哪一组通知。只有要第二摞时才传，用 `createToast()` 创建。" } },
        { name: "limit", type: "number", default: "5", description: { en: "How many can be looked at when it is fanned out. Folded up it shows three edges.", zh: "展开后最多看几条。收拢时露出三条边。" } },
        { name: "timeout", type: "number", default: "5000", description: { en: "Time on the screen in ms, for toasts that say nothing about it. It stands still under the pointer, during keyboard focus and while the window is in the background.", zh: "没有单独指定时，一条停留多少毫秒。鼠标在上面、键盘焦点在里面、窗口不在前台时停表。" } },
        { name: "align", type: '"start" | "center" | "end"', default: '"end"', description: { en: "Which side of the screen it stands on. On a phone it takes the whole width.", zh: "靠屏幕哪一边。手机上占满宽度。" } },
        { name: "container", type: "RefObject<HTMLElement | null>", description: { en: "Puts the stack at the bottom of this element, which has to be `relative`, instead of the window.", zh: "放在这个元素的底部，而不是整个窗口的底部。元素要是 `relative`。" } },
        { name: "labels", type: "{ region, close }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
        { name: "className", type: "string", description: { en: "Classes for the place it stands in.", zh: "加在外层的类名。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "F6", does: { en: "Into the stack, which fans out. Again: back to where you were.", zh: "进到通知里，整摞展开。再按一次回到原处。" } },
    { keys: "Tab", does: { en: "From one toast to the next, and to its buttons.", zh: "在通知和它的按钮之间移动。" } },
    { keys: "Escape", does: { en: "Closes the toast that has the focus. While it is being dragged: puts it back.", zh: "关掉焦点所在的那条。拖动途中则放回原位。" } },
  ],
  reducedMotion: { en: "Toasts are there and gone at once, the stack opens without gliding, and the ground of Undo runs out in eight steps.", zh: "通知直接出现和消失，展开时不滑动，撤销按钮的底色分八格退掉。" },
  knobs: [
    { prop: "limit", kind: "range", min: 1, max: 5, step: 1, default: 5, label: { en: "Shown at most", zh: "最多几条" } },
    { prop: "align", kind: "choice", options: ["start", "center", "end"], default: "center", label: { en: "Side", zh: "位置" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
