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

const KEY = "hf-accent"
const listeners = new Set<() => void>()
let chosen: string | undefined

/** The address wins, then what was chosen last time. */
export function chosenNow() {
  if (chosen) return chosen
  const asked = new URLSearchParams(location.search).get("accent")
  let saved: string | null = null
  try { saved = (JSON.parse(localStorage.getItem(KEY) ?? "null") as { accent?: string } | null)?.accent ?? null } catch { /* private window */ }
  return (chosen = isHex(asked) ? asked : isHex(saved) ? saved : DEFAULT_ACCENT)
}

export function chooseAccent(accent: string) {
  if (!isHex(accent)) return
  chosen = accent
  // With its variables, so that index.html can apply them before the first paint of the next page.
  try { if (accent === DEFAULT_ACCENT) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify({ accent, ...themeFor(accent) })) } catch { /* private window */ }
  listeners.forEach((listener) => listener())
}

/** The colour chosen on this site: the same on every page until it is changed. */
export const useChosenAccent = () => React.useSyncExternalStore(watchChoice, chosenNow, () => DEFAULT_ACCENT)
function watchChoice(listener: () => void) {
  // Other tabs, and the previews on this page, are documents of their own.
  const elsewhere = (event: StorageEvent) => {
    if (event.key === "hf-theme") document.documentElement.classList.toggle("dark", event.newValue === "dark")
    if (event.key !== KEY) return
    chosen = undefined
    listener()
  }
  listeners.add(listener)
  addEventListener("storage", elsewhere)
  return () => { listeners.delete(listener); removeEventListener("storage", elsewhere) }
}

/** Recolours the whole document, so popups, which live outside the example, follow too. */
export function useAccent(only?: string) {
  const dark = useDark()
  const all = useChosenAccent()
  const accent = only ?? all
  React.useEffect(() => {
    const vars = themeFor(accent)[dark ? "dark" : "light"]
    const style = document.documentElement.style
    // The kelp has a green of its own until somebody picks a colour.
    const own = { ...vars, ...(accent !== DEFAULT_ACCENT && { kelp: vars.primary }) }
    for (const [key, value] of Object.entries(own)) accent === DEFAULT_ACCENT ? style.removeProperty(`--${key}`) : style.setProperty(`--${key}`, value)
    if (accent === DEFAULT_ACCENT) style.removeProperty("--kelp")
  }, [accent, dark])
}
