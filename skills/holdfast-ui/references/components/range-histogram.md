# range-histogram

A filter for a price or a length that shows what is there. Pull an end and the bars get up or lie down one by one, while the range and the number of items are written above. Both ends can also be typed.

Use it for: Filtering by a number when people do not know what is usual: prices, sizes, travel times. When an empty result should be seen before it happens.
Use something else for: One single value. Use `fine-slider`. A stretch of days. Use `date-range`. Millions of items: it needs the number of every one in the browser. Hand over a fair sample, and write the real count yourself.

```tsx
import { RangeHistogram } from "@/components/holdfast-ui/range-histogram"

<RangeHistogram label="Price" values={items.map((item) => item.price)} step={10} value={range} onValueChange={setRange} onValueCommitted={reload} format={(n) => `$${n}`} />
```

RangeHistogram: `label` string; `values` number[]; `value` [from, to]; `defaultValue` [from, to] = everything; `onValueChange` (value: [from, to]) => void; `onValueCommitted` (value: [from, to]) => void; `min` number = the smallest value; `max` number = the largest value; `step` number = 1; `bars` number = 40; `format` (value: number) => string = in the language of the page; `name` string; `disabled` boolean = false; `labels` { from, to, items, all, empty }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/range-histogram.md
