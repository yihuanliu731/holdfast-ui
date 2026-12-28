# compare-slider

Two pictures on top of each other, and a seam to drag between them. The seam bends like a string when you pull it fast, and swings straight when you let go.

Use it for: The same thing twice, in the same frame: a retouched photo, a map in two years, a page before and after a redesign. The difference is in the details, and people want to look at the same spot in both.
Use something else for: Pictures that do not line up. Put them next to each other, or use `image-viewer`. Changes in text or code. Use `diff-review`.

```tsx
import { CompareSlider } from "@/components/holdfast-ui/compare-slider"

<CompareSlider label="The harbour, 1990 and today" before={<img src="/1990.jpg" alt="…" />} after={<img src="/today.jpg" alt="…" />} />
```

CompareSlider: `label` string; `before` ReactNode; `after` ReactNode; `value` number; `defaultValue` number = 50; `onValueChange` (value: number) => void; `onValueCommitted` (value: number) => void; `orientation` "horizontal" | "vertical" = "horizontal"; `disabled` boolean = false; `labels` { before, after, shares }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/compare-slider.md
