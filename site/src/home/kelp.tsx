// Kelp in a current: held at the bottom, moving everywhere else. It is what the
// name means, and what the update command does to your edits.
import * as React from "react"

interface Strand { x: number; height: number; phase: number; speed: number; lean: number; blades: number; depth: number }

const random = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

function plant(width: number, height: number): Strand[] {
  const next = random(41), count = Math.round(Math.max(9, Math.min(26, width / 58)))
  return Array.from({ length: count }, (_, i) => {
    const at = (i + 0.15 + next() * 0.7) / count
    // A clearing in the middle, where the words are.
    const open = Math.abs(at - 0.5) * 2, tall = 0.1 + 0.95 * Math.pow(open, 1.9) + next() * 0.08
    return { x: at * width, height: height * Math.min(1.02, tall), phase: next() * 6.3, speed: 0.28 + next() * 0.22, lean: (next() - 0.5) * 50, blades: 8 + Math.floor(next() * 5), depth: next() }
  }).sort((a, b) => a.depth - b.depth)
}

export function Kelp({ className }: { className?: string }) {
  const canvas = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => {
    const element = canvas.current, context = element?.getContext("2d")
    if (!element || !context) return
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    let strands: Strand[] = [], frame = 0, visible = true, push = 0, aim = 0, colours = ["", ""]

    const read = () => {
      const style = getComputedStyle(element)
      colours = [style.getPropertyValue("--kelp-near").trim(), style.getPropertyValue("--kelp-far").trim()]
    }
    const size = () => {
      const { width, height } = element.getBoundingClientRect(), scale = Math.min(2, devicePixelRatio)
      element.width = width * scale
      element.height = height * scale
      context.setTransform(scale, 0, 0, scale, 0, 0)
      strands = plant(width, height)
    }
    const draw = (time: number) => {
      const { width, height } = element.getBoundingClientRect(), t = time / 1000
      push += (aim - push) * 0.04
      context.clearRect(0, 0, width, height)
      for (const s of strands) {
        const points: [number, number][] = [], parts = 32, size = 0.55 + s.depth * 0.6
        for (let i = 0; i <= parts; i++) {
          const up = i / parts, free = up * up
          const sway = Math.sin(t * s.speed + s.phase + up * 2.8) * 30 + Math.sin(t * s.speed * 0.47 + s.phase * 2 + up * 1.4) * 24 + push * 70
          points.push([s.x + (sway + s.lean) * free * (s.height / 420 + 0.25), height + 8 - s.height * up])
        }
        const colour = s.depth > 0.5 ? colours[0] : colours[1]
        context.strokeStyle = context.fillStyle = colour
        // Long ribbons that trail with the current, each from its own little float.
        for (let b = 0; b < s.blades; b++) {
          const at = 0.1 + (b / s.blades) * 0.88, i = Math.min(parts - 1, Math.floor(at * parts)), [x, y] = points[i], [nx, ny] = points[i + 1]
          const along = Math.atan2(ny - y, nx - x), side = b % 2 ? 1 : -1, long = 78 * size * (1.2 - at * 0.55), fat = long * 0.105
          const wave = Math.sin(t * s.speed * 1.6 + s.phase + b * 1.1), first = along + side * (0.95 + wave * 0.1) + push * 0.25, last = along + side * (0.38 - wave * 0.22) + push * 0.5
          const [mx, my] = [x + Math.cos(first) * long * 0.5, y + Math.sin(first) * long * 0.5], [ex, ey] = [mx + Math.cos(last) * long * 0.62, my + Math.sin(last) * long * 0.62]
          const [px, py] = [Math.cos(first + Math.PI / 2) * fat, Math.sin(first + Math.PI / 2) * fat], [qx, qy] = [Math.cos(last + Math.PI / 2) * fat * 0.8, Math.sin(last + Math.PI / 2) * fat * 0.8]
          context.globalAlpha = 0.34 + s.depth * 0.36
          context.beginPath()
          context.moveTo(x, y)
          context.bezierCurveTo(x + (mx - x) * 0.4 + px, y + (my - y) * 0.4 + py, mx + qx * 1.5, my + qy * 1.5, ex, ey)
          context.bezierCurveTo(mx - qx * 1.3, my - qy * 1.3, x + (mx - x) * 0.4 - px, y + (my - y) * 0.4 - py, x, y)
          context.fill()
          context.globalAlpha = 0.6 + s.depth * 0.4
          context.beginPath()
          context.ellipse(x + Math.cos(first) * 4 * size, y + Math.sin(first) * 4 * size, 4.4 * size, 2.5 * size, first, 0, 6.3)
          context.fill()
        }
        context.globalAlpha = 0.6 + s.depth * 0.4
        context.lineWidth = 1 + s.depth * 1.3
        context.lineCap = "round"
        context.beginPath()
        points.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)))
        context.stroke()
      }
      context.globalAlpha = 1
      if (visible && !still.matches) frame = requestAnimationFrame(draw)
    }
    const start = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw) }
    const move = (event: PointerEvent) => { aim = (event.clientX / innerWidth - 0.5) * 2 }

    read(); size(); start()
    const resized = new ResizeObserver(() => { size(); start() })
    resized.observe(element)
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start() })
    seen.observe(element)
    const themed = new MutationObserver(() => { read(); start() })
    themed.observe(document.documentElement, { attributeFilter: ["class", "style"] })
    addEventListener("pointermove", move, { passive: true })
    still.addEventListener("change", start)
    return () => { cancelAnimationFrame(frame); resized.disconnect(); seen.disconnect(); themed.disconnect(); removeEventListener("pointermove", move); still.removeEventListener("change", start) }
  }, [])
  return <canvas ref={canvas} aria-hidden className={className} />
}
