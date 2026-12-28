import * as React from "react"
import { WavePlayer } from "@/registry/base-nova/components/holdfast-ui/wave-player"
import { notes } from "../../../../registry/wave-player/demo"
import { useT } from "../../lib/i18n"
import { Scene } from "../scene"

export const blurb: [string, string] = ["The bars rise to meet you", "竖条迎着鼠标抬高"]

/** Moves on like a player would, and never makes a sound. */
function Silent({ name, label, note, start = 0, on, setOn }: { name: string; label: string; note: (typeof notes)["pilot"]; start?: number; on: boolean; setOn: (on: boolean) => void }) {
  const [at, setAt] = React.useState(start)
  React.useEffect(() => {
    if (!on) return
    let last = performance.now(), frame = requestAnimationFrame(function step(now) {
      setAt((s) => Math.min(note.seconds, s + (now - last) / 1000))
      last = now
      frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [on, note])
  return (
    <div data-name={name} className="flex w-full flex-col gap-2">
      <span className="px-1 text-xs text-muted-foreground">{label}</span>
      <WavePlayer label={label} position={at} playing={on} onPlayingChange={setOn} onPositionChange={setAt} rates={[1]} peaks={note.peaks} duration={note.seconds} />
    </div>
  )
}

export default function WavePlayerScene() {
  const t = useT()
  const [on, setOn] = React.useState("")
  const box = React.useRef<HTMLDivElement>(null)
  /** The stage does not tell a component when the pointer has gone. */
  const leave = () => box.current?.querySelectorAll("[data-slot=wave]").forEach((wave) => wave.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: document.body })))
  return (
    <Scene className="size-full" play={async (s) => {
      leave()
      await s.hover("[data-name=a] [data-slot=wave]", { x: -90 }, 1000)
      await s.hover("[data-name=a] [data-slot=wave]", { x: 40 }, 700)
      leave()
      await s.press("[data-name=a] button")
      await s.wait(2200)
      await s.drag("[data-name=a] [data-slot=wave]", { x: 50 }, 800, 200)
      leave()
      await s.wait(2200)
      // Starting the other one stops this one.
      await s.press("[data-name=b] button")
      await s.wait(2400)
      await s.press("[data-name=b] button")
      await s.wait(500)
    }}>
      <div ref={box} className="flex size-full flex-col items-center justify-center gap-6 px-6">
      <Silent name="a" label={t("Pilot boat, 06:42", "引航船，06:42")} note={notes.pilot} on={on === "a"} setOn={(yes) => setOn(yes ? "a" : "")} />
      <Silent name="b" label={t("Harbour office, 06:51", "港务办公室，06:51")} note={notes.harbour} start={12} on={on === "b"} setOn={(yes) => setOn(yes ? "b" : "")} />
      </div>
    </Scene>
  )
}
