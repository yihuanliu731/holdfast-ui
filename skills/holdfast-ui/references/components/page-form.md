# page-form

A page for creating or editing one thing: a longer form has its parts listed on the left and a preview on the right that follows what is typed, with a list of what to fix, a Save button that stays in sight, and a question before unsaved changes are lost.

Use it for: One thing to fill in, saved with one button.
Use something else for: Unrelated settings saved separately: use `page-settings`. Fewer than about eight fields next to a list: use `adaptive-dialog`.

```tsx
import { PageForm } from "@/components/holdfast-ui/page-form"
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Input } from "@/components/ui/input"

const [saved, setSaved] = useState("")
const [name, setName] = useState(saved)

<PageForm
  title="New project"
  dirty={name !== saved}
  validate={() => (name ? [] : [{ id: "name", label: "Name", message: "Enter a name." }])}
  onSubmit={async () => { await api.create({ name }); setSaved(name) }}
>
  {(error) => (
    <FormRow id="name" label="Name" error={error("name")}>
      {(control) => <Input {...control} value={name} onChange={(e) => setName(e.target.value)} />}
    </FormRow>
  )}
</PageForm>
```

PageForm: `title` ReactNode; `description` ReactNode; `children` (error: (id) => string | undefined) => ReactNode; `validate` () => FormSummaryError[]; `onSubmit` () => unknown; `dirty` boolean; `sections` { id, label, fields? }[]; `aside` ReactNode; `onCancel` () => void; `labels` { submit, pending, success, error, cancel, unsaved, … }; `className` string

FormSection: `id` string; `title` ReactNode; `description` ReactNode; `children` ReactNode

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/page-form.md
