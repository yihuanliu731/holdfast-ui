import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "context-meter",
  title: { en: "Context meter", zh: "上下文水位" },
  summary: {
    en: "How much room a conversation has left, as a small tank beside the input. Open it for the parts. Point at Remove and the water shows where it would fall to before anything is gone.",
    zh: "对话还剩多少地方，平时只是输入框旁边一个小水箱。点开看各部分占多少；指着「拿掉」，还没拿掉就能看见水位会退到哪。",
  },
  group: "agent",
  requires: ["button", "popover"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "A chat or an agent where files, tool results and history fill up a window of fixed size.", zh: "聊天或 Agent 里，文件、工具结果和历史对话会占满固定大小的窗口。" },
    { en: "When people can do something about it: take a file out, or compact the conversation.", zh: "用的人能做点什么：拿掉一个文件，或者压缩对话。" },
  ],
  whenNotToUse: [
    { en: "Storage, seats or credits that people pay for. Use `usage-meter`.", zh: "存储、席位、点数这类花钱买的额度，用 `usage-meter`。" },
    { en: "Something that comes to its end, such as an upload. Use a progress bar.", zh: "会走到头的事，比如上传，用进度条。" },
  ],
  usage: `import { ContextMeter } from "@/components/holdfast-ui/context-meter"

<ContextMeter
  total={200000}
  compactAt={160000}
  parts={[
    { id: "system", label: "Instructions", tokens: 4200, fixed: true },
    { id: "files", label: "Files", tokens: 30700, items: [{ id: "billing", label: "billing.ts", tokens: 21300 }, { id: "schema", label: "schema.sql", tokens: 9400 }] },
    { id: "talk", label: "Conversation", tokens: 61400, compacts: true, fixed: true },
  ]}
  onRemove={(id) => console.log("remove", id)}
  onCompact={() => console.log("compact")}
/>`,
  props: [
    {
      of: "ContextMeter",
      items: [
        { name: "total", type: "number", description: { en: "The most the conversation can hold, in tokens.", zh: "对话最多装多少 token。" } },
        { name: "parts", type: "{ id; label; tokens; items?; fixed?; compacts? }[]", description: { en: "What fills it. The largest is listed first. `fixed` has no Remove button; `compacts` marks what compacting squeezes.", zh: "装了些什么，最大的排最前。`fixed` 的不能拿掉；`compacts` 标出压缩时会变小的部分。" } },
        { name: "compactAt", type: "number", description: { en: "Where it compacts by itself, in tokens. From here on it warns, and halfway to full it turns red. Without it: at 80% and 93%.", zh: "到多少 token 会自动压缩。过了这条线开始提醒，再走到一半变红。不传则按 80% 和 93%。" } },
        { name: "onRemove", type: "(id: string) => unknown", description: { en: "Gives every part and item that is not `fixed` a button. Take it out of `parts` yourself. Return a promise if it takes a while.", zh: "传了才有「拿掉」。拿掉后由你从 `parts` 里删掉。要等就返回 promise。" } },
        { name: "onCompact", type: "() => unknown", description: { en: "Gives it a button that compacts. Update `parts` when it is done.", zh: "传了才有压缩按钮，做完后更新 `parts`。" } },
        { name: "open", type: "boolean", description: { en: "Whether the panel is open, when you keep it yourself.", zh: "自己管理开合时传。" } },
        { name: "defaultOpen", type: "boolean", default: "false", description: { en: "Open at first.", zh: "一开始就打开。" } },
        { name: "onOpenChange", type: "(open: boolean) => void", description: { en: "When the panel opens or closes.", zh: "打开或关闭时调用。" } },
        { name: "labels", type: "{ title, of, state, … }", description: { en: "Replace the built-in text.", zh: "换掉自带的文字。" } },
      ],
    },
    {
      of: "ContextPanel",
      items: [
        { name: "total", type: "number", description: { en: "As above. `ContextPanel` is what the tank opens, for a side bar.", zh: "同上。`ContextPanel` 是点开后的那块，可以直接放在侧栏里。" } },
        { name: "parts", type: "ContextPart[]", description: { en: "As above.", zh: "同上。" } },
        { name: "compactAt", type: "number", description: { en: "As above.", zh: "同上。" } },
        { name: "onRemove", type: "(id: string) => unknown", description: { en: "As above.", zh: "同上。" } },
        { name: "onCompact", type: "() => unknown", description: { en: "As above.", zh: "同上。" } },
        { name: "labels", type: "{ title, of, state, … }", description: { en: "As above.", zh: "同上。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter / Space", does: { en: "On the tank: opens the panel. On a button in it: does it.", zh: "在水箱上：打开明细；在里面的按钮上：执行。" } },
    { keys: "Tab", does: { en: "Through the rows and buttons. A focused Remove shows where the level would fall to.", zh: "在各行和按钮间移动；焦点停在「拿掉」上就先看到水位会退到哪。" } },
    { keys: "Escape", does: { en: "Closes the panel. The focus goes back to the tank.", zh: "关闭，焦点回到水箱。" } },
  ],
  reducedMotion: { en: "The water, the band and the numbers change at once.", zh: "水面、长带和数字都直接变。" },
  knobs: [
    { prop: "used", kind: "range", min: 50, max: 105, step: 1, unit: "%", default: 66, label: { en: "Used", zh: "已用" } },
    { prop: "compactAt", kind: "range", min: 60, max: 95, step: 1, unit: "%", default: 80, label: { en: "Compacts at", zh: "压缩线" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
