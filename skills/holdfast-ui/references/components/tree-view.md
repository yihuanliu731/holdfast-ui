# tree-view

Folders in folders. Children slide out from under their folder while the guide line is drawn, and a file held over a closed folder opens it.

Use it for: Files, categories, departments: things that lie inside each other. People tidy it up themselves: rename, move, sort into folders.
Use something else for: One level only. Use `sortable-list`, or a plain list. The way around an app. A sidebar with a few links is found faster.

```tsx
import { changeNode, moveNodes, TreeView } from "@/components/holdfast-ui/tree-view"

<TreeView
  label="Files"
  items={files}
  query={search}
  onLoad={async (node) => { const children = await api.list(node.id); setFiles((now) => changeNode(now, node.id, { children })) }}
  onRename={async (node, name) => { await api.rename(node.id, name); setFiles((now) => changeNode(now, node.id, { name })) }}
  onMove={async (ids, to) => { await api.move(ids, to); setFiles((now) => moveNodes(now, ids, to)) }}
/>
```

TreeView: `label` string; `items` TreeNode[]; `open` string[]; `defaultOpen` string[] = []; `onOpenChange` (open: string[]) => void; `selected` string[]; `defaultSelected` string[] = []; `onSelectedChange` (selected: string[]) => void; `multiple` boolean = false; `onLoad` (node) => Promise; `onRename` (node, name) => void | Promise; `onMove` (ids, { parent, index }) => void | Promise; `query` string; `icon` (node, open) => ReactNode; `detail` (node) => ReactNode; `maxHeight` number | string; `labels` { failed, retry, nothing, noMatches, matches, rename, notSaved, moved, several }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/tree-view.md
