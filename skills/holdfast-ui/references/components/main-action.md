# main-action

The one button that makes something new. On a wide screen it stands in the title row, on a phone it floats at the thumb and folds to its icon while the page scrolls. A press, and the button itself grows into the form.

Use it for: The page is a list, and people come to add to it: orders, notes, events. Once per screen, for the thing that is done most.
Use something else for: To delete, to archive, or anything else that takes something away. That never floats. Use `confirm` or `hold-button`. Several actions of the same weight. Use `action-bar`. To save or send a form. Use `async-button`, at the end of the form.

```tsx
import { PlusIcon } from "lucide-react"
import { MainAction, mainActionSpace } from "@/components/holdfast-ui/main-action"

<main className={mainActionSpace}>
  <header className="flex items-center gap-3">
    <h1 className="flex-1">Orders</h1>
    {/* Not allowed to? Then it is not there. */}
    <MainAction label="New order" icon={<PlusIcon />} hidden={!canCreate}>
      {(close) => <OrderForm onSaved={close} />}
    </MainAction>
  </header>
  <OrderList />
</main>
```

MainAction: `label` string; `icon` ReactNode; `onSelect` () => unknown; `children` (close: () => void) => ReactNode; `items` MainActionItem[]; `hidden` boolean = false; `floatBelow` number = 640; `panelClassName` string; `container` RefObject<HTMLElement | null>; `labels` { close }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/main-action.md
