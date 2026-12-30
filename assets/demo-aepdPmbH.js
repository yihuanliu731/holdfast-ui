const n=`import * as React from "react"

import { Button } from "@/registry/base-nova/ui/button"
import { WavePlayer } from "@/registry/base-nova/components/holdfast-ui/wave-player"
import { useLocale } from "@/registry/base-nova/lib/holdfast-ui/labels"

/** The demo's own words, in the language of the page. */
function useT() {
  const zh = useLocale() === "zh"
  return (en: string, cn: string) => (zh ? cn : en)
}

/**
 * Somebody humming a sentence, made up by this file so that there is no recording to download.
 * Syllables with a pause now and then: how loud it is at a given second, always the same for the same seed.
 */
function murmur(seed: number, seconds: number) {
  const roll = (n: number) => { const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x) }
  const parts: { at: number; long: number; loud: number; pitch: number; vowel: number }[] = []
  for (let at = 0.25, i = 0; at < seconds - 0.5; i++) {
    const long = 0.11 + roll(i) * 0.17
    parts.push({ at, long, loud: 0.35 + roll(i + 0.3) * 0.65, pitch: 105 + roll(i + 0.6) * 55, vowel: roll(i + 0.8) })
    at += long + (roll(i + 0.5) > 0.86 ? 0.45 + roll(i + 0.1) * 0.5 : 0.02 + roll(i + 0.2) * 0.05)
  }
  const shape = (p: (typeof parts)[0], s: number) => { const k = (s - p.at) / p.long; return k > 0 && k < 1 ? p.loud * Math.sin(Math.PI * k ** 0.7) : 0 }
  return {
    seconds,
    peaks: Array.from({ length: Math.round(seconds * 9) }, (_, i) => Math.round(Math.max(0.03, ...[0.2, 0.5, 0.8].map((o) => Math.max(0, ...parts.map((p) => shape(p, (i + o) / 9))))) * 100) / 100),
    /** A WAV file. \`gain\` keeps the tests from being heard. */
    sound(gain = 0.35) {
      const hz = 11025, count = Math.floor(seconds * hz), data = new DataView(new ArrayBuffer(44 + count * 2))
      const word = (at: number, text: string) => [...text].forEach((c, i) => data.setUint8(at + i, c.charCodeAt(0)))
      word(0, "RIFF"); data.setUint32(4, 36 + count * 2, true); word(8, "WAVEfmt "); data.setUint32(16, 16, true)
      data.setUint16(20, 1, true); data.setUint16(22, 1, true); data.setUint32(24, hz, true); data.setUint32(28, hz * 2, true); data.setUint16(32, 2, true); data.setUint16(34, 16, true)
      word(36, "data"); data.setUint32(40, count * 2, true)
      for (const p of parts) for (let i = Math.floor(p.at * hz); i < Math.min(count, (p.at + p.long) * hz); i++) {
        const s = i / hz, f = p.pitch * (1 - 0.12 * ((s - p.at) / p.long))
        let v = 0
        for (let h = 1; h < 14; h++) v += (Math.exp(-(((h * f - 480 - p.vowel * 300) / 220) ** 2)) + 0.5 * Math.exp(-(((h * f - 1300 + p.vowel * 500) / 300) ** 2)) + 0.25 / h) * Math.sin(2 * Math.PI * h * f * s)
        data.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v * shape(p, s) * gain)) * 32000, true)
      }
      return new Blob([data], { type: "audio/wav" })
    },
  }
}
export const notes = { pilot: murmur(4, 23), harbour: murmur(9, 41), short: murmur(2, 6) }

/** The recording as an address. It is only made once the page is there. */
function useSound(note: { sound: (gain?: number) => Blob }, gain?: number) {
  const [src, setSrc] = React.useState<string>()
  React.useEffect(() => {
    const url = URL.createObjectURL(note.sound(gain))
    const later = setTimeout(() => setSrc(url))
    return () => { clearTimeout(later); URL.revokeObjectURL(url) }
  }, [note, gain])
  return src
}

function Note({ from, at, note, speeds = true }: { from: string; at: string; note: (typeof notes)["pilot"]; speeds?: boolean }) {
  const t = useT()
  return (
    <div className="flex w-full flex-col gap-1.5">
      <p className="flex items-baseline justify-between gap-3 px-1 text-sm"><span className="font-medium">{from}</span><span className="text-xs text-muted-foreground tabular-nums">{at}</span></p>
      <WavePlayer label={t(\`Voice message from \${from}\`, \`\${from}的语音\`)} src={useSound(note)} peaks={note.peaks} duration={note.seconds} rates={speeds ? undefined : [1]} />
    </div>
  )
}

/** The live example on the component page. Knob values arrive as props. */
export function Playground({ speeds = true }: { speeds?: boolean }) {
  const t = useT()
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Note from={t("Pilot boat", "引航船")} at="06:42" note={notes.pilot} speeds={speeds} />
      <Note from={t("Harbour office", "港务办公室")} at="06:51" note={notes.harbour} speeds={speeds} />
    </div>
  )
}

function Worst() {
  const t = useT()
  const long = useSound(notes.pilot)
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <WavePlayer label={t("The recording of the whole meeting, with everybody who came and everything they said", "整场会议的录音，所有到场的人和他们说的每一句话")} src={long} peaks={Array.from({ length: 4000 }, (_, i) => Math.abs(Math.sin(i / 90) * Math.cos(i / 7)))} duration={35999} rates={[0.75, 1, 1.25]} />
      <WavePlayer label={t("Nothing but silence", "全程没有声音")} peaks={[0]} duration={3} />
      <WavePlayer className="max-w-56" label={t("In a narrow place", "放在很窄的地方")} position={9} playing={false} peaks={notes.pilot.peaks} duration={23} />
      <WavePlayer label={t("Gone from the server", "服务器上已经没有了")} src="data:audio/wav;base64,AAAA" peaks={notes.short.peaks} />
    </div>
  )
}

/** Quiet enough not to be heard while the tests run. */
function Two() {
  const [log, setLog] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <WavePlayer label="First" src={useSound(notes.pilot, 0.002)} peaks={notes.pilot.peaks} onPlayingChange={(on) => setLog((l) => [...l, on ? "on" : "off"])} />
      <WavePlayer label="Second" src={useSound(notes.short, 0.002)} />
      <output data-testid="log">{log.join(",")}</output>
    </div>
  )
}

function Shown() {
  const [at, setAt] = React.useState(6)
  const [on, setOn] = React.useState(false)
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <WavePlayer label="Shown" position={at} playing={on} onPlayingChange={setOn} onPositionChange={setAt} peaks={notes.pilot.peaks} duration={23} />
      <output data-testid="at">{at.toFixed(1)}</output>
    </div>
  )
}

/** One player for a list of recordings, the way an inbox uses it. */
function Swap() {
  const [which, setWhich] = React.useState("first")
  const [log, setLog] = React.useState<string[]>([])
  const first = useSound(notes.pilot, 0.002), second = useSound(notes.harbour, 0.002)
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <WavePlayer label="Inbox" src={which === "first" ? first : which === "second" ? second : which === "gone" ? "data:audio/wav;base64,AAAA" : undefined} peaks={notes.pilot.peaks} onPlayingChange={(on) => setLog((l) => [...l, on ? "on" : "off"])} />
      <div className="flex gap-2">
        {["first", "second", "gone", "none"].map((name) => <Button key={name} size="sm" variant="outline" className="pointer-coarse:min-h-11" onClick={() => setWhich(name)}>{name}</Button>)}
      </div>
      <output data-testid="log">{log.join(",")}</output>
    </div>
  )
}

/** Fixed scenes for the tests and for the normal / worst / empty switch. */
export const demos: Record<string, () => React.ReactNode> = {
  normal: () => <Playground />,
  worst: () => <Worst />,
  two: () => <Two />,
  shown: () => <Shown />,
  /** Another player that cannot jump: it stays where it is. */
  stuck: () => <WavePlayer className="max-w-md" label="Stuck" position={6} playing={false} peaks={notes.pilot.peaks} duration={23} />,
  swap: () => <Swap />,
  rtl: () => <div dir="rtl" className="w-full"><Shown /></div>,
}
`;export{n as default};
