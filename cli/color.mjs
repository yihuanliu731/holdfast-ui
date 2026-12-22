// Colour maths shared by the theme command, the audit and the tests.
const clamp = (x) => Math.min(1, Math.max(0, x))
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

export function parseHex(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) throw new Error(`Not a hex colour: ${hex}`)
  const full = m[1].length === 3 ? [...m[1]].map((x) => x + x).join("") : m[1]
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
}
export const toHex = (rgb) => "#" + rgb.map((c) => Math.round(clamp(c) * 255).toString(16).padStart(2, "0")).join("")

export function hexToOklch(hex) {
  const [r, g, b] = parseHex(hex).map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { l: L, c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 }
}
function oklchToRgb({ l, c, h }) {
  const a = c * Math.cos((h * Math.PI) / 180), b = c * Math.sin((h * Math.PI) / 180)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S]
}
/** Lowers the chroma until the colour fits sRGB, keeping lightness and hue. */
export function oklchToHex(color) {
  let { l, c, h } = color
  for (let i = 0; i < 60; i++) {
    const rgb = oklchToRgb({ l, c, h })
    if (rgb.every((x) => x >= -0.0005 && x <= 1.0005)) return toHex(rgb.map((x) => toGamma(clamp(x))))
    c *= 0.95
  }
  return toHex(oklchToRgb({ l, c: 0, h }).map((x) => toGamma(clamp(x))))
}
export const luminance = (hex) => { const [r, g, b] = parseHex(hex).map(toLinear); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
/** WCAG contrast ratio, 1 to 21. */
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
export function mix(a, b, share) {
  const [x, y] = [parseHex(a), parseHex(b)]
  return toHex(x.map((c, i) => c * share + y[i] * (1 - share)))
}

const CHANNEL = String.raw`([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:%|deg|turn|rad|grad)?|none)`
const TRIPLE = new RegExp(`^${CHANNEL}(?:\\s*,\\s*|\\s+)${CHANNEL}(?:\\s*,\\s*|\\s+)${CHANNEL}(?:\\s*[,/]\\s*${CHANNEL})?$`, "i")

/** A number, or a percentage of `whole`. */
const amount = (text, whole = 1) => (text === "none" ? 0 : text.endsWith("%") ? (parseFloat(text) / 100) * whole : parseFloat(text))
const degrees = (text) => (text === "none" ? 0 : parseFloat(text) * (text.endsWith("turn") ? 360 : text.endsWith("grad") ? 0.9 : text.endsWith("rad") ? 180 / Math.PI : 1))

function hslToRgb(h, s, l) {
  const channel = (n) => {
    const k = (n + (((h % 360) + 360) % 360) / 30) % 12
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [channel(0), channel(8), channel(4)]
}

/**
 * Reads the colour forms found in theme files: hex, rgb(), hsl(), oklch(),
 * and the bare `222 47% 11%` triplet of older shadcn themes.
 * Returns sRGB channels 0 to 1 and an alpha, or null for anything else.
 */
export function parseColor(input) {
  const text = String(input).trim().toLowerCase()
  if (text === "white") return { rgb: [1, 1, 1], alpha: 1 }
  if (text === "black") return { rgb: [0, 0, 0], alpha: 1 }
  if (text === "transparent") return { rgb: [0, 0, 0], alpha: 0 }
  if (text.startsWith("#")) {
    const m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text)
    if (!m) return null
    const full = m[1].length < 6 ? [...m[1]].map((x) => x + x).join("") : m[1]
    const [r, g, b, a = 1] = full.match(/../g).map((x) => parseInt(x, 16) / 255)
    return { rgb: [r, g, b], alpha: a }
  }
  const call = /^(rgba?|hsla?|oklch)\((.*)\)$/.exec(text)
  const kind = call ? call[1].replace(/a$/, "") : "hsl"
  const m = TRIPLE.exec(call ? call[2].trim() : text)
  if (!m) return null
  const [, x, y, z, a] = m
  // Without a function name only the shadcn triplet counts: "4px 8px" or "1 2 3" are not colours.
  if (!call && !(y.endsWith("%") && z.endsWith("%"))) return null
  const alpha = a === undefined ? 1 : clamp(amount(a))
  let rgb
  if (kind === "rgb") rgb = [x, y, z].map((v) => amount(v, 255) / 255)
  else if (kind === "hsl") rgb = hslToRgb(degrees(x), clamp(parseFloat(y) / 100 || 0), clamp(parseFloat(z) / 100 || 0))
  else rgb = oklchToRgb({ l: amount(x), c: amount(y, 0.4), h: degrees(z) }).map((v) => toGamma(clamp(v)))
  return { rgb: rgb.map(clamp), alpha }
}

/** What is seen when `top`, with its alpha, is painted over the opaque hex `under`. */
export function composite(top, alpha, under) {
  return mix(top, under, clamp(alpha))
}

/** Distance between two colours in OKLab: about 0.02 is just visible. */
export function distance(a, b) {
  const point = (hex) => {
    const { l, c, h } = hexToOklch(hex)
    return [l, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)]
  }
  const [x, y] = [point(a), point(b)]
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2])
}
