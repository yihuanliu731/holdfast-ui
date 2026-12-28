// Shows one scene of one component: ?c=confirm&demo=normal&dark=1&accent=%23facc15&locale=zh
// With &stage=1 it shows the little film from the website instead.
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
const stage = query.has("stage")
const films = import.meta.glob<{ default: () => React.ReactNode }>("../../site/src/home/scenes/*.tsx")
const scenes = stage ? {} : (await modules[`../../registry/${name}/demo.tsx`]()).demos
const html = document.documentElement
if (query.has("dark")) html.classList.add("dark")
const accent = query.get("accent")
if (accent) for (const [key, value] of Object.entries((makeTheme(accent, tokens) as Record<string, Record<string, string>>)[query.has("dark") ? "dark" : "light"])) html.style.setProperty(`--${key}`, String(value))
Object.assign(window, { __scenes: Object.keys(scenes) })
const Scene = scenes[query.get("demo") ?? "normal"]
async function film() {
  await import("../../site/src/site.css")
  const { Fresh } = await import("../../site/src/home/scene")
  const Film = (await films[`../../site/src/home/scenes/${name}.tsx`]()).default
  return <main className="flex min-h-dvh items-center justify-center p-4"><h1 className="sr-only">{name}</h1><div className={`@container h-88 w-full overflow-hidden ${query.get("stage") === "wide" ? "max-w-205" : "max-w-105"} rounded-2xl border bg-(--foam) text-sm`}><Fresh><Film /></Fresh></div></main>
}
const picture = stage && await film()
// A page layout brings its own main area and heading, and needs the whole window.
const whole = name.startsWith("page-")
const app = createRoot(document.getElementById("root")!)
Object.assign(window, { __remove: () => app.unmount() })
// Strict, as the Vite template sets it up: every effect runs twice, and has to clean up after itself.
// Not where the example counts its own requests: strict mode asks for everything twice.
const Mode = ["data-view", "page-list", "page-console"].includes(name) ? React.Fragment : React.StrictMode
app.render(
  <Mode><HoldfastLocale locale={query.get("locale") === "zh" ? "zh" : "en"}>
    {picture || (whole ? <Scene /> : <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-start gap-6 p-4 sm:p-6"><h1 className="text-base font-medium">{name}</h1><Scene /></main>)}
  </HoldfastLocale></Mode>
)
