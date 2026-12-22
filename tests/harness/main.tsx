// Shows one scene of one component: ?c=confirm&demo=normal&dark=1&accent=%23facc15&locale=zh
import * as React from "react"
import { createRoot } from "react-dom/client"
import "../../site/src/index.css"
import tokens from "../../design/tokens.json"
import { makeTheme } from "../../cli/theme.mjs"
import { HoldfastLocale } from "../../registry/lib/labels"

type Scenes = { demos: Record<string, () => React.ReactNode> }
const modules = import.meta.glob<Scenes>("../../registry/*/demo.tsx")
const query = new URLSearchParams(location.search)
const name = query.get("c")!
const scenes = (await modules[`../../registry/${name}/demo.tsx`]()).demos
const html = document.documentElement
if (query.has("dark")) html.classList.add("dark")
const accent = query.get("accent")
if (accent) for (const [key, value] of Object.entries((makeTheme(accent, tokens) as Record<string, Record<string, string>>)[query.has("dark") ? "dark" : "light"])) html.style.setProperty(`--${key}`, String(value))
Object.assign(window, { __scenes: Object.keys(scenes) })
const Scene = scenes[query.get("demo") ?? "normal"]
// A page layout brings its own main area and heading, and needs the whole window.
const whole = name.startsWith("page-")
createRoot(document.getElementById("root")!).render(
  <HoldfastLocale locale={query.get("locale") === "zh" ? "zh" : "en"}>
    {whole ? <Scene /> : <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-start gap-6 p-4 sm:p-6"><h1 className="text-base font-medium">{name}</h1><Scene /></main>}
  </HoldfastLocale>
)
