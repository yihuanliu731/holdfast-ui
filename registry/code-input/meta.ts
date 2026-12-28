import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "code-input",
  title: { en: "Code input", zh: "验证码格子" },
  summary: {
    en: "A code of 4 to 8 characters. When the last one is in, the cells gather into one strip while it is checked. Right, and the strip turns green; wrong, and they spring apart, empty, ready for the next try.",
    zh: "4 到 8 位的验证码。填满时几个格子往中间收拢成一条，写着正在验证；对了变绿打勾，错了散开、清空，光标回到第一格。",
  },
  group: "enter",
  requires: ["button", "input"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "A code from a text message, an email or an authenticator app.", zh: "短信、邮件或身份验证器里的验证码。" },
    { en: "Short codes that people copy from somewhere: vouchers, pairing codes.", zh: "从别处抄过来的短码：兑换码、配对码。" },
  ],
  whenNotToUse: [
    { en: "Passwords, and codes whose length varies. Use shadcn/ui `input`.", zh: "密码，或者长度不固定的内容，用 shadcn/ui 的 `input`。" },
    { en: "Long keys that nobody types. One field to paste into is enough.", zh: "没人会手打的长密钥，给一个能粘贴的输入框就够了。" },
  ],
  usage: `import { CodeInput } from "@/components/holdfast-ui/code-input"
import { FormRow } from "@/components/holdfast-ui/form-row"

<CodeInput
  group={3}
  autoFocus
  onComplete={(code) => api.verify(code)}   // false, or an error: try again
  onResend={() => api.sendCode()}
/>

// In a form the row has the name:
<FormRow label="Invite code" error={error}>
  {(control) => <CodeInput {...control} name="invite" />}
</FormRow>`,
  props: [{
    of: "CodeInput",
    items: [
      { name: "label", type: "string", description: { en: "Its name for screen readers, otherwise “Verification code”. Inside a `form-row`, which has a name already, leave it out.", zh: "读屏念的名字，默认是「验证码」。放在 `form-row` 里时不用写，那里已经有名字了。" } },
      { name: "length", type: "number", default: "6", description: { en: "How many characters the code has, 4 to 8.", zh: "验证码有几位，4 到 8。" } },
      { name: "group", type: "number", default: "0", description: { en: "A short line after every so many: 3 makes 123–456.", zh: "每几位之间隔一条短线，传 3 就是 123–456。" } },
      { name: "accept", type: "\"digits\" | \"alphanumeric\"", default: "\"digits\"", description: { en: "With `alphanumeric`, letters become capitals.", zh: "`alphanumeric` 也收字母，并自动变成大写。" } },
      { name: "value", type: "string", description: { en: "The code, when you keep it yourself.", zh: "自己管理内容时传。" } },
      { name: "defaultValue", type: "string", description: { en: "Where it starts otherwise.", zh: "不自己管理时的初始内容。" } },
      { name: "onValueChange", type: "(value: string) => void", description: { en: "On every change, without spaces or dashes.", zh: "每次变化都调用，不含空格和横线。" } },
      { name: "onComplete", type: "(code: string) => unknown", description: { en: "Checks a full code. Resolve to `false`, or throw an `Error` with a message to show, and it can be typed again.", zh: "填满后用来验证。返回 `false`，或抛出 `Error`（文字会显示出来），就可以重新输入。" } },
      { name: "onResend", type: "() => unknown", description: { en: "Sends another code. Without it there is no such button.", zh: "重新发送验证码。不传就没有这个按钮。" } },
      { name: "resendAfter", type: "number", default: "30", description: { en: "How long people wait for that button, in seconds.", zh: "隔多少秒才能重新发送。" } },
      { name: "name", type: "string", description: { en: "Sends the code with a form.", zh: "随表单一起提交时的字段名。" } },
      { name: "autoFocus", type: "boolean", description: { en: "Starts with the cursor in the first cell. For a page or dialog that asks for nothing else.", zh: "一打开光标就在第一格。只适合整页或整个弹窗就为了这一件事。" } },
      { name: "disabled", type: "boolean", default: "false", description: { en: "Cannot be typed in.", zh: "不能输入。" } },
      { name: "labels", type: "{ name, checking, right, wrong, resend, wait, sent, unsent }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
    ],
  }],
  keyboard: [
    { keys: "0–9, A–Z", does: { en: "Writes into the current cell and goes on. A cell that is full is written over.", zh: "写进当前格并前进一格，已经有字的会被盖掉。" } },
    { keys: "← → / Home / End", does: { en: "To another cell.", zh: "换一格。" } },
    { keys: "Backspace", does: { en: "Empties the current cell, or the one before.", zh: "删掉当前格，空的就删前一格。" } },
    { keys: "Ctrl / ⌘ V", does: { en: "Takes the code out of what was copied, also out of a whole message with dates and phone numbers in it. When it is not sure which number is the code, it takes none.", zh: "粘贴。复制的是整条短信也能认出里面的验证码，不会错拿日期和电话；认不准是哪一段时就不填。" } },
  ],
  reducedMotion: { en: "The strip, the tick and the empty cells are simply there. The cursor does not blink.", zh: "长条、打勾和清空都直接出现，光标不闪。" },
  knobs: [
    { prop: "length", kind: "range", min: 4, max: 8, step: 1, default: 6, label: { en: "Length", zh: "位数" } },
    { prop: "grouped", kind: "toggle", default: true, label: { en: "In two groups", zh: "分成两组" } },
    { prop: "accept", kind: "choice", options: ["digits", "alphanumeric"], default: "digits", label: { en: "Characters", zh: "字符" } },
    { prop: "disabled", kind: "toggle", default: false, label: { en: "Disabled", zh: "不可用" } },
  ],
  credits: [],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "First version.", zh: "第一版。" } }],
}
