# 灰字续写 (`ghost-text`)

写着写着停下来，后面出现灰色的续句。按 Tab 收下，灰字从左到右变实。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/ghost-text
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/ghost-text
```

## 用法

```tsx
import { GhostText } from "@/components/holdfast-ui/ghost-text"
import { FormRow } from "@/components/holdfast-ui/form-row"

const [text, setText] = useState("")

<FormRow label="Reply">
  {(control) => (
    <GhostText
      {...control}
      value={text}
      onValueChange={setText}
      // Answer with the new part only, or null.
      suggest={async (text, { signal }) => {
        const res = await fetch("/api/continue", { method: "POST", body: text, signal })
        return res.ok ? res.text() : null
      }}
    />
  )}
</FormRow>
```

## 什么时候用

- 回复、备注、描述这类很多句子猜得到结尾的地方。
- 手上有能续写的东西：模型，或者自己的常用语列表。

## 什么时候别用

- 从固定的几项里选，用 `search-select`。
- 带附件和指令的对话框，用 `prompt-box`。

## 参数

### GhostText

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `suggest` | `(text: string, { signal }) => Promise<string \| null>` |  | 接在 `text` 后面的内容，只返回新增部分；没有可给的返回 `null`。失败就当没有。 |
| `value` | `string` |  | 自己管理文字时传。 |
| `defaultValue` | `string` | `""` | 不自己管理时的初始文字。 |
| `onValueChange` | `(value: string) => void` |  | 每次变化都调用，收下建议时也算。 |
| `delay` | `number` | `350` | 停手多久才去问 `suggest`，毫秒。 |
| `label` | `string` |  | 读屏念的名字。放在 `form-row` 里时不用写。 |
| `rows` | `number` | `3` | 静止时几行。传 1 就和单行输入框一样高，写多了再长。 |
| `maxRows` | `number` | `8` | 超过这么多行就滚动。 |
| `labels` | `{ offer, accept, tap }` |  | 换掉自带的文字。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Tab | 收下整句。没有灰字时照常换焦点。 |
| Ctrl / ⌘ + → | 只收下一个词。从右到左的文字里用左方向键。 |
| Escape | 收起灰字，继续打字前不再出现。 |

## 减少动画时

收下的字直接变实，键帽不动。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `kbd`
- shadcn/ui `textarea`

## 更新记录

- 0.3.0, 2026-12-28: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Textarea } from "@/components/ui/textarea"
import { still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { ease } from "@/lib/holdfast-ui/motion"

export const ghostTextLabels = {
  en: { offer: (text: string) => `Suggestion available, press Tab to accept: ${text}`, accept: "Accept suggestion", tap: "Accept" },
  zh: { offer: (text: string) => `有续写建议，按 Tab 收下：${text}`, accept: "收下建议", tap: "收下" },
}

export interface GhostTextProps extends Omit<React.ComponentProps<"textarea">, "value" | "defaultValue" | "onChange" | "children" | "rows"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** What could follow `text`: only the new part. `null` when there is nothing to offer. */
  suggest: (text: string, options: { signal: AbortSignal }) => PromiseLike<string | null | undefined> | string | null | undefined
  /** How long the hand has to rest before `suggest` is asked, in ms. */
  delay?: number
  /** The name of the field for screen readers. Inside a `form-row`, which has a name already, leave it out. */
  label?: string
  /** Lines at rest. With 1 it is as high as an input, and grows from there. */
  rows?: number
  /** From this many lines on it scrolls. */
  maxRows?: number
  labels?: Partial<(typeof ghostTextLabels)["en"]>
}

/** Up to here the next word goes: the space before it, the word, and the marks that stick to it. */
function firstWord(text: string) {
  let end = 0, word = false
  for (const part of new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)) {
    if (word && (part.isWordLike || /^\s/.test(part.segment))) break
    word ||= !!part.isWordLike
    end = part.index + part.segment.length
  }
  return end
}

/** How long the taken words need to turn solid, from the first letter to the last. */
const SWEEP = 220

export function GhostText({ value: controlled, defaultValue = "", onValueChange, suggest, delay = 350, label, rows = 3, maxRows = 8, labels, className, ref, disabled, readOnly, dir, onFocus, onBlur, onSelect, onKeyDown, onCompositionStart, onCompositionEnd, "aria-label": ariaLabel = label, "aria-invalid": invalid, ...props }: GhostTextProps) {
  const t = useLabels(ghostTextLabels, labels)
  const [own, setOwn] = React.useState(defaultValue)
  const text = controlled ?? own
  /** What was offered: the text it was asked for, and that text with the answer behind it. */
  const [offer, setOffer] = React.useState<{ base: string; full: string }>()
  const [inside, setInside] = React.useState(false)
  const [composing, setComposing] = React.useState(false)
  // Kept as the text it was true for: a new value from outside puts the caret at the end again.
  const [away, setAway] = React.useState<string>()
  const [dismissed, setDismissed] = React.useState<string>()
  /** Words just taken, while they turn solid: the text with them in it, and where they begin. */
  const [taken, setTaken] = React.useState<{ full: string; from: number }>()
  const field = React.useRef<HTMLTextAreaElement>(null), scroller = React.useRef<HTMLDivElement>(null), solid = React.useRef<HTMLSpanElement>(null)
  const taking = React.useRef(false)
  React.useImperativeHandle(ref, () => field.current!, [])

  const continues = (next: string) => !!offer && next.length >= offer.base.length && next !== offer.full && offer.full.startsWith(next)
  const covered = continues(text)
  const able = inside && !composing && !disabled && !readOnly && away !== text && dismissed !== text
  const ghost = able && covered ? offer!.full.slice(text.length) : ""
  const sweeping = taken && text.startsWith(taken.full) ? taken : undefined
  // Both layers read the direction off the words themselves. Left to the page, a right-to-left one would put the grey half on the wrong side.
  const way = dir ?? (text ? "auto" : undefined)

  const ask = React.useEffectEvent(async (asked: string, signal: AbortSignal) => {
    const { selectionStart, selectionEnd, value } = field.current!
    if (selectionStart !== value.length || selectionEnd !== value.length) return setAway(asked)
    try {
      const more = await suggest(asked, { signal })
      // An answer to an older text is nobody's answer.
      if (!signal.aborted && more) setOffer({ base: asked, full: asked + more })
    } catch {
      // No suggestion is no harm: the person is writing, not waiting.
    }
  })
  const wanted = able && !covered && !!text.trim()
  React.useLayoutEffect(() => {
    if (!wanted) return
    const stop = new AbortController()
    const rest = setTimeout(() => void ask(text, stop.signal), delay)
    return () => { clearTimeout(rest); stop.abort() }
  }, [text, wanted, delay])

  // The caret is at the end while something is offered or taken, so the end has to be in sight.
  React.useLayoutEffect(() => {
    const box = scroller.current!
    if ((ghost || sweeping) && box.scrollHeight > box.clientHeight) box.scrollTop = box.scrollHeight
  }, [ghost, sweeping])

  React.useLayoutEffect(() => {
    if (!taken) return
    const letters = [...(solid.current?.children ?? [])] as HTMLElement[]
    if (!still() && letters.length) {
      const faint = getComputedStyle(letters[0]!).getPropertyValue("--muted-foreground")
      letters.forEach((letter, i) => letter.animate([{ color: faint }, { color: getComputedStyle(letter).color }], { delay: (i / letters.length) * (SWEEP - 60), duration: 60, fill: "backwards" }))
    }
    const done = setTimeout(() => setTaken(undefined), still() ? 0 : SWEEP + 20)
    return () => clearTimeout(done)
  }, [taken])

  const change = (next: string) => {
    setOwn(next)
    onValueChange?.(next)
  }
  const accept = (length: number) => {
    if (!ghost) return
    const input = field.current!, full = text + ghost.slice(0, length)
    setTaken({ full, from: text.length })
    if (full === offer!.full) setOffer(undefined)
    // Through the browser where it can be done, so that its own undo takes the words back.
    taking.current = true
    input.setSelectionRange(text.length, text.length)
    if (document.activeElement !== input || !document.execCommand("insertText", false, full.slice(text.length))) change(full)
    taking.current = false
  }

  const onKey = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !ghost || event.nativeEvent.isComposing || event.keyCode === 229) return
    const { key, shiftKey, altKey, ctrlKey, metaKey } = event
    const ahead = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight"
    if (key === "Tab" && !shiftKey && !altKey && !ctrlKey && !metaKey) accept(ghost.length)
    else if (key === ahead && (ctrlKey || metaKey) && !shiftKey && !altKey) accept(firstWord(ghost))
    else if (key === "Escape") {
      // This one is for the suggestion, not for a dialog around the field.
      event.stopPropagation()
      setDismissed(text)
      setOffer(undefined)
    } else return
    event.preventDefault()
  }

  const single = rows === 1
  // The field and the drawing over it have to be set alike, or the grey words leave their place.
  const type = cn("px-3 text-start text-base leading-6 break-words whitespace-pre-wrap md:text-sm md:leading-6 pointer-coarse:text-base pointer-coarse:leading-6", single ? "py-1 pointer-coarse:py-2.5" : "py-2")

  return (
    <div
      data-slot="ghost-text"
      className={cn(
        "w-full min-w-0 cursor-text overflow-hidden rounded-lg bg-card text-foreground shadow-sm ring-1 ring-foreground/12 transition-shadow duration-150 has-[textarea:focus-visible]:ring-2 has-[textarea:focus-visible]:ring-ring motion-reduce:transition-none dark:bg-input/30",
        String(invalid ?? "false") !== "false" && "ring-destructive outline-3 outline-destructive/20 dark:outline-destructive/40",
        disabled && "cursor-not-allowed bg-muted opacity-50",
        className
      )}
    >
      {/* One scroll bar for both layers: the field itself never scrolls, so the two cannot drift apart. */}
      <div ref={scroller} className="overflow-y-auto" style={{ maxHeight: `calc(${Math.max(maxRows, rows) + 0.5} * 1.5rem + 0.5rem)` }}>
        <div className="relative">
          <Textarea
            ref={field}
            {...props}
            dir={way}
            {...{ disabled, readOnly }}
            rows={rows}
            value={text}
            aria-label={ariaLabel}
            aria-invalid={invalid}
            onChange={(event) => {
              const next = event.target.value
              if (!taking.current) {
                setTaken(undefined)
                setDismissed(undefined)
                if (!continues(next)) setOffer(undefined)
              }
              change(next)
            }}
            onFocus={(event) => { onFocus?.(event); setInside(true) }}
            onBlur={(event) => { onBlur?.(event); setInside(false) }}
            onSelect={(event) => {
              onSelect?.(event)
              const { selectionStart, selectionEnd, value } = event.currentTarget
              setAway(selectionStart === value.length && selectionEnd === value.length ? undefined : value)
            }}
            onCompositionStart={(event) => { onCompositionStart?.(event); setComposing(true) }}
            onCompositionEnd={(event) => { onCompositionEnd?.(event); setComposing(false) }}
            onKeyDown={onKey}
            className={cn(type, "absolute inset-0 field-sizing-fixed size-full min-h-0 resize-none overflow-hidden rounded-none border-0 bg-transparent bg-none shadow-none transition-none focus-visible:ring-0 disabled:bg-transparent disabled:opacity-100 aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent", sweeping && "text-transparent")}
          />
          {/* The same text once more, over the field: it gives the height, and the words that are not written yet. */}
          <div dir={way} className={cn(type, "pointer-events-none relative text-transparent select-none")} style={{ minHeight: `calc(${rows} * 1.5rem + ${single ? "0.5rem" : "1rem"})` }}>
            {sweeping ? (
              <span aria-hidden className="text-foreground">
                {text.slice(0, sweeping.from)}
                <span ref={solid}>{Array.from(sweeping.full.slice(sweeping.from), (letter, i) => <span key={i}>{letter}</span>)}</span>
                {text.slice(sweeping.full.length)}
              </span>
            ) : (
              // Hidden, not only clear: it is there for its size alone.
              <span aria-hidden className="invisible">{text}</span>
            )}
            {ghost && (
              <>
                {/* A place to break, so that the grey half of a word can never pull the written half to the next line. */}
                <wbr />
                <span aria-hidden data-ghost="" className="text-muted-foreground">{ghost}</span>
                <Button
                  type="button"
                  variant="ghost"
                  tabIndex={-1}
                  aria-label={t.accept}
                  // The keyboard of a phone stays up.
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => accept(ghost.length)}
                  className="group/key pointer-events-auto relative ms-1.5 inline-flex h-5 min-w-0 rounded-sm p-0 align-top mt-0.5 font-normal after:absolute after:-inset-x-2 after:-inset-y-1 hover:bg-transparent dark:hover:bg-transparent pointer-coarse:min-h-0! pointer-coarse:min-w-0! pointer-coarse:after:-inset-y-3"
                >
                  <Key><span className="pointer-coarse:hidden">Tab</span><span className="hidden pointer-coarse:inline">{t.tap}</span></Key>
                </Button>
              </>
            )}
            {/* The key that was pressed goes down and away, where the words now end. */}
            {sweeping && sweeping.full === text && (
              <span aria-hidden className="relative inline-block h-5 w-0 align-top">
                <Key ref={(key: HTMLElement | null) => { if (key && !still()) key.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 2px", opacity: 1, borderBottomWidth: "1px", offset: 0.35 }, { translate: "0 2px", opacity: 0 }], { duration: SWEEP, easing: ease.glide, fill: "forwards" }) }} className="absolute start-1.5 top-0.5 motion-reduce:hidden"><span className="pointer-coarse:hidden">Tab</span><span className="hidden pointer-coarse:inline">{t.tap}</span></Key>
              </span>
            )}
            {"\u200b"}
          </div>
        </div>
      </div>
      {/* Said once for each offer, not again for every letter typed along it. */}
      <LiveRegion message={ghost ? t.offer(offer!.full.slice(offer!.base.length)) : ""} />
    </div>
  )
}

/** A key cap with a lower edge, so that it can be seen to go down. */
function Key({ className, ...props }: React.ComponentProps<"kbd">) {
  return <Kbd {...props} className={cn("border border-b-2 border-foreground/15 bg-card text-muted-foreground shadow-xs transition-[translate,border-width] duration-120 group-hover/key:border-foreground/35 group-hover/key:text-foreground group-active/key:translate-y-px group-active/key:border-b motion-reduce:transition-none dark:bg-foreground/10", className)} />
}
```
