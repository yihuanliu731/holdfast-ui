# The components

Version 0.1.0. Import from `@/components/holdfast-ui/<name>`. Use only the props listed here.

## async-button

A button that runs your async work and tells the whole story itself: working, done, or failed with a retry. It never changes width and never runs twice.

Use it for: Saving, sending, exporting: anything the user waits for after one click. Forms: pass `type="submit"` and drive `status` from the form.
Use something else for: Deleting or paying. Ask first with `confirm`. Work that takes more than about ten seconds. Let it run in the background and report later.

```tsx
import { AsyncButton } from "@/components/holdfast-ui/async-button"

<AsyncButton action={() => api.save(draft)}>Save changes</AsyncButton>
```

AsyncButton: `action` () => unknown; `status` "idle" | "pending" | "success" | "error"; `onStatusChange` (status) => void; `onError` (error) => void; `successDuration` number = 1600; `labels` { pending, success, error }; `size` "default" | "sm" | "lg" | "touch" = "default"; `disabled` boolean = false

## filter-bar

Search and filters above a list. On wide screens each condition is a dropdown that applies at once; on phones they fold into one button and apply when you say so.

Use it for: A list or table that people narrow down by a few known conditions. The same screen has to work on a phone.
Use something else for: One condition with two or three values. Use `tabs` or `toggle-group` from shadcn/ui. Building queries with and/or. Write a query builder. A form that saves something. Use `form-row`.

```tsx
import { FilterBar, type FilterDefinition } from "@/components/holdfast-ui/filter-bar"

type Filters = { status: "open" | "closed"; tags: string[] }

const filters: FilterDefinition<Filters>[] = [
  { type: "select", id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }] },
  { type: "select", id: "tags", label: "Tags", multiple: true, options: tagOptions },
]

const [value, setValue] = useState<Partial<Filters>>({})

<FilterBar filters={filters} value={value} onChange={setValue} resultCount={rows.length} />
```

FilterBar: `filters` FilterDefinition<Values>[]; `value` Partial<Values>; `onChange` (value) => void; `search` { value, onChange, placeholder?, debounce? }; `resultCount` number | (value) => number | undefined; `onReset` () => void; `labels` object; `className` string

## form-row

A label, a hint, a control and its error, wired together for screen readers. The line for the error is reserved, so the page does not jump when one appears.

Use it for: Any field with a name: Input, Textarea, Select, a search select. Long forms: add `FormSummary` so a failed submit lists what is wrong.
Use something else for: A single checkbox or switch whose text sits beside it. Use shadcn/ui `field`. A group of radio buttons or checkboxes. It needs a `fieldset` and a legend; use `field`.

```tsx
import { FormRow, FormSummary } from "@/components/holdfast-ui/form-row"

<FormSummary errors={errors} attempt={failedSubmits} />
<FormRow id="email" label="Email" required error={errors.find((e) => e.id === "email")?.message}>
  {(control) => <Input {...control} type="email" />}
</FormRow>
```

FormRow: `label` ReactNode; `children` (control) => ReactNode; `hint` ReactNode; `error` ReactNode; `required` boolean = false; `id` string; `labelPosition` "top" | "left" = "top"; `labels` { required, summary }

FormSummary: `errors` { id, label, message }[]; `attempt` number; `labels` { required, summary }

## search-select

Pick one item by typing, from a list you pass or from your server. Searching, nothing found and failed each get their own row, and the chosen name stays put while results change.

Use it for: Choosing a person, project or customer out of more than you can scan. The list lives on a server and is searched there.
Use something else for: Fewer than about seven fixed choices. Use `select` or `radio-group` from shadcn/ui. Choosing several. Use the multiple `combobox` from shadcn/ui. Free text that only gets suggestions. Use `combobox` or a plain input.

```tsx
import { SearchSelect } from "@/components/holdfast-ui/search-select"

<SearchSelect
  aria-label="Owner"
  value={ownerId}
  selectedOption={owner && { value: owner.id, label: owner.name }}
  onValueChange={setOwnerId}
  onSearch={(query, signal) => api.searchPeople(query, { signal })}
/>
```

SearchSelect: `value` string | null; `onValueChange` (value, option) => void; `selectedOption` SearchSelectOption | null; `options` SearchSelectOption[]; `onSearch` (query, signal) => Promise<SearchSelectOption[]>; `labels` object; `id` string; `name` string; `placeholder` string; `disabled` boolean = false; `required` boolean = false; `aria-label` string; `aria-labelledby` string; `aria-describedby` string; `aria-invalid` boolean; `className` string

## status-tag

A small tag that says how something is going with a colour and a shape together, and keeps “went up or down” apart from “good or bad”.

Use it for: The state of a row, a card or a job. A change in a number: `trend` for the direction, `tone` for whether that is good.
Use something else for: Something the user can press or remove. Use a button. Categories and labels with no state. Use shadcn/ui `badge`.

```tsx
import { StatusTag } from "@/components/holdfast-ui/status-tag"

<StatusTag tone="success">Paid</StatusTag>
<StatusTag tone="danger" trend="up">+8% errors</StatusTag>
```

StatusTag: `tone` "success" | "warning" | "danger" | "info" | "progress" | "neutral" = "neutral"; `trend` "up" | "down"; `labels` { up, down }
