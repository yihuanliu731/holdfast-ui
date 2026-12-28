import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "approval-card",
  title: { en: "Approval card", zh: "批准卡" },
  summary: {
    en: "A card for an agent that stops to ask: the exact command, the reason and the risks, then approve once, always allow a stated scope, or deny with a reason. A stray press does not approve anything.",
    zh: "agent 停下来问你时的卡片：命令原样、理由和风险都在上面，可以批准这一次、按写明的范围总是允许，或者带理由拒绝。手滑不会批出去。",
  },
  group: "agent",
  requires: ["button", "card", "input"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "An agent or automation waits for a person before it runs a command, writes a file or calls a service.", zh: "agent 或自动化任务要跑命令、改文件、调外部服务，得先等人点头。" },
    { en: "Several requests can pile up: use `ApprovalList`, which moves focus on to the next one.", zh: "请求可能攒好几个时，用 `ApprovalList`，答完自动跳到下一张。" },
  ],
  whenNotToUse: [
    { en: "A person asked for the action themselves. Use `confirm`.", zh: "动作是人自己点的，用 `confirm`。" },
    { en: "Approving a whole list of planned steps. Use `plan-review`.", zh: "要一次审一串计划步骤，用 `plan-review`。" },
  ],
  usage: `import { ApprovalList } from "@/components/holdfast-ui/approval-card"

<ApprovalList
  requests={requests}
  onDecide={(id, decision, note) => agent.answer(id, decision, note)}
/>`,
  props: [
    {
      of: "ApprovalCard",
      items: [
        { name: "request", type: "{ id, title, command, reason?, risks?, scope? }", description: { en: "What is being asked. Without `scope` there is no “always allow”.", zh: "问的是什么。不给 `scope` 就没有「总是允许」。" } },
        { name: "onDecide", type: '(decision: "once" | "always" | "deny", note: string) => unknown', description: { en: "Return a promise to show the answer being sent; reject it to allow a retry.", zh: "返回 promise 会显示提交中；reject 就能重试。" } },
        { name: "labels", type: "Partial<labels>", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
        { name: "className", type: "string", description: { en: "Classes for the card.", zh: "给卡片加类名。" } },
      ],
    },
    {
      of: "ApprovalList",
      items: [
        { name: "requests", type: "ApprovalRequest[]", description: { en: "Keep answered ones in the array; they turn into one-line records.", zh: "答过的也留在数组里，会收成一行记录。" } },
        { name: "onDecide", type: "(id, decision, note) => unknown", description: { en: "Same as on the card, plus which request.", zh: "和单张卡一样，多一个请求 id。" } },
        { name: "labels", type: "Partial<labels>", description: { en: "Replace any of the built-in texts.", zh: "换掉自带的文字。" } },
        { name: "className", type: "string", description: { en: "Classes for the list.", zh: "给列表加类名。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", does: { en: "Through the command box and the buttons. A new card never takes focus by itself.", zh: "依次到命令框和各个按钮。新卡片出现时不会抢焦点。" } },
    { keys: "↑ ↓ ← →", does: { en: "Scroll the command box when it has focus.", zh: "焦点在命令框时滚动它。" } },
    { keys: "Enter / Space", does: { en: "Presses a button. Held-down repeats are ignored, and so is any press within half a second of the card appearing or moving.", zh: "按下按钮。按住不放的重复按键无效；卡片刚出现或刚挪过位置的半秒内按了也无效。" } },
    { keys: "Enter (reason field)", does: { en: "Denies with that reason. Escape closes the field.", zh: "带着理由拒绝；Esc 收起输入框。" } },
  ],
  reducedMotion: { en: "The card changes into its record at once. The dot, the caret and the glow stand still.", zh: "卡片直接变成记录，圆点、光标、光晕都不动。" },
  knobs: [
    { prop: "outcome", kind: "choice", options: ["success", "failure"], default: "success", label: { en: "Outcome", zh: "结果" } },
    { prop: "delay", kind: "range", min: 0, max: 4000, step: 200, unit: "ms", default: 900, label: { en: "Takes", zh: "耗时" } },
    { prop: "withScope", kind: "toggle", default: true, label: { en: "Offer “always allow”", zh: "提供「总是允许」" } },
  ],
  credits: [
    { name: "OpenAI Codex CLI", url: "https://github.com/openai/codex", note: { en: "Do not let typing turn into approval; write the scope of “don’t ask again”.", zh: "别让打字变成批准；「以后别问」要写明范围。" } },
  ],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "The answered card folds up into its record, with a tick that is drawn, and the cards below move up. Content on a sheet, buttons on the tray.", zh: "批准后整张卡收拢成一条记录，勾是画出来的，下面的卡跟着补位。内容在白板上，按钮在托盘里。" } }, { version: "0.2.0", date: "2026-12-23", note: {en: "New look: the command in a terminal, risks set apart. A fast second press can no longer approve twice.", zh: "新外观：命令放进终端样式的框，风险单独标出来。 手快多点一下，不会再批两次。"} }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
