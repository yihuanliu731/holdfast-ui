# toast-stack

Short messages in a stack that fans out under the pointer. A toast changes in place from working to done, offers Undo on a ground that runs out with the time, and can be thrown away sideways.

Use it for: Something finished that was started a moment ago, and the page itself does not show it. Something that can be undone: do it at once, and offer Undo.
Use something else for: A question that needs an answer first. Use `confirm`. A mistake in a form. Say it at the field, with `form-row`. The result already shows on the button. Then `async-button` is enough.

```tsx
import { toast, ToastStack } from "@/components/holdfast-ui/toast-stack"

// Once, next to the root of the app
<ToastStack />

// Anywhere
toast({ title: "Moved to the bin", action: { label: "Undo", within: 8000, onClick: restore } })
toast.success("Link copied")
toast.promise(upload(files), { loading: "Uploading", success: "Uploaded", error: "Not uploaded" })

// The same toast, changed in place
const id = toast.loading({ title: "Uploading", progress: 0 })
toast.update(id, { progress: 0.6 })
toast.success({ id, title: "Uploaded" })
```

ToastStack: `toast` ToastFunction = toast; `limit` number = 5; `timeout` number = 5000; `align` "start" | "center" | "end" = "end"; `container` RefObject<HTMLElement | null>; `labels` { region, close }; `className` string

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/toast-stack.md
