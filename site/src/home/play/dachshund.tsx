// The slider is a dachshund. What is filled in is the dog, and its head is the grip.
import * as React from "react"
import { FineSlider } from "@/registry/base-nova/components/holdfast-ui/fine-slider"
import { useDrag } from "@/registry/base-nova/lib/holdfast-ui/use-drag"
import { useT } from "../../lib/i18n"
import { useDark } from "../../lib/theme"
import { Boot, Char, Eye, Layer, Limb, Mouth } from "./parts"
import { say } from "./world"

const BOX = { w: 760, h: 260, ox: 40, oy: 230 }
/** How far the head goes. The bar is 400 wide, and its grip takes 18 of it. */
const WAY = 382, BASE = 149, GRIP = 9
/** The hand that is passed on to the slider. */
const HAND = 7001
const Leg = ({ x }: { x: number }) => <><Limb d={`M${x} -56V-20`} w={34} c="var(--or2)" /><Boot x={x} y={0} w={34} l={46} h={28} c="var(--or2)" /></>

export function Dachshund({ start = 40, nap }: { start?: number; /** For the sheet. */ nap?: boolean }) {
  const t = useT(), dark = useDark(), asleep = nap ?? dark
  const [size, setSize] = React.useState(start)
  const [rush, setRush] = React.useState(false)
  const before = React.useRef(start), calmDown = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(calmDown.current), [])
  const change = (next: number) => {
    setSize(next)
    if (Math.abs(next - before.current) > 1) { setRush(true); clearTimeout(calmDown.current); calmDown.current = setTimeout(() => setRush(false), 420) }
    before.current = next
  }
  const root = React.useRef<HTMLDivElement>(null), took = React.useRef(0), at = React.useRef(size)
  React.useLayoutEffect(() => { at.current = size })
  const bar = () => root.current!.querySelector<HTMLElement>("[data-slot=fine-slider]")!
  /** The slider takes hold where its grip is. So it is told that the hand is there, wherever on the dog it is, and how far it has gone since. */
  const pass = (type: string, x: number, y: number) => (type === "pointerdown" ? bar() : window).dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: HAND, isPrimary: true, clientX: x, clientY: y }))
  const drag = useDrag({
    threshold: 3,
    onStart: ({ y }) => {
      const box = bar().getBoundingClientRect()
      took.current = box.left + ((GRIP + (at.current / 100) * WAY) * box.width) / bar().offsetWidth
      pass("pointerdown", took.current, y)
    },
    onMove: ({ dx, y }) => pass("pointermove", took.current + dx, y),
    onEnd: ({ dx, y }, cancelled) => pass(cancelled ? "pointercancel" : "pointerup", took.current + dx, y),
  })
  const move = { transform: `translateX(${(size / 100) * WAY}px)` }, long = size > 78, wild = rush || long
  return (
    <Char name="dog" ref={root} {...BOX}
      onPointerDownCapture={(event) => { if (event.pointerId === HAND) return; root.current!.dataset.hand = ""; event.stopPropagation(); drag.onPointerDown(event) }}
      onKeyDownCapture={() => { delete root.current!.dataset.hand }}
      // A press that goes nowhere is for typing a number, and only that.
      onMouseDownCapture={(event) => event.preventDefault()}
      onClickCapture={(event) => { event.preventDefault(); root.current!.querySelector<HTMLElement>(size > 30 ? "label input" : "[type=range]")!.focus({ preventScroll: true }) }}
      data-rush={wild ? "" : undefined} data-short={size < 26 ? "" : undefined} data-asleep={asleep ? "" : undefined}>
      <span aria-hidden className="under" style={{ left: BOX.ox + 10, top: BOX.oy - 9, width: BASE + (size / 100) * WAY + 20 }} />
      <Layer {...BOX}>
        <Leg x={78} /><g className="go" style={move}><Leg x={BASE - 22} /></g>
        <Limb className="tail" d="M30 -110C-14 -116 -36 -140 -30 -178" w={22} c="var(--or2)" />
        <rect x="0" y="-134" width="140" height="92" rx="46" fill="var(--or)" />
      </Layer>
      <div className="bar" style={{ left: BOX.ox + 160, top: BOX.oy - 137 }}>
        <FineSlider label={t("Pull", "拖我")} unit=" cm" value={size} onValueChange={change}
          onValueCommitted={(n) => { if (n >= 97) say("dog", t("Stop, I'll snap.", "再拉就断了。")); else if (n <= 4) say("dog", t("Now I'm a corgi.", "我现在是柯基。")) }} />
      </div>
      <Layer {...BOX} className="over">
        <Leg x={34} />
        <g className="go" style={move}>
          <g transform={`translate(${BASE} 0)`}>
            <g className="step"><Leg x={-66} /></g>
            <g className="nod">
              <path className="tongue" d="M66 -96q4 36 22 34q18 -2 10 -38Z" fill="var(--rd)" />
              <path d="M-84 -108C-84 -200 30 -214 54 -164C112 -160 136 -138 130 -112C122 -76 50 -68 -4 -62C-50 -58 -84 -76 -84 -108Z" fill="var(--or)" />
              <Eye x={-2} y={-188} r={28} ring="var(--or)" lid="var(--or2)" dot={0.6} look={long ? [-0.7, 0.5] : [0.75, -0.6]} shut={asleep && !rush} />
              <Eye x={56} y={-184} r={28} ring="var(--or)" lid="var(--or2)" dot={0.6} look={long ? [-0.7, 0.5] : [0.75, -0.6]} shut={asleep && !rush} />
              <g className="nose"><ellipse cx="124" cy="-142" rx="17" ry="14" fill="var(--nose)" /></g>
              <path d="M50 -108q26 24 58 -4" stroke="var(--jet)" strokeWidth="8" strokeLinecap="round" fill="none" />
              <path className="ear" d="M-40 -184C-92 -192 -112 -120 -90 -78C-76 -54 -46 -66 -38 -100C-32 -126 -26 -172 -40 -184Z" fill="var(--or2)" />
            </g>
          </g>
        </g>
      </Layer>
      {/* Over its back. On a narrow page there is something above it, and it talks to its feet. */}
      <Mouth x={0} y={-232} ox={BOX.ox} oy={BOX.oy} /><Mouth side="below" x={0} y={14} ox={BOX.ox} oy={BOX.oy} />
    </Char>
  )
}
