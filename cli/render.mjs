// Renders registry items exactly as `shadcn add` would write them into this
// project, in memory. Nothing is installed and nothing is written.
//
// The flow follows packages/shadcn/src/utils/dry-run.ts in shadcn-ui/ui
// (MIT, (c) 2023 shadcn). It uses internal modules of @shadcn/registry, so the
// version is pinned and tests/unit/render.test.mjs compares the result with a
// real `shadcn add`.
import { existsSync } from "node:fs"
import path from "node:path"

const load = (name) => import(`@shadcn/registry/internal/${name}`)
let modules
async function internals() {
  if (modules) return modules
  const [env, fonts, config, info, api, defaults, resolver, tf, ...rest] = await Promise.all([
    load("env-helpers"), load("font-markers"), load("get-config"), load("get-project-info"), load("registry/api"), load("registry/config"), load("registry/resolver"), load("transformers/index"),
    load("transformers/transform-import"), load("transformers/transform-rsc"), load("transformers/transform-css-vars"), load("transformers/transform-tw-prefix"), load("transformers/transform-icons"), load("transformers/transform-menu"), load("transformers/transform-aschild"), load("transformers/transform-rtl"), load("transformers/transform-font"), load("transformers/transform-cleanup"),
    load("updaters/update-files"), load("updaters/update-css"), load("updaters/update-css-vars"),
  ])
  const vars = rest.pop(), css = rest.pop(), files = rest.pop()
  const [i, r, c, p, ic, m, a, rtl, f, cl] = rest
  // Upstream takes "use client" out of every second file only, because its pattern
  // remembers where the last match ended. A file it cannot read resets that, so
  // the same source always gives the same text here.
  const transformRsc = (code, options) => { if (!options.config.rsc) r.transformRsc("@reset", { ...options, filename: "reset.css" }); return r.transformRsc(code, options) }
  const steps = [i.transformImport, transformRsc, c.transformCssVars, p.transformTwPrefixes, ic.transformIcons, m.transformMenu, a.transformAsChild, rtl.transformRtl, f.transformFont, cl.transformCleanup]
  modules = { ...env, ...fonts, ...config, ...info, ...api, ...defaults, ...resolver, transform: tf.transform, steps, ...files, transformCss: css.transformCss, addCssVars: vars.transformCssVars }
  return modules
}

export async function readConfig(cwd) {
  const m = await internals()
  return m.getConfig(cwd)
}

/** The style name the source is asked for: `new-york` is `new-york-v4` in a Tailwind v4 project. */
export async function styleName(config) {
  const m = await internals()
  return m.configWithDefaults(config).style
}

/** The text a published file would have after installation in this project. */
export async function renderText(file, config) {
  const m = await internals()
  const baseColor = config.tailwind.baseColor ? await m.getRegistryBaseColor(config.tailwind.baseColor) : undefined
  return m.transform({ filename: file.path, raw: file.content, config, baseColor, transformJsx: !config.tsx, isRemote: false, supportedFontMarkers: [] }, m.steps)
}

/** The project's stylesheet with the variables and rules an item needs. Existing values are never changed. */
export async function renderCss(current, { cssVars, css }, config) {
  const m = await internals()
  let out = current
  if (Object.keys(cssVars).length) out = await m.addCssVars(out, cssVars, config, { overwriteCssVars: false, tailwindVersion: (await m.getProjectInfo(config.resolvedPaths.cwd))?.tailwindVersion ?? "v4" })
  if (Object.keys(css).length) out = await m.transformCss(out, css)
  return out
}

/** @returns {Promise<{files: {path: string, content: string, type: string}[], dependencies: string[], devDependencies: string[], cssVars: object, css: object, envVars: object}>} */
export async function render(items, config) {
  const m = await internals()
  const cwd = config.resolvedPaths.cwd
  const tree = await m.resolveRegistryTree(items, m.configWithDefaults(config))
  if (!tree) throw new Error(`Nothing found for ${items.join(", ")}`)
  const files = tree.files ?? []
  const [projectInfo, baseColor] = await Promise.all([m.getProjectInfo(cwd), config.tailwind.baseColor ? m.getRegistryBaseColor(config.tailwind.baseColor) : undefined])
  const { loadConfig } = await import("tsconfig-paths")
  let tsConfig
  try { tsConfig = loadConfig(cwd) } catch { tsConfig = { resultType: "failed" } }
  const place = { isSrcDir: projectInfo?.isSrcDir, framework: projectInfo?.framework.name }
  const planned = m.getPlannedFilePaths(files, config, place)
  const markers = m.getSupportedFontMarkers([tree])
  const out = [], refused = []
  for (let index = 0; index < files.length; index++) {
    const file = files[index]
    if (!file.content) continue
    // The official resolver quietly strips these. Nobody writes them by accident.
    if (/(^|[\\/])\.\.([\\/]|$)/.test(decodeURIComponent(file.target ?? ""))) { refused.push(file.target); continue }
    let target = m.resolveFilePath(file, config, { ...place, commonRoot: m.findCommonRoot(files.map((f) => f.path), file.path), fileIndex: index })
    if (!target) { refused.push(file.target ?? file.path); continue }
    if (!config.tsx) target = target.replace(/\.tsx?$/, (x) => (x === ".tsx" ? ".jsx" : ".js"))
    const verbatim = m.isEnvFile(target) || file.type === "registry:file" || file.type === "registry:item"
    let content = file.content
    if (!verbatim) {
      content = await m.transform({ filename: file.path, raw: file.content, config, baseColor, transformJsx: !config.tsx, isRemote: false, supportedFontMarkers: markers }, m.steps)
      content = await m.rewriteResolvedImportsInContent({ config, content, filePaths: planned, projectInfo, resolvedPath: target, tsConfig })
    }
    out.push({ path: path.relative(cwd, target).split(path.sep).join("/"), content, type: file.type ?? "registry:ui", exists: existsSync(target) })
  }
  return { files: out, refused, dependencies: [...new Set(tree.dependencies ?? [])], devDependencies: [...new Set(tree.devDependencies ?? [])], cssVars: tree.cssVars ?? {}, css: tree.css ?? {}, envVars: tree.envVars ?? {} }
}
