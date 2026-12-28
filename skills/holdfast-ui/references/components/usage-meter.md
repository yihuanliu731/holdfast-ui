# usage-meter

How much of a limit is used, and by what. Point at a part and it lifts out of the bar while the number turns to its own. Past the limit, the bar comes out of its frame and says by how much.

Use it for: Storage, seats, credits, requests: anything with a limit people pay for. When the next question is what to clean up.
Use something else for: Something that comes to its end, such as an upload. Use a progress bar. Parts without a limit. Use a plain list with numbers.

```tsx
import { Button } from "@/components/ui/button"
import { UsageMeter } from "@/components/holdfast-ui/usage-meter"

<UsageMeter
  label="Storage"
  limit={100}
  unit=" GB"
  parts={[{ key: "photos", label: "Photos", value: 31.2 }, { key: "videos", label: "Videos", value: 24.6 }]}
  note="Starts again on 1 January"
  action={<Button size="sm">Get more</Button>}
/>
```

UsageMeter: `label` string; `limit` number; `parts` { key; label; value }[]; `unit` string; `format` (value: number) => string = one decimal at most; `look` "bar" | "cells" = "bar"; `warnAt` number = 0.85; `note` ReactNode; `action` ReactNode; `onPartPress` (key: string) => void; `labels` { of, left, low, full, over, share, empty }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/usage-meter.md
