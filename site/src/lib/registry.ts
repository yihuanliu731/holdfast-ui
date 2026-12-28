// Everything about the components comes from the folders in registry/. A new
// component shows up without a change here.
import type { ComponentType, ReactNode } from "react"
import type { Meta } from "../../../registry/lib/meta"

export type { Meta }
export interface Demo {
  Playground?: ComponentType<Record<string, unknown>>
  demos?: Record<string, () => ReactNode>
}

const folder = (path: string) => path.split("/").at(-2)!
const byName = <T,>(files: Record<string, T>) => Object.fromEntries(Object.entries(files).map(([path, value]) => [folder(path), value])) as Record<string, T | undefined>

/** The shelves, in the order they are shown. */
const shelves: Meta["group"][] = ["control", "enter", "show", "arrange", "finish", "agent", "page"]
export const SHELVES: { group: Meta["group"]; en: string; zh: string }[] = [
  { group: "control", en: "Under your hand", zh: "手感控件" },
  { group: "enter", en: "Entering and choosing", zh: "填写和选择" },
  { group: "show", en: "Numbers, pictures, sound", zh: "数据、图片、声音" },
  { group: "arrange", en: "Lists and finding your way", zh: "列表和导航" },
  { group: "finish", en: "Finishing a task", zh: "把事情办完" },
  { group: "agent", en: "Agent screens", zh: "Agent 界面" },
]

const metas = import.meta.glob<Meta>(["../../../registry/*/meta.ts", "!../../../registry/lib/meta.ts"], { eager: true, import: "meta" })
export const components: Meta[] = Object.entries(metas)
  .map(([, meta]) => meta)
  .sort((a, b) => shelves.indexOf(a.group) - shelves.indexOf(b.group) || a.name.localeCompare(b.name))

const demos = byName(import.meta.glob<Demo>("../../../registry/*/demo.tsx"))
const sources = byName(import.meta.glob<string>("../../../registry/*/component.tsx", { query: "?raw", import: "default" }))
const demoSources = byName(import.meta.glob<string>("../../../registry/*/demo.tsx", { query: "?raw", import: "default" }))
const tests = byName(import.meta.glob<string>("../../../registry/*/e2e.ts", { query: "?raw", import: "default" }))

export interface ComponentData {
  meta: Meta
  demo?: Demo
  source?: string
  demoSource?: string
  /** The names of the behaviour tests, which are written as promises. */
  promises: string[]
}

/** The import paths as `shadcn add` writes them in a project with the usual aliases. */
const installed = (code: string) => code.replace(/@\/registry\/base-nova\/(ui|lib|components)\//g, (_, kind: string) => (kind === "ui" ? "@/components/ui/" : `@/${kind}/`))

export async function loadComponent(name: string, bare = false): Promise<ComponentData | undefined> {
  const meta = components.find((c) => c.name === name)
  if (!meta) return
  // Alone in a frame: no source, no tests, so no requests for them.
  if (bare) return { meta, demo: await demos[name]?.(), promises: [] }
  const [demo, source, demoSource, test] = await Promise.all([demos[name]?.(), sources[name]?.(), demoSources[name]?.(), tests[name]?.()])
  const promises = [...(test ?? "").matchAll(/^\s*test\((["'`])((?:\\.|(?!\1).)*)\1/gm)].map((m) => m[2]).filter((p) => !p.includes("${"))
  return { meta, demo, source: source && installed(source), demoSource, promises }
}

/** The small parts, and the whole pages made of them. */
export const parts = components.filter((c) => c.group !== "page")
const order = ["page-dashboard", "page-shell", "page-list", "page-form", "page-settings", "page-console"]
export const layouts = components.filter((c) => c.group === "page").sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name))
