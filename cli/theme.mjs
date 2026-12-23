// The theme command: one accent colour in, a full light and dark set of
// variables out, with every text and background pair measured.
//
// Output is hex, not oklch(): contrast is measured on 8-bit sRGB, so what is
// checked is byte for byte what gets written, and it matches design/tokens.json.
//
// The test bench and the site import this in the browser, so Node modules are
// only loaded inside runTheme.
import { composite, contrast, distance, hexToOklch, luminance, oklchToHex, parseColor, toHex } from "./color.mjs"
import defaults from "../design/tokens.json" with { type: "json" }

const TEXT = 4.5
const NON_TEXT = 3
/** OKLab distance under which the accent reads as the same colour as a status. */
const TOO_CLOSE = 0.06
const MODES = ["light", "dark"]
const STATUS = ["success", "warning", "info", "destructive"]
/** The opacity of the tinted background behind a status tag. Keep in step with registry/status-tag. */
const TINT = { light: 0.1, dark: 0.15 }
/**
 * How much of the accent's hue each soft surface takes, as OKLCH chroma. Their lightness
 * stays. The selected item gets the most, large grounds just enough to belong.
 */
const WASH = {
  muted: 0.012, border: 0.012, input: 0.016, secondary: 0.018, "secondary-foreground": 0.03, accent: 0.034, "accent-foreground": 0.07,
  sidebar: 0.007, "sidebar-border": 0.012, "sidebar-accent": 0.034, "sidebar-accent-foreground": 0.07,
}
const ACCENT_SURFACES = ["background", "card", "popover", "muted", "sidebar"]
const RING_SURFACES = ["background", "card", "popover"]

/** [foreground, background, needed ratio] */
const PAIRS = [
  ...["foreground:background", "card-foreground:card", "popover-foreground:popover", "primary-foreground:primary", "secondary-foreground:secondary",
    "muted-foreground:muted", "muted-foreground:background", "muted-foreground:card", "muted-foreground:popover", "accent-foreground:accent",
    "destructive-foreground:destructive", "success-foreground:success", "warning-foreground:warning", "info-foreground:info",
    "sidebar-foreground:sidebar", "sidebar-primary-foreground:sidebar-primary", "sidebar-accent-foreground:sidebar-accent",
    "sidebar-primary:sidebar", "primary:background", "primary:card", "primary:popover",
    ...STATUS.flatMap((s) => [`${s}:background`, `${s}:card`])].map((p) => [...p.split(":"), TEXT]),
  ...[...RING_SURFACES.map((s) => `ring:${s}`), "sidebar-ring:sidebar"].map((p) => [...p.split(":"), NON_TEXT]),
]

const ratio = (n) => `${(Math.floor(n * 100) / 100).toFixed(2)}:1`
const worst = (color, surfaces) => Math.min(...surfaces.map((s) => contrast(color, s)))

/** Moves only the lightness, the shortest way, until `color` passes on every surface. */
function reach(color, surfaces, min, prefer) {
  if (worst(color, surfaces) >= min) return color
  const start = hexToOklch(color)
  for (const direction of [prefer, -prefer]) {
    for (let l = start.l + direction * 0.004; l >= 0 && l <= 1; l += direction * 0.004) {
      const next = oklchToHex({ ...start, l })
      if (worst(next, surfaces) >= min) return next
    }
  }
  return worst("#000000", surfaces) > worst("#ffffff", surfaces) ? "#000000" : "#ffffff"
}

/** White or a near-black of the same hue, whichever reads better; pure black when neither is enough. */
function textOn(background, { c, h }) {
  const ink = oklchToHex({ l: 0.22, c: Math.min(c, 0.04), h })
  const best = contrast("#ffffff", background) >= contrast(ink, background) ? "#ffffff" : ink
  return contrast(best, background) >= TEXT ? best : "#000000"
}

function accentHex(accent) {
  const parsed = parseColor(accent) ?? parseColor(`#${String(accent).trim()}`)
  if (!parsed || parsed.alpha < 1) throw new Error(`Not a solid colour: ${accent}. Use hex, rgb(), hsl() or oklch().`)
  return toHex(parsed.rgb)
}

/**
 * @param {string} accent any solid CSS colour
 * @param {{light: Record<string,string>, dark: Record<string,string>}} [tokens]
 * @returns {{[key: string]: any}} `light` and `dark` variable maps, and `notes`: Note[]
 * @typedef {{kind: "adjusted"|"close", mode: "light"|"dark", token: string, from: string, to: string, message: string}} Note
 */
export function makeTheme(accent, tokens = defaults) {
  const input = accentHex(accent)
  const seed = hexToOklch(input)
  /** @type {Note[]} */
  const notes = []
  const out = { notes }
  // The theme's own accent has hand-picked companions; computing them again would only make them worse.
  if (input === tokens.light.primary) return { light: { ...tokens.light }, dark: { ...tokens.dark }, notes }
  for (const mode of MODES) {
    const vars = { ...tokens[mode] }
    // Light themes need darker ink to pass, dark themes lighter.
    const away = mode === "light" ? -1 : 1
    const note = (token, from, to, message) => notes.push({ kind: "adjusted", mode, token, from, to, message: `${mode}: --${token} ${from} → ${to}. ${message}` })

    // A grey accent leaves the surfaces grey instead of picking an arbitrary hue.
    const strength = Math.min(1, Math.max(0, (seed.c - 0.02) / 0.08))
    if (strength) for (const [name, chroma] of Object.entries(WASH)) if (vars[name]) vars[name] = oklchToHex({ l: hexToOklch(vars[name]).l, c: chroma * strength, h: seed.h })

    const fit = (token, surfaceNames, min, use) => {
      const surfaces = surfaceNames.map((n) => vars[n]).filter(Boolean)
      const next = reach(input, surfaces, min, away)
      if (next !== input) note(token, input, next, `As ${use} it reached only ${ratio(worst(input, surfaces))}; it needs ${min}:1 and now has ${ratio(worst(next, surfaces))}.`)
      vars[token] = next
    }
    fit("primary", ACCENT_SURFACES, TEXT, "text on the page and card backgrounds")
    fit("ring", [...RING_SURFACES, "sidebar"], NON_TEXT, "a focus ring on the page background")
    vars["primary-foreground"] = textOn(vars.primary, seed)
    Object.assign(vars, { "sidebar-primary": vars.primary, "sidebar-primary-foreground": vars["primary-foreground"], "sidebar-ring": vars.ring, "chart-1": vars.primary })

    // Catches what the base tokens or the new hue left short.
    for (const [fg, bg, min] of PAIRS) {
      if (!vars[fg] || !vars[bg] || contrast(vars[fg], vars[bg]) >= min) continue
      const before = vars[fg]
      vars[fg] = reach(before, [vars[bg]], min, luminance(vars[bg]) > 0.18 ? -1 : 1)
      note(fg, before, vars[fg], `On --${bg} it reached only ${ratio(contrast(before, vars[bg]))}; it needs ${min}:1 and now has ${ratio(contrast(vars[fg], vars[bg]))}.`)
    }

    for (const status of STATUS) {
      if (!vars[status] || distance(vars.primary, vars[status]) >= TOO_CLOSE) continue
      notes.push({ kind: "close", mode, token: status, from: vars.primary, to: vars[status],
        message: `${mode}: the accent ${vars.primary} is hard to tell apart from --${status} ${vars[status]}. Status colours stay as they are, so never rely on colour alone there, or pick another accent.` })
    }
    out[mode] = vars
  }
  return out
}

/** Declarations of `:root` and `.dark`, wherever they are nested. Later ones win, as in CSS. */
function readVariables(cssText) {
  const found = { light: {}, dark: {} }
  const stack = []
  let chunk = "", quote = "", depth = 0
  const declare = () => {
    const m = /^\s*--([\w-]+)\s*:([\s\S]*)$/.exec(chunk)
    const selectors = stack.at(-1)?.split(",").map((s) => s.trim())
    if (m && selectors) {
      const darkQuery = stack.slice(0, -1).some((s) => /prefers-color-scheme\s*:\s*dark/.test(s))
      const mode = selectors.some((s) => /^(:root|html)?\.dark(:root)?$/.test(s)) ? "dark" : selectors.includes(":root") ? (darkQuery ? "dark" : "light") : null
      if (mode) found[mode][m[1]] = m[2].replace(/!important\s*$/, "").trim()
    }
    chunk = ""
  }
  const css = cssText.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\/\*[\s\S]*?(\*\/|$)/g, (all, string) => string ?? " ")
  for (let i = 0; i < css.length; i++) {
    const ch = css[i]
    if (quote) {
      if (ch === "\\") chunk += ch + css[++i]
      else { if (ch === quote) quote = ""; chunk += ch }
      continue
    }
    if (ch === '"' || ch === "'") quote = ch
    else if (ch === "(") depth++
    else if (ch === ")") depth--
    if (!depth && ch === "{") { stack.push(chunk.trim()); chunk = "" }
    else if (!depth && ch === "}") { declare(); stack.pop() }
    else if (!depth && ch === ";") declare()
    else chunk += ch
  }
  return found
}

/**
 * Measures every text and background pair a stylesheet defines.
 * @param {string} cssText
 */
export function checkTheme(cssText) {
  const raw = readVariables(cssText)
  const pairs = [], unreadable = []
  for (const mode of MODES) {
    if (!Object.keys(raw[mode]).length) continue
    // .dark only overrides; everything else is inherited from :root.
    const vars = mode === "dark" ? { ...raw.light, ...raw.dark } : raw.light
    const colors = new Map()
    const read = (name) => {
      if (colors.has(name)) return colors.get(name)
      let value = vars[name]
      if (value === undefined) return null
      for (let hop = 0; hop < 8; hop++) value = value.replace(/var\(\s*--([\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?))?\)/g, (all, ref, fallback) => vars[ref] ?? fallback ?? all)
      const parsed = parseColor(value)
      const color = parsed && { hex: toHex(parsed.rgb), alpha: parsed.alpha }
      if (!color) unreadable.push({ mode, token: name, value: vars[name] })
      colors.set(name, color)
      return color
    }
    const page = () => read("background")?.hex ?? (mode === "light" ? "#ffffff" : "#000000")
    const solid = (name) => {
      const color = read(name)
      return color && composite(color.hex, color.alpha, name === "background" ? (mode === "light" ? "#ffffff" : "#000000") : page())
    }
    const add = (foreground, background, under, min) => {
      const top = read(foreground)
      if (!top || !under) return
      const measured = contrast(composite(top.hex, top.alpha, under), under)
      pairs.push({ mode, foreground, background, ratio: Math.floor(measured * 100) / 100, min, pass: measured >= min })
    }
    for (const [fg, bg, min] of PAIRS) if (vars[fg] !== undefined && vars[bg] !== undefined) add(fg, bg, solid(bg), min)
    for (const status of STATUS) for (const surface of ["background", "card"]) {
      const tint = vars[status] !== undefined && vars[surface] !== undefined && read(status), base = tint && solid(surface)
      if (base) add(status, `${status} tint on ${surface}`, composite(tint.hex, tint.alpha * TINT[mode], base), TEXT)
    }
  }
  const failures = pairs.filter((p) => !p.pass)
  // Nothing measured is not a pass.
  return { ok: pairs.length > 0 && !failures.length && !unreadable.length, pairs, failures, unreadable }
}

/**
 * The stylesheet for a theme: `:root`, `.dark` and the Tailwind names for the
 * status colours that shadcn/ui does not have.
 */
export function themeCss(theme, { radius = defaults.radius, header = "holdfast-ui theme" } = {}) {
  const block = (selector, vars, extra = []) => `${selector} {\n${[...extra, ...Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`)].join("\n")}\n}\n`
  const added = ["success", "warning", "info"].flatMap((n) => [n, `${n}-foreground`, `${n}-vivid`])
  return `/* ${header.replaceAll("*/", "")} */
@theme inline {
${added.map((n) => `  --color-${n}: var(--${n});`).join("\n")}
}

${block(":root", theme.light, radius ? [`  --radius: ${radius};`] : [])}
${block(".dark", theme.dark)}`
}

const USAGE = `Usage:
  holdfast-ui theme <colour> [--json]            print a theme for this accent colour
  holdfast-ui theme --check <file.css> [--json]  measure the contrast of an existing theme`

/**
 * @param {string[]} args what follows `theme` on the command line
 * @param {{out?: (text: string) => void, err?: (text: string) => void, cwd?: string}} [io]
 * @returns {Promise<number>} exit code: 0 fine, 1 the check failed, 2 the command could not run
 */
export async function runTheme(args, io = {}) {
  const out = io.out ?? ((text) => console.log(text))
  const err = io.err ?? ((text) => console.error(text))
  const fail = (message) => (err(message), 2)
  const rest = [...args]
  const take = (flag) => rest.includes(flag) && Boolean(rest.splice(rest.indexOf(flag), 1))
  if (take("--help") || take("-h")) return out(USAGE), 0
  const json = take("--json"), check = take("--check")
  const unknown = rest.find((a) => a.startsWith("-"))
  if (unknown) return fail(`Unknown option: ${unknown}\n${USAGE}`)
  if (rest.length !== 1) return fail(USAGE)

  if (!check) {
    let theme
    try {
      theme = makeTheme(rest[0])
    } catch (error) {
      return fail(error.message)
    }
    if (json) return out(JSON.stringify(theme, null, 2)), 0
    // Notes go to stderr so that `theme ... > theme.css` stays a clean stylesheet.
    for (const note of theme.notes) err(note.message)
    out(themeCss(theme, { header: `holdfast-ui theme for ${accentHex(rest[0])}` }))
    return 0
  }

  const { readFile } = await import("node:fs/promises")
  const { resolve } = await import("node:path")
  let css
  try {
    css = await readFile(resolve(io.cwd ?? process.cwd(), rest[0]), "utf8")
  } catch (error) {
    return fail(`Cannot read ${rest[0]}: ${error.code ?? error.message}`)
  }
  const result = checkTheme(css)
  if (json) return out(JSON.stringify(result, null, 2)), result.ok ? 0 : 1
  if (!result.pairs.length && !result.unreadable.length) return fail(`No colour variables found in :root or .dark in ${rest[0]}.`)
  for (const p of result.pairs) out(`${p.pass ? "ok  " : "FAIL"}  ${p.mode.padEnd(5)}  ${ratio(p.ratio).padStart(8)} (needs ${p.min})  --${p.foreground} on ${p.background}`)
  for (const u of result.unreadable) out(`FAIL  ${u.mode.padEnd(5)}  cannot read --${u.token}: ${u.value}`)
  const bad = result.failures.length + result.unreadable.length
  out(bad ? `${bad} problem(s) in ${result.pairs.length} pairs.` : `All ${result.pairs.length} pairs pass.`)
  return bad ? 1 : 0
}
