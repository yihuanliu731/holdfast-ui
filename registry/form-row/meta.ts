import type { Meta } from "../lib/meta"

export const meta: Meta = {
  name: "form-row",
  title: { en: "Form row", zh: "一行表单" },
  summary: {
    en: "A label, a hint, a control and its error, wired together for screen readers. The line for the error is reserved, so the page does not jump when one appears.",
    zh: "标签、说明、输入框和报错，读屏软件也认得。报错的那一行提前留好，出现时页面不会跳。",
  },
  group: "finish",
  requires: ["label"],
  uses: [],
  npm: ["cn", "lucide-react"],
  whenToUse: [
    { en: "Any field with a name: Input, Textarea, Select, a search select.", zh: "任何带名字的字段：输入框、多行框、下拉、带搜索的选择。" },
    { en: "Long forms: add `FormSummary` so a failed submit lists what is wrong.", zh: "长表单：加上 `FormSummary`，提交失败时把问题列出来。" },
  ],
  whenNotToUse: [
    { en: "A single checkbox or switch whose text sits beside it. Use shadcn/ui `field`.", zh: "单个勾选框或开关，文字在旁边的那种。用 shadcn/ui 的 `field`。" },
    { en: "A group of radio buttons or checkboxes. It needs a `fieldset` and a legend; use `field`.", zh: "一组单选或多选。它需要 `fieldset` 和组标题，用 `field`。" },
  ],
  usage: `import { FormRow, FormSummary } from "@/components/holdfast-ui/form-row"
import { Input } from "@/components/ui/input"

<FormSummary errors={errors} attempt={failedSubmits} />
{/* Rows sit close together: each one already keeps a line free for its message. */}
<div className="flex flex-col gap-1">
  <FormRow id="email" label="Email" required error={errors.find((e) => e.id === "email")?.message}>
    {(control) => <Input {...control} type="email" />}
  </FormRow>
</div>`,
  props: [
    {
      of: "FormRow",
      items: [
        { name: "label", type: "ReactNode", description: { en: "The name of the field.", zh: "字段的名字。" } },
        { name: "children", type: "(control) => ReactNode", description: { en: "Spread `control` (`id`, `aria-describedby`, `aria-invalid`, `aria-required`) onto your control.", zh: "把 `control`（`id`、`aria-describedby`、`aria-invalid`、`aria-required`）展开到输入控件上。" } },
        { name: "hint", type: "ReactNode", description: { en: "Help that is always visible.", zh: "一直显示的说明。" } },
        { name: "error", type: "ReactNode", description: { en: "What is wrong and what to do. Empty means fine.", zh: "哪里不对、怎么改。空着就是没问题。" } },
        { name: "required", type: "boolean", default: "false", description: { en: "Shows “Required” and sets `aria-required`. It does not validate.", zh: "显示「必填」并设置 `aria-required`。不做校验。" } },
        { name: "id", type: "string", description: { en: "The control’s id, for `FormSummary` to link to.", zh: "控件的 id，`FormSummary` 靠它跳过来。" } },
        { name: "labelPosition", type: '"top" | "left" | "apart"', default: '"top"', description: { en: "`left` puts both side by side from 640 px up. `apart` is for settings: the control at the far end, a line between rows, and no line kept free for an error.", zh: "`left` 在 640 像素以上左右并排。`apart` 给设置页用：控件靠最右，行与行之间有细线，不给报错预留一行。" } },
        { name: "labels", type: "{ required, summary }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
      ],
    },
    {
      of: "FormSummary",
      items: [
        { name: "errors", type: "{ id, label, message }[]", description: { en: "One entry per wrong field, in page order. `id` matches the row’s `id`.", zh: "每个有问题的字段一条，按页面顺序。`id` 和那一行的 `id` 一致。" } },
        { name: "attempt", type: "number", description: { en: "How many submits have failed. Focus moves to the list each time it goes up; 0 hides it.", zh: "提交失败过几次。每加一次，焦点移到列表上；为 0 时不显示。" } },
        { name: "labels", type: "{ required, summary }", description: { en: "Replace the built-in texts.", zh: "换掉自带的文字。" } },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", does: { en: "From the error list, goes through the listed errors. In Safari use Option+Tab unless full keyboard access is on.", zh: "在错误列表里逐条移动。Safari 默认要按 Option+Tab。" } },
    { keys: "Enter", does: { en: "On a listed error, moves focus to its field.", zh: "在某条错误上按，焦点跳到对应输入框。" } },
  ],
  reducedMotion: { en: "The error is simply there.", zh: "报错直接出现。" },
  knobs: [
    { prop: "labelPosition", kind: "choice", options: ["top", "left", "apart"], default: "top", label: { en: "Label", zh: "标签位置" } },
    { prop: "required", kind: "toggle", default: true, label: { en: "Required", zh: "必填" } },
    { prop: "showError", kind: "toggle", default: false, label: { en: "Show an error", zh: "显示报错" } },
  ],
  credits: [{ name: "GOV.UK Design System, error summary", url: "https://design-system.service.gov.uk/components/error-summary/", note: { en: "List the errors at the top, link each to its field, and move focus there.", zh: "在顶部列出错误，逐条链到输入框，焦点移过去。" } }],
  changelog: [{ version: "0.3.0", date: "2026-12-28", note: { en: "An error drops in under the field, which shakes its head once.", zh: "报错从输入框下面落出来，框轻轻摇一下。" } }, { version: "0.2.0", date: "2026-12-23", note: { en: "New: `labelPosition=\"apart\"` for settings.", zh: "新增 `labelPosition=\"apart\"`，给设置页用。" } }, { version: "0.1.0", date: "2026-12-23", note: { en: "First version.", zh: "第一版。" } }],
}
