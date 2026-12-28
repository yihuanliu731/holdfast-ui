# fine-slider

A slider with its name and value inside the bar. The ruler rises around your hand, it gives a little at the ends, and the number can be typed.

Use it for: Settings people try out while they look at the result: size, opacity, speed. Several values below each other. Each one takes a single line.
Use something else for: A number people know by heart, such as an amount or an age. Use `number-scrub`. Three or four choices. Use `segmented`.

```tsx
import { FineSlider } from "@/components/holdfast-ui/fine-slider"
import { FormRow } from "@/components/holdfast-ui/form-row"

<FineSlider label="Corners" unit="px" max={64} home={24} value={radius} onValueChange={setRadius} onValueCommitted={save} />

// In a form the row has the name:
<FormRow label="Volume" error={error}>
  {(control) => <FineSlider {...control} name="volume" unit="%" />}
</FormRow>
```

FineSlider: `label` string; `value` number; `defaultValue` number = home, else min; `onValueChange` (value: number) => void; `onValueCommitted` (value: number) => void; `min` number = 0; `max` number = 100; `step` number = 1; `from` number = min; `home` number; `unit` string; `ticks` number = 41; `name` string; `disabled` boolean = false; `labels` { type }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/fine-slider.md
