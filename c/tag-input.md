# Tag input (`tag-input`)

Type, press Enter, and the words set into a tag where they stand. Paste a whole list at once, change a tag in place, and see at once which ones are not right.

## Install

Needs React 19, Tailwind CSS v4 and shadcn/ui with a Base UI style (base-*).

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/tag-input
```

Without a terminal (in CI, or when an AI runs it) that command stops as soon as a shadcn/ui file it needs is already there and different. Once `holdfast-ui init` has been run, this one leaves your files alone, goes on, and keeps the original for updates:

```sh
npx --no-install holdfast-ui add @holdfast-ui/tag-input
```

## Use

```tsx
import { TagInput } from "@/components/holdfast-ui/tag-input"

<TagInput
  label="To"
  value={to}
  onValueChange={(tags, invalid) => { setTo(tags); setReady(!invalid.length) }}
  validate={(tag) => (tag.includes("@") ? undefined : "not an address")}
  suggestions={contacts}
/>
```

## When to use it

- Recipients, labels, keywords: several short things in one field, many of them new.
- Lists people already have somewhere else and only want to paste.

## When to use something else

- Choosing several from a short fixed list. Checkboxes show all of it at once.
- Choosing exactly one from a long list. Use `search-select`.

## Props

### TagInput

| Name | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | The name of the field for screen readers. Not drawn, and not needed where a label points to it. |
| `value` | `string[]` |  | The tags, when you keep them yourself. |
| `defaultValue` | `string[]` | `[]` | The tags it starts with otherwise. |
| `onValueChange` | `(tags: string[], invalid: string[]) => void` |  | All tags, and those among them that `validate` has something against. |
| `validate` | `(tag: string) => string \| undefined` |  | Says what is wrong with a tag, in a few words. It stays, marked, and can be put right in place. |
| `suggestions` | `(string \| { value: string; detail?: string })[]` |  | Offered in a list while typing. Anything else can be typed as well. |
| `collapse` | `number` | `12` | How many tags are shown while nobody is in the field. 0 shows all of them. |
| `placeholder` | `string` |  | The words in the empty field. |
| `disabled` | `boolean` | `false` | Cannot be changed, and is not sent with a form. |
| `name` | `string` |  | Sends every tag with a form, each under this name. |
| `id` | `string` |  | For the field itself, so that a label can point to it. |
| `aria-label` | `string` |  | The same as `label`. |
| `aria-labelledby` | `string` |  | The id of the element that names it. |
| `aria-describedby` | `string` |  | The id of a hint or an error. `form-row` sets it. |
| `aria-invalid` | `boolean` |  | Marks the whole field as wrong. `form-row` sets it. |
| `aria-required` | `boolean` |  | Says that it has to be filled in. `form-row` sets it. |
| `labels` | `Partial<typeof tagInputLabels.en>` |  | Replace the built-in texts. |
| `className` | `string` |  | For the outer element. |

## Built-in texts

English and Chinese. Wrap the app once and every component follows: `<HoldfastLocale locale="zh">`, from `@/lib/holdfast-ui/labels`. For another language, or to change one text, pass `labels`.

## Keyboard

| Key | What happens |
|---|---|
| Enter / , | Turns what was typed into a tag. On a chosen tag, Enter opens it. |
| Backspace | In an empty field: chooses the last tag. Once more: removes it. |
| ← → | From tag to tag, and back into the field. |
| Home / End | To the first tag, or into the field. |
| Escape | While a tag is being changed: leaves it as it was. |

## Reduced motion

Tags appear, close up and fold away at once.

## What was tested

Automatically, in Chromium and WebKit: the main task by keyboard, where focus goes, axe in light and dark, reduced motion, 320 px. Not tested: listening with a real screen reader, touch on real phones, the on-screen keyboard of a real phone.

## Built on

- shadcn/ui `button`
- shadcn/ui `combobox`
- shadcn/ui `input`

## Changes

- 0.3.0, 2026-12-28: First version.

## Source

```tsx
"use client"

import * as React from "react"
import { CircleAlertIcon, XIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Combobox, ComboboxChipsInput, ComboboxContent, ComboboxItem, ComboboxList } from "@/components/ui/combobox"
import { Input } from "@/components/ui/input"
import { Glide, Roll, still, useChanged, useFlow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { motion } from "@/lib/holdfast-ui/motion"

export const tagInputLabels = {
  en: {
    tag: (tag: string, at: number, of: number) => `${tag}, ${at} of ${of}. Enter to change, Backspace to remove`, edit: (tag: string) => `Change ${tag}`, remove: (tag: string) => `Remove ${tag}`,
    more: (n: number) => `${n} more`, wrong: (n: number) => `${n} to fix`, also: (n: number) => `and ${n} more`, suggestions: "Suggestions",
    added: (tags: string, n: number) => `${tags} added, ${n} in all`, there: (tag: string) => `${tag} is already there`, removed: (tag: string) => `${tag} removed`,
  },
  zh: {
    tag: (tag: string, at: number, of: number) => `${tag}，第 ${at} 个，共 ${of} 个。回车修改，退格去掉`, edit: (tag: string) => `修改 ${tag}`, remove: (tag: string) => `去掉 ${tag}`,
    more: (n: number) => `还有 ${n} 个`, wrong: (n: number) => `${n} 个要改`, also: (n: number) => `另有 ${n} 个`, suggestions: "建议",
    added: (tags: string, n: number) => `已添加 ${tags}，共 ${n} 个`, there: (tag: string) => `${tag} 已经有了`, removed: (tag: string) => `已去掉 ${tag}`,
  },
}

export interface TagSuggestion {
  value: string
  /** Quiet words after it. They are searched too. */
  detail?: string
}

export interface TagInputProps {
  /** The name of the field for screen readers. Not drawn, and not needed where a label points to it. */
  label?: string
  value?: string[]
  defaultValue?: string[]
  /** All tags, and those among them that `validate` has something against. */
  onValueChange?: (tags: string[], invalid: string[]) => void
  /** Says what is wrong with a tag, in a few words. It stays, marked, and can be put right in place. */
  validate?: (tag: string) => string | undefined
  /** Offered in a list while typing. Anything else can be typed as well. */
  suggestions?: (string | TagSuggestion)[]
  /** How many tags are shown while nobody is in the field. The others wait behind “12 more”. */
  collapse?: number
  placeholder?: string
  disabled?: boolean
  /** Sends every tag with a form, each under this name. */
  name?: string
  id?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
  "aria-required"?: boolean
  labels?: Partial<(typeof tagInputLabels)["en"]>
  className?: string
}

const marks = /[,，;；\n\r\t]+/
const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase()
const fromRight = (element: Element) => getComputedStyle(element).direction === "rtl"
const composing = (event: React.KeyboardEvent) => event.nativeEvent.isComposing || event.keyCode === 229
/** The text of a tag and the text being typed begin at the same place, in the same size. */
const text = "h-7 border-0 pl-2 text-sm font-normal pointer-coarse:h-9 pointer-coarse:text-base"

/** On touch screens a finger may miss by a few px. */
const reach = "relative pointer-coarse:min-h-9! pointer-coarse:min-w-9! pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1 pointer-coarse:after:inset-x-0"

export function TagInput({ label, value: controlled, defaultValue = [], onValueChange, validate, suggestions, collapse = 12, placeholder, disabled = false, name, id, labels, className, "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid, "aria-required": required }: TagInputProps) {
  const t = useLabels(tagInputLabels, labels), note = React.useId()
  const [own, setOwn] = React.useState(defaultValue)
  const tags = controlled ?? own
  const [typed, setTyped] = React.useState("")
  const [editing, setEditing] = React.useState<{ tag: string; text: string }>()
  const [inside, setInside] = React.useState(false)
  const [chosen, setChosen] = React.useState<string>()
  // What there was before, or the tag that was there already. What is read out is what has really become of the tags, also when the parent takes fewer.
  const [asked, setAsked] = React.useState<{ before?: string[]; there?: string }>({})
  const come = asked.before ? tags.filter((tag) => !asked.before!.includes(tag)) : [], gone = asked.before?.find((tag) => !tags.includes(tag))
  const said = asked.there !== undefined ? t.there(asked.there) : come.length ? t.added(come.join(", "), tags.length) : gone !== undefined ? t.removed(gone) : ""
  // A tag that was changed is still the same one, so it keeps the name it moves under.
  const [keys, setKeys] = React.useState<Record<string, string>>({})
  const keyOf = (tag: string) => keys[tag] ?? tag
  const box = React.useRef<HTMLDivElement>(null)
  const row = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const offered = React.useRef(false)
  /** What the next picture has to do: where the keyboard goes, what was just typed, which one jumps. */
  const next = React.useRef<{ focus?: string; born?: string; jump?: string }>({})
  const nodeOf = (tag: string) => row.current?.querySelector<HTMLElement>(`[data-flow="${CSS.escape(keyOf(tag))}"]`)

  const wrong = new Map(tags.flatMap((tag) => { const reason = validate?.(tag); return reason ? [[tag, reason] as const] : [] }))
  const folded = !inside && !editing && collapse > 0 && tags.length > collapse + 1
  const shown = folded ? tags.slice(0, collapse) : tags, hidden = tags.slice(shown.length), hiddenWrong = hidden.filter((tag) => wrong.has(tag)).length

  useFlow(row)
  const drawn = React.useRef<Set<string>>(null)
  React.useLayoutEffect(() => {
    const { focus, born, jump } = next.current, seen = drawn.current
    next.current = {}
    drawn.current = new Set(shown)
    if (focus !== undefined) (nodeOf(focus)?.querySelector<HTMLElement>("[data-name]") ?? input.current)?.focus({ preventScroll: true })
    if (still()) return
    const fresh = seen ? shown.filter((tag) => !seen.has(tag)).flatMap((tag) => nodeOf(tag) ?? []) : []
    // Several at once drop in one after the other.
    if (fresh.length > 1) fresh.forEach((node, i) => { for (const animation of node.getAnimations()) animation.effect?.updateTiming({ delay: i * Math.min(50, 400 / fresh.length), fill: "backwards" }) })
    const one = born === undefined ? undefined : nodeOf(born)
    if (one) {
      // The words stay exactly where they were typed. Only the plate gathers around them.
      for (const animation of one.getAnimations()) animation.cancel()
      one.firstElementChild!.animate([{ opacity: 0, scale: "1.16 1.7", filter: "blur(7px)" }, { opacity: 1, scale: "0.97 0.94", filter: "blur(0)", offset: 0.62 }, { opacity: 1, scale: "1 1", filter: "blur(0)" }], { duration: 380, easing: "ease-out" })
      one.lastElementChild!.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 0.6 }], { duration: 420 })
    }
    if (jump !== undefined) nodeOf(jump)?.animate([{ translate: "0 0", scale: 1 }, { translate: "0 -3px", scale: 1.05, offset: 0.25 }, { translate: "0 1px", scale: 0.99, offset: 0.6 }, { translate: "0 0", scale: 1 }], { duration: 420, easing: "ease-out" })
  })
  // A new line, or thirty tags folding away: the field gets there in one movement.
  const measure = React.useCallback((element: HTMLDivElement | null) => {
    if (!element) return
    const watch = new ResizeObserver(() => { box.current!.style.height = `${element.offsetHeight}px` })
    watch.observe(element)
    return () => watch.disconnect()
  }, [])

  const change = (now: string[]) => {
    setOwn(now)
    onValueChange?.(now, now.filter((tag) => validate?.(tag)))
  }
  const [, redraw] = React.useReducer((n: number) => n + 1, 0)
  const jump = (tag: string) => { next.current.jump = tags.find((one) => same(one, tag)); setAsked({ there: tag }); redraw() }
  const add = (list: string[], byHand = false) => {
    const wanted = list.map((tag) => tag.trim().replace(/\s+/g, " ")).filter(Boolean)
    const fresh = wanted.filter((tag, i) => !tags.some((old) => same(old, tag)) && wanted.findIndex((other) => same(other, tag)) === i)
    const old = wanted.find((tag) => tags.some((other) => same(other, tag)))
    setTyped("")
    if (old) jump(old)
    if (!fresh.length) return
    // Its name may still be in use by a tag that has been changed since.
    const taken = fresh.filter((tag) => tags.some((other) => keyOf(other) === tag))
    if (taken.length || fresh.some((tag) => keys[tag])) setKeys({ ...keys, ...Object.fromEntries(fresh.map((tag) => [tag, taken.includes(tag) ? `${tag}\0${Object.keys(keys).length}` : tag])) })
    if (byHand && fresh.length === 1) next.current.born = fresh[0]
    change([...tags, ...fresh])
    if (!old) setAsked({ before: tags })
  }
  const remove = (tag: string, focus?: boolean) => {
    const at = tags.indexOf(tag), left = tags.filter((other) => other !== tag)
    if (focus) next.current.focus = left[at] ?? ""
    change(left)
    setAsked({ before: tags })
  }
  const finish = (focus?: string) => {
    if (!editing) return
    const now = editing.text.trim(), { tag } = editing
    setEditing(undefined)
    if (focus !== undefined) next.current.focus = focus
    if (now === tag) return
    if (!now) return remove(tag, focus !== undefined)
    if (tags.some((other) => other !== tag && same(other, now))) return jump(now)
    setKeys({ ...keys, [now]: keyOf(tag) })
    setAsked({})
    change(tags.map((other) => (other === tag ? now : other)))
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement> & { preventBaseUIHandler?: () => void }) => {
    if (composing(event)) return
    const field = event.currentTarget, atStart = field.selectionStart === 0 && field.selectionEnd === 0, back = event.key === (fromRight(field) ? "ArrowRight" : "ArrowLeft")
    if (event.key === "Enter" && typed.trim() && !offered.current) {
      event.preventDefault()
      event.preventBaseUIHandler?.()
      add([typed], true)
    } else if ((event.key === "Backspace" || back) && atStart && tags.length && (back || !event.repeat)) {
      event.preventDefault()
      nodeOf(tags.at(-1)!)?.querySelector<HTMLElement>("[data-name]")?.focus()
    }
  }
  const take = (now: string) => {
    if (!marks.test(now)) return setTyped(now)
    const parts = now.split(marks), rest = parts.pop()!
    add(parts, parts.length === 1)
    setTyped(rest.trimStart())
  }
  const hand = React.useRef(false)
  const field = {
    "data-field": "", id, disabled, placeholder: tags.length ? undefined : placeholder, autoComplete: "off",
    "aria-describedby": [describedBy, wrong.size && note].filter(Boolean).join(" ") || undefined, "aria-invalid": invalid || wrong.size > 0 || undefined, "aria-required": required, "aria-label": label ?? ariaLabel, "aria-labelledby": labelledBy,
    onKeyDown,
    onPaste: (event: React.ClipboardEvent<HTMLInputElement>) => {
      const pasted = event.clipboardData.getData("text")
      if (!marks.test(pasted.trim())) return
      event.preventDefault()
      add((typed + pasted).split(marks))
    },
    onCompositionStart: () => { hand.current = true },
    onCompositionEnd: (event: React.CompositionEvent<HTMLInputElement>) => { hand.current = false; take(event.currentTarget.value) },
    className: cn(text, "absolute inset-0 h-full! w-full min-w-0 bg-transparent bg-none py-0 pr-0 shadow-none outline-none placeholder:text-muted-foreground focus-visible:ring-0 aria-invalid:ring-0 disabled:bg-transparent dark:bg-transparent dark:disabled:bg-transparent"),
  }
  const type = (now: string) => (hand.current ? setTyped(now) : take(now))

  const first = [...wrong].find(([tag]) => tag === (editing?.tag ?? chosen)) ?? [...wrong][0]
  const lively = useChanged(first?.[0])
  const list = suggestions?.map((one) => (typeof one === "string" ? { value: one } : one) as TagSuggestion).filter((one) => !tags.some((tag) => same(tag, one.value)) && `${one.value} ${one.detail ?? ""}`.toLocaleLowerCase().includes(typed.trim().toLocaleLowerCase()))

  const body = (
    <div
      data-slot="tag-input"
      role="group"
      aria-label={label ?? ariaLabel}
      aria-labelledby={labelledBy}
      onFocus={() => setInside(true)}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return
        setInside(false)
        if (typed.trim()) add([typed], true)
      }}
      onPointerDown={(event) => {
        // Anywhere in the field is the field.
        if (disabled || (event.target as HTMLElement).closest("button, input")) return
        event.preventDefault()
        input.current?.focus()
      }}
      className={cn("w-full min-w-0 cursor-text rounded-lg bg-secondary ring-1 ring-foreground/8 transition-shadow duration-150 ring-inset has-[[data-field]:focus-visible]:ring-2 has-[[data-field]:focus-visible]:ring-ring motion-reduce:transition-none dark:bg-input/30 dark:ring-foreground/12", invalid && "ring-destructive outline-3 outline-destructive/20 dark:ring-destructive/50 dark:outline-destructive/40", disabled && "pointer-events-none opacity-50", className)}
    >
      <div ref={box} className="overflow-clip rounded-[inherit] transition-[height] duration-240 ease-hf-glide motion-reduce:transition-none">
        <div ref={measure}>
          <div ref={row} className="relative isolate flex flex-wrap gap-1 p-1">
            {shown.map((tag, i) => (
              <Tag
                key={keyOf(tag)}
                {...{ tag, t, disabled, note }}
                flow={keyOf(tag)}
                label={t.tag(tag, i + 1, tags.length)}
                wrong={wrong.get(tag)}
                editing={editing?.tag === tag ? editing.text : undefined}
                onEdit={(now) => setEditing({ tag, text: now })}
                onDone={(cancelled) => {
                  if (cancelled) { setEditing(undefined); next.current.focus = tag } else finish("")
                }}
                onLeave={() => finish()}
                onChoose={setChosen}
                onRemove={(byKey) => remove(tag, byKey)}
                onStep={(step) => { const to = step === "first" ? 0 : step === "last" ? tags.length : i + step; if (to >= 0) { next.current.focus = tags[to] ?? ""; redraw() } }}
              />
            ))}
            {folded && (
              <Button
                data-flow={"\0more"}
                variant="ghost"
                tabIndex={-1}
                disabled={disabled}
                className={cn(text, reach, "gap-1.5 rounded-sm px-2 text-muted-foreground tabular-nums hover:bg-foreground/6")}
                // Before it could take the focus itself: it is gone as soon as somebody is in the field.
                onPointerDown={(event) => { event.preventDefault(); input.current?.focus() }}
                onClick={() => input.current?.focus()}
              >
                <Roll text={t.more(hidden.length)} />
                {hiddenWrong > 0 && <span className="flex items-center gap-1 text-destructive"><CircleAlertIcon aria-hidden className="size-3.5" />{t.wrong(hiddenWrong)}</span>}
              </Button>
            )}
            {/* As wide as the tag it is about to become, so it breaks into the next line when the tag would. At rest it asks for no line of its own. */}
            <span data-flow={"\0field"} className={cn("relative max-w-full flex-auto pointer-coarse:-my-1 pointer-coarse:h-11", inside || typed || !tags.length ? "min-w-12" : "w-0 min-w-0 overflow-hidden")}>
              <span aria-hidden data-typed="" className={cn(text, "invisible block overflow-hidden pr-6 whitespace-pre")}>{typed}</span>
              {list ? <ComboboxChipsInput ref={input} {...field} /> : <Input ref={input} {...field} value={typed} onChange={(event) => type(event.target.value)} />}
            </span>
          </div>
          {first && !folded && (
            <p key={first[0]} id={note} className={cn("px-3 pt-0.5 pb-2 text-xs text-destructive wrap-anywhere", lively && "animate-hf-rise motion-reduce:animate-none")}>
              {first[0]} · {first[1]}{wrong.size > 1 && ` · ${t.also(wrong.size - 1)}`}
            </p>
          )}
        </div>
      </div>
      {name && tags.map((tag) => <input key={tag} type="hidden" name={name} value={tag} disabled={disabled} />)}
      <LiveRegion message={said} />
    </div>
  )
  if (!list) return body
  return (
    <Combobox
      items={list}
      filter={null}
      value={null}
      disabled={disabled}
      inputValue={typed}
      itemToStringLabel={(one: TagSuggestion) => one.value}
      onInputValueChange={(now, details) => { if (details.reason === "input-change") type(now) }}
      onItemHighlighted={(one) => { offered.current = one !== undefined }}
      onValueChange={(one: TagSuggestion | null) => { if (one) add([one.value], true) }}
    >
      {body}
      <ComboboxContent anchor={box} className={cn(motion.popup, !list.length && "hidden")}>
        <div className="relative isolate overflow-hidden rounded-[inherit]">
          <Glide to="[data-highlighted]" watch="data-highlighted" className="rounded-md bg-accent" />
          <ComboboxList aria-label={t.suggestions}>
            {(one: TagSuggestion) => (
              <ComboboxItem key={one.value} value={one} className="min-h-8 px-2 data-highlighted:bg-transparent pointer-coarse:min-h-11">
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 wrap-anywhere">{one.value}{one.detail && <span className="text-xs text-muted-foreground">{one.detail}</span>}</span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </div>
      </ComboboxContent>
    </Combobox>
  )
}

interface TagProps {
  tag: string; flow: string; label: string; wrong?: string; note: string; disabled: boolean
  /** The text so far, while it is being changed. */
  editing?: string
  onEdit: (text: string) => void
  onDone: (cancelled: boolean) => void
  onLeave: () => void
  onChoose: (tag?: string) => void
  onRemove: (byKey: boolean) => void
  onStep: (step: 1 | -1 | "first" | "last") => void
  t: (typeof tagInputLabels)["en"]
}

function Tag({ tag, flow, label, wrong, note, disabled, editing, onEdit, onDone, onLeave, onChoose, onRemove, onStep, t }: TagProps) {
  const chosen = React.useRef(false)
  return (
    <span data-flow={flow} data-tag="" data-wrong={wrong ? "" : undefined} className="group/tag relative isolate flex max-w-full items-center rounded-sm text-foreground transition-colors duration-150 has-[[data-name]:focus]:text-primary-foreground data-wrong:text-destructive motion-reduce:transition-none">
      <span aria-hidden className={cn("absolute inset-0 -z-10 rounded-[inherit] bg-card shadow-sm ring-1 ring-foreground/8 transition-[background-color,box-shadow] duration-150 group-has-[[data-name]:focus]/tag:bg-primary! group-has-[[data-name]:focus]/tag:ring-transparent! group-data-wrong/tag:bg-[color-mix(in_oklab,var(--card),var(--destructive)_7%)] group-data-wrong/tag:ring-destructive/30 dark:group-data-wrong/tag:bg-[color-mix(in_oklab,var(--card),var(--destructive)_16%)] motion-reduce:transition-none dark:bg-foreground/12 dark:ring-foreground/10", "group-has-[input:focus]/tag:ring-2 group-has-[input:focus]/tag:ring-ring")} />
      {editing === undefined ? (
        <Button
          data-name=""
          variant="ghost"
          tabIndex={-1}
          disabled={disabled}
          aria-label={label}
          aria-describedby={wrong ? note : undefined}
          onPointerDown={(event) => { chosen.current = document.activeElement === event.currentTarget }}
          onFocus={() => onChoose(tag)}
          onBlur={() => onChoose(undefined)}
          onClick={(event) => {
            // The second press on the same one, which is also a double click, opens it. A wrong one opens at once.
            if (chosen.current || wrong) return onEdit(tag)
            event.currentTarget.focus()
          }}
          onKeyDown={(event) => {
            const ahead = fromRight(event.currentTarget) ? -1 : 1
            const step = ({ ArrowLeft: -ahead as 1 | -1, ArrowRight: ahead, Home: "first", End: "last", Escape: "last" } as const)[event.key]
            if (event.key === "Enter" || event.key === "F2") onEdit(tag)
            else if (event.key === "Backspace" || event.key === "Delete") onRemove(true)
            else if (step) { onStep(step); event.stopPropagation() }
            // Whoever starts to type wants to write the next one. The letter follows the focus.
            else return void (event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey && onStep("last"))
            event.preventDefault()
          }}
          className={cn(text, reach, "min-w-0 shrink justify-start rounded-sm pr-0.5 hover:bg-transparent hover:text-current focus-visible:ring-0 active:translate-y-0 active:scale-100 dark:hover:bg-transparent")}
        >
          {wrong && <CircleAlertIcon aria-hidden className="size-3.5" />}
          <span className="truncate">{tag}</span>
        </Button>
      ) : (
        <span className="relative grid min-w-8">
          <span aria-hidden className={cn(text, "invisible overflow-hidden pr-1 leading-7 whitespace-pre")}>{editing}</span>
          <Input
            autoFocus
            aria-label={t.edit(tag)}
            aria-describedby={wrong ? note : undefined}
            value={editing}
            onFocus={(event) => event.target.select()}
            onChange={(event) => onEdit(event.target.value)}
            onBlur={onLeave}
            onKeyDown={(event) => {
              if (composing(event) || (event.key !== "Enter" && event.key !== "Escape")) return
              event.preventDefault()
              event.stopPropagation()
              onDone(event.key === "Escape")
            }}
            className={cn(text, "absolute inset-0 bg-transparent bg-none py-0 pr-0 text-foreground shadow-none focus-visible:ring-0 dark:bg-transparent")}
          />
        </span>
      )}
      <Button
        variant="ghost"
        tabIndex={-1}
        disabled={disabled}
        aria-label={t.remove(tag)}
        // It never takes the keyboard, so there is nothing to give back when it is gone.
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => onRemove(false)}
        className="relative mr-1 size-5 shrink-0 rounded-sm p-0 text-current opacity-50 hover:bg-foreground/8 hover:text-current hover:opacity-100 group-has-[[data-name]:focus]/tag:opacity-80 pointer-coarse:mr-0 pointer-coarse:size-8 pointer-coarse:min-h-8! pointer-coarse:min-w-8! pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
      >
        <XIcon aria-hidden className="size-3" />
      </Button>
    </span>
  )
}
```
