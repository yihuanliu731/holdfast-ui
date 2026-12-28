# async-button

A button that runs your async work and tells the whole story itself: working, done, or failed with a retry. It never changes width, and a double click runs it once.

Use it for: Saving, sending, exporting: anything the user waits for after one click. Forms: pass `type="submit"` and drive `status` from the form.
Use something else for: Deleting or paying. Ask first with `confirm`. Work that takes more than about ten seconds. Let it run in the background and report later.

```tsx
import { AsyncButton } from "@/components/holdfast-ui/async-button"

<AsyncButton action={() => api.save(draft)}>Save changes</AsyncButton>
```

AsyncButton: `action` () => unknown; `status` "idle" | "pending" | "success" | "error"; `onStatusChange` (status) => void; `onError` (error) => void; `successDuration` number = 1600; `...props` Button props; `labels` { pending, success, error, failed }; `size` "default" | "sm" | "lg" | "touch" = "default"; `disabled` boolean = false

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/async-button.md
