# 声音波形 (`wave-player`)

带波形的语音播放条。鼠标移上去，竖条朝它抬起来，并显示那一刻的时间；按住就能拖着找位置。

## 安装

需要 React 19、Tailwind CSS v4，以及 shadcn/ui 的 Base UI 样式（base-*）。

```sh
npx shadcn@latest registry add "@holdfast-ui=https://holdfast.yihuanliu.com/r/{style}/{name}.json"
npx shadcn@latest add @holdfast-ui/wave-player
```

没有终端时（在 CI 里，或由 AI 来跑），只要它需要的某个 shadcn/ui 文件已经存在、内容又不同，上面的命令就会停住。跑过 `holdfast-ui init` 之后用下面这条：你已有的文件不动，其余照装，还会留一份原版给更新用：

```sh
npx --no-install holdfast-ui add @holdfast-ui/wave-player
```

## 用法

```tsx
import { peaksOf, WavePlayer } from "@/components/holdfast-ui/wave-player"

// Once, when the recording is uploaded. Store the result next to it.
const peaks = await peaksOf(file)

<WavePlayer label="Voice message from Mara" src={note.url} peaks={note.peaks} duration={note.seconds} />
```

## 什么时候用

- 语音消息、通话录音、采访：听的时候会跳着找的人声。
- 一页有好几段录音，放一段，别的自动停。

## 什么时候别用

- 提示音这类短声音，用不带控件的 `<audio>`。
- 视频，用浏览器自带的控件。

## 参数

### WavePlayer

| 名字 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `label` | `string` |  | 放的是什么，也是读屏软件念的名字。 |
| `src` | `string` |  | 录音的地址。 |
| `peaks` | `number[]` |  | 从头到尾的音量，每个 0 到 1。不传就把整段录音取回来现算，所以条数多时最好传。 |
| `duration` | `number` |  | 总秒数。录音还没加载就知道时传。 |
| `position` | `number` |  | 当前秒数。传了它就不发声，只用来显示别处正在播的位置；拖过去而那边没跟上，会自己退回来。 |
| `playing` | `boolean` |  | 和 `position` 一起用：别处是不是正在播。 |
| `onPlayingChange` | `(playing: boolean) => void` |  | 开始和停下时调用，不管因为什么。 |
| `onPositionChange` | `(seconds: number) => void` |  | 播放时每秒约四次，跳转后也会调用。 |
| `rates` | `number[]` | `[1, 1.5, 2]` | 倍速按钮依次切换的档位，只给一个就不显示按钮。 |
| `labels` | `{ play, pause, position, at, speed, failed, retry }` |  | 换掉自带的文字。 |

## 自带的文字

自带英文和中文，默认英文。在应用最外层包一次 `<HoldfastLocale locale="zh">`（来自 `@/lib/holdfast-ui/labels`），所有组件都会跟着变。别的语言，或只想改某一句，用 `labels` 传。

## 键盘

| 按键 | 会怎样 |
|---|---|
| Space | 播放或暂停，焦点在按钮或波形上都行。 |
| ← → | 后退或前进 5 秒。 |
| Home / End | 到开头或结尾。 |
| Escape | 拖动时：回到原来的位置接着放。 |

## 减少动画时

已播的部分照样变长，竖条不起伏，按钮直接换图标。

## 测过什么

在 Chromium 和 WebKit 里自动测过：只用键盘走完主流程、焦点去向、axe 明暗两套、减少动画、320 像素宽。没测：用真的读屏软件听、真手机上的触摸、真手机的屏幕键盘。

## 用到的上游组件

- shadcn/ui `button`

## 更新记录

- 0.3.0, 2026-12-28: 第一版。

## 源码

```tsx
"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Arc, Roll, still } from "@/lib/holdfast-ui/animate"
import { useLabels } from "@/lib/holdfast-ui/labels"
import { touch } from "@/lib/holdfast-ui/motion"
import { clamp, scaleOf, useDrag } from "@/lib/holdfast-ui/use-drag"

export const wavePlayerLabels = {
  en: { play: "Play", pause: "Pause", position: "Position", at: (now: string, all: string) => `${now} of ${all}`, speed: (rate: number) => `Speed ${rate}×`, failed: "Could not be loaded.", retry: "Load again" },
  zh: { play: "播放", pause: "暂停", position: "播放位置", at: (now: string, all: string) => `${now}，共 ${all}`, speed: (rate: number) => `${rate} 倍速`, failed: "这段录音没有加载出来。", retry: "重新加载" },
}

export interface WavePlayerProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What is played. The name of the player for screen readers. */
  label: string
  /** The address of the recording. */
  src?: string
  /** The loudness from start to end, each between 0 and 1. Left out, it is worked out from `src`. */
  peaks?: number[]
  /** The length in seconds, when it is known before the recording is loaded. */
  duration?: number
  /** With `position` there is no sound: the player only shows where another one is. */
  position?: number
  playing?: boolean
  onPlayingChange?: (playing: boolean) => void
  /** In seconds. About four times a second while it plays, and after every jump. */
  onPositionChange?: (seconds: number) => void
  /** The speeds the button goes through. With only one there is no button. */
  rates?: number[]
  labels?: Partial<(typeof wavePlayerLabels)["en"]>
}

/** Reads a recording and measures how loud it is, in `count` places. Do it once, when it is uploaded, and store the result. */
export async function peaksOf(source: string | Blob | ArrayBuffer, count = 160) {
  return (await listen(source, count)).peaks
}
async function listen(source: string | Blob | ArrayBuffer, count: number, signal?: AbortSignal) {
  const bytes = source instanceof ArrayBuffer ? source : await (typeof source === "string" ? await fetch(source, { signal }) : source).arrayBuffer()
  // An offline context decodes without asking for the right to make a sound.
  const sound = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(bytes), wave = sound.getChannelData(0)
  const loud = Array.from({ length: count }, (_, i) => {
    let top = 0
    for (let k = Math.floor((i / count) * wave.length); k < ((i + 1) / count) * wave.length; k++) top = Math.max(top, Math.abs(wave[k] ?? 0))
    return top
  })
  const most = Math.max(...loud, 1e-6)
  return { peaks: loud.map((n) => Math.round((n / most) * 100) / 100), duration: sound.duration }
}

/** As many peaks as there is room for bars. The loudest and the average of those that fall together, or a long recording is one solid block. */
function fit(peaks: number[], count: number) {
  return Array.from({ length: count }, (_, i) => {
    const from = Math.floor((i / count) * peaks.length), some = peaks.slice(from, Math.max(Math.ceil(((i + 1) / count) * peaks.length), from + 1))
    return clamp((Math.max(0, ...some) + some.reduce((sum, n) => sum + n, 0) / Math.max(some.length, 1)) / 2, 0, 1) ** 1.2
  })
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`

/** Between the triangle (0) and the two bars (1). The triangle is cut in half, and each half becomes a bar. */
const face = (k: number) => {
  const at = (play: number, pause: number) => (play + (pause - play) * k).toFixed(2)
  return `M${at(8, 7)} ${at(5.5, 5)}L${at(13, 10)} ${at(8.75, 5)}V${at(15.25, 19)}L${at(8, 7)} ${at(18.5, 19)}ZM${at(13, 14)} ${at(8.75, 5)}L${at(18, 17)} ${at(12, 5)}V${at(12, 19)}L${at(13, 14)} ${at(15.25, 19)}Z`
}

const BAR = 3, STEP = 5, TALL = 40
/** At rest the loudest bar is this much of the height. The rest is room to rise. */
const REST = 0.68

export function WavePlayer({ label, src, peaks, duration, position, playing: shownPlaying, onPlayingChange, onPositionChange, rates = [1, 1.5, 2], labels, className, ...props }: WavePlayerProps) {
  const t = useLabels(wavePlayerLabels, labels)
  const silent = position !== undefined
  const [heard, setHeard] = React.useState<{ src?: string; peaks?: number[]; duration?: number }>({})
  const [length, setLength] = React.useState(0)
  const [sounding, setSounding] = React.useState(false)
  const [waiting, setWaiting] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [second, setSecond] = React.useState(Math.floor(position ?? 0))
  const [rate, setRate] = React.useState(rates[0] ?? 1)
  const [byHand, setByHand] = React.useState(false)
  const playing = silent ? !!shownPlaying : sounding
  const known = heard.src === src ? heard : undefined
  const loud = peaks ?? known?.peaks
  const total = duration ?? (length || known?.duration || 0)

  const clip = React.useId()
  const audio = React.useRef<HTMLAudioElement>(null)
  const wave = React.useRef<HTMLDivElement>(null)
  const range = React.useRef<HTMLInputElement>(null)
  const icon = React.useRef<SVGPathElement>(null)
  const hint = React.useRef<HTMLSpanElement>(null)
  const [firstFace] = React.useState(() => face(playing ? 1 : 0))
  /** What is on the screen right now. It changes on every frame, so React does not know about it. */
  const live = React.useRef({ total, playing, loud, bars: [] as number[], rise: [] as number[], width: 0, time: position ?? 0, slip: 0, held: undefined as number | undefined, want: undefined as number | undefined, resume: false, given: position ?? 0, back: 0, mouse: undefined as number | undefined, mouseAt: 0, near: 0, beat: 0, face: playing ? 1 : 0, last: 0, frame: 0 })

  const draw = React.useCallback((now: number) => {
    const s = live.current, area = wave.current
    if (!area || !s.bars.length) return
    const seconds = clamp((s.held ?? s.time) + s.slip, 0, s.total || 0), head = s.total ? (seconds / s.total) * s.width : 0
    // How loud it is at this very moment, so that the bars around the head move with the voice.
    const level = s.bars[Math.floor(head / STEP)] ?? 0
    let d = ""
    s.bars.forEach((bar, i) => {
      const x = i * STEP + BAR / 2
      const lift = Math.exp(-(((x - s.mouseAt) / 26) ** 2)) * s.near
      const swell = Math.exp(-(((x - head) / 12) ** 2)) * s.beat * (0.25 + level * 0.75)
      const tall = clamp(bar * REST + (1 - REST) * lift + swell * (0.14 + 0.16 * Math.sin(now / 75 + i * 1.9)), 0, 1) * (s.rise[i] ?? 1)
      const half = (tall * (TALL - BAR)) / 2
      d += `M${x} ${(TALL / 2 - half).toFixed(2)}v${(half * 2 + 0.01).toFixed(2)}`
    })
    for (const path of area.querySelectorAll("path")) path.setAttribute("d", d)
    area.querySelector("rect")!.setAttribute("width", head.toFixed(2))
    icon.current?.setAttribute("d", face(s.face))
    const tip = hint.current!, pointed = s.held !== undefined ? head : s.mouse
    tip.style.opacity = pointed === undefined || !s.total ? "0" : "1"
    if (pointed !== undefined) {
      tip.style.translate = `${pointed.toFixed(1)}px 0`
      const text = tip.firstElementChild as HTMLElement, half = text.offsetWidth / 2
      text.textContent = clock((pointed / s.width) * s.total)
      text.style.translate = `${clamp(pointed, half - 4, s.width - half + 4) - pointed - half}px 0`
    }
  }, [])

  /** Runs only while it plays, or while something still moves. */
  const wake = React.useCallback(() => {
    const s = live.current
    const tick = (now: number) => {
      const dt = clamp(now - s.last, 1, 50), calm = still()
      s.last = now
      const ease = (from: number, to: number, ms: number) => (calm || Math.abs(to - from) < 0.004 ? to : to + (from - to) * Math.exp(-dt / ms))
      if (audio.current && s.playing && s.held === undefined && !audio.current.seeking && s.want === undefined) s.time = audio.current.currentTime
      if (s.mouse !== undefined) s.mouseAt = s.near < 0.05 ? s.mouse : ease(s.mouseAt, s.mouse, 45)
      s.near = calm ? 0 : ease(s.near, s.mouse === undefined ? 0 : 1, 70)
      s.beat = calm ? 0 : ease(s.beat, s.playing && s.held === undefined ? 1 : 0, 110)
      s.slip = ease(s.slip, 0, 70)
      s.face = ease(s.face, s.playing ? 1 : 0, 48)
      let rising = false
      s.rise.forEach((rise, i) => {
        // The bars that have just been worked out stand up one after the other.
        if (rise < 1) { s.rise[i] = calm ? 1 : Math.min(1, rise + (dt / 260) * (i ? clamp(s.rise[i - 1]! * 9, 0, 1) : 1)); rising = true }
      })
      draw(now)
      setSecond(Math.floor(clamp(s.held ?? s.time, 0, s.total || Infinity) + 0.001))
      const busy = s.playing || rising || s.slip || (s.mouse === undefined ? s.near : s.near < 1 || s.mouseAt !== s.mouse) || s.beat || s.face !== (s.playing ? 1 : 0)
      s.frame = busy ? requestAnimationFrame(tick) : 0
    }
    if (s.frame) return
    s.last = performance.now()
    s.frame = requestAnimationFrame(tick)
  }, [draw])

  React.useLayoutEffect(() => {
    const s = live.current, element = wave.current!
    const measure = () => {
      const width = element.clientWidth, count = Math.max(1, Math.floor((width + STEP - BAR) / STEP))
      // Until it is known, a quiet line. It is not the recording, and does not pretend to be.
      const bars = loud ? fit(loud, count) : Array.from({ length: count }, () => 0)
      const arrived = loud && !s.loud && !peaks
      Object.assign(s, { width: count * STEP - (STEP - BAR), bars, loud, rise: arrived && !still() ? bars.map(() => 0) : s.rise.length === count ? s.rise : [] })
      draw(performance.now())
      if (arrived) wake()
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(element)
    return () => watch.disconnect()
  }, [loud, peaks, draw, wake])
  React.useLayoutEffect(() => {
    const s = live.current
    if (silent) s.time = s.given = position
    Object.assign(s, { total, playing })
    wake()
  }, [total, playing, silent, position, wake])
  React.useLayoutEffect(() => { const s = live.current; return () => { cancelAnimationFrame(s.frame); clearTimeout(s.back); s.frame = 0 } }, [])

  React.useEffect(() => {
    if (silent || peaks || !src) return
    const gone = new AbortController()
    listen(src, 240, gone.signal).then((found) => { if (!gone.signal.aborted) setHeard({ src, ...found }) }, () => { /* It can still be played, along the quiet line. */ })
    return () => gone.abort()
  }, [silent, peaks, src])
  React.useEffect(() => {
    if (audio.current) audio.current.defaultPlaybackRate = audio.current.playbackRate = rate
  }, [rate, src, silent])
  React.useEffect(() => {
    // Taking the address away does not stop the sound. Loading nothing does.
    if (!src && audio.current?.currentSrc) audio.current.load()
  }, [src])
  React.useEffect(() => {
    // One voice at a time, whoever else starts on this page. A muted film in the background does not count.
    const other = (event: Event) => { if (event.target !== audio.current && !(event.target as HTMLMediaElement).muted) audio.current?.pause() }
    document.addEventListener("play", other, true)
    return () => document.removeEventListener("play", other, true)
  }, [])

  const told = React.useRef(false), tellLast = React.useRef(onPlayingChange)
  React.useEffect(() => { tellLast.current = onPlayingChange })
  React.useEffect(() => () => { if (told.current) { told.current = false; tellLast.current?.(false) } }, [])
  /** Whether it can be heard, said once each time. A sound can also end without a pause: with another recording, or one that breaks off. */
  const report = (on: boolean) => {
    if (told.current === on) return
    told.current = on
    setSounding(on)
    onPlayingChange?.(on)
  }
  const toggle = () => {
    if (silent) return onPlayingChange?.(!playing)
    const player = audio.current
    if (!player || !src) return
    if (!player.paused) return player.pause()
    player.play().catch((error: Error) => { if (error.name !== "AbortError") setFailed(true) })
  }
  const seek = (to: number) => {
    const s = live.current, next = clamp(to, 0, s.total)
    s.slip += (s.held ?? s.time) - next
    s.time = next
    if (silent) {
      onPositionChange?.(next)
      // Whoever has the sound may need a moment to jump. Where it does not, this one goes back.
      clearTimeout(s.back)
      s.back = window.setTimeout(() => {
        s.slip += s.time - s.given
        s.time = s.given
        wake()
      }, 300)
    }
    // One jump after the other. Several at once, with a held arrow key, leave Chromium stuck in the middle of one.
    else if (audio.current?.seeking) s.want = next
    else if (audio.current) audio.current.currentTime = next
    wake()
  }
  const place = (x: number) => clamp((x - wave.current!.getBoundingClientRect().left) / scaleOf(wave.current!), 0, live.current.width)
  const hold = ({ x }: { x: number }) => {
    const s = live.current, at = place(x)
    Object.assign(s, { held: s.width ? (at / s.width) * s.total : 0, mouse: at, slip: 0 })
    wake()
  }
  const drag = useDrag({
    disabled: failed || !total,
    onStart: (at, event) => {
      event.preventDefault()
      range.current?.focus({ preventScroll: true })
      setByHand(true)
      // Quiet while looking for the place, and on again from there.
      live.current.resume = !!audio.current && !audio.current.paused
      hold(at)
      if (live.current.resume) audio.current!.pause()
    },
    onMove: hold,
    onEnd: (_, cancelled) => {
      const s = live.current, to = cancelled ? s.time : s.held!
      if (cancelled) s.slip = s.held! - s.time
      else s.time = to
      Object.assign(s, { held: undefined, mouse: undefined })
      if (!cancelled) seek(to)
      if (s.resume) audio.current?.play().catch(() => { if (audio.current?.paused) report(false) })
      s.resume = false
      wake()
    },
  })
  const point = (event: React.PointerEvent) => {
    if (event.pointerType === "touch" || live.current.held !== undefined) return
    live.current.mouse = event.type === "pointerleave" || failed ? undefined : place(event.clientX)
    wake()
  }

  const Icon = failed ? <RotateCcwIcon aria-hidden /> : waiting ? <Arc /> : (
    <svg viewBox="0 0 24 24" aria-hidden className="fill-current stroke-current" strokeWidth={2} strokeLinejoin="round"><path ref={icon} d={firstFace} /></svg>
  )
  return (
    <div data-slot="wave-player" data-playing={playing || undefined} role="group" aria-label={label} {...props} className={cn("@container flex w-full min-w-0 items-center rounded-xl bg-secondary p-1 text-sm ring-1 ring-foreground/6 ring-inset", className)}>
      {!silent && (
        <audio
          ref={audio}
          src={src}
          preload="metadata"
          onPlay={() => report(true)}
          onPause={() => { if (!live.current.resume) report(false) }}
          // Another recording, or the same one once more: from the start, in silence, and without the error of the last one.
          onEmptied={() => {
            Object.assign(live.current, { time: 0, slip: 0, want: undefined, resume: false })
            report(false)
            setWaiting(false)
            setFailed(false)
            setLength(0)
            wake()
          }}
          onWaiting={() => setWaiting(true)}
          onPlaying={() => setWaiting(false)}
          onCanPlay={() => { setWaiting(false); setFailed(false) }}
          onError={() => { setFailed(true); setWaiting(false); report(false) }}
          // A recording made in a browser says it is endless, until it has been decoded.
          onDurationChange={(event) => { const { duration: n } = event.currentTarget; setLength(Number.isFinite(n) ? n : 0) }}
          onSeeked={(event) => {
            const { want } = live.current
            live.current.want = undefined
            if (want !== undefined) event.currentTarget.currentTime = want
          }}
          onTimeUpdate={(event) => onPositionChange?.(event.currentTarget.currentTime)}
          onEnded={() => seek(0)}
        />
      )}
      <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg bg-card p-1 pe-3 shadow-sm ring-1 ring-foreground/6 dark:bg-foreground/8 dark:ring-foreground/8">
        <Button
          size="icon-lg"
          className={cn("size-10 rounded-md [&_svg]:size-4.5", touch)}
          aria-label={failed ? t.retry : playing ? t.pause : t.play}
          onClick={() => {
            if (!failed) return toggle()
            setFailed(false)
            audio.current?.load()
          }}
        >
          {Icon}
        </Button>
        <div
          ref={wave}
          data-slot="wave"
          {...drag}
          onPointerMove={point}
          onPointerLeave={point}
          className={cn("relative h-10 min-w-0 flex-1 touch-pan-y rounded-sm select-none", failed ? "pointer-events-none" : "cursor-pointer", !byHand && "has-[[type=range]:focus-visible]:ring-3 has-[[type=range]:focus-visible]:ring-ring/50 has-[[type=range]:focus-visible]:ring-offset-2 has-[[type=range]:focus-visible]:ring-offset-card")}
        >
          <svg aria-hidden className={cn("absolute inset-0 size-full overflow-visible transition-opacity duration-200 motion-reduce:transition-none", failed && "opacity-0")} fill="none" strokeWidth={BAR} strokeLinecap="round">
            <clipPath id={clip}><rect y={-4} height={TALL + 8} width={0} /></clipPath>
            <path className="stroke-foreground/25" />
            <path className="stroke-foreground" clipPath={`url(#${clip})`} />
          </svg>
          {/* The moment under the hand. */}
          <span ref={hint} aria-hidden dir="ltr" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-px bg-foreground/30 transition-opacity duration-150 motion-reduce:transition-none" style={{ opacity: 0 }}>
            <span className="absolute bottom-full mb-1.5 rounded-md bg-foreground px-1.5 py-0.5 text-xs font-medium text-background tabular-nums shadow-sm" />
          </span>
          {failed && <span role="alert" className="absolute inset-0 flex items-center text-muted-foreground"><span className="truncate">{t.failed}</span></span>}
          <input
            ref={range}
            type="range"
            // Time runs from left to right, also on a page that does not.
            dir="ltr"
            // Safari leaves a slider out of the Tab order unless it is told not to.
            tabIndex={0}
            className="sr-only"
            aria-label={t.position}
            aria-valuetext={t.at(clock(second), clock(total))}
            {...{ min: 0, max: total || 1, step: "any", value: Math.min(second, total || 1), disabled: failed || !total }}
            onChange={(event) => seek(event.target.valueAsNumber)}
            onKeyDown={(event) => {
              setByHand(false)
              const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[event.key]
              if (event.key !== " " && !by) return
              event.preventDefault()
              if (by) seek(live.current.time + by)
              else if (!event.repeat) toggle()
            }}
            onBlur={() => setByHand(false)}
          />
        </div>
        {!failed && (
          <span aria-hidden dir="ltr" className="shrink-0 text-right text-xs tabular-nums" style={{ minWidth: `${clock(total).length}ch` }}>
            {/* With little room there is one number: how long it is, and once it has begun, how far it is. */}
            <span className="@sm:hidden">{clock(playing || second ? second : total)}</span>
            <span className="@max-sm:hidden"><span className="inline-block" style={{ minWidth: `${clock(total).length}ch` }}>{clock(second)}</span><span className="text-muted-foreground"> / {clock(total)}</span></span>
          </span>
        )}
      </div>
      {rates.length > 1 && (
        <Button variant="ghost" dir="ltr" className={cn("w-12 px-0 text-xs text-muted-foreground tabular-nums hover:bg-foreground/6 hover:text-foreground dark:hover:bg-foreground/8", touch)} aria-label={t.speed(rate)} onClick={() => setRate(rates[(rates.indexOf(rate) + 1) % rates.length]!)}>
          <Roll text={`${rate}×`} />
        </Button>
      )}
    </div>
  )
}
```
