# file-drop

Drop files, paste them or choose them. The pile of paper opens for what is coming, each file becomes a row whose ground fills up as it is sent, and what is turned away says why.

Use it for: Several files that take a while: attachments, photos, a folder of scans. There are limits, and people should know them before they try.
Use something else for: One small file in a long form. A plain file input is enough. Files that belong to a message. `prompt-box` takes them with it.

```tsx
import { FileDrop } from "@/components/holdfast-ui/file-drop"

<FileDrop
  accept=".pdf,image/*"
  maxSize={20 * 1024 * 1024}
  maxFiles={10}
  upload={(file, { onProgress, signal }) => sendToServer(file, onProgress, signal)}
  onFilesChange={(files) => setIds(files.filter((f) => f.status === "done").map((f) => f.result))}
/>
```

FileDrop: `label` string; `upload` (file: File, { onProgress, signal }) => Promise<unknown>; `accept` string; `maxSize` number; `maxFiles` number; `concurrency` number = 3; `defaultFiles` { name, size, type?, url?, result? }[]; `onFilesChange` (files: DroppedFile[]) => void; `name` string; `disabled` boolean = false; `labels` { drop, choose, limits, … }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/file-drop.md
