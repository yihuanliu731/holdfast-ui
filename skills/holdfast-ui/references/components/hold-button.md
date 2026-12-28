# hold-button

A button for what cannot be undone. It fills like a glass while you hold it, runs when it is full, and empties again if you let go too early.

Use it for: Deleting, publishing or stopping something, when a dialog would be too much and a single click too little. The last step in a dialog that already says what will be lost.
Use something else for: What can be undone. Do it at once, and offer to undo it. When people have to read a list of what will be lost first. Use `confirm`. Paying on a phone. `slide-confirm` is easier with a thumb.

```tsx
import { HoldButton } from "@/components/holdfast-ui/hold-button"

<HoldButton icon={<Trash2Icon />} action={() => api.deleteProject(id)} labels={{ pending: "Deleting…", success: "Deleted" }}>
  Hold to delete
</HoldButton>
```

HoldButton: `children` ReactNode; `action` () => unknown; `onStatusChange` (status) => void; `onError` (error: unknown) => void; `icon` ReactNode; `duration` number = 1200; `successDuration` number; `tone` "danger" | "default" = "danger"; `fallback` boolean = true; `size` "sm" | "default" = "default"; `disabled` boolean = false; `labels` { seconds, how, again, pending, success, error, failed }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/hold-button.md
