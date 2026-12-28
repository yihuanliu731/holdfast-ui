# segmented

One of a few options, on a sheet you can take hold of. It flattens a little under the hand, darkens the words it passes, and springs into the nearest place when you let go.

Use it for: Two to five short options that people switch between often: day, week, month. The same data shown in another way: list or board.
Use something else for: Parts of a page with a heading each. Use shadcn/ui `tabs`. More than about seven options, or long ones. Use `search-select`. A value on a scale. Use `fine-slider`.

```tsx
import { FormRow } from "@/components/holdfast-ui/form-row"
import { Segmented } from "@/components/holdfast-ui/segmented"

<Segmented
  label="Period"
  value={range}
  onValueChange={setRange}
  options={[
    { value: "day", label: "Day" },
    { value: "week", label: "Week", count: 12 },
    { value: "month", label: "Month" },
  ]}
/>

// In a form the row has the name:
<FormRow label="Paper size" error={error}>
  {(control) => <Segmented {...control} name="paper" options={sizes} />}
</FormRow>
```

Segmented: `label` string; `options` { value, label, icon?, count?, disabled? }[]; `value` string; `defaultValue` string = the first option; `onValueChange` (value) => void; `equal` boolean = false; `iconOnly` boolean = false; `size` "sm" | "default" = "default"; `name` string; `disabled` boolean = false

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/segmented.md
