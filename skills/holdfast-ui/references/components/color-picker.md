# color-picker

Pick a colour with a drop that holds it. While you drag, the picker says whether white or black text reads better on it, with the contrast ratio.

Use it for: People choose a colour of their own: a brand, a label, a chart. Text will stand on that colour, so it has to stay readable.
Use something else for: A handful of fixed colours is enough. Use `radio-group` with swatches. Light or dark, one of two or three looks. Use `segmented`.

```tsx
import { ColorField, ColorPicker } from "@/components/holdfast-ui/color-picker"
import { FormRow } from "@/components/holdfast-ui/form-row"

<ColorPicker
  label="Accent"
  value={accent}
  onValueChange={setAccent}
  onValueCommitted={save}
  presets={[{ value: "#0e9f6e", label: "Moss" }, { value: "#ef5b3c", label: "Persimmon" }]}
/>

// As one field among others, with the picker in a popover:
<ColorField label="Accent" name="accent" value={accent} onValueChange={setAccent} />

// In a form the row has the name:
<FormRow label="Accent" error={error}>
  {(control) => <ColorField {...control} name="accent" />}
</FormRow>
```

ColorPicker: `label` string; `value` string; `defaultValue` string = "#2b7fff"; `onValueChange` (value: string) => void; `onValueCommitted` (value: string) => void; `alpha` boolean = false; `presets` { value: string; label: string }[] = []; `contrast` boolean = true; `name` string; `disabled` boolean = false; `labels` { saturation, brightness, hue, opacity, hex, pick, white, black, clearer, low, large, unclear, choose }

ColorField: `label` string; `value` string; `defaultValue` string = "#2b7fff"; `onValueChange` (value: string) => void; `onValueCommitted` (value: string) => void; `alpha` boolean = false; `presets` { value: string; label: string }[] = []; `contrast` boolean = true; `name` string; `disabled` boolean = false; `labels` { saturation, brightness, hue, opacity, hex, pick, white, black, clearer, low, large, unclear, choose }; `id` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/color-picker.md
