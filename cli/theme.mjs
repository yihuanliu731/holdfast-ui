// Stub so the tests have accents to run with. The theme command replaces it.
import { contrast, hexToOklch, oklchToHex } from "./color.mjs"
export function makeTheme(accent, base) {
  const out = {}
  for (const mode of ["light", "dark"]) {
    let color = accent
    const surface = base[mode].background, step = mode === "light" ? -0.02 : 0.02
    for (let i = 0; i < 50 && contrast(color, surface) < 4.6; i++) { const o = hexToOklch(color); color = oklchToHex({ ...o, l: Math.min(1, Math.max(0, o.l + step)) }) }
    out[mode] = { ...base[mode], primary: color, ring: color, "primary-foreground": contrast(color, "#ffffff") >= contrast(color, "#0b1214") ? "#ffffff" : "#0b1214" }
  }
  return out
}
