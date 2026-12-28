# selection-bar

Comes up when something in a list is selected, with the count and what can be done. Delete asks, works and reports in the same bar, which grows and shrinks with what it says.

Use it for: Lists and tables in which several items can be ticked, and the same thing done to all of them.
Use something else for: Below a `data-grid`. Give that `bulkActions`, and it brings this bar along. Actions for a single row. Put them in the row. Something large that is lost for good. Use `confirm`, which lists what goes.

```tsx
import { SelectionBar } from "@/components/holdfast-ui/selection-bar"

<div className="h-96 overflow-y-auto">
  <ul>…</ul>
  {/* Right after the list, in the box that scrolls: it makes its own room, and the last row stays free. */}
  <SelectionBar
    placement="list"
    count={selected.length}
    onClear={() => setSelected([])}
    actions={[
      { id: "move", label: "Move", icon: <FolderInputIcon />, onSelect: openMoveDialog },
      { id: "delete", label: "Delete", icon: <Trash2Icon />, danger: true, confirm: true, done: "Deleted", onSelect: () => api.delete(selected) },
    ]}
  />
</div>

// At the bottom of the window, give the list room below while something is selected:
<ul className={selected.length ? "pb-20" : undefined}>…</ul>
<SelectionBar count={selected.length} onClear={clear} actions={actions} />
```

SelectionBar: `count` number; `actions` SelectionAction[]; `onClear` () => void; `placement` "window" | "list" | "tray" = "window"; `everything` { page, total, on, onChange }; `labels` { bar, selected, reach, more, clear, ask, cancel, doing, done, failed, retry, which, page, all }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/selection-bar.md
