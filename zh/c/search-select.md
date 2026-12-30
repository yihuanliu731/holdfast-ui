# 带搜索的选择 (`search-select`)

输入关键词挑一个，数据可以直接给，也可以问服务器要。正在查、没找到、查失败各占一行，搜索结果怎么变，已选的名字都不会丢。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/search-select
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/search-select
```

## 用法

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

## 什么时候用

- 选人、选项目、选客户，多到一眼扫不完的时候。
- 列表在服务器上，要到服务器上查。

## 什么时候别用

- 固定的几个选项（七个以内），用 shadcn/ui 的 `select` 或 `radio-group`。
- 要选多个，用 shadcn/ui 的多选 `combobox`。
- 可以随便填、只是给点提示的输入，用 `combobox` 或普通输入框。

## 参数

### SearchSelect

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `value` | `string \| null` |  | 所选项的 `value`。 |
| `onValueChange` | `(value, option) => void` |  | 选中或清除时调用。 |
| `selectedOption` | `SearchSelectOption \| null` |  | 已存的 `value` 对应的选项。服务器搜索时不传它，在查到之前框里只能显示原始值。 |
| `options` | `SearchSelectOption[]` |  | 全部选项，在浏览器里过滤。和 `onSearch` 二选一。 |
| `onSearch` | `(query, signal) => Promise<SearchSelectOption[]>` |  | 停止输入 250 毫秒后向服务器查。抛错就显示重试那一行。 |
| `labels` | `object` |  | 换掉自带的文字。 |
| `id` | `string` |  | 放在输入框上，给 `<label>` 用。 |
| `name` | `string` |  | 随表单一起提交所选的值。 |
| `placeholder` | `string` |  | 框里没内容时显示。 |
| `disabled` | `boolean` | `false` | 不可用。 |
| `required` | `boolean` | `false` | 不选就不能提交表单。 |
| `aria-label` | `string` |  | 没有可见标签时的名称。 |
| `aria-labelledby` | `string` |  | 给它命名的元素 id。 |
| `aria-describedby` | `string` |  | 说明或报错文字的 id。 |
| `aria-invalid` | `boolean` |  | 标记填得不对。 |
| `className` | `string` |  | 加在最外层，用来定宽度。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| ↓ / ↑ | 展开列表并上下移动，「正在查找」「没有找到」「再试一次」这几行也能走到。 |
| Enter | 选中。停在失败那一行时是重新查。 |
| Escape | 收起列表。再按一次清除所选。 |

## 减少动画时

列表直接出现，不做位移；转圈图标停住。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `combobox`
- shadcn/ui `input-group`

## 更新记录

- 0.3.0, 2026-12-28: 高亮在名字之间滑动，你打的字在名字里标出来。
- 0.1.0, 2026-12-23: 第一版。

## 源码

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
