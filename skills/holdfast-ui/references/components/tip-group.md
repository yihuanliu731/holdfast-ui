# tip-group

One tip for a row of buttons. From one button to the next it glides over, stretches to the new width, and its words change in the direction of the hand.

Use it for: Toolbars made of icons, where people look for the right one by going along the row. To teach shortcuts: name and keys stand next to each other.
Use something else for: Anything people have to read, or press. A tip is not there on touch screens. Use `popover`. A single button. The plain `tooltip` is enough.

```tsx
import { Button } from "@/components/ui/button"
import { Tip, TipGroup } from "@/components/holdfast-ui/tip-group"

<TipGroup>
  <Tip content="Bold" keys="⌘B"><Button size="icon" aria-label="Bold"><BoldIcon /></Button></Tip>
  <Tip content="Link" keys="⌘K" description="Paste an address onto selected words.">
    <Button size="icon" aria-label="Link"><LinkIcon /></Button>
  </Tip>
</TipGroup>
```

TipGroup: `side` "top" | "bottom" | "left" | "right" = "top"; `delay` number = 450; `container` RefObject<HTMLElement | null>

Tip: `content` ReactNode; `keys` string; `description` ReactNode; `figure` ReactNode; `disabled` boolean = false; `children` ReactElement

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/tip-group.md
