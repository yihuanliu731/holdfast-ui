# wheel-picker

Turning wheels to pick from, side by side. Throw one and it coasts, slows down and drops into a row. For the time there is a ready-made one.

Use it for: A time, a length, a weight on a phone: a value in a known order, picked with one thumb. Two or three parts that only mean something together.
Use something else for: Options nobody can guess the order of. Use `select` or `search-select`. A day, or a span of days. Use `date-range`.

```tsx
import { FormRow } from "@/components/holdfast-ui/form-row"
import { TimeWheel, WheelPicker } from "@/components/holdfast-ui/wheel-picker"

<TimeWheel label="Wake me at" minuteStep={5} value={time} onValueChange={setTime} onValueCommitted={save} />

<WheelPicker
  label="Shoe size"
  columns={[
    { id: "system", label: "System", options: [{ value: "eu", label: "EU" }, { value: "us", label: "US" }] },
    { id: "size", label: "Size", options: sizes },
  ]}
  value={size}
  onValueChange={setSize}
/>

// In a form the row has the name:
<FormRow label="Pick-up time" error={error}>
  {(control) => <TimeWheel {...control} name="time" />}
</FormRow>
```

TimeWheel: `value` string; `defaultValue` string = "09:00"; `onValueChange` (value: string) => void; `onValueCommitted` (value: string) => void; `minuteStep` number = 1; `hour12` boolean = false; `name` string; `labels` { hour, minute, period, am, pm, hourUnit, minuteUnit }; `rows` 3 | 5 | 7 = 5; `scroll` boolean = true; `label` string; `disabled` boolean = false

WheelPicker: `columns` WheelColumn[]; `value` Record<string, string>; `defaultValue` Record<string, string> = the first options; `onValueChange` (value: Record<string, string>) => void; `onValueCommitted` (value: Record<string, string>) => void; `name` string; `rows` 3 | 5 | 7 = 5; `scroll` boolean = true; `label` string; `disabled` boolean = false

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/wheel-picker.md
