# avatar-stack

Overlapping faces. The one you point at is lifted, its neighbours make way in a wave, and one name tag glides along. The gaps between them are cut out, so they fit any background.

Use it for: Who is in a project, on a page or in a call, where there is little room. People who come and go while the page is open.
Use something else for: One person. Use the plain `avatar`, with the name beside it. Choosing people. Use `search-select`.

```tsx
import { AvatarStack } from "@/components/holdfast-ui/avatar-stack"

<AvatarStack
  label="On this page"
  people={[
    { id: "1", name: "Ada Park", src: "/ada.jpg", status: "online" },
    { id: "2", name: "林夏", status: "busy", note: "In a meeting" },
  ]}
/>
```

AvatarStack: `people` Person[]; `max` number = 5; `size` "sm" | "default" | "lg" = "default"; `label` string; `onPersonSelect` (person: Person) => void; `labels` { people, all, joined, left, online, busy, away, offline }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/avatar-stack.md
