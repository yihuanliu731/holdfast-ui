# context-meter

How much room a conversation has left, as a small tank beside the input. Open it for the parts. Point at Remove and the water shows where it would fall to before anything is gone.

Use it for: A chat or an agent where files, tool results and history fill up a window of fixed size. When people can do something about it: take a file out, or compact the conversation.
Use something else for: Storage, seats or credits that people pay for. Use `usage-meter`. Something that comes to its end, such as an upload. Use a progress bar.

```tsx
import { ContextMeter } from "@/components/holdfast-ui/context-meter"

<ContextMeter
  total={200000}
  compactAt={160000}
  parts={[
    { id: "system", label: "Instructions", tokens: 4200, fixed: true },
    { id: "files", label: "Files", tokens: 30700, items: [{ id: "billing", label: "billing.ts", tokens: 21300 }, { id: "schema", label: "schema.sql", tokens: 9400 }] },
    { id: "talk", label: "Conversation", tokens: 61400, compacts: true, fixed: true },
  ]}
  onRemove={(id) => console.log("remove", id)}
  onCompact={() => console.log("compact")}
/>
```

ContextMeter: `total` number; `parts` { id; label; tokens; items?; fixed?; compacts? }[]; `compactAt` number; `onRemove` (id: string) => unknown; `onCompact` () => unknown; `open` boolean; `defaultOpen` boolean = false; `onOpenChange` (open: boolean) => void; `labels` { title, of, state, … }

ContextPanel: `total` number; `parts` ContextPart[]; `compactAt` number; `onRemove` (id: string) => unknown; `onCompact` () => unknown; `labels` { title, of, state, … }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/context-meter.md
