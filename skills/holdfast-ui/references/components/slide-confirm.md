# slide-confirm

Push the knob to the end to pay or publish. It gets lighter on the way, the end pulls it in, and what happens next comes to light behind it. Let go earlier and it runs back.

Use it for: Paying, publishing, sending: things that should not happen by a slip of the thumb. The one last step at the end of a page on a phone.
Use something else for: Something people do many times a day. Use `async-button`. Deleting on a desktop. `hold-button` takes less room and no aim.

```tsx
import { SlideConfirm } from "@/components/holdfast-ui/slide-confirm"

<SlideConfirm
  action={() => api.pay(order.id)}
  labels={{ release: "Let go to pay", pending: "Paying…", success: "Paid €268.50" }}
>
  Slide to pay €268.50
</SlideConfirm>
```

SlideConfirm: `children` ReactNode; `action` () => unknown; `onStatusChange` (status) => void; `onError` (error: unknown) => void; `icon` ReactNode; `successDuration` number; `tone` "default" | "danger" = "default"; `disabled` boolean = false; `labels` { release, how, again, pending, success, failed }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/slide-confirm.md
