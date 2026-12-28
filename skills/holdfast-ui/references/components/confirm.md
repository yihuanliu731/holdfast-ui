# confirm

`await confirm()` asks before something irreversible, runs the work inside the dialog, and if it fails stays open with the reason and a retry.

Use it for: Deleting, revoking, sending to many people, paying: anything that cannot be taken back. `<ConfirmDialog>` when the dialog needs extra input, such as typing the name of what is being deleted.
Use something else for: Anything that can be undone. Just do it and offer Undo in a toast. A form with several fields. Use `adaptive-dialog`. Telling the user something. A question needs two answers.

```tsx
import { confirm, ConfirmHost } from "@/components/holdfast-ui/confirm"

// once, near the root
<ConfirmHost />

const deleted = await confirm({
  title: "Delete this project?",
  consequences: ["12 pages and their history", "Access for 4 teammates"],
  confirmText: "Delete project",
  tone: "danger",
  // Throw an Error with a message a person can act on.
  onConfirm: () => api.deleteProject(id),
})
```

ConfirmDialog: `title` ReactNode; `description` ReactNode; `consequences` ReactNode[]; `confirmText` string = "Confirm"; `cancelText` string = "Cancel"; `tone` "default" | "danger" = "default"; `returnFocus` HTMLElement | RefObject | () => HTMLElement; `labels` { confirm, cancel, pending, retry, failed }; `open` boolean; `onOpenChange` (open: boolean) => void; `onConfirm` () => unknown; `busy` boolean = false; `error` ReactNode; `confirmDisabled` boolean = false; `children` ReactNode

Confirm: `title` ReactNode; `description` ReactNode; `consequences` ReactNode[]; `confirmText` string = "Confirm"; `cancelText` string = "Cancel"; `tone` "default" | "danger" = "default"; `returnFocus` HTMLElement | RefObject | () => HTMLElement; `labels` { confirm, cancel, pending, retry, failed }; `onConfirm` () => unknown

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/confirm.md
