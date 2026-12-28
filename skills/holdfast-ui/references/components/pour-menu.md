# pour-menu

A menu and a select in one. Opened with a mouse or a finger, the sheet pours out of the button on a neck of water that thins and breaks; opened with a key, it is simply there.

Use it for: A few actions behind one button, such as More on a file or a row. One choice out of a short list that fits in a form row or a toolbar, such as how to deliver.
Use something else for: A long list people have to search. Use `search-select`. Two to four choices that should all stay in sight. Use `segmented`. Commands from anywhere on the page. Use `command-menu`.

```tsx
import { PourMenu } from "@/components/holdfast-ui/pour-menu"

// Things to do.
<PourMenu label="More" items={[{ id: "rename", label: "Rename" }, { id: "delete", label: "Delete", danger: true }]} onSelect={(id) => run(id)} />

// One of several. The button shows which.
<PourMenu label="Delivery" name="delivery" value={way} onValueChange={setWay} options={[{ value: "standard", label: "Standard", detail: "3 to 5 days" }, { value: "express", label: "Express" }]} />
```

PourMenu: `label` string; `items` { id, label, icon?, hint?, danger?, disabled? }[]; `onSelect` (id: string) => void; `icon` ReactNode; `options` { value, label, detail?, disabled? }[]; `value` string | null; `defaultValue` string | null = null; `onValueChange` (value: string) => void; `name` string; `required` boolean = false; `side` "bottom" | "top" = "bottom"; `align` "start" | "end" = "start"; `container` HTMLElement | RefObject<HTMLElement | null> = document.body; `modal` boolean = true; `labels` { choose, empty }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/pour-menu.md
