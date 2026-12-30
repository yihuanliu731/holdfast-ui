# Search select (`search-select`)

Pick one item by typing, from a list you pass or from your server. Searching, nothing found and failed each get their own row, and the chosen name stays put while results change.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/search-select
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/search-select
```

## Use

```tsx
import { SearchSelect } from "@/components/holdfast-ui/search-select"

<SearchSelect
  aria-label="Owner"
  value={ownerId}
  selectedOption={owner && { value: owner.id, label: owner.name }}
  onValueChange={setOwnerId}
  onSearch={(query, signal) => api.searchPeople(query, { signal })}
/>
```

## When to use it

- Choosing a person, project or customer out of more than you can scan.
- The list lives on a server and is searched there.

## When to use something else

- Fewer than about seven fixed choices. Use `select` or `radio-group` from shadcn/ui.
- Choosing several. Use the multiple `combobox` from shadcn/ui.
- Free text that only gets suggestions. Use `combobox` or a plain input.

## Props

### SearchSelect

| Name | Type | Default | What it does |
|---|---|---|---|
| `value` | `string \| null` |  | The `value` of the chosen option. |
| `onValueChange` | `(value, option) => void` |  | Called when something is chosen or cleared. |
| `selectedOption` | `SearchSelectOption \| null` |  | The option behind a saved `value`. Without it a server search shows the raw value until the option turns up. |
| `options` | `SearchSelectOption[]` |  | Everything there is to choose from, filtered in the browser. Not together with `onSearch`. |
| `onSearch` | `(query, signal) => Promise<SearchSelectOption[]>` |  | Asks your server after a 250 ms pause. Throw to show the retry row. |
| `labels` | `object` |  | Replace any of the built-in texts. |
| `id` | `string` |  | Goes on the input, for a `<label>`. |
| `name` | `string` |  | Submits the value with the surrounding form. |
| `placeholder` | `string` |  | Shown while the box is empty. |
| `disabled` | `boolean` | `false` | Blocks the control. |
| `required` | `boolean` | `false` | The form cannot be submitted without a choice. |
| `aria-label` | `string` |  | The name, when there is no visible label. |
| `aria-labelledby` | `string` |  | Id of the element that names it. |
| `aria-describedby` | `string` |  | Id of a hint or an error message. |
| `aria-invalid` | `boolean` |  | Marks it as wrong. |
| `className` | `string` |  | Goes on the outer box, for width. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| ↓ / ↑ | Opens the list and moves through it, including the searching, empty and retry rows. |
| Enter | Chooses the row. On the failed row it searches again. |
| Escape | Closes the list. Pressed again, it clears the choice. |

## Reduced motion

The list appears without moving and the spinner stands still.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `combobox`
- shadcn/ui `input-group`

## Changes

- 0.3.0, 2026-12-28: The highlight slides between the names, and what you typed is marked in them.
- 0.1.0, 2026-12-23: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox"
import { CircleAlertIcon, SearchXIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from "@/components/ui/combobox"
import { InputGroupAddon, InputGroupButton } from "@/components/ui/input-group"
import { Arc, Glide } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { motion, touch } from "@/lib/holdfast-ui/motion"
import { useLatestRequest } from "@/lib/holdfast-ui/use-latest-request"

export const searchSelectLabels = {
  en: { placeholder: "Search…", clear: "Clear selection", open: "Show options", options: "Options", searching: "Searching…", empty: "No matches", error: "Search failed.", retry: "Try again" },
  zh: { placeholder: "输入关键词查找", clear: "清除所选", open: "展开选项", options: "可选项", searching: "正在查找…", empty: "没有找到", error: "查找失败。", retry: "重试" },
}

const DEBOUNCE = 250

export interface SearchSelectOption {
  value: string
  label: string
  /** A second, quieter line. Local search looks in it too. */
  description?: string
  disabled?: boolean
}

interface SearchSelectBaseProps {
  /** The `value` of the chosen option, or `null`. */
  value: string | null
  onValueChange: (value: string | null, option: SearchSelectOption | null) => void
  /** The option behind a saved `value`, so its name shows before any search has found it. */
  selectedOption?: SearchSelectOption | null
  labels?: Partial<(typeof searchSelectLabels)["en"]>
  id?: string
  /** Submits `value` with the surrounding form. */
  name?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
  className?: string
}

export type SearchSelectProps = SearchSelectBaseProps &
  (
    | { /** Everything there is to choose from. Filtered here, in the browser. */ options: SearchSelectOption[]; onSearch?: never }
    | { /** Asks your server. Pass `signal` on to `fetch`. */ onSearch: (query: string, signal: AbortSignal) => Promise<SearchSelectOption[]>; options?: never }
  )

type Row = "searching" | "empty" | "error"
type Entry = SearchSelectOption & { row?: Row }
/* The status lines are items of the list, so the arrow keys reach them. */
const rows: Record<Row, Entry> = {
  searching: { value: "\0searching", label: "", row: "searching" },
  empty: { value: "\0empty", label: "", row: "empty" },
  error: { value: "\0error", label: "", row: "error" },
}

/** What was typed stands out in the names it was found in. */
function found(label: string, term: string) {
  const at = term ? label.toLocaleLowerCase().indexOf(term.toLocaleLowerCase()) : -1
  if (at < 0) return label
  return <>{label.slice(0, at)}<mark className="rounded-sm bg-info-vivid/16 text-inherit">{label.slice(at, at + term.length)}</mark>{label.slice(at + term.length)}</>
}

export function SearchSelect({ value, onValueChange, selectedOption, options, onSearch, labels, id, name, placeholder, disabled, required, className, ...aria }: SearchSelectProps) {
  const t = useLabels(searchSelectLabels, labels)
  const { contains } = ComboboxPrimitive.useFilter()
  const anchor = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [composing, setComposing] = React.useState(false)
  const [result, setResult] = React.useState<{ query: string; options: SearchSelectOption[]; failed?: boolean } | null>(null)
  const [picked, setPicked] = React.useState<SearchSelectOption | null>(null)
  const { run, cancel } = useLatestRequest()

  const remote = onSearch !== undefined
  const search = React.useRef(onSearch)
  React.useEffect(() => {
    search.current = onSearch
  })

  const term = query.trim()
  const current = result?.query === term ? result : null

  React.useEffect(() => {
    if (!remote || !open || composing || current) return
    const timer = setTimeout(async () => {
      try {
        const answer = await run((signal) => search.current!(term, signal))
        if (answer) setResult({ query: term, options: answer.value })
      } catch {
        setResult({ query: term, options: [], failed: true })
      }
    }, term ? DEBOUNCE : 0)
    return () => {
      clearTimeout(timer)
      cancel()
    }
  }, [remote, open, composing, current, term, run, cancel])

  // A saved value keeps its name however the results change.
  const known = value === null ? undefined : selectedOption?.value === value ? selectedOption : (options?.find((o) => o.value === value) ?? (picked?.value === value ? picked : result?.options.find((o) => o.value === value)))
  if (known && (picked?.value !== known.value || picked.label !== known.label)) setPicked(known)
  const label = known?.label ?? value ?? ""
  // Stable while the name is the same: a new object would overwrite what is being typed.
  const selected = React.useMemo<Entry | null>(() => (value === null ? null : { value, label }), [value, label])

  const items = React.useMemo<Entry[]>(() => {
    if (!remote) {
      const found = term ? options!.filter((o) => contains(o.label, term) || contains(o.description ?? "", term)) : options!
      return found.length ? found : [rows.empty]
    }
    // Old results stay in place while the new ones load, but cannot be picked by mistake.
    if (!current) return [rows.searching, ...(result?.options ?? []).map((o) => ({ ...o, disabled: true }))]
    if (current.failed) return [rows.error]
    return current.options.length ? current.options : [rows.empty]
  }, [remote, options, term, contains, current, result])

  const status = open ? items[0]?.row : undefined

  return (
    <div ref={anchor} data-slot="search-select" className={cn("w-full max-w-sm min-w-0", className)}>
      <Combobox
        items={items}
        filter={null}
        autoHighlight
        value={selected}
        name={name}
        disabled={disabled}
        required={required}
        itemToStringLabel={(item: Entry) => item.label}
        itemToStringValue={(item: Entry) => item.value}
        isItemEqualToValue={(item: Entry, other: Entry) => item.value === other.value}
        onValueChange={(next: Entry | null, details) => {
          if (next?.row) {
            details.cancel()
            if (next.row === "error") setResult(null)
            return
          }
          setPicked(next)
          onValueChange(next?.value ?? null, next)
        }}
        onInputValueChange={(text, details) => {
          // Other reasons only copy the chosen name back into the box.
          if (details.reason === "input-change" || details.reason === "input-clear" || details.reason === "clear-press") setQuery(details.reason === "input-change" ? text : "")
        }}
        onOpenChange={(next, details) => {
          setOpen(next)
          if (next && details.reason !== "input-change") setQuery("")
          if (!next) setComposing(false)
        }}
        onOpenChangeComplete={(next) => {
          if (next) return
          setQuery("")
          setResult(null)
        }}
      >
        <ComboboxInput
          id={id}
          placeholder={placeholder ?? t.placeholder}
          disabled={disabled}
          showTrigger={false}
          className="w-full pointer-coarse:h-11.5 pointer-coarse:[&>input]:h-full"
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={() => setComposing(false)}
          {...aria}
        >
          <InputGroupAddon align="inline-end">
            <ComboboxPrimitive.Clear aria-label={t.clear} disabled={disabled} render={<InputGroupButton size="icon-xs" />} className={cn(touch, "pointer-coarse:size-11")}>
              <XIcon aria-hidden />
            </ComboboxPrimitive.Clear>
            <ComboboxTrigger aria-label={t.open} disabled={disabled} render={<InputGroupButton size="icon-xs" />} className={cn(touch, "data-pressed:bg-transparent pointer-coarse:size-11")} />
          </InputGroupAddon>
        </ComboboxInput>
        <ComboboxContent anchor={anchor} aria-busy={status === "searching" || undefined} className={motion.popup}>
          <div className="relative isolate overflow-hidden rounded-[inherit]">
          <Glide to="[data-highlighted]:not([data-disabled])" watch="data-highlighted" className="rounded-md bg-accent" />
          <ComboboxList aria-label={t.options}>
            {(item: Entry) =>
              item.row ? (
                <ComboboxItem key={item.value} value={item} data-row={item.row} className="min-h-8 pr-1.5 text-muted-foreground pointer-coarse:min-h-11">
                  {item.row === "searching" && <><Arc /><span className={motion.shimmer}>{t.searching}</span></>}
                  {item.row === "empty" && <><SearchXIcon aria-hidden />{t.empty}</>}
                  {item.row === "error" && (
                    <>
                      <CircleAlertIcon aria-hidden className="text-destructive" />
                      <span className="min-w-0 flex-1">{t.error}</span>{" "}
                      <span className="shrink-0 rounded-md bg-foreground/8 px-2 py-0.5 text-xs font-medium text-foreground">{t.retry}</span>
                    </>
                  )}
                </ComboboxItem>
              ) : (
                <ComboboxItem key={item.value} value={item} disabled={item.disabled} className="min-h-8 data-highlighted:bg-transparent pointer-coarse:min-h-11">
                  <span className="flex min-w-0 flex-col wrap-anywhere">
                    <span>{found(item.label, term)}</span>
                    {item.description && <span className="text-xs text-muted-foreground">{item.description}</span>}
                  </span>
                </ComboboxItem>
              )
            }
          </ComboboxList>
          </div>
        </ComboboxContent>
      </Combobox>
      <LiveRegion message={status ? t[status] : ""} />
    </div>
  )
}
```
