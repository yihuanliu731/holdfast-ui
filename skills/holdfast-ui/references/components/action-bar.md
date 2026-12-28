# action-bar

A row of buttons for what is open. When room runs out, the words go first, then the buttons slide one by one into a menu, and come back out when there is room again. The main button always stays.

Use it for: Above a list, a document or a folder: what can be done with it. In a side panel or on a phone, where the same buttons have a third of the room.
Use something else for: Actions for rows that have been ticked. Use `selection-bar`. Only something new to make, nothing else. Use `main-action`. To search or filter. Use `filter-bar`.

```tsx
import { DownloadIcon, PlusIcon, Trash2Icon, UploadIcon } from "lucide-react"
import { ActionBar } from "@/components/holdfast-ui/action-bar"

<ActionBar
  label="Folder"
  groups={[
    { id: "add", items: [{ id: "upload", label: "Upload", icon: <UploadIcon />, shortcut: "⌘U", onSelect: upload }] },
    { id: "folder", items: [
      // A promise: the button shows the work, and says why it failed.
      { id: "get", label: "Download", icon: <DownloadIcon />, onSelect: () => download(folder) },
      { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, onSelect: askToDelete },
    ] },
  ]}
  primary={{ label: "Share", icon: <Share2Icon />, onSelect: share }}
/>
```

ActionBar: `label` string; `groups` ActionBarGroup[]; `primary` { label, icon?, onSelect }; `labels` { more, doing, done, failed, why, retry, close }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/action-bar.md
