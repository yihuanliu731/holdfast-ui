// Reads single Tailwind class names and CSS values. No files, no syntax trees.

const families = "slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const colourPrefix = "bg|text|border(?:-[trblxyse])?|ring-offset|ring|outline|fill|stroke|from|via|to|inset-shadow|inset-ring|drop-shadow|shadow|decoration|caret|accent|divide"
const palette = new RegExp(`^(?:${colourPrefix})-(?:(?:${families})-(?:50|[1-9]00|950)|white|black)(?:/.+)?$`)
const colourFunction = /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.+-]/i
const hex = /(?<![\w&/#-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/i
const wholeColour = /^\s*(?:#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.+-][^()]*\))\s*$/i
const named = /(?<![\w-])(?:white|black|red|green|blue|yellow|orange|purple|pink|gray|grey|silver|navy|teal|cyan|magenta|lime|maroon|olive|gold|crimson|tomato|salmon|coral|indigo|violet|brown|beige|ivory|whitesmoke|gainsboro|lightgr[ae]y|darkgr[ae]y|dimgr[ae]y|slategr[ae]y|rebeccapurple)(?![\w-])/i

export const isWholeColour = (value) => wholeColour.test(value)

/** A literal colour anywhere in a CSS value. `withNames` also counts words like `red`. */
export function literalColour(value, withNames = false) {
  const plain = value.replace(/url\([^)]*\)/g, "").replace(/var\(--[\w-]+/g, "var(")
  return (hex.exec(plain) ?? colourFunction.exec(plain) ?? (withNames ? named.exec(plain) : null))?.[0]
}

/** `md:hover:!-mt-[3px]` → variants `["md", "hover"]`, name `mt-[3px]`. */
export function splitClass(token) {
  const parts = []
  let depth = 0, start = 0
  for (let i = 0; i < token.length; i++) {
    const c = token[i]
    if (c === "[" || c === "(") depth++
    else if (c === "]" || c === ")") depth--
    else if (c === ":" && depth === 0) { parts.push(token.slice(start, i)); start = i + 1 }
  }
  const name = token.slice(start).replace(/^!|!$/g, "").replace(/^-/, "")
  return { variants: parts, name }
}

const arbitrary = (value) => /^\[(.*)\]$/.exec(value)?.[1]?.replaceAll("_", " ")
/** Values computed from the theme or the layout are not a number someone picked. */
const computed = (value) => /var\(|calc\(|env\(|inherit|%|^--/.test(value)
const pixels = (value) => {
  const m = /^-?(\d*\.?\d+)(px|rem|em)?$/.exec(value.trim())
  return m ? Number(m[1]) * (m[2] === "rem" || m[2] === "em" ? 16 : 1) : undefined
}
export const onSpacingScale = (px, scale) => px === 0 || (px === 1 && scale.spacing.has("px")) || scale.spacing.has(String(px / 4))

export function colourRule(name) {
  if (palette.test(name)) return "H2"
  const m = /^(?:([a-z-]+)-)?\[(.*)\](?:\/.+)?$/.exec(name)
  if (!m) return
  const [, prefix = "", raw] = m
  const value = raw.replaceAll("_", " ").replace(/^color:/, "")
  const takesColour = new RegExp(`^(?:${colourPrefix})$`).test(prefix) || raw.startsWith("color:")
  if (literalColour(value, takesColour && /^(?:color:)?[a-z]+$/i.test(value))) return "H1"
}

export function scaleRule(name, scale) {
  let m
  if ((m = /^text-(.+?)(?:\/[\w.[\]()-]+)?$/.exec(name))) {
    const value = m[1]
    if (/^(?:xs|sm|base|lg|[2-9]?xl)$/.test(value)) return scale.text.has(value) ? undefined : "H6"
    const inside = arbitrary(value)?.replace(/^length:/, "")
    return inside !== undefined && pixels(inside) !== undefined ? "H6" : undefined
  }
  if ((m = /^(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy])-(.+)$/.exec(name))) {
    const value = m[1]
    if (value === "px" || /^\d+(\.\d+)?$/.test(value)) return scale.spacing.has(value) ? undefined : "H7"
    const inside = arbitrary(value)
    if (inside === undefined || computed(inside)) return
    const px = pixels(inside)
    return px !== undefined && !onSpacingScale(px, scale) ? "H7" : undefined
  }
  if ((m = /^rounded(?:-(?:t|r|b|l|s|e|tl|tr|bl|br|ss|se|ee|es))?-(.+)$/.exec(name))) {
    const value = m[1]
    if (/^(?:none|xs|sm|md|lg|[2-4]?xl|full)$/.test(value)) return scale.radius.has(value) ? undefined : "H8"
    const inside = arbitrary(value)
    return inside !== undefined && !computed(inside) ? "H8" : undefined
  }
  if ((m = /^shadow-(.+?)(?:\/\d+)?$/.exec(name))) {
    const value = m[1]
    if (/^(?:none|2xs|xs|sm|md|lg|xl|2xl)$/.test(value)) return scale.shadow.has(value) ? undefined : "H9"
    const inside = arbitrary(value)
    return inside !== undefined && !computed(inside) && /\d/.test(inside) ? "H9" : undefined
  }
}

export function durationMs(value) {
  const m = /^(\d*\.?\d+)(ms|s)?$/.exec(value.trim())
  return m ? Number(m[1]) * (m[2] === "s" ? 1000 : 1) : undefined
}

export function motionRule(name) {
  if (name === "transition-all") return "H13"
  const m = /^duration-(.+)$/.exec(name)
  if (m && durationMs(arbitrary(m[1]) ?? m[1]) > 500) return "H14"
}

/** Longest time in a `transition` or `animation` shorthand, ignoring delays. */
export function shorthandMs(value) {
  return Math.max(0, ...value.split(/,(?![^(]*\))/).map((part) => durationMs(part.trim().split(/\s+/).find((w) => /^\d*\.?\d+m?s$/.test(w)) ?? "") ?? 0))
}
export const transitionsAll = (value) => value.split(/,(?![^(]*\))/).some((part) => /^\s*all(\s|$)|^\s*\d*\.?\d+m?s/.test(part))

export const removesOutline = (name) => /^outline-(?:none|hidden|0)$/.test(name)
/** Whether a class list still shows where the focus is. */
export function showsFocus(tokens) {
  return tokens.some((token) => {
    const { variants, name } = splitClass(token)
    if (removesOutline(name) || /^(?:ring|outline|border)-0$/.test(name)) return false
    return variants.some((v) => /focus|highlighted|data-selected|data-active-item/.test(v)) && /^(?:ring|outline|border|bg|text|shadow|underline|opacity|inset-ring|decoration|scale)(?:-|$)/.test(name)
  })
}
