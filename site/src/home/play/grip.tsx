// Zhua, the one who holds on. One arm keeps your button against its belly and never lets go. The other
// is held out, palm up, for whatever the courier brings: every update is taken, set down and opened, and
// what was new in it stands there in the skin of your button. It is a glutton for boxes and all smiles,
// until somebody comes near the button. Pull it, and the box is dropped and both hands hold on.
import * as React from "react"
import { Button } from "@/registry/base-nova/ui/button"
import { useDrag } from "@/registry/base-nova/lib/holdfast-ui/use-drag"
import { useT } from "../../lib/i18n"
import { useDark } from "../../lib/theme"
import { Carton, Crate, CRATE, FAR, NEW, PILE, put, type Place } from "./cartons"
import { clamp, curve, mix, sole, taper, turned, type Spot } from "./draw"
import { Char, Drop, Eye, Floor, Hand, Layer, Limb, Mouth, Palm, type Gaze } from "./parts"
import { ALL, JUMP, jumpOut, show as showKids, Sprouts, thud } from "./sprouts"
import { attend, busy, calm, deed, onTake, say } from "./world"

const BOX = { w: 1040, h: 640, ox: 470, oy: 615 }
/** How far the body stands above its place in the drawing: legs to see under the arm. */
const RISE = 34
/** With one hand on the button it stands upright. With both it leans away from whoever pulls. */
const UPRIGHT = 1.5, AWAY = -9, MOST = 215
/** Where a box is handed over. */
const OFFER: Place = { x: 424, y: -342, r: 5 }
/** What is dropped lands on the open box. */
const LEDGE = CRATE.y - CRATE.h + 8
type Mood = "calm" | "take" | "guard" | "shock" | "strain" | "smack" | "glare"
/** `turn`: how the hand is turned. `way`: where the wrist points, which is another matter when the palm is up. */
type Reach = readonly [x: number, y: number, turn: number, way: number]

const smooth = (t: number) => { const c = clamp(t); return c * c * (3 - 2 * c) }
const n1 = (v: number) => v.toFixed(1)
const both = (a: Spot, b: Spot, t: number): Spot => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const path = (s: Spot, a: Spot, b: Spot, e: Spot) => `M${n1(s[0])} ${n1(s[1])}C${n1(a[0])} ${n1(a[1])},${n1(b[0])} ${n1(b[1])},${n1(e[0])} ${n1(e[1])}`
/** From the page into the body, which leans. */
const inside = (lean: number, [x, y]: Spot): Spot => { const [a, b] = turned(-lean, x, y + RISE + 40); return [a, b - 40] }

/** From the shoulder round to the button. The further it is pulled, the straighter it gets. */
function arm(s: Spot, c1: Spot, c2: Spot, e: Spot, d: Spot, t: number): [Spot, Spot, Spot, Spot] {
  const on = (u: number): Spot => both(s, e, u)
  return [s, both([c1[0] + d[0] * 0.1, c1[1] + d[1] * 0.1], on(0.34), t), both([c2[0] + d[0] * 0.7, c2[1] + d[1] * 0.7], on(0.7), t), e]
}
/** Where a leg grows, which way its knee goes, where it stands, and how thick it is. From the back to the front. */
const LEGS: [Spot, Spot, number, number][] = [[[-120, -150], [-196, -30], -286, 50], [[120, -150], [186, -30], 262, 50], [[-90, -120], [-116, 0], -190, 54], [[90, -120], [106, 0], 174, 54], [[-26, -110], [-40, 20], -76, 54], [[34, -110], [40, 20], 56, 54]]

/** Everything that bends, worked out from where the button is and what the free hand does. `free`: 1 with one hand out, 0 with both on the button. */
function pose(x: number, y: number, lean: number, squash: number, free: number, [rx, ry, turn, way]: Reach) {
  const d = turned(-lean, x - 14 * free, y), t = clamp(Math.hypot(x, y) / MOST), hx = x * 0.16, hy = y * 0.1 - RISE
  // The arm on the far side goes behind the button, and its hand comes over the top: nothing lies across the words.
  const over = clamp(d[0] / 150), under = clamp(-(d[0] + 14 * free) / 150)
  const w = 56 - 18 * t, size = 1 - 0.12 * t, tight = Math.min(1, t * 1.15), front = clamp(t * 1.7)
  // Holding with one: under the button, all the way round, fingers up over its edge.
  const l: Spot = both([-200 + d[0] + under * 26, -146 + d[1] - under * 58], [-26 + d[0], -66 + d[1]], free)
  const left = arm([mix(-165, -186, t), -250], both([-350, -290], [-338, -276], free), both([-352, -136], [-352, -38], free), l, d, tight)
  // Holding out: under the box, over the head, on to the pile. The elbow goes down first and then up.
  const g: Spot = [188 + d[0] - over * 26, -154 + d[1] - over * 58], s: Spot = [mix(165, 180, t), -250], tight_ = arm(s, [372, -284], [346, -118], g, d, tight)
  const h = inside(lean, [rx, ry]), a = ((way - lean) * Math.PI) / 180, far = 40 + 0.28 * Math.hypot(h[0] - s[0], h[1] - s[1])
  const reach: [Spot, Spot, Spot, Spot] = [s, [s[0] + 58, s[1] + 104], [h[0] - Math.cos(a) * far, h[1] - Math.sin(a) * far], h]
  const right = tight_.map((p, i) => both(p, reach[i]!, free)) as typeof reach
  return {
    legs: LEGS.map(([a, k, to, w]) => taper(curve([a[0] + hx, a[1] + hy], [a[0] + k[0] + hx, a[1] + k[1] + hy], [to + k[0] * 0.1, -84], [to, -24]), w, 38)),
    l: path(...left), r: path(...right), w, wr: mix(w, 50, free),
    fromL: mix(mix(mix(56, 48, free), 0, front), 90, under), fromR: mix(mix(mix(58, 0, front), 90, over), 46, free),
    handL: Hand.at(l[0], l[1], mix(2 + under * 110, -14, free), size), handR: Hand.at(right[3][0], right[3][1], mix(186 - over * 124, turn - lean, free), size),
    lean: `rotate(${lean.toFixed(2)})`, body: `translate(0 -70) scale(${(1 + squash).toFixed(4)} ${(1 - squash).toFixed(4)}) translate(0 70)`,
    turn: `rotate(${lean.toFixed(2)}deg)`, button: `translate(${d[0].toFixed(1)}px, ${d[1].toFixed(1)}px) rotate(${(mix(-3, -9, free) + x * 0.025).toFixed(2)}deg)`,
  }
}
/** The palm under a box, the hand at the side of one, and the hand in the air: there you are. */
const below = (b: Place, s = 1): Reach => [b.x - 8 * s, b.y + (NEW.h / 2 + 7) * s, b.r, -58]
const beside = (b: Place, s = 1): Reach => [b.x - (NEW.w / 2 + 2) * s, b.y - 14 * s, 14, 14]
const TADA: Reach = [318, -176, -34, -34]
const blend = (a: Reach, b: Reach, t: number): Reach => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t)]
const START = pose(0, 0, UPRIGHT, 0, 1, below(OFFER))
/** Never further than `MOST`, however far the hand goes. */
const give = (x: number, y: number): Spot => { const n = Math.hypot(x, y); if (!n) return [0, 0]; const k = (MOST * (1 - 1 / ((n * 0.85) / MOST + 1)) * 1.25) / n, m = Math.min(1, MOST / (n * k)); return [x * k * m, y * k * m] }

const FACES: Record<Mood, Gaze> = {
  calm: { look: [0.95, 0.12], open: 1, dot: 0.6 },
  take: { look: [0.8, 0.8], open: 1, dot: 0.64 },
  guard: { look: [-0.2, 0.9], open: 0.56, low: 0.92, tilt: 17, dot: 0.5 },
  shock: { look: [0.3, 0.7], open: 1, dot: 0.36 },
  strain: { look: [0.8, 0.5], open: 1, dot: 0.32 },
  smack: { look: [0, 0.4], shut: true },
  glare: { look: [0.2, 0.5], open: 0.52, low: 0.92, tilt: 19, dot: 0.52 },
}
const TUFT = [taper(curve([-4, -282], [-34, -334], [18, -372], [42, -336]), 30, 14), taper(curve([10, -282], [16, -314], [52, -326], [78, -302]), 26, 12)]

/** The box between the two of them: held out, passed on, on its way to the floor, opened; dropped, lying there, picked up; and the next one coming. */
type Way = "offer" | "pass" | "lower" | "open" | "come" | "fall" | "lie" | "lift"

export function Grip({ mood: posed, pulled }: { /** For the sheet: a face to hold. */ mood?: Mood; pulled?: Spot }) {
  const t = useT(), asleep = useDark()
  const [felt, setMood] = React.useState<Mood>("calm")
  const mood = posed ?? felt
  const how = React.useId(), root = React.useRef<HTMLDivElement>(null)
  const armL = React.useRef<SVGPathElement>(null), armR = React.useRef<SVGPathElement>(null), overL = React.useRef<SVGPathElement>(null), overR = React.useRef<SVGPathElement>(null)
  const handL = React.useRef<SVGGElement>(null), handR = React.useRef<SVGGElement>(null), leanA = React.useRef<SVGGElement>(null), leanB = React.useRef<SVGGElement>(null), body = React.useRef<SVGGElement>(null)
  const wrap = React.useRef<HTMLDivElement>(null), button = React.useRef<HTMLButtonElement>(null), tuft = React.useRef<SVGGElement>(null), legs = React.useRef<(SVGPathElement | null)[]>([])
  const crate = React.useRef<SVGGElement>(null), carried = React.useRef<SVGGElement>(null), row = React.useRef<HTMLDivElement>(null)
  const now = React.useRef({ x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, held: false, lean: UPRIGHT, vl: 0, squash: 0, vs: 0, free: 1, want: 1, frame: 0, last: 0, home: true, far: 0, times: 0, begged: false, mood: "calm" as Mood })
  /** `out`: how many of the new ones stand there. `done`: tells the courier. */
  const load = React.useRef({ way: "offer" as Way, since: 0, box: OFFER, from: OFFER, s: 1, vx: 0, vy: 0, vr: 0, hand: below(OFFER), hand0: below(OFFER), out: 1, done: undefined as (() => void) | undefined })
  const near = React.useRef({ on: false, said: -1e5 }), soon = React.useRef(new Set<ReturnType<typeof setTimeout>>())
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  const pressed = React.useRef(new Set<string>())

  const feel = (next: Mood) => { if (now.current.mood !== next) { now.current.mood = next; setMood(next) } }
  const draw = (x: number, y: number, lean: number, squash: number, free: number, hand: Reach) => {
    const p = pose(x, y, lean, squash, free, hand)
    for (const [back, front, d, from, w] of [[armL, overL, p.l, p.fromL, p.w], [armR, overR, p.r, p.fromR, p.wr]] as const) {
      for (const path of [back.current!, front.current!]) { path.setAttribute("d", d); path.setAttribute("stroke-width", w.toFixed(1)) }
      front.current!.setAttribute("stroke-dasharray", `${(100 - from).toFixed(1)} 300`)
      front.current!.setAttribute("stroke-dashoffset", (-from).toFixed(1))
    }
    p.legs.forEach((d, i) => legs.current[i]?.setAttribute("d", d))
    handL.current!.setAttribute("transform", p.handL); handR.current!.setAttribute("transform", p.handR)
    leanA.current!.setAttribute("transform", p.lean); leanB.current!.setAttribute("transform", p.lean); body.current!.setAttribute("transform", p.body)
    wrap.current!.style.transform = p.turn; button.current!.style.transform = p.button
    tuft.current!.style.transform = `rotate(${clamp(now.current.vx * -0.016 - now.current.vl * 0.12 - now.current.vs * 6, -30, 30).toFixed(1)}deg)`
  }
  const drawBox = () => {
    const { box, s, way, hand } = load.current
    carried.current!.setAttribute("transform", put(box, s))
    carried.current!.toggleAttribute("data-off", way === "open")
    // Under a box the palm is up.
    handR.current!.toggleAttribute("data-palm", now.current.free > 0.6 && hand[3] < -46)
  }
  const after = (ms: number, then: () => void) => { timers.current.push(setTimeout(then, ms)) }
  const forget = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  /** For what goes on even when somebody pulls. */
  const later = (ms: number, then: () => void) => { const id = setTimeout(() => { soon.current.delete(id); then() }, ms); soon.current.add(id) }
  const go = (way: Way) => { const b = load.current; b.way = way; b.since = performance.now(); b.from = b.box; b.hand0 = b.hand }
  /** The face it has while nothing happens: all smiles, but not next to the button. */
  const rest = (): Mood => (near.current.on ? "guard" : "calm")
  /** Hit in the belly. Then the look, and one word; and then back to work. */
  const smack = (line?: string) => {
    forget(); feel("smack")
    after(200, () => { feel("glare"); if (line) say("grip", line, 1500) })
    after(1500, () => { now.current.want = 1; if (load.current.way === "lie" || load.current.way === "fall") { go("lift"); feel(rest()); deed("lift") } run() })
    after(2100, () => feel(rest()))
  }

  const LINES = () => [t("New size. Still your yellow.", "新尺寸，还是你的黄。"), t("Icon only. Still your yellow.", "带图标的，还是你的黄。"), t("It can load now. Still your yellow.", "会转圈了，还是你的黄。")]
  /** On the floor: the lid flies open, and out comes what is new. */
  const land = () => {
    const b = load.current, i = b.out
    b.out++
    crate.current!.style.transform = ""
    delete crate.current!.dataset.lid; void crate.current!.getBoundingClientRect(); crate.current!.dataset.lid = "open"
    thud(row.current!); jumpOut(row.current!, i)
    b.hand = beside(b.box, FAR); go("open")
    later(JUMP, () => { b.done?.(); b.done = undefined; say("grip", LINES()[i]!, 2300) })
    later(1500, () => { if (now.current.mood === "take") feel(rest()) })
  }
  /** The box, and the hand that goes with it. */
  const carry = (at: number, dt: number) => {
    const b = load.current, age = at - b.since
    if (b.way === "offer") { b.box = OFFER; b.s = 1; b.hand = below(OFFER); if (b.done && now.current.want && now.current.free > 0.95) go("pass") }
    else if (b.way === "pass") {
      const p = smooth(age / 230)
      b.box = { x: OFFER.x - 46 * p, y: OFFER.y + 12 * p, r: OFFER.r - 5 * p }; b.hand = below(b.box)
      if (p === 1) { go("lower"); feel("take") }
    } else if (b.way === "lower") {
      const p = clamp(age / 400), e = smooth(p), flat = smooth((e - 0.62) / 0.38)
      b.s = mix(1, FAR, e)
      b.box = { x: mix(b.from.x, CRATE.x, e) - Math.sin(e * Math.PI) * 22, y: mix(b.from.y, CRATE.y - CRATE.h / 2, e), r: mix(b.from.r, 0, e) - Math.sin(e * Math.PI) * 5 }
      b.hand = blend(below(b.box, b.s), beside(b.box, b.s), smooth((e - 0.2) / 0.5))
      // The one that stood there is only cardboard.
      crate.current!.style.transform = `scale(${1 + 0.16 * flat}, ${1 - 0.92 * flat})`
      if (p === 1) land()
    } else if (b.way === "open") {
      b.hand = blend(b.hand0, TADA, smooth(age / 260))
      if (age > 620 && now.current.want && now.current.free > 0.9) { b.box = { x: 640, y: -300, r: -10 }; b.s = 0.4; go("come") }
    } else if (b.way === "come") {
      const p = clamp(age / 340), e = 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2
      b.box = { x: mix(b.from.x, OFFER.x, e), y: mix(b.from.y, OFFER.y, e), r: mix(b.from.r, OFFER.r, e) }; b.s = mix(0.4, 1, Math.min(1, e))
      const q = smooth(age / 420), k = blend(b.hand0, below(OFFER), q)
      // From below, so that the palm is under it.
      b.hand = [k[0], k[1] + Math.sin(q * Math.PI) * 46, k[2], k[3]]
      if (q === 1) go("offer")
    } else if (b.way === "fall") {
      b.vy += 2600 * dt
      b.box = { x: b.box.x + b.vx * dt, y: b.box.y + b.vy * dt, r: b.box.r + b.vr * dt }
      const a = (b.box.r * Math.PI) / 180, low = ((Math.abs(Math.cos(a)) * NEW.h + Math.abs(Math.sin(a)) * NEW.w) / 2) * b.s, floor = LEDGE - low
      b.s += (1 - b.s) * (1 - Math.exp(-dt * 14))
      if (b.box.y > floor) {
        b.box = { ...b.box, y: floor }
        if (b.vy > 240) { b.vy *= -0.34; b.vx *= 0.6; b.vr *= -0.4 } else go("lie")
      }
    } else if (b.way === "lie") b.box = { ...b.box, y: LEDGE - NEW.h / 2, r: b.box.r + (0 - b.box.r) * (1 - Math.exp(-dt * 16)) }
    else if (b.way === "lift") {
      const p = smooth((age - 300) / 430)
      b.s = 1
      b.box = { x: mix(b.from.x, OFFER.x, p), y: mix(b.from.y, OFFER.y, p), r: mix(0, OFFER.r, p) }
      b.hand = blend(beside(b.box), below(b.box), p)
      if (p === 1) go("offer")
    }
  }
  const onMove = () => { const b = load.current; return b.way !== "offer" && b.way !== "lie" || Boolean(b.done) }
  const watchIt = () => {
    const b = load.current
    if (["offer", "lie", "fall"].includes(b.way) || now.current.held || near.current.on) return
    if (b.way === "open" || b.way === "come") { const kid = row.current!.children[b.out - 1]?.getBoundingClientRect(); if (kid) attend(kid.left + kid.width / 2, kid.top + kid.height / 2); return }
    const r = root.current!.getBoundingClientRect(), k = r.width / BOX.w
    attend(r.left + (BOX.ox + b.box.x) * k, r.top + (BOX.oy + b.box.y) * k)
  }

  const step = (at: number) => {
    const s = now.current, b = load.current, dt = Math.min(0.034, s.last ? (at - s.last) / 1000 : 0.016), n = 4, h = dt / n
    s.last = at
    for (let i = 0; i < n; i++) {
      if (s.held) {
        const k = 1 - Math.exp(-h * 24), nx = s.x + (s.tx - s.x) * k, ny = s.y + (s.ty - s.y) * k
        s.vx = (nx - s.x) / h; s.vy = (ny - s.y) / h; s.x = nx; s.y = ny
      } else {
        s.vx += (-520 * s.x - 19 * s.vx) * h; s.vy += (-520 * s.y - 19 * s.vy) * h
        s.x += s.vx * h; s.y += s.vy * h
        // It lands in the belly.
        if (!s.home && Math.hypot(s.x, s.y) <= 16) {
          s.home = true; s.vs += Math.min(3.4, Math.hypot(s.vx, s.vy) * 0.0014); s.vl += clamp(s.vx * 0.05, -120, 120)
          const lines = [t("Hmph. Mine.", "哼，我的。"), t("Don't even think about it.", "想都别想。"), t("Get your own button.", "自己写一个去。"), t("Next time I bite.", "再拽我可咬人了。")]
          smack(s.far > 60 ? lines[s.times++ % lines.length]! : undefined)
        }
      }
      const far = clamp(Math.hypot(s.x, s.y) / MOST)
      // Both hands are there at once. Going back to the boxes takes its time.
      s.free += (s.want - s.free) * (1 - Math.exp(-h * (s.want ? 9 : 26)))
      s.vl += (170 * (mix(AWAY, UPRIGHT, s.want) + s.x * 0.05 - s.lean) - 13 * s.vl) * h; s.lean += s.vl * h
      s.vs += (300 * ((s.held ? -0.055 : 0) * far - s.squash) - 11 * s.vs) * h; s.squash += s.vs * h
    }
    carry(at, dt); drawBox(); watchIt()
    const far = clamp(Math.hypot(s.x, s.y) / MOST)
    if (s.held) {
      s.far = Math.max(s.far, far * MOST)
      feel(far > 0.45 ? "strain" : "shock")
      if (far > 0.72 && !s.begged) { s.begged = true; say("grip", t("Let go let go let go!", "松手松手松手！"), 1500) }
    }
    // At the end of its strength it shakes.
    const shake = s.held && far > 0.62 ? (far - 0.62) * 9 : 0
    draw(s.x + Math.sin(at / 13) * shake, s.y + Math.cos(at / 17) * shake * 0.6, s.lean + Math.sin(at / 15) * shake * 0.16, s.squash, s.free, b.hand)
    const rest = mix(AWAY, UPRIGHT, s.want), settled = Math.abs(s.free - s.want) < 0.004 && Math.abs(s.vl) < 0.4
    const still = !onMove() && settled && (s.held ? !shake && Math.hypot(s.tx - s.x, s.ty - s.y) < 0.3 : Math.hypot(s.x, s.y, s.vx * 0.05, s.vy * 0.05) < 0.3 && Math.abs(s.lean - rest) < 0.05 && Math.hypot(s.squash, s.vs * 0.1) < 0.002)
    if (still && !s.held) { s.vx = s.vl = s.vs = 0; draw(0, 0, (s.lean = rest), (s.squash = 0), (s.free = s.want), b.hand) }
    s.frame = still || document.hidden ? 0 : requestAnimationFrame(step)
  }
  const run = () => { const s = now.current; if (!s.frame) { s.last = 0; s.frame = requestAnimationFrame(step) } }

  /** Whatever it had in that hand falls down. */
  const letFall = () => {
    const b = load.current
    if (["lie", "fall", "open"].includes(b.way)) return
    b.vx = (CRATE.x + 14 - b.box.x) * 2.4; b.vy = -120; b.vr = 38
    go("fall"); deed("drop")
  }
  const pull = (x: number, y: number) => {
    const s = now.current
    if (!s.held) { s.held = true; s.far = 0; s.begged = false; s.want = 0; busy(true); forget(); root.current!.dataset.held = ""; if (!calm()) letFall() }
    ;[s.tx, s.ty] = give(x, y)
    if (calm()) { s.x = s.tx; s.y = s.ty; s.free = 0; s.far = Math.hypot(s.x, s.y); feel(s.far > MOST / 2 ? "strain" : "shock"); draw(s.x, s.y, AWAY, 0, 0, load.current.hand) } else run()
  }
  const letGo = () => {
    const s = now.current
    if (!s.held) return
    s.held = false; s.home = false; busy(false)
    delete root.current!.dataset.held
    if (!calm()) return run()
    s.x = s.y = 0; s.home = true; s.want = s.free = 1; s.lean = UPRIGHT
    draw(0, 0, UPRIGHT, 0, 1, load.current.hand); feel("glare"); say("grip", t("Hmph. Mine.", "哼，我的。"), 1700); after(2000, () => feel(rest()))
  }
  const drag = useDrag({
    threshold: 3,
    onMove: ({ dx, dy }) => { const k = root.current!.getBoundingClientRect().width / BOX.w || 1; pull(dx / k, dy / k) },
    onEnd: letGo,
  })
  /** Somebody comes near the button: the smile is gone. And back again, once they are. */
  const come = () => {
    const n = near.current
    n.on = true
    if (now.current.held) return
    if (now.current.mood === "calm" || now.current.mood === "take") { feel("guard"); now.current.vs += 0.35; if (!calm()) run() }
    if (performance.now() - n.said > 2600) { n.said = performance.now(); say("grip", t("Not this one.", "这个，不许碰。"), 1900) }
  }
  const leave = () => { near.current.on = false; later(240, () => { if (!near.current.on && now.current.mood === "guard") feel("calm") }) }
  /** A press, or Enter: one tug, for whoever does not drag. */
  const tug = () => { if (now.current.held) return; const right = now.current.times % 2 === 0; pull(right ? 320 : -280, right ? 60 : 30); after(calm() ? 500 : 340, letGo) }
  const byKeys = () => { const k = pressed.current, x = Number(k.has("ArrowRight")) - Number(k.has("ArrowLeft")), y = Number(k.has("ArrowDown")) - Number(k.has("ArrowUp")); if (x || y) pull(x * 330, y * 220); else letGo() }

  React.useEffect(() => {
    const s = now.current, b = load.current
    const off = onTake(() => new Promise<void>((done) => {
      // What has been taken stays. Once all of it is there, there is nothing left to open.
      if (b.out === ALL) { deed("full"); say("grip", t("That's all of them. And they stay.", "都收齐啦，一个不少。"), 2300); if (!calm()) { thud(row.current!); s.vs += 0.5; run() } return done() }
      if (calm()) { b.out++; showKids(row.current!, b.out); say("grip", LINES()[b.out - 1]!, 2300); return done() }
      b.done = done
      run()
    }))
    const waits = soon.current
    const seen = () => { if (!document.hidden && (s.held || s.x || s.y || onMove())) run() }
    document.addEventListener("visibilitychange", seen)
    return () => { off(); document.removeEventListener("visibilitychange", seen); cancelAnimationFrame(s.frame); s.frame = 0; b.done?.(); b.done = undefined; forget(); waits.forEach(clearTimeout) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  React.useLayoutEffect(() => { if (pulled) { load.current.box = { x: CRATE.x + 12, y: LEDGE - NEW.h / 2, r: 0 }; drawBox(); draw(pulled[0], pulled[1], AWAY + pulled[0] * 0.05, -0.03, 0, below(OFFER)) } })

  const face = FACES[mood], up = mood !== "calm", nap = asleep && !up, mouth = nap ? "sleep" : mood === "guard" ? "glare" : mood
  const eye = { lid: "var(--vi2)", skin: "var(--vi)", ...face }
  const show = (name: string) => ({ className: "mouth", "data-on": mouth === name ? "" : undefined })
  const ink = { stroke: "var(--jet)", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" }
  const leg = (i: number, c: string) => <path key={i} ref={(el) => { legs.current[i] = el }} d={START.legs[i]} fill={c} />
  const stand = (x: number, toe: number, c: string, y = 0) => <path d={sole(x, y, y ? 64 : 72, y ? 34 : 40, toe)} fill={c} />
  return (
    <Char name="grip" ref={root} {...BOX} data-mood={mood}>
      <Layer {...BOX}>
        <Floor x={-60} rx={390} ry={15} />
        {PILE.map(([w, h, x, y, r]) => <g key={y} transform={put({ x, y, r })}><Carton w={w} h={h} taken>{t("Got it", "已收")}</Carton></g>)}
        {leg(0, "var(--vi3)")}{stand(-290, -14, "var(--vi3)", -6)}{leg(1, "var(--vi3)")}{stand(266, 14, "var(--vi3)", -6)}
        {leg(2, "var(--vi)")}{stand(-196, -14, "var(--vi)")}{leg(3, "var(--vi)")}{stand(180, 14, "var(--vi)")}{leg(4, "var(--vi)")}{stand(-80, -10, "var(--vi)")}{leg(5, "var(--vi)")}{stand(60, 10, "var(--vi)")}
        <g transform={`translate(0 ${-40 - RISE})`}><g ref={leanA} transform={START.lean}><g transform="translate(0 40)">
          <Limb ref={armL} d={START.l} w={START.w} c="var(--vi2)" /><Limb ref={armR} d={START.r} w={START.wr} c="var(--vi2)" />
          <g ref={body} transform={START.body}>
            <g transform="translate(0 -140) scale(1.1 1)" fill="var(--vi)">
              <g ref={tuft} className="tuft">{TUFT.map((d) => <path key={d} d={d} />)}</g>
              <path d="M-120 62C-200 60 -209 -50 -196 -120C-174 -238 -98 -300 4 -300C106 -300 178 -236 198 -118C210 -48 200 60 120 62Z" />
            </g>
            <ellipse cx="-150" cy="-258" rx="27" ry="17" fill="var(--blush)" /><ellipse cx="158" cy="-262" rx="27" ry="17" fill="var(--blush)" />
            {/* Asleep it holds on, and opens one eye for whoever pulls. */}
            <Eye x={-58} y={-342} r={59} {...eye} shut={asleep || face.shut} />
            <Eye x={66} y={-346} r={59} {...eye} tilt={-(eye.tilt ?? 0)} shut={nap || face.shut} />
            <g {...show("calm")}><path d="M16 -265h25v18q0 9 -9 9h-7q-9 0 -9 -9Z" fill="var(--snow)" /><path {...ink} strokeWidth="11" d="M-40 -276q46 30 100 -8" /></g>
            <g {...show("take")}><g transform="translate(0 -12)"><path d="M-40 -268H60Q58 -212 10 -212T-40 -268Z" fill="var(--jet)" stroke="var(--jet)" strokeWidth="8" strokeLinejoin="round" /><path d="M20 -268h22v14q0 8 -8 8h-6q-8 0 -8 -8Z" fill="var(--snow)" /><path d="M-14 -224Q10 -248 36 -224Q12 -208 -14 -224Z" fill="var(--rd)" /></g></g>
            <path {...show("glare")} {...ink} strokeWidth="11" d="M-24 -246q28 -24 58 -2" />
            <path {...show("smack")} {...ink} strokeWidth="10" d="M-26 -242q9 -16 18 0t18 0t18 0" />
            <g {...show("shock")}><ellipse cx="6" cy="-242" rx="15" ry="18" fill="var(--jet)" /></g>
            <g {...show("sleep")}><ellipse cx="6" cy="-240" rx="13" ry="10" fill="var(--jet)" className="snore" /></g>
            <g {...show("strain")}><rect x="-50" y="-264" width="112" height="46" rx="19" fill="var(--snow)" stroke="var(--jet)" strokeWidth="10" /><path d="M-22 -260V-222M6 -260V-222M34 -260V-222M-46 -241H58" stroke="var(--jet)" strokeWidth="6" /></g>
          </g>
          <g className="sweat" data-on={mood === "strain" ? "" : undefined}><Drop x={-214} y={-420} s={1.3} turn={-40} /><Drop x={-250} y={-350} s={0.9} turn={-60} /><Drop x={220} y={-430} s={1.1} turn={40} /></g>
        </g></g></g>
        <g ref={carried} className="carried" transform={put(OFFER)}><Carton {...NEW}>{t("New", "新版")}</Carton></g>
      </Layer>
      <div ref={wrap} className="lean" style={{ left: BOX.ox, top: BOX.oy - RISE, transformOrigin: "0 -40px", transform: START.turn }}>
        <Button ref={button} data-yours="" aria-describedby={how} onPointerDown={drag.onPointerDown} onClick={tug} onPointerEnter={come} onPointerLeave={leave} onFocus={(event) => { if (event.target.matches(":focus-visible")) come() }}
          onKeyDown={(event) => { if (!event.key.startsWith("Arrow")) return; event.preventDefault(); pressed.current.add(event.key); byKeys() }}
          onKeyUp={(event) => { if (pressed.current.delete(event.key)) byKeys() }}
          onBlur={() => { leave(); if (pressed.current.size) { pressed.current.clear(); letGo() } }}
          className="font-display" style={{ transform: START.button }}
        >{t("Yours", "你改的")}</Button>
      </div>
      <span id={how} className="sr-only">{t("Try to take it: drag it, or hold an arrow key.", "拽拽看：用鼠标拖，或者按住方向键。")}</span>
      <Layer {...BOX} className="over"><g transform={`translate(0 ${-40 - RISE})`}><g ref={leanB} transform={START.lean}><g transform="translate(0 40)">
        <Limb ref={overL} d={START.l} w={START.w} from={START.fromL} c="var(--vi2)" /><g ref={handL} transform={START.handL}><Hand x={0} y={0} turn={0} c="var(--vi2)" /></g>
        <Limb ref={overR} d={START.r} w={START.wr} from={START.fromR} c="var(--vi2)" /><g ref={handR} className="taker" data-palm="" transform={START.handR}><Hand x={0} y={0} turn={0} c="var(--vi2)" /><Palm className="palm" c="var(--vi2)" /></g>
      </g></g></g></Layer>
      <Sprouts ref={row} ox={BOX.ox} oy={BOX.oy} />
      <Layer {...BOX}><Crate ref={crate}>{t("New", "新版")}</Crate></Layer>
      <Mouth x={176} y={-506} ox={BOX.ox} oy={BOX.oy} />
    </Char>
  )
}
