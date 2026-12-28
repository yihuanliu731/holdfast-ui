# tag-input

Type, press Enter, and the words set into a tag where they stand. Paste a whole list at once, change a tag in place, and see at once which ones are not right.

Use it for: Recipients, labels, keywords: several short things in one field, many of them new. Lists people already have somewhere else and only want to paste.
Use something else for: Choosing several from a short fixed list. Checkboxes show all of it at once. Choosing exactly one from a long list. Use `search-select`.

```tsx
import { TagInput } from "@/components/holdfast-ui/tag-input"

<TagInput
  label="To"
  value={to}
  onValueChange={(tags, invalid) => { setTo(tags); setReady(!invalid.length) }}
  validate={(tag) => (tag.includes("@") ? undefined : "not an address")}
  suggestions={contacts}
/>
```

TagInput: `label` string; `value` string[]; `defaultValue` string[] = []; `onValueChange` (tags: string[], invalid: string[]) => void; `validate` (tag: string) => string | undefined; `suggestions` (string | { value: string; detail?: string })[]; `collapse` number = 12; `placeholder` string; `disabled` boolean = false; `name` string; `id` string; `aria-label` string; `aria-labelledby` string; `aria-describedby` string; `aria-invalid` boolean; `aria-required` boolean; `labels` Partial<typeof tagInputLabels.en>; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/tag-input.md
