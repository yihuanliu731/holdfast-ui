// Shapes for whoever has many legs: a limb that gets thinner towards its end, and a foot that stands.
export type Spot = readonly [number, number]
const r = (n: number) => Math.round(n * 10) / 10
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n))
export const turned = (deg: number, x: number, y: number): Spot => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] }

export function curve(a: Spot, b: Spot, c: Spot, d: Spot, steps = 20): Spot[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, u = 1 - t, g = (j: 0 | 1) => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * d[j]
    return [g(0), g(1)] as const
  })
}
/** Along the points, `w0` thick where it grows and `w1` at the end, round at both. */
export function taper(c: Spot[], w0: number, w1: number) {
  const n = c.length - 1, left: Spot[] = [], right: Spot[] = []
  c.forEach(([x, y], i) => {
    const a = c[Math.max(0, i - 1)]!, b = c[Math.min(n, i + 1)]!, h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = mix(w0, w1, i / n) / 2
    const nx = ((a[1] - b[1]) / h) * w, ny = ((b[0] - a[0]) / h) * w
    left.push([x + nx, y + ny])
    right.push([x - nx, y - ny])
  })
  const line = (q: Spot[]) => q.map((p) => `${r(p[0])} ${r(p[1])}`).join("L"), end = (w: number, p: Spot) => `A${r(w / 2)} ${r(w / 2)} 0 0 0 ${r(p[0])} ${r(p[1])}`
  return `M${line(left)}${end(w1, right[n]!)}L${line([...right].reverse())}${end(w0, left[0]!)}Z`
}
/** Flat below. `x`, `y` is the middle of its sole; `toe` is how far it points to one side. */
export function sole(x: number, y: number, w: number, h: number, toe = 0) {
  const a = x - w / 2 + Math.min(toe, 0), b = x + w / 2 + Math.max(toe, 0), top = x + toe * 0.35, e = Math.min(6, h / 3)
  return `M${r(a + e)} ${y}Q${r(a)} ${y} ${r(a)} ${r(y - e)}C${r(a)} ${r(y - h * 0.8)} ${r(top - w * 0.3)} ${r(y - h)} ${r(top)} ${r(y - h)}S${r(b)} ${r(y - h * 0.8)} ${r(b)} ${r(y - e)}Q${r(b)} ${y} ${r(b - e)} ${y}Z`
}
