# session-tide

A card that comes up shortly before something runs out. Water rises over the time left, and goes out again when it is renewed.

Use it for: A sign-in that expires, seats held for a few minutes, an edit lock with a time limit. There is something the person can do about it, with one press.
Use something else for: News that needs no answer. Use `toast-stack`. A decision that has to be made before anything else. Use a dialog, or `confirm`.

```tsx
import { SessionTide } from "@/components/holdfast-ui/session-tide"

<SessionTide
  endsAt={session.expiresAt}
  warnAt={120_000}
  detail="What you have not saved will be lost."
  onExtend={async () => {
    const res = await fetch("/api/session", { method: "POST" })
    if (!res.ok) throw new Error("The server said no.")
    return (await res.json()).expiresAt
  }}
  onLeave={signOut}
  onEnd={signOut}
  labels={{ ended: "You have been signed out" }}
/>
```

SessionTide: `endsAt` Date | number; `onExtend` () => Promise<Date | number | void>; `warnAt` number = 120000; `onEnd` () => void; `title` ReactNode = labels.title; `detail` ReactNode; `leaveLabel` string = labels.leave; `onLeave` () => unknown; `labels` { title, extend, ended, endedDetail, … }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/session-tide.md
