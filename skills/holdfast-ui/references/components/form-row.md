# form-row

A label, a hint, a control and its error, wired together for screen readers. The line for the error is reserved, so the page does not jump when one appears.

Use it for: Any field with a name: Input, Textarea, Select, a search select. Long forms: add `FormSummary` so a failed submit lists what is wrong.
Use something else for: A single checkbox or switch whose text sits beside it. Use shadcn/ui `field`. A group of radio buttons or checkboxes. It needs a `fieldset` and a legend; use `field`.

```tsx
import { FormRow, FormSummary } from "@/components/holdfast-ui/form-row"
import { Input } from "@/components/ui/input"

<FormSummary errors={errors} attempt={failedSubmits} />
{/* Rows sit close together: each one already keeps a line free for its message. */}
<div className="flex flex-col gap-1">
  <FormRow id="email" label="Email" required error={errors.find((e) => e.id === "email")?.message}>
    {(control) => <Input {...control} type="email" />}
  </FormRow>
</div>
```

FormRow: `label` ReactNode; `children` (control) => ReactNode; `hint` ReactNode; `error` ReactNode; `required` boolean = false; `id` string; `labelPosition` "top" | "left" | "apart" = "top"; `labels` { required, summary }

FormSummary: `errors` { id, label, message }[]; `attempt` number; `labels` { required, summary }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/form-row.md
