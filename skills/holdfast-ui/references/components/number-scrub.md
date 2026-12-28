# number-scrub

A number field you change by dragging its name sideways. The digits turn like an odometer, a tape below shows how far you have gone, and it works out sums such as 12*3 or +10%.

Use it for: Numbers people know, and still want to nudge: a width, an amount, a quantity. A wide range with small steps, where a slider would be too coarse.
Use something else for: Trying out a value by eye, such as opacity. Use `fine-slider`. Digits that are not a quantity: phone numbers, card numbers, codes. Use `input` or `code-input`.

```tsx
import { FormRow } from "@/components/holdfast-ui/form-row"
import { NumberScrub } from "@/components/holdfast-ui/number-scrub"

const [price, setPrice] = useState<number | null>(1280)

<NumberScrub label="Price" min={0} step={0.5} format={{ style: "currency", currency: "USD" }}
  value={price} onValueChange={setPrice} onValueCommitted={save} />

// In a form the row has the name:
<FormRow label="Amount" error={error}>
  {(control) => <NumberScrub {...control} name="amount" min={0} />}
</FormRow>
```

NumberScrub: `label` string; `icon` ReactNode; `value` number | null; `defaultValue` number | null = null; `onValueChange` (value: number | null) => void; `onValueCommitted` (value: number | null) => void; `min` number = none; `max` number = none; `step` number = 1; `unit` string; `format` Intl.NumberFormatOptions; `locale` string = from the built-in texts; `travel` number = 6; `placeholder` string; `size` "default" | "lg" = "default"; `name` string; `disabled` boolean = false; `labels` { less, more, unclear }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/number-scrub.md
