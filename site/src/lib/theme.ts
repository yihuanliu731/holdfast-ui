import * as React from "react"
import tokens from "../../../design/tokens.json"
import { makeTheme } from "../../../cli/theme.mjs"

export type Mode = "light" | "dark"
export type Vars = Record<string, string>

export const DEFAULT_ACCENT: string = tokens.light.primary
// holdfast-ui-ignore H1: these are the examples a visitor picks from, not colours of the page
export const ACCENTS = [DEFAULT_ACCENT, "#1d6bf0", "#7c3aed", "#db2777", "#c2410c", "#0f766e"]
export const isHex = (value: string | null): value is string => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value ?? "")

export function themeFor(accent: string): Record<Mode, Vars> {
  // Our own colour has a hand-tuned dark partner, which working it out again would lose.
  if (accent === DEFAULT_ACCENT) return { light: tokens.light, dark: tokens.dark }
  const theme = makeTheme(accent, tokens) as unknown as Record<Mode, Record<string, unknown>>
  const strings = (vars: Record<string, unknown>) => Object.fromEntries(Object.entries(vars).filter((e): e is [string, string] => typeof e[1] === "string"))
  return { light: strings(theme.light), dark: strings(theme.dark) }
}

const watch = (changed: () => void) => {
  const observer = new MutationObserver(changed)
  observer.observe(document.documentElement, { attributeFilter: ["class"] })
  return () => observer.disconnect()
}
export function useDark() {
  return React.useSyncExternalStore(watch, () => document.documentElement.classList.contains("dark"), () => false)
}
export function setDark(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark)
  try { localStorage.setItem("hf-theme", dark ? "dark" : "light") } catch { /* private window */ }
}

/** Recolours the whole document, so popups, which live outside the example, follow too. */
export function useAccent(accent: string | undefined) {
  const dark = useDark()
  React.useEffect(() => {
    if (!accent || !isHex(accent) || accent === DEFAULT_ACCENT) return
    const vars = themeFor(accent)[dark ? "dark" : "light"]
    const style = document.documentElement.style
    for (const [key, value] of Object.entries(vars)) style.setProperty(`--${key}`, value)
    return () => { for (const key of Object.keys(vars)) style.removeProperty(`--${key}`) }
  }, [accent, dark])
}
