# search-field

One search field that says what it can find. Where there is no room it is an icon, and opens from there over what stands beside it. Results while typing, conditions as blocks, parts to search in, and what was searched for lately.

Use it for: Searching one list, one page or the whole product. Put it next to what it searches. Toolbars that get narrow: it steps back to an icon by itself.
Use something else for: Several filters stand beside it. `filter-bar` has a search field of its own. Going anywhere by keyboard. That is `command-menu`. Choosing one value for a form. Use `search-select`.

```tsx
import { Button } from "@/components/ui/button"
import { SearchField } from "@/components/holdfast-ui/search-field"

<div className="flex items-center gap-2">
  <SearchField
    label="Search orders"
    placeholder="Order number, customer or city"
    scopes={[{ value: "all", label: "All orders", count: 1284 }, { value: "open", label: "To send", count: 12 }]}
    onSearch={async ({ text, tokens, scope }, signal) => {
      const found = await api.orders({ text, tokens, scope }, signal)
      if (signal.aborted) return // somebody has typed on
      setOrders(found)
      return found.length // shown in the field, and read out
    }}
    suggest={(text) => customers.filter((name) => name.includes(text)).map((name) => ({ id: name, field: "Customer", label: name }))}
    recent={recent}
    onRecentChange={setRecent}
    dock="bottom"
  />
  <Button variant="outline">Export</Button>
</div>
```

SearchField: `label` string; `placeholder` string; `value` string; `defaultValue` string = ""; `onValueChange` (text: string) => void; `onSearch` ({ text, tokens, scope }, signal) => unknown; `scopes` { value, label, count? }[] = []; `scope` string; `onScopeChange` (scope: string) => void; `tokens` { id, label, field? }[]; `onTokensChange` (tokens: SearchToken[]) => void; `suggest` (text, signal) => SearchToken[] | Promise<SearchToken[]>; `recent` string[] = []; `onRecentChange` (recent: string[]) => void; `collapse` "auto" | false = "auto"; `dock` "bottom" | "none" = "none"; `shortcut` string | null = "/"; `labels` { clear, scopes, recent, forgetAll, offers, remove, token, held, found, failed, retry }

Every prop explained: https://yihuanliu731.github.io/holdfast-ui/c/search-field.md
