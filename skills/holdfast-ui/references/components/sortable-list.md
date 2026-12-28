# sortable-list

Take a row by its grip and it lifts off the list. The others make room, and it lands flat where you let go. Or press the grip once, and buttons at the end of the row move it. Rows can also move between two lists.

Use it for: An order that people decide: priorities, steps, menu entries, columns of a report. Moving things between a few short lists, such as this week and later.
Use something else for: The order follows from the data, such as a date or an amount. Use `data-grid` and sort by the column. Folders inside folders. Use `tree-view`.

```tsx
import { SortableList } from "@/components/holdfast-ui/sortable-list"

<SortableList
  label="Priorities"
  items={tasks}
  itemKey={(task) => task.id}
  itemLabel={(task) => task.name}
  onReorder={async (next) => { await api.saveOrder(next); setTasks(next) }}
>
  {(task) => <TaskRow task={task} />}
</SortableList>
```

SortableList: `label` string; `items` Item[]; `itemKey` (item: Item) => string; `itemLabel` (item: Item) => string; `children` (item, { index, held }) => ReactNode; `onReorder` (items, move) => void | Promise; `locked` (item: Item) => boolean; `list` string; `empty` ReactNode; `maxHeight` number | string; `labels` { grip, help, moveUp, moveDown, moveTo, locked, place, taken, down, back, failed, empty }

SortableGroup: `lists` Record<string, Item[]>; `onReorder` (lists, move) => void | Promise; `labels` { grip, help, moveUp, moveDown, moveTo, locked, place, taken, down, back, failed, empty }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/sortable-list.md
