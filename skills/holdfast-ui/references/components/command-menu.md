# command-menu

Press ⌘K, type a few letters, press Enter. The list closes in on what matches, commands can open a page of their own, and one that takes a moment shows its work in its row.

Use it for: An app with more actions than fit into its menus, used every day by the same people. Jumping to a project, a person or a page by name. `CommandPanel` is the same thing inside a page, without the popup.
Use something else for: As the only way to do something. Every command needs a visible place as well. Choosing a value for a form. Use `search-select`.

```tsx
import { CommandMenu } from "@/components/holdfast-ui/command-menu"

<CommandMenu
  commands={[
    { id: "new", label: "New document", group: "Create", shortcut: "mod+n", onSelect: createDocument },
    { id: "switch", label: "Switch project…", page: { title: "Switch project", commands: projects } },
  ]}
/>
```

CommandMenu: `commands` Command[]; `onSearch` (query, signal) => Promise<Command[]>; `fallback` (query: string) => Command[]; `placeholder` string; `recent` string[]; `onRecentChange` (ids: string[]) => void; `labels` Partial<typeof commandMenuLabels.en>; `className` string; `hotkey` string | false = "mod+k"; `trigger` ReactElement; `open` boolean; `defaultOpen` boolean = false; `onOpenChange` (open: boolean) => void

CommandPanel: `commands` Command[]; `onSearch` (query, signal) => Promise<Command[]>; `fallback` (query: string) => Command[]; `placeholder` string; `recent` string[]; `onRecentChange` (ids: string[]) => void; `labels` Partial<typeof commandMenuLabels.en>; `className` string; `onDone` () => void

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/command-menu.md
