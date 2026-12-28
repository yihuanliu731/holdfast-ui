/*
 * The outline of water on its way out of a button: two rounded boxes melted together by a
 * smooth minimum, traced into an SVG path, and the choreography of one pouring into the other.
 * Draw it behind the words while it moves; at rest use two ordinary boxes instead.
 *
 * The line that gathers the pull at the neck, k * exp(c - sqrt(n * n + c * c)), is adapted from
 * https://github.com/bilalgursen/liquid-glass, Copyright (c) 2026 Bilal Abdullah Gürşen, MIT.
 */

export interface Slab { x: number; y: number; width: number; height: number; radius: number }

/** Where the two boxes reach for each other: around `x`, `y`, over about `width` px across, with strength `k`. */
export interface Neck { x: number; y: number; width: number; k: number }

const clamp = (n: number) => Math.min(Math.max(n, 0), 1)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** 0 before `from`, 1 after `to`, without a corner at either. */
const smooth = (from: number, to: number, at: number) => {
  const t = clamp((at - from) / (to - from))
  return t * t * (3 - 2 * t)
}

/** How far a point is from the edge of a rounded box; negative inside. */
function box(x: number, y: number, s: Slab) {
  const qx = Math.abs(x - s.x - s.width / 2) - s.width / 2 + s.radius, qy = Math.abs(y - s.y - s.height / 2) - s.height / 2 + s.radius
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - s.radius
}

/** The path around `a` and `b`: one outline while they hang together, two once they have let go. */
export function plate(a: Slab, b: Slab, neck: Neck): string {
  const f = (x: number, y: number) => {
    const da = box(x, y, a), db = box(x, y, b), n = (x - neck.x) / neck.width
    // The pull is strongest at the middle of the neck and fades to the sides, so it thins before it breaks.
    // It stays near the seam: anywhere else it would only swell the boxes.
    const k = neck.k * Math.exp(0.38 - Math.sqrt(n * n + 0.1444)) * (1 - smooth(8, 56, Math.abs(y - neck.y)))
    if (k < 0.01) return Math.min(da, db)
    const h = clamp(0.5 + (0.5 * (da - db)) / k)
    return da + (db - da) * h - k * h * (1 - h)
  }
  const e = 0.05
  /** The nearest point of the outline, and the way along it from there. */
  const land = (x: number, y: number) => {
    let gx = 0, gy = 0
    for (let i = 0; i < 3; i++) {
      const d = f(x, y)
      gx = (f(x + e, y) - d) / e
      gy = (f(x, y + e) - d) / e
      const g = gx * gx + gy * gy || 1
      x -= (d * gx) / g
      y -= (d * gy) / g
      if (Math.abs(d) < 0.02) break
    }
    const g = Math.hypot(gx, gy) || 1
    return { x, y, tx: -gy / g, ty: gx / g }
  }
  /** Follows the outline from one point of it until it is back: small steps in bends, long ones on straight edges. */
  const around = (x: number, y: number) => {
    const first = land(x, y), points = [first]
    let at = first, step = 1
    for (let i = 0; i < 2000; i++) {
      const next = land(at.x + at.tx * step, at.y + at.ty * step)
      const turn = 1 - (next.tx * at.tx + next.ty * at.ty), far = Math.hypot(next.x - at.x, next.y - at.y)
      if ((turn > 0.015 || far > step * 1.6) && step > 0.3) {
        step /= 2
        continue
      }
      at = next
      if (i > 8 && Math.hypot(at.x - first.x, at.y - first.y) < step * 1.2) break
      points.push(at)
      if (turn < 0.002) step = Math.min(step * 1.5, 8)
    }
    return points
  }
  const draw = (points: { x: number; y: number }[]) => `M${points.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join("L")}Z`
  // From the two sides that face away from each other: nothing ever happens there.
  const down = b.y + b.height / 2 > a.y + a.height / 2
  const one = around(a.x + a.width / 2, down ? a.y : a.y + a.height)
  const x = b.x + b.width / 2, y = down ? b.y + b.height : b.y
  if (one.some((p) => Math.abs(p.x - x) < 9 && Math.abs(p.y - y) < 3)) return draw(one)
  return draw(one) + draw(around(x, y))
}

/** A pour takes this long; sucking it back is the same film, run backwards in less. */
export const POUR = 360

/**
 * The moment `t` ms into pouring the sheet `to` out of the button `from`. The sheet may lie
 * below the button or above it. At 0 it is still inside, at `POUR` it rests where `to` says.
 */
export function pour(from: Slab, to: Slab, t: number): { sheet: Slab; neck: Neck } {
  const down = to.y > from.y
  // Everything is worked out as if it went down, and mirrored at the end.
  const edge = down ? from.y + from.height : from.y
  const gap = down ? to.y - edge : edge - (to.y + to.height)
  // The near edge leaves the button, goes a little further than it will stay, and comes back.
  const near = t < 230 ? mix(-from.height * 0.4, gap + 8, 1 - (1 - clamp(t / 230)) ** 2) : mix(gap + 8, gap, smooth(230, POUR, t))
  const out = 1 - (1 - clamp(t / 260)) ** 2.4
  const far = mix(3, gap + to.height, out)
  const wide = smooth(50, 260, t)
  // Out of the middle of what button and sheet have in common.
  const x = (Math.max(from.x, to.x) + Math.min(from.x + from.width, to.x + to.width)) / 2
  const width = mix(Math.min(from.width * 0.7, to.width * 0.6), to.width, wide)
  const center = mix(x, to.x + to.width / 2, wide)
  const height = Math.max(far - near, 2)
  const radius = Math.min(to.radius * mix(1.9, 1, smooth(160, 320, t)), width / 2, height / 2)
  const neck = clamp((Math.min(from.width, to.width) * 0.3) / 72)
  return {
    sheet: { x: center - width / 2, y: down ? edge + near : edge - near - height, width, height, radius },
    neck: {
      x,
      y: down ? edge + Math.max(near, 0) / 2 : edge - Math.max(near, 0) / 2,
      // Wide as the shoulders at first, so they stay round, then drawn in to the thread that breaks.
      width: mix(Math.max(width, mix(18, 60, neck)), mix(18, 60, neck) * mix(1, 0.6, smooth(150, 250, t)), smooth(60, 190, t)),
      // Nothing to pull at while the sheet is still in the button.
      k: smooth(-12, 4, near) * (t < 240 ? mix(54, 38, smooth(80, 240, t)) : mix(38, 0, smooth(240, 330, t))),
    },
  }
}
