# 筛选条 (`filter-bar`)

列表上方的搜索和筛选。电脑上每个条件一个下拉，选了就生效；手机上收成一个按钮，改好了点确认才生效。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/filter-bar
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/filter-bar
```

## 用法

```tsx
import { FilterBar, type FilterDefinition } from "@/components/holdfast-ui/filter-bar"

type Filters = { status: "open" | "closed"; tags: string[] }

const filters: FilterDefinition<Filters>[] = [
  { type: "select", id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }] },
  { type: "select", id: "tags", label: "Tags", multiple: true, options: tagOptions },
]

const [value, setValue] = useState<Partial<Filters>>({})

<FilterBar filters={filters} value={value} onChange={setValue} resultCount={rows.length} />
```

## 什么时候用

- 按几个固定条件缩小列表或表格。
- 同一个页面手机上也要能用。

## 什么时候别用

- 只有一个条件、两三个值，用 `segmented`。
- 要拼「并且、或者」这类复杂查询，单独做查询编辑器。
- 填了要保存的表单，用 `form-row`。

## 参数

### FilterBar

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `filters` | `FilterDefinition<Values>[]` |  | `select`（单选或 `multiple` 多选）或 `custom`（自己写 `render(draft, setDraft)` 和 `summary(value)`）。`id` 和选项会按你的值类型检查。 |
| `value` | `Partial<Values>` |  | 已生效的条件。没有这个键就是不限。 |
| `onChange` | `(value) => void` |  | 条件变化时给出完整的新值。 |
| `search` | `{ value, onChange, placeholder?, debounce? }` |  | 带一个搜索框。停 250 毫秒后上报，输入法组字时不报。 |
| `resultCount` | `number \| (value) => number \| undefined` |  | 显示匹配条数。传函数时手机上的按钮能按草稿算条数；只传数字时，草稿改过之后按钮不显示条数。 |
| `onReset` | `() => void` |  | 接管条上的「全部清除」。不传就是 `onChange({})`。 |
| `labels` | `object` |  | 换掉自带的文字。 |
| `className` | `string` |  | 加在最外层。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Tab | 在搜索框、各个条件和已选标签之间移动。 |
| Enter / ↓ ↑ | 打开条件并上下移动。只移动不会选中，按 Enter 才选。 |
| Enter on a chip | 去掉这个条件，焦点到下一个。 |
| Escape | 收起下拉；手机对话框里是放弃修改并关闭。 |

## 减少动画时

条件直接出现和消失。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `checkbox`
- shadcn/ui `dropdown-menu`
- shadcn/ui `input-group`
- shadcn/ui `popover`
- shadcn/ui `radio-group`
- holdfast-ui `adaptive-dialog`

## 更新记录

- 0.3.0, 2026-12-28: 条件弹进来、缩回去，其余的补位，条数滚动着变。
- 0.1.0, 2026-12-23: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { ChevronDownIcon, ListFilterIcon, SearchIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { AdaptiveDialog } from "@/components/holdfast-ui/adaptive-dialog"
import { Roll, useFlow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { motion, touch } from "@/lib/holdfast-ui/motion"

export const filterBarLabels = {
  en: {
    search: "Search",
    clearSearch: "Clear search",
    filters: "Filters",
    any: "Any",
    clearAll: "Clear all",
    showResults: "Show results",
    showCount: (count: number) => (count === 1 ? "Show 1 result" : `Show ${count} results`),
    count: (count: number) => (count === 1 ? "1 result" : `${count} results`),
    condition: (filter: string, value: string) => `${filter}: ${value}`,
    remove: (condition: string) => `Remove ${condition}`,
  },
  zh: {
    search: "搜索",
    clearSearch: "清空搜索",
    filters: "筛选",
    any: "不限",
    clearAll: "全部清除",
    showResults: "查看结果",
    showCount: (count: number) => `查看 ${count} 条`,
    count: (count: number) => `共 ${count} 条`,
    condition: (filter: string, value: string) => `${filter}：${value}`,
    remove: (condition: string) => `去掉 ${condition}`,
  },
}

export interface FilterOption<Value extends string = string> {
  value: Value
  label: string
  disabled?: boolean
}

type DefinitionFor<Id, Value> =
  | ([Value] extends [string] ? { type: "select"; id: Id; label: string; multiple?: false; options: FilterOption<Value>[] } : never)
  | ([Value] extends [string[]] ? { type: "select"; id: Id; label: string; multiple: true; options: FilterOption<Extract<Value, string[]>[number]>[] } : never)
  | {
      type: "custom"
      id: Id
      label: string
      /** Your own control. On wide screens `setDraft` applies at once, on phones it edits the draft. */
      render: (draft: Value | undefined, setDraft: (next: Value | undefined) => void) => React.ReactNode
      /** The words on the chip. */
      summary: (value: Value) => string
    }

/** One condition. `id` is a key of your value, and the options have to fit its type. */
export type FilterDefinition<Values> = { [Id in keyof Values & string]-?: DefinitionFor<Id, NonNullable<Values[Id]>> }[keyof Values & string]

export interface FilterBarProps<Values extends object> {
  filters: FilterDefinition<NoInfer<Values>>[]
  /** The conditions in force. A missing key means "not filtered". */
  value: Partial<Values>
  onChange: (value: Partial<NoInfer<Values>>) => void
  /** A search box in the same bar. It reports after a pause, and never in the middle of composing a word. */
  search?: { value: string; onChange: (value: string) => void; placeholder?: string; debounce?: number }
  /** How many rows match. A function also lets the phone dialog count the draft before it is applied. */
  resultCount?: number | ((value: Partial<NoInfer<Values>>) => number | undefined)
  /** Takes over "Clear all" in the bar, for example to go back to your defaults. */
  onReset?: () => void
  labels?: Partial<(typeof filterBarLabels)["en"]>
  className?: string
}

type Values = Record<string, unknown>
type Definition =
  | { type: "select"; id: string; label: string; multiple?: boolean; options: FilterOption[] }
  | { type: "custom"; id: string; label: string; render: (draft: unknown, setDraft: (next: unknown) => void) => React.ReactNode; summary: (value: unknown) => string }

function change(values: Values, id: string, next: unknown): Values {
  const copy = { ...values }
  if (next === undefined || next === "" || (Array.isArray(next) && !next.length)) delete copy[id]
  else copy[id] = next
  return copy
}

const listOf = (value: unknown) => (Array.isArray(value) ? (value as string[]) : [])
const toggle = (list: string[], item: string, on: boolean) => (on ? [...list, item] : list.filter((v) => v !== item))

function SearchBox({ search, labels }: { search: NonNullable<FilterBarProps<object>["search"]>; labels: (typeof filterBarLabels)["en"] }) {
  const { value, debounce = 250 } = search
  const [text, setText] = React.useState(value)
  const sent = React.useRef(value)
  const composing = React.useRef(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const input = React.useRef<HTMLInputElement>(null)
  const report = React.useRef(search.onChange)

  React.useEffect(() => {
    report.current = search.onChange
  })
  React.useEffect(() => () => clearTimeout(timer.current), [])
  // Changed from outside (a reset, the back button): the box follows.
  React.useEffect(() => {
    if (value === sent.current) return
    clearTimeout(timer.current)
    sent.current = value
    setText(value)
  }, [value])

  const send = (next: string) => {
    clearTimeout(timer.current)
    if (next === sent.current) return
    sent.current = next
    report.current(next)
  }
  const later = (next: string) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => send(next), debounce)
  }

  return (
    <InputGroup className="min-w-40 flex-1 sm:w-64 sm:flex-none pointer-coarse:h-11.5">
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        ref={input}
        type="search"
        aria-label={search.placeholder ?? labels.search}
        placeholder={search.placeholder ?? labels.search}
        value={text}
        className="pointer-coarse:h-full [&::-webkit-search-cancel-button]:appearance-none"
        onChange={(event) => {
          setText(event.target.value)
          if (!composing.current) later(event.target.value)
        }}
        onCompositionStart={() => {
          composing.current = true
          clearTimeout(timer.current)
        }}
        onCompositionEnd={(event) => {
          composing.current = false
          later(event.currentTarget.value)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !composing.current && event.keyCode !== 229) send(event.currentTarget.value)
        }}
      />
      {text && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={labels.clearSearch}
            className={cn(touch, "pointer-coarse:size-11")}
            onClick={() => {
              setText("")
              send("")
              input.current?.focus()
            }}
          >
            <XIcon aria-hidden />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

const menuItem = "min-h-8 wrap-anywhere pointer-coarse:min-h-11"
const choice = "flex min-h-8 cursor-pointer items-center gap-2 wrap-anywhere pointer-coarse:min-h-11"

function TriggerButton({ children, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button variant="outline" data-filter-trigger {...props} className={cn(touch, "max-w-full", props.className)}>
      <span className="truncate">{children}</span>
      <ChevronDownIcon aria-hidden className="text-muted-foreground transition-transform duration-200 ease-hf-glide group-aria-expanded/button:rotate-180 motion-reduce:transition-none" />
    </Button>
  )
}

function Dropdown({ filter, value, onChange, anyLabel }: { filter: Definition; value: unknown; onChange: (next: unknown) => void; anyLabel: string }) {
  if (filter.type === "custom") {
    return (
      <Popover>
        <PopoverTrigger render={<TriggerButton>{filter.label}</TriggerButton>} />
        <PopoverContent align="start" className={cn("max-w-(--available-width)", motion.popup)}>
          <PopoverTitle>{filter.label}</PopoverTitle>
          {filter.render(value, onChange)}
        </PopoverContent>
      </Popover>
    )
  }
  // A menu rather than a popover of radios: there the arrow keys would choose, and apply, on the way past.
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<TriggerButton>{filter.label}</TriggerButton>} />
      <DropdownMenuContent className={cn("w-56 max-w-(--available-width)", motion.popup)}>
        {filter.multiple ? (
          filter.options.map((option) => (
            <DropdownMenuCheckboxItem
              key={option.value}
              className={menuItem}
              disabled={option.disabled}
              checked={listOf(value).includes(option.value)}
              onCheckedChange={(on) => onChange(toggle(listOf(value), option.value, on))}
            >
              {option.label}
            </DropdownMenuCheckboxItem>
          ))
        ) : (
          <DropdownMenuRadioGroup value={(value as string | undefined) ?? ""} onValueChange={(next: string) => onChange(next)}>
            {[{ value: "", label: anyLabel } as FilterOption, ...filter.options].map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value} closeOnClick className={menuItem} disabled={option.disabled}>
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** The same condition laid out flat, for the phone dialog. */
function Section({ filter, value, onChange, anyLabel }: { filter: Definition; value: unknown; onChange: (next: unknown) => void; anyLabel: string }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-1">
      <legend className="mb-1 font-medium">{filter.label}</legend>
      {filter.type === "custom" ? (
        filter.render(value, onChange)
      ) : filter.multiple ? (
        filter.options.map((option) => (
          <label key={option.value} className={choice}>
            <Checkbox disabled={option.disabled} checked={listOf(value).includes(option.value)} onCheckedChange={(on) => onChange(toggle(listOf(value), option.value, on))} />
            {option.label}
          </label>
        ))
      ) : (
        <RadioGroup aria-label={filter.label} className="gap-1" value={(value as string | undefined) ?? ""} onValueChange={(next) => onChange(next)}>
          {[{ value: "", label: anyLabel } as FilterOption, ...filter.options].map((option) => (
            <label key={option.value} className={choice}>
              <RadioGroupItem value={option.value} disabled={option.disabled} />
              {option.label}
            </label>
          ))}
        </RadioGroup>
      )}
    </fieldset>
  )
}

export function FilterBar<V extends object>({ filters, value, onChange, search, resultCount, onReset, labels, className }: FilterBarProps<V>) {
  const t = useLabels(filterBarLabels, labels)
  const definitions = filters as unknown as Definition[]
  const applied = value as Values
  const apply = (next: Values) => onChange(next as Partial<V>)
  const countOf = (values: Values) => (typeof resultCount === "function" ? resultCount(values as Partial<V>) : resultCount)

  const [open, setOpen] = React.useState(false)
  // Lives up here, not in the dialog, and the dialog is never swapped out: turning the phone keeps it.
  const [draft, setDraft] = React.useState<Values>({})
  const root = React.useRef<HTMLDivElement>(null)
  const lost = React.useRef<{ key: string; index: number }>(null)
  const row = React.useRef<HTMLDivElement>(null)
  useFlow(row)

  const chips = definitions.flatMap((filter) => {
    const current = applied[filter.id]
    if (current === undefined || current === null || current === "") return []
    const chip = (text: string, next: unknown, part = "") => ({ key: `${filter.id}\0${part}`, filter: filter.id, text: t.condition(filter.label, text), next })
    if (filter.type === "custom") {
      const words = filter.summary(current)
      return words ? [chip(words, undefined)] : []
    }
    const name = (v: string) => filter.options.find((o) => o.value === v)?.label ?? v
    if (!filter.multiple) return [chip(name(current as string), undefined)]
    return listOf(current).map((item) => chip(name(item), toggle(listOf(current), item, false), item))
  })
  const active = new Set(chips.map((chip) => chip.filter)).size

  // The pressed chip is gone once the new value arrives; hand the keyboard to its neighbour.
  React.useLayoutEffect(() => {
    const gone = lost.current
    if (!gone || chips.some((chip) => gone.key === "*" || chip.key === gone.key)) return
    lost.current = null
    // Only when the press really dropped the keyboard. Never pull it away from somewhere else.
    if (document.activeElement && document.activeElement !== document.body) return
    const left = root.current!.querySelectorAll<HTMLElement>("[data-chip]")
    const fallback = [...root.current!.querySelectorAll<HTMLElement>("[data-filter-trigger], input")].find((element) => element.getClientRects().length)
    ;(left[Math.min(gone.index, left.length - 1)] ?? fallback)?.focus()
  })

  const count = countOf(applied)
  const draftCount = typeof resultCount === "function" || JSON.stringify(draft) === JSON.stringify(applied) ? countOf(draft) : undefined

  return (
    <div ref={root} data-slot="filter-bar" className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {search && <SearchBox search={search} labels={t} />}
        {definitions.length > 0 && (
          <>
            <div className="hidden max-w-full flex-wrap items-center gap-2 sm:flex">
              {definitions.map((filter) => (
                <Dropdown key={filter.id} filter={filter} value={applied[filter.id]} onChange={(next) => apply(change(applied, filter.id, next))} anyLabel={t.any} />
              ))}
            </div>
            <AdaptiveDialog
              open={open}
              onOpenChange={(next) => {
                if (next) setDraft(applied)
                setOpen(next)
              }}
              trigger={
                <Button variant="outline" data-filter-trigger className={cn(touch, "sm:hidden")}>
                  <ListFilterIcon aria-hidden />
                  {active ? `${t.filters} (${active})` : t.filters}
                </Button>
              }
              title={t.filters}
              footer={
                <>
                  <Button variant="ghost" className={touch} onClick={() => setDraft({})}>{t.clearAll}</Button>
                  <Button
                    className={touch}
                    onClick={() => {
                      apply(draft)
                      setOpen(false)
                    }}
                  >
                    {draftCount === undefined ? t.showResults : t.showCount(draftCount)}
                  </Button>
                </>
              }
            >
              <div className="flex flex-col gap-5">
                {definitions.map((filter) => (
                  <Section key={filter.id} filter={filter} value={draft[filter.id]} onChange={(next) => setDraft((old) => change(old, filter.id, next))} anyLabel={t.any} />
                ))}
              </div>
            </AdaptiveDialog>
          </>
        )}
        {count !== undefined && <p className="ml-auto text-sm text-muted-foreground tabular-nums"><Roll text={t.count(count)} /></p>}
      </div>
      {chips.length > 0 && (
        <div ref={row} className="relative flex flex-wrap items-center gap-2">
          {chips.map((chip, index) => (
            <Button
              key={chip.key}
              data-chip
              data-flow={chip.key}
              variant="secondary"
              size="sm"
              aria-label={t.remove(chip.text)}
              className={cn(touch, "h-auto min-h-7 max-w-full shrink rounded-full py-1 pr-1.5 pl-3 text-left font-normal whitespace-normal wrap-anywhere")}
              onClick={() => {
                lost.current = { key: chip.key, index }
                apply(change(applied, chip.filter, chip.next))
              }}
            >
              <span className="min-w-0">{chip.text}</span>
              <XIcon aria-hidden className="text-muted-foreground" />
            </Button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            data-flow="*"
            className={touch}
            onClick={() => {
              lost.current = { key: "*", index: 0 }
              if (onReset) onReset()
              else apply({})
            }}
          >
            {t.clearAll}
          </Button>
        </div>
      )}
      <LiveRegion message={count === undefined ? "" : t.count(count)} />
    </div>
  )
}
```
