# change-log

Who changed what, and what can be taken back. Point at Undo and the changes that would go with it are struck through first, the ones that cannot go back say why.

Use it for: An agent or a bulk edit has changed things in other systems, and somebody may want some of them back. An audit trail where changes are built on each other.
Use something else for: Changes to one text that are still to be accepted. Use `diff-review`. Rows that people sort and edit. Use `data-grid`.

```tsx
import { ChangeLog } from "@/components/holdfast-ui/change-log"

<ChangeLog
  changes={[
    { id: "price", at: "2026-12-24T14:02:00Z", by: "Release agent", what: "Price of the Team plan", from: "$29", to: "$34" },
    { id: "page", at: "2026-12-24T14:09:00Z", by: "Release agent", what: "Price on the pricing page", from: "$29", to: "$34", needs: ["price"] },
    { id: "mail", at: "2026-12-24T14:12:00Z", what: "Sent the price letter", undo: "no", why: "It has arrived", needs: ["price"] },
  ]}
  onUndo={async ([id]) => console.log("undo", id)}
/>
```

ChangeLog: `changes` { id; at; what; by?; where?; from?; to?; undo?; why?; needs? }[]; `onUndo` (ids: string[]) => unknown; `title` ReactNode = "Changes"; `maxHeight` number | string = 420; `timeZone` string = the reader's; `labels` { title, undo, plan, … }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/change-log.md
