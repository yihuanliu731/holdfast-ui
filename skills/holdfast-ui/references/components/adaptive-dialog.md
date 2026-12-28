# adaptive-dialog

One dialog that sits in the middle or at the side of a wide screen and docks to the bottom of a narrow one. Resizing keeps what you typed, and the footer stays above the phone keyboard.

Use it for: Forms and details that should not take the user away from the page. `placement="side"` when the list behind stays useful while you edit one of its rows.
Use something else for: A yes-or-no question before doing something. Use `confirm`. Long, multi-step work, or anything that deserves a link. Give it a page. A short list of actions next to a button. Use shadcn/ui's dropdown menu or popover.

```tsx
import { AdaptiveDialog } from "@/components/holdfast-ui/adaptive-dialog"
import { Button } from "@/components/ui/button"
import { DialogClose } from "@/components/ui/dialog"
import { confirm, ConfirmHost } from "@/components/holdfast-ui/confirm"

// once, near the root
<ConfirmHost />

<AdaptiveDialog
  trigger={<Button>Edit project</Button>}
  title="Edit project"
  // DialogClose goes through beforeClose; calling setOpen(false) yourself does not.
  footer={<><DialogClose render={<Button variant="outline" />}>Cancel</DialogClose><Button>Save</Button></>}
  beforeClose={() => !dirty || confirm({ title: "Discard your changes?", confirmText: "Discard" })}
>
  <ProjectForm />
</AdaptiveDialog>
```

AdaptiveDialog: `open` boolean; `onOpenChange` (open: boolean) => void; `trigger` ReactElement; `title` ReactNode; `description` ReactNode; `footer` ReactNode; `placement` "center" | "side" = "center"; `size` "sm" | "md" | "lg" | "xl" = "md"; `className` string; `bodyClassName` string; `initialFocus` boolean | RefObject | function; `beforeClose` () => boolean | Promise<boolean>; `labels` { close }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/adaptive-dialog.md
