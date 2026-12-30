# 验证码格子 (`code-input`)

4 到 8 位的验证码。填满时几个格子往中间收拢成一条，写着正在验证；对了变绿打勾，错了散开、清空，光标回到第一格。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/code-input
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/code-input
```

## 用法

```tsx
import { CodeInput } from "@/components/holdfast-ui/code-input"
import { FormRow } from "@/components/holdfast-ui/form-row"

<CodeInput
  group={3}
  autoFocus
  onComplete={(code) => api.verify(code)}   // false, or an error: try again
  onResend={() => api.sendCode()}
/>

// In a form the row has the name:
<FormRow label="Invite code" error={error}>
  {(control) => <CodeInput {...control} name="invite" />}
</FormRow>
```

## 什么时候用

- 短信、邮件或身份验证器里的验证码。
- 从别处抄过来的短码：兑换码、配对码。

## 什么时候别用

- 密码，或者长度不固定的内容，用 shadcn/ui 的 `input`。
- 没人会手打的长密钥，给一个能粘贴的输入框就够了。

## 参数

### CodeInput

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 读屏念的名字，默认是「验证码」。放在 `form-row` 里时不用写，那里已经有名字了。 |
| `length` | `number` | `6` | 验证码有几位，4 到 8。 |
| `group` | `number` | `0` | 每几位之间隔一条短线，传 3 就是 123–456。 |
| `accept` | `"digits" \| "alphanumeric"` | `"digits"` | `alphanumeric` 也收字母，并自动变成大写。 |
| `value` | `string` |  | 自己管理内容时传。 |
| `defaultValue` | `string` |  | 不自己管理时的初始内容。 |
| `onValueChange` | `(value: string) => void` |  | 每次变化都调用，不含空格和横线。 |
| `onComplete` | `(code: string) => unknown` |  | 填满后用来验证。返回 `false`，或抛出 `Error`（文字会显示出来），就可以重新输入。 |
| `onResend` | `() => unknown` |  | 重新发送验证码。不传就没有这个按钮。 |
| `resendAfter` | `number` | `30` | 隔多少秒才能重新发送。 |
| `name` | `string` |  | 随表单一起提交时的字段名。 |
| `autoFocus` | `boolean` |  | 一打开光标就在第一格。只适合整页或整个弹窗就为了这一件事。 |
| `disabled` | `boolean` | `false` | 不能输入。 |
| `labels` | `{ name, checking, right, wrong, resend, wait, sent, unsent }` |  | 换掉自带的文字。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| 0–9, A–Z | 写进当前格并前进一格，已经有字的会被盖掉。 |
| ← → / Home / End | 换一格。 |
| Backspace | 删掉当前格，空的就删前一格。 |
| Ctrl / ⌘ V | 粘贴。复制的是整条短信也能认出里面的验证码，不会错拿日期和电话；认不准是哪一段时就不填。 |

## 减少动画时

长条、打勾和清空都直接出现，光标不闪。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`
- shadcn/ui `input`

## 更新记录

- 0.3.0, 2026-12-28: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { CircleAlertIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Arc, Glide, still, Tick, useChanged, useGrow } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { LiveRegion } from "@/lib/holdfast-ui/live-region"
import { clamp, useValue } from "@/lib/holdfast-ui/use-drag"

export const codeInputLabels = {
  en: {
    name: "Verification code",
    checking: "Checking…",
    right: "Verified",
    wrong: "That code is not right. Try again.",
    resend: "Send a new code",
    wait: (seconds: number) => `New code in ${seconds} s`,
    sent: "A new code is on its way.",
    unsent: "The new code was not sent. Try again.",
  },
  zh: {
    name: "验证码",
    checking: "正在验证…",
    right: "验证通过",
    wrong: "验证码不对，再试一次。",
    resend: "重新发送",
    wait: (seconds: number) => `${seconds} 秒后可以重新发送`,
    sent: "新的验证码已经发出。",
    unsent: "新的验证码没有发出去，再试一次。",
  },
}

export interface CodeInputProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Its name for screen readers, when it is not the usual one. Inside a `form-row`, which has a name already, leave it out. */
  label?: string
  /** How many characters the code has, 4 to 8. */
  length?: number
  /** A short line after every so many: 3 makes 123–456. */
  group?: number
  /** With `alphanumeric`, letters become capitals. */
  accept?: "digits" | "alphanumeric"
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Checks a full code. Resolve to `false`, or throw an `Error` with a message to show, and it can be typed again. */
  onComplete?: (code: string) => unknown
  /** Sends another code. Without it there is no such button. */
  onResend?: () => unknown
  /** How long people wait for that button, in seconds. */
  resendAfter?: number
  /** Sends the code with a form. */
  name?: string
  autoFocus?: boolean
  disabled?: boolean
  labels?: Partial<(typeof codeInputLabels)["en"]>
}

/** Full-width digits, letters and dashes, as keyboards for Chinese write them. */
const WIDE = /[\uff10-\uff19\uff21-\uff3a\uff41-\uff5a\uff0d]/g
const KEYWORD = /验证码|校验码|动态码|确认码|\b(?:code|otp|pin|passcode)\b/gi

/**
 * The code in what was pasted: all of it, or the one piece of a message that has the right length and
 * is no part of a date, a time, a phone number or a longer number. Of several, the one nearest to
 * the word "code". Nothing when that is not sure: a full code is sent off at once.
 */
function codeIn(pasted: string, length: number, group: number, letters: boolean) {
  const text = pasted.replace(WIDE, (c) => c.normalize("NFKC")).replace(/[\u2010-\u2015]/g, "-").trim(), one = letters ? "[a-z\\d]" : "\\d"
  const bare = (piece: string) => piece.replace(/[\s-]/g, "")
  /** In equal parts of at least `least`, or parted the way the cells are. 2026-12 is a month. */
  const even = (piece: string, least: number) => {
    const parts = piece.split(/[\s-]+/), size = parts[0]!.length
    return bare(piece).length === length && (parts.length === 1 || (size >= least && parts.every((p) => p.length === size)) || (group > 0 && parts.every((p, i) => p.length === Math.min(group, length - i * group))))
  }
  // Nothing but the code, or the beginning of one.
  if (new RegExp(`^${one}(?:[\\s-]*${one})*$`, "i").test(text) && (bare(text).length < length || even(text, 1))) return bare(text)

  const found: { code: string; from: number; to: number }[] = []
  const add = (piece: string, from: number) => found.push({ code: bare(piece), from, to: from + piece.length })
  for (const { 0: run, index } of text.matchAll(new RegExp(`${one}+(?:[-/.: ]${one}+)*`, "gi"))) {
    // 246 813, with nothing else beside it that could belong to it.
    if (!letters && /^[\d ]+$/.test(run) && run.includes(" ") && even(run, 1)) { add(run, index); continue }
    let from = index
    // Behind letters a colon only introduces the code: "code:K7M2P". Between digits it is a time.
    for (const piece of run.split(letters ? /[ :]/ : " ")) {
      if (/^[a-z\d-]+$/i.test(piece) && even(piece, 3) && (!letters || /\d/.test(piece) || (piece === piece.toUpperCase() && text !== text.toUpperCase()))) add(piece, from)
      from += piece.length + 1
    }
  }
  if (new Set(found.map((f) => f.code)).size < 2) return found[0]?.code ?? ""
  // How far it is to the word: further when a comma or the end of a sentence lies between them, or when the code stands first.
  const words = [...text.matchAll(KEYWORD)].map((word) => ({ from: word.index, to: word.index + word[0].length }))
  const way = (between: string) => between.length + (/[.。!！?？;；\n]/.test(between) ? 1000 : /[,，、]/.test(between) ? 20 : 0)
  const far = (f: { from: number; to: number }) => Math.min(...words.map((word) => (f.from >= word.to ? way(text.slice(word.to, f.from)) : way(text.slice(f.to, word.from)) + 10)))
  return words.length ? found.reduce((a, b) => (far(b) < far(a) ? b : a)).code : ""
}

/** Gathering takes this long. An answer that comes sooner waits for it. */
const GATHER = 560

export function CodeInput({ label, length = 6, group = 0, accept = "digits", value: controlled, defaultValue = "", onValueChange, onComplete, onResend, resendAfter = 30, name, autoFocus, disabled = false, labels, id, className, "aria-label": ariaLabel = label ?? labels?.name, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid = false, "aria-required": required, ...props }: CodeInputProps) {
  const t = useLabels(codeInputLabels, labels)
  const why = React.useId()
  const clean = (text: string) => text.normalize("NFKC").replace(accept === "digits" ? /\D/g : /[^a-z\d]/gi, "").toUpperCase()
  const { value: given, change } = useValue(controlled ?? undefined, defaultValue, { onValueChange })
  const value = clean(given).slice(0, length)
  // While letters are still being composed, the field keeps them as they are.
  const [draft, setDraft] = React.useState<string>()
  const [phase, setState] = React.useState<"typing" | "checking" | "right" | "wrong">("typing")
  // Emptied from outside after it was right: start again.
  const state = phase === "right" && value.length < length ? "typing" : phase
  const [was, setWas] = React.useState("")
  const [reason, setReason] = React.useState("")
  const [said, setSaid] = React.useState("")
  const [focused, setFocused] = React.useState(false)
  const [spot, setSpot] = React.useState(value.length)
  const at = clamp(spot, 0, Math.min(value.length, length - 1))
  const changed = useChanged(value)
  const field = React.useRef<HTMLInputElement>(null)
  const strip = React.useRef<HTMLSpanElement>(null)
  const note = React.useRef<HTMLDivElement>(null)
  const running = React.useRef(false)
  const mounted = React.useRef(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const [inset, setInset] = React.useState("0px")
  useGrow(note, reason)

  React.useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false; clearTimeout(timer.current) }
  }, [])
  // One character is always picked out, so that typing writes over it instead of pushing the others on.
  const pick = React.useRef<() => void>(undefined)
  React.useLayoutEffect(() => {
    pick.current = () => { if (document.activeElement === field.current && draft === undefined) field.current?.setSelectionRange(at, Math.min(at + 1, value.length)) }
    pick.current()
  }, [at, value, draft])
  // The strip draws in around its own words.
  const joined = state === "checking" || state === "right"
  React.useLayoutEffect(() => {
    const words = strip.current?.querySelector<HTMLElement>(`[data-face=${state}]`)
    setInset(words ? `calc(50% - ${words.offsetWidth / 2 + 24}px)` : "0px")
  }, [state, t.checking, t.right])

  /** Set while somebody has just written the last character. */
  const full = React.useRef(false)
  const check = async (code: string) => {
    if (!onComplete || running.current) return
    running.current = true
    const began = performance.now()
    setReason("")
    setSaid(t.checking)
    setState("checking")
    let message = ""
    const right = await (async () => onComplete(code))().then((answer) => answer !== false, (error: unknown) => { message = error instanceof Error ? error.message : ""; return false })
    const early = still() ? 0 : GATHER - (performance.now() - began)
    if (early > 0) await new Promise((done) => setTimeout(done, early))
    running.current = false
    if (!mounted.current) return
    if (right) {
      setSaid(t.right)
      return setState("right")
    }
    // The field is empty at once and takes the next try. What was wrong stays to be seen a moment longer.
    setWas(code)
    setState("wrong")
    setSaid("")
    setReason(message || t.wrong)
    change("")
    setSpot(0)
    if (document.activeElement === document.body) field.current?.focus({ preventScroll: true })
    timer.current = setTimeout(() => setState("typing"), still() ? 0 : 1000)
  }
  const take = (next: string, spot: number) => {
    if (joined || running.current) return
    clearTimeout(timer.current)
    setState("typing")
    setSpot(spot)
    if (next === value) return
    full.current = next.length === length
    change(next)
  }
  // Only once the page has taken it, and what the page has made of it.
  const latest = React.useRef(check)
  React.useLayoutEffect(() => {
    latest.current = check
    if (full.current && value.length === length) void latest.current(value)
    full.current = false
  })
  const paste = (text: string) => {
    const come = clean(codeIn(text, length, group, accept !== "digits"))
    if (!come) return
    const start = come.length === length ? 0 : at
    take((value.slice(0, start) + come + value.slice(start + come.length)).slice(0, length), start + come.length)
  }

  const [left, setLeft] = React.useState(resendAfter)
  const [sends, setSends] = React.useState(0)
  const sending = React.useRef(false)
  React.useEffect(() => {
    if (!onResend) return
    const until = Date.now() + resendAfter * 1000
    const clock = setInterval(() => {
      const rest = Math.max(Math.ceil((until - Date.now()) / 1000), 0)
      setLeft(rest)
      if (!rest) clearInterval(clock)
    }, 200)
    return () => clearInterval(clock)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new function is no reason to wait longer
  }, [sends, resendAfter, !onResend])
  // Ready again only once the new wait is on the screen: until then the button still looks the way it did.
  React.useLayoutEffect(() => { sending.current = false }, [sends])
  const seen = React.useRef({ state, value })
  React.useLayoutEffect(() => { seen.current = { state, value } })
  const resend = async () => {
    if (left || sending.current || joined) return
    sending.current = true
    const before = value
    try {
      await onResend?.()
      if (!mounted.current) return
      setLeft(resendAfter)
      setSends((n) => n + 1)
      // Meanwhile the old code may have been typed, and may even have been right. That stays.
      if (running.current || seen.current.state === "checking" || seen.current.state === "right") return
      setReason("")
      setSaid(t.sent)
      if (seen.current.value !== before) return
      change("")
      setSpot(0)
      field.current?.focus()
    } catch {
      sending.current = false
      if (mounted.current && seen.current.state !== "right") setReason(t.unsent)
    }
  }

  const bad = String(invalid) === "true"
  const wrong = state === "wrong", shown = wrong ? was : value
  const cells = Array.from({ length }, (_, i) => i), parted = (i: number) => group > 0 && i > 0 && i % group === 0
  // How far each cell is from the middle, in cells. A line between two groups counts for a third.
  const places = cells.map((i) => i + (group > 0 ? Math.floor(i / group) : 0) / 3), middle = (places.at(-1) ?? 0) / 2
  const toMiddle = (i: number, by: number) => ({ translate: joined ? `calc(${((middle - places[i]!) * by).toFixed(3)} * (100% + 4px)) 0` : "0 0" })
  const gap = (i: number, line: boolean) => parted(i) && <span className="grid w-3 shrink-0 place-items-center">{line && <span className={cn("h-0.5 w-2 rounded-full bg-foreground/20 transition-opacity duration-150 motion-reduce:transition-none", joined && "opacity-0")} />}</span>

  return (
    <div data-slot="code-input" data-state={state} {...props} className={cn("flex w-full min-w-0 flex-col items-start", disabled && "opacity-50", className)}>
      <div
        // Codes are read from left to right, also in Arabic and Hebrew.
        dir="ltr"
        style={{ maxWidth: `calc(${length * 2.75}rem + ${4 + (group > 0 ? Math.ceil(length / group) - 1 : 0) * 16}px)` }}
        className={cn("relative isolate flex h-14 w-full items-stretch text-xl font-medium tabular-nums", wrong && "animate-hf-nudge [animation-delay:220ms] motion-reduce:animate-none")}
      >
        <span aria-hidden style={{ left: inset, right: inset }} className={cn("absolute inset-y-0 -z-20 rounded-xl bg-secondary transition-[left,right] duration-480 ease-hf-spring motion-reduce:transition-none", bad ? "inset-ring-1 inset-ring-destructive ring-3 ring-destructive/20 dark:ring-destructive/40" : "ring-1 ring-foreground/6 ring-inset")} />
        {!joined && !wrong && focused && <Glide to="[data-current]" watch="data-current" className="rounded-lg ring-2 ring-ring" />}
        {/* The cells. An empty one is a hollow, a written one a sheet. */}
        <span aria-hidden className="absolute inset-1 -z-10 flex gap-1">
          {cells.map((i) => (
            <React.Fragment key={i}>
              {gap(i, true)}
              <span data-current={i === at && focused ? "" : undefined} style={toMiddle(i, 0.72)} className={cn("min-w-0 flex-1 rounded-lg transition-[translate,opacity,background-color,box-shadow] duration-480 ease-hf-spring motion-reduce:transition-none", shown[i] ? "bg-card shadow-sm ring-1 ring-foreground/8 dark:bg-foreground/14" : "bg-foreground/5", joined && "opacity-0 shadow-none ring-transparent [transition-delay:0ms,120ms,0ms,0ms]")} />
            </React.Fragment>
          ))}
        </span>
        {/* The strip they become. */}
        <span
          ref={strip}
          aria-hidden
          style={{ left: `calc(${inset} + 4px)`, right: `calc(${inset} + 4px)` }}
          className={cn("absolute inset-y-1 grid place-items-center overflow-hidden rounded-lg text-sm shadow-sm ring-1 transition-[left,right,opacity,background-color,color] ease-hf-spring [transition-duration:480ms,480ms,140ms,300ms,300ms] motion-reduce:transition-none", state === "right" ? "bg-success text-success-foreground ring-transparent" : "bg-card ring-foreground/8 dark:bg-[color-mix(in_oklab,var(--card),var(--foreground)_14%)]", !joined && "opacity-0")}
        >
          {(["checking", "right"] as const).map((face) => (
            <span key={face} data-face={face} className={cn("col-start-1 row-start-1 flex w-max items-center gap-2 transition-[opacity,translate,filter] ease-hf-glide motion-reduce:transition-none [&_svg]:size-4", state === face ? cn("duration-400", face === "checking" && "delay-220") : cn("opacity-0 blur-xs duration-150", face === "right" ? "translate-y-[0.8em]" : state === "right" && "-translate-y-[0.8em]"))}>
              {face === "checking" ? <Arc /> : <Tick draw={state === "right"} />}
              {t[face]}
            </span>
          ))}
        </span>
        <span aria-hidden className={cn("pointer-events-none absolute inset-1 flex gap-1", wrong && "text-destructive")}>
          {cells.map((i) => (
            <React.Fragment key={i}>
              {gap(i, false)}
              <span style={toMiddle(i, 0.72)} className={cn("grid min-w-0 flex-1 place-items-center transition-[translate,opacity,filter] ease-hf-spring motion-reduce:transition-none", joined ? "opacity-0 blur-xs [transition-delay:0ms,150ms,150ms] [transition-duration:480ms,140ms,140ms]" : "[transition-duration:480ms,200ms,200ms]")}>
                {shown[i] && (
                  <span key={`${shown[i]}${wrong}`} style={wrong ? { animationDelay: `${640 + i * 40}ms` } : undefined} className={cn(wrong ? "animate-hf-sink [animation-fill-mode:both]" : changed && "animate-hf-rise [animation-duration:260ms]", "motion-reduce:animate-none")}>
                    {shown[i]}
                  </span>
                )}
                {!shown[i] && i === at && focused && state === "typing" && <span className="h-6 w-0.5 animate-hf-caret rounded-full bg-foreground motion-reduce:animate-none" />}
              </span>
            </React.Fragment>
          ))}
        </span>
        {/* One real field over all of it: pasting, codes from messages and screen readers work as they always do. */}
        <Input
          ref={field}
          id={id}
          // With an id there is a `<label>` that names it. Where there is none after all, the placeholder does, which is never seen.
          aria-label={ariaLabel ?? (id || labelledBy ? undefined : t.name)}
          placeholder={t.name}
          aria-labelledby={labelledBy}
          aria-invalid={wrong || invalid || undefined}
          aria-required={required}
          aria-busy={state === "checking" || undefined}
          aria-describedby={[describedBy, reason && why].filter(Boolean).join(" ") || undefined}
          autoComplete="one-time-code"
          inputMode={accept === "digits" ? "numeric" : "text"}
          autoCapitalize={accept === "digits" ? undefined : "characters"}
          spellCheck={false}
          {...{ name, autoFocus, disabled }}
          readOnly={state === "right"}
          value={draft ?? value}
          onFocus={() => {
            setFocused(true)
            setSpot(value.length)
            // After the browser has picked out everything, as it does for Tab.
            requestAnimationFrame(() => pick.current?.())
          }}
          onBlur={() => setFocused(false)}
          onClick={(event) => {
            const box = event.currentTarget.getBoundingClientRect()
            setSpot(clamp(Math.floor(((event.clientX - box.left) / box.width) * length), 0, value.length))
            requestAnimationFrame(() => pick.current?.())
          }}
          onPaste={(event) => { event.preventDefault(); paste(event.clipboardData.getData("text")) }}
          onChange={(event) => {
            const { value: text, selectionStart } = event.currentTarget
            if ((event.nativeEvent as InputEvent).isComposing) return setDraft(text)
            setDraft(undefined)
            // A code that is filled in by the system comes in one piece.
            if (text.length - value.length > 1) return paste(text)
            take(clean(text).slice(0, length), clean(text.slice(0, selectionStart ?? text.length)).length)
          }}
          onCompositionEnd={(event) => { setDraft(undefined); const text = clean(event.currentTarget.value).slice(0, length); take(text, text.length) }}
          onKeyDown={(event) => {
            if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || draft !== undefined) return
            const { selectionStart, selectionEnd } = event.currentTarget, whole = (selectionEnd ?? 0) - (selectionStart ?? 0) > 1
            const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: length }[event.key]
            if (to !== undefined) {
              event.preventDefault()
              setSpot(clamp(to, 0, Math.min(value.length, length - 1)))
            } else if (event.key === "Backspace" && !whole && value) {
              // Takes away the one that is picked out, or else the one before, and never one further on.
              event.preventDefault()
              const gone = at < value.length ? at : at - 1
              take(value.slice(0, gone) + value.slice(gone + 1), gone === value.length - 1 ? gone : Math.max(gone - 1, 0))
            }
          }}
          className="absolute inset-0 h-full cursor-text rounded-xl border-0 bg-transparent bg-none p-0 text-base text-transparent placeholder:text-transparent caret-transparent shadow-none selection:bg-transparent focus-visible:ring-0 disabled:bg-transparent disabled:opacity-100 aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent"
        />
      </div>
      <div ref={note} className="w-full">
        {reason && (
          <p id={why} className="flex items-start gap-1.5 pt-2 text-sm text-destructive">
            <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" /><span className="min-w-0 wrap-anywhere">{reason}</span>
          </p>
        )}
      </div>
      {onResend && (
        <Button type="button" variant="ghost" size="sm" disabled={disabled} aria-disabled={left > 0 || undefined} onClick={() => void resend()} className="mt-1 -ml-2.5 h-auto min-h-7 max-w-full text-sm font-normal whitespace-normal tabular-nums aria-disabled:cursor-default aria-disabled:text-muted-foreground aria-disabled:hover:bg-transparent">
          {left > 0 ? t.wait(left) : t.resend}
        </Button>
      )}
      <LiveRegion message={reason || said} />
    </div>
  )
}
```
