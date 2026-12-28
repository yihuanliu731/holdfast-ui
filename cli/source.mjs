// Where components come from: shadcn/ui, our own registry, or any other one.
import fs from "node:fs"
import path from "node:path"
import { Stop } from "./project.mjs"
import { readConfig, render, styleName } from "./render.mjs"

export const SITE = (process.env.HOLDFAST_UI_SITE ?? "https://yihuanliu731.github.io/holdfast-ui").replace(/\/$/, "")
export const OURS = "@holdfast-ui"

export async function loadConfig(project) {
  if (!project.has("components.json")) throw new Stop("There is no components.json here. Run this in the folder that has it, or set up shadcn/ui first: npx shadcn@latest init")
  let config
  try { config = await readConfig(project.cwd) } catch (error) { throw new Stop(`components.json could not be read: ${error.message}`) }
  config.registries = { ...config.registries, [OURS]: `${SITE}/r/{style}/{name}.json` }
  const ui = path.relative(project.cwd, config.resolvedPaths.ui)
  if (ui.startsWith("..")) throw new Stop(`The components of this app live in another package (${ui}). Run this there, in the package that has them.`)
  return config
}

/** What the project looked like when things were installed. A different style is a different component. */
export const snapshot = (config) => ({ style: config.style, iconLibrary: config.iconLibrary, tsx: config.tsx, rsc: config.rsc, prefix: config.tailwind.prefix ?? "", aliases: config.aliases })

export function isTailwind3(project) {
  const p = project.packageJson, v = { ...p.dependencies, ...p.devDependencies }.tailwindcss
  return /^[\^~]?3\./.test(v ?? "")
}

const flaky = (error) => /ENOTFOUND|EAI_AGAIN|ECONN|socket|network|timed? ?out|terminated|fetch failed/i.test(`${error?.message} ${error?.cause?.code ?? ""} ${error?.cause?.message ?? ""}`)
/** Three tries, a little apart. A dropped connection is not worth stopping for. */
async function patiently(work) {
  for (let i = 0; ; i++) {
    try { return await work() } catch (error) {
      if (i === 2 || !flaky(error)) throw error
      await new Promise((r) => setTimeout(r, 400 * 3 ** i))
    }
  }
}

/** Every file belongs to the item it was published as, whatever it came along with. */
function ownerOf(f, name) {
  const base = path.basename(f.path).replace(/\.\w+$/, ""), ours = /(^|\/)(lib|components)\/holdfast-ui\/[^/]+$/.exec(f.path)
  if (name.startsWith(`${OURS}/`) && ours) return `${OURS}/${ours[2] === "lib" ? "lib-" : ""}${base}`
  // From shadcn/ui or from us, a shadcn/ui part is a shadcn/ui part. Another registry's file is its own.
  if ((f.type === "registry:ui" || base === "use-mobile") && (name.startsWith(`${OURS}/`) || !/[/:]/.test(name))) return base
  return name
}

export async function fetchItem(name, config, project) {
  if (name.startsWith(`${OURS}/`)) {
    const style = await styleName(config)
    if (!style.startsWith("base-")) throw new Stop(`${name} needs shadcn/ui on Base UI (a "base-…" style). This project uses "${config.style}". Everything else here still works: add, track and update shadcn/ui parts, audit, theme.`)
    if (isTailwind3(project)) throw new Stop(`${name} needs Tailwind CSS v4. This project uses v3.`)
  }
  let result
  try { result = await patiently(() => render([name], config)) } catch (error) {
    const m = String(error?.message ?? error)
    if (/not found|404/i.test(m)) {
      // It may be there, and something it needs is not.
      const lost = /https?:\/\/[^\s"']+\.json/.exec(m)?.[0]
      if (/^[\w-]+$/.test(name) && fs.existsSync(new URL(`../skills/holdfast-ui/references/components/${name}.md`, import.meta.url))) throw new Stop(`"${name}" was not found at shadcn/ui. It is one of ours: ${OURS}/${name}`)
      throw new Stop(`"${name}" was not found. Check the name, and that its registry is in components.json.${lost && !lost.endsWith(`/${name.split("/").pop()}.json`) ? ` Missing: ${lost}` : ""}`)
    }
    if (flaky(error)) throw new Stop(`Could not reach the registry for "${name}". Check the connection and try again.`)
    throw new Stop(`"${name}" could not be read: ${m.split("\n")[0]}`)
  }
  if (result.refused.length) throw new Stop(`Refused: "${name}" wants to write ${result.refused.join(", ")}, which is not a place for a component.`)
  for (const f of result.files) {
    project.allow(f.path)
    f.item = ownerOf(f, name)
  }
  if (Object.keys(result.envVars).length) result.note = `${name} mentions environment variables (${Object.keys(result.envVars).join(", ")}). They were not written.`
  return result
}

/** Every published version of one component that we know, newest first. */
export async function originalsOf(component, styles) {
  const found = []
  for (const style of styles) {
    const url = `${SITE}/originals/${style}/${component}.json`
    try {
      const text = url.startsWith("http") ? await patiently(() => fetch(url, { signal: AbortSignal.timeout(15_000) })).then((r) => (r.ok ? r.text() : r.status === 404 ? null : Promise.reject(new Error(String(r.status))))) : fs.existsSync(url) ? fs.readFileSync(url, "utf8") : null
      if (text) found.push(...JSON.parse(text).versions.map((v) => ({ ...v, style })))
    } catch { throw new Stop(`Could not load the known versions of ${component} from ${SITE}. Try again, or name the commit that has the untouched file: track ${component} --from <commit>`) }
  }
  return found.sort((a, b) => (a.date < b.date ? 1 : -1))
}
