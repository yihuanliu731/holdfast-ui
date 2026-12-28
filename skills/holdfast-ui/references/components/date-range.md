# date-range

A calendar in which the range is one ribbon running through the weeks. Click twice, drag across the days, take hold of an end, pick a common range, or type the dates.

Use it for: Filtering a report or a list by time. Bookings and time off, where some days cannot be chosen. `DateRangeCalendar` puts the same calendar into the page, without a popup.
Use something else for: A date everybody knows by heart, such as a birthday. Three plain fields are quicker. Only a handful of fixed periods and nothing in between. Use `segmented`.

```tsx
import { DateRange } from "@/components/holdfast-ui/date-range"

<DateRange label="Orders from" defaultValue={{ from: "2026-12-01", to: "2026-12-24" }} onValueCommitted={load} />
```

DateRange: `label` string; `mode` "range" | "single" = "range"; `value` { from: string; to: string } | null; `defaultValue` { from: string; to: string } | null = null; `onValueChange` (value) => void; `onValueCommitted` (value) => void; `today` string = the visitor's own day; `min` string; `max` string; `isDisabled` (day: string) => boolean; `weekStartsOn` 0 | 1 = 1; `presets` { label: string; range: (today) => value }[]; `months` 1 | 2; `name` string; `labels` Partial<typeof dateRangeLabels.en>; `className` string; `disabled` boolean = false; `id` string; `aria-label` string; `aria-describedby` string; `aria-invalid` boolean; `aria-required` boolean

DateRangeCalendar: `label` string; `mode` "range" | "single" = "range"; `value` { from: string; to: string } | null; `defaultValue` { from: string; to: string } | null = null; `onValueChange` (value) => void; `onValueCommitted` (value) => void; `today` string = the visitor's own day; `min` string; `max` string; `isDisabled` (day: string) => boolean; `weekStartsOn` 0 | 1 = 1; `presets` { label: string; range: (today) => value }[]; `months` 1 | 2; `name` string; `labels` Partial<typeof dateRangeLabels.en>; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/date-range.md
