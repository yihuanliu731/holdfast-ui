# search-select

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

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/search-select.md
