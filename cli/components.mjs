// add, track, status, update and resolve.
import path from "node:path"
import { mergeInStyle, styleOf } from "./format.mjs"
import { fingerprint, isClient, makeRivals } from "./merge.mjs"
import fs from "node:fs"
import { git, HOME, sha, Stop } from "./project.mjs"
import { renderCss, renderText, styleName } from "./render.mjs"
import { fetchItem, loadConfig, originalsOf, OURS, snapshot } from "./source.mjs"
import { findDamage } from "./syntax.mjs"

const today = () => new Date().toISOString().slice(0, 10)
const isCode = (file) => /\.[jt]sx?$/.test(file)
/** Of the stored original, letter for letter: tells us when somebody or some tool changed it. */
const seal = (text) => sha(text.replace(/\r\n/g, "\n"))
const mark = (text, file) => (isCode(file) ? sha(fingerprint(text, file)) : sha(text.replace(/\r\n/g, "\n")))

/** Names the project added to its Tailwind theme, so `shadow-card` is known to be a shadow. */
function rivalsFor(project, config) {
  const file = config.tailwind.css, css = file && project.has(file) ? project.read(file) : "", theme = {}
  for (const [, group, name] of css.matchAll(/--(color|radius|shadow|text|spacing|font|animate|ease|breakpoint|container|leading|tracking|blur)-([\w-]+)\s*:/g)) if (!/--/.test(name)) (theme[group] ??= []).push(name)
  return makeRivals(theme, config.tailwind.prefix || undefined)
}

async function checkConfig(project, config) {
  const now = snapshot(config), then = project.lock.config
  if (!then) { project.lock.config = now; return }
  const changed = Object.keys(now).filter((k) => JSON.stringify(now[k]) !== JSON.stringify(then[k]))
  if (changed.length) throw new Stop(`components.json changed since these components were installed (${changed.map((k) => `${k}: ${JSON.stringify(then[k])} → ${JSON.stringify(now[k])}`).join("; ")}). An update would replace the whole look, not just what is new. Change it back, or start over: delete ${HOME}/ and holdfast-ui.json, then track your components again.`)
}

export async function add(project, names, { io, install = true }) {
  const config = await loadConfig(project), wrote = [], kept = [], untracked = [], needs = new Set()
  await checkConfig(project, config)
  const results = []
  for (const name of names) results.push({ name, ...(await fetchItem(name, config, project)) })
  for (const r of results) for (const d of r.dependencies) needs.add(d)
  const missing = project.missing([...needs])
  if (missing.length && install) { io.out(`Installing ${missing.join(", ")}`); project.install(missing) }

  const seen = new Set()
  for (const r of results) for (const f of r.files) {
    if (seen.has(f.path)) continue
    seen.add(f.path)
    const m = mark(f.content, f.path)
    if (!project.has(f.path)) { project.commit([{ path: f.path, text: f.content }]); project.record(f.path, { item: f.item, text: f.content, kind: "installed", mark: seal(f.content) }); wrote.push(f.path) }
    else if (project.lock.files[f.path]) kept.push(f.path)
    else if (mark(project.read(f.path), f.path) === m) { project.record(f.path, { item: f.item, text: f.content, kind: "exact", mark: seal(f.content) }); kept.push(f.path) }
    else {
      const found = await findOriginal(project, config, f.path, f.item, f.content).catch((e) => (e instanceof Stop ? null : Promise.reject(e)))
      if (found) { project.record(f.path, { item: f.item, text: found.text, kind: found.kind, mark: seal(found.text) }); kept.push(f.path) } else untracked.push(f.path)
    }
  }
  for (const r of results) {
    for (const f of r.files) project.lock.items[f.item] ??= { since: today() }
    const css = config.tailwind.css
    if (css && project.has(css) && (Object.keys(r.cssVars).length || Object.keys(r.css).length)) { const before = project.read(css), after = await renderCss(before, withoutTheirs(project, css, r), config); if (after !== before) { project.commit([{ path: css, text: after }]); io.out(`Added missing variables to ${css}`) } }
    if (r.note) io.out(r.note)
  }
  project.saveLock()
  for (const p of wrote) io.out(`+ ${p}`)
  for (const p of kept) io.out(`= ${p}  (yours, not touched)`)
  for (const p of untracked) io.out(`? ${p}  (yours, not touched, and not tracked: no original found. See "track")`)
  if (missing.length && !install) io.out(`\nThese packages are missing: ${project.installCommand(missing).join(" ")}`)
  return { wrote, kept, untracked }
}

const tokens = (s) => { const m = new Map(); for (const t of s.split(/[\s"'`;,(){}<>]+/)) if (t) m.set(t, (m.get(t) ?? 0) + 1); return m }
function similarity(a, b) {
  let shared = 0, all = 0
  for (const k of new Set([...a.keys(), ...b.keys()])) { const x = a.get(k) ?? 0, y = b.get(k) ?? 0; shared += Math.min(x, y); all += Math.max(x, y) }
  return all ? shared / all : 1
}

/** The version this file started from: proven when it matches exactly, a guess otherwise. */
async function findOriginal(project, config, file, component, current) {
  const mine = project.read(file), mineMark = mark(mine, file)
  if (current && mark(current, file) === mineMark) return { text: current, kind: "exact", date: "today" }
  const style = await styleName(config), styles = [...new Set([config.style, style])]
  const versions = component.startsWith("@") && !component.startsWith(`${OURS}/`) ? [] : await originalsOf(component.replace(`${OURS}/`, ""), component.startsWith(OURS) ? [`holdfast-ui/${style}`] : styles)
  const candidates = []
  for (const v of versions) {
    const f = v.files?.find((x) => file.endsWith(x.path.replace(/^.*\/(ui|components|lib|hooks)\//, "$1/"))) ?? { path: `ui/${component}.tsx`, content: v.text }
    if (!f.content) continue
    const text = await renderText(f, config)
    candidates.push({ text, date: v.date, commit: v.commit, mark: mark(text, file) })
  }
  if (current) candidates.unshift({ text: current, date: today(), mark: mark(current, file) })

  let first = null
  if (project.isGit) {
    const log = git(project.cwd, "log", "--follow", "--format=%H %cs", "--name-only", "--", file)?.trim().split(/\n\n?/) ?? []
    if (log.length >= 2) { const [commit, date] = log.at(-2).split(" "); first = { date, text: git(project.cwd, "show", `${commit}:${log.at(-1)}`) ?? git(project.cwd, "show", `${commit}:./${file}`) } }
  }
  // Being the same as an old version proves little when a newer one had long been
  // out: somebody may have put the old look back by hand, and that is an edit.
  const judge = (c, day) => ({ ...c, similarity: 1, kind: candidates.some((n) => n.mark !== c.mark && n.date > c.date && (Date.parse(day) - Date.parse(n.date)) / 864e5 > 30) ? "inferred" : "exact" })
  if (first?.text) { const m = mark(first.text, file), hit = candidates.find((c) => c.mark === m); if (hit) return judge(hit, first.date) }
  const same = candidates.find((c) => c.mark === mineMark)
  if (same) return judge(same, today())

  const style_ = await styleOf(project.at(file), mine), own = tokens(mine)
  let best = null
  for (const c of candidates) {
    if (first && c.date > first.date) continue
    const score = similarity(own, tokens(await style_.format(c.text).catch(() => c.text)))
    if (!best || score > best.similarity) best = { ...c, similarity: score }
  }
  if (!best || best.similarity < 0.5) return null
  return { ...best, kind: "inferred" }
}

export async function track(project, names, { io, from }) {
  const config = await loadConfig(project), out = []
  await checkConfig(project, config)
  for (const name of names) {
    const item = await fetchItem(name, config, project)
    for (const f of item.files) {
      if (!project.has(f.path)) continue
      if (project.lock.files[f.path] && !from && !damage(project, f.path)) { out.push({ file: f.path, kind: project.lock.files[f.path].base, already: true }); continue }
      if (f.item !== name && from) continue
      let found
      if (from) {
        const text = git(project.cwd, "show", `${from}:./${f.path}`)
        if (text === null) throw new Stop(`${f.path} is not in commit ${from}.`)
        found = { text, kind: "exact", date: from }
      } else found = await findOriginal(project, config, f.path, f.item, f.content)
      if (found) { project.record(f.path, { item: f.item, text: found.text, kind: found.kind, mark: seal(found.text) }); project.lock.items[f.item] ??= { since: today() } }
      out.push({ file: f.path, kind: found?.kind ?? null, date: found?.date, similarity: found?.similarity })
    }
  }
  project.saveLock()
  for (const o of out) io.out(o.already ? `= ${o.file}  already tracked` : o.kind === "exact" ? `✓ ${o.file}  original found (${o.date})` : o.kind === "inferred" ? `~ ${o.file}  ${o.similarity === 1 ? `same as the version from ${o.date}, but a newer one was out when it came into this project` : `closest version is from ${o.date}, ${Math.round(o.similarity * 100)}% alike`}. The first update will only be shown to you, not written.` : `✗ ${o.file}  too different from every version we know, not tracked. If a commit has the untouched file: track <name> --from <commit>`)
  return out
}

/** Parts in the project's own folder that are not tracked yet, by the name they would have upstream. */
export async function untrackedParts(project) {
  const { readdirSync } = await import("node:fs"), config = await loadConfig(project), dir = path.relative(project.cwd, config.resolvedPaths.ui).split(path.sep).join("/")
  if (dir.startsWith("..") || !project.has(dir)) return []
  return readdirSync(project.at(dir)).filter((f) => /^[a-z][\w-]*\.[jt]sx$/.test(f) && !project.lock.files[`${dir}/${f}`]).map((f) => ({ path: `${dir}/${f}`, name: f.replace(/\.\w+$/, "") }))
}

/** Finds the originals of parts that were there before us. What has none is left out, without a word against it. */
export async function trackExisting(project, parts) {
  const config = await loadConfig(project), found = [], queue = [...parts]
  await checkConfig(project, config)
  let offline = false
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let part; (part = queue.shift()); ) {
      try {
        const item = await fetchItem(part.name, config, project), f = item.files.find((x) => x.path === part.path)
        const original = f && (await findOriginal(project, config, part.path, part.name, f.content))
        if (!original) continue
        project.record(part.path, { item: part.name, text: original.text, kind: original.kind, mark: seal(original.text) })
        project.lock.items[part.name] ??= { since: today() }
        found.push(part.path)
      } catch (error) { if (!(error instanceof Stop)) throw error; offline ||= /Could not reach/.test(error.message) }
    }
  }))
  return { found, offline }
}

/**
 * What an item needs in the stylesheet, less what our theme already brings: a second copy
 * in the project's own file would win over the theme, and stay behind when that is updated.
 */
function withoutTheirs(project, css, { cssVars, css: rules }) {
  const sheet = path.posix.join(path.posix.dirname(css), "holdfast-ui.css")
  if (!/@import\s+["']\.\/holdfast-ui\.css["']/.test(project.read(css)) || !project.has(sheet)) return { cssVars, css: rules }
  const theme = project.read(sheet), left = (all, has) => Object.fromEntries(Object.entries(all).filter(([name]) => !has(name)))
  const vars = Object.entries(cssVars).map(([group, all]) => [group, left(all, (name) => theme.includes(`--${name}:`))]).filter(([, all]) => Object.keys(all).length)
  return { cssVars: Object.fromEntries(vars), css: left(rules, (name) => name.startsWith("@keyframes") && theme.includes(`${name} {`)) }
}

const bare = (p) => p.replace(/\.[cm]?[jt]sx?$/, "").replace(/\/index$/, "")
/** Answers "does this import mean that file?" for the whole repository. In doubt yes: the answer keeps a file from being deleted. */
function importsIn(project) {
  const files = project.importers(), top = project.top, homes = new Map(), packages = new Map()
  const known = files.map((f) => ({ file: f, end: `/${bare(f.split(path.sep).join("/"))}` }))
  /** The folder of the package a file is in. */
  const homeOf = (dir) => {
    if (!homes.has(dir)) homes.set(dir, fs.existsSync(path.join(dir, "package.json")) || dir === top || path.dirname(dir) === dir ? dir : homeOf(path.dirname(dir)))
    return homes.get(dir)
  }
  const packageOf = (dir) => { if (!packages.has(dir)) { let p = {}; try { p = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")) } catch { /* none */ } packages.set(dir, p) } return packages.get(dir) }
  /** From npm, and so nothing in this repository. */
  const isForeign = (name, dir) => {
    for (let d = dir; ; d = path.dirname(d)) {
      const p = packageOf(d), wanted = { ...p.dependencies, ...p.devDependencies, ...p.peerDependencies }[name]
      if (wanted && !/^(workspace|file|link|portal):/.test(wanted)) return true
      const at = path.join(d, "node_modules", name)
      if (fs.existsSync(at)) return fs.realpathSync(at).split(path.sep).includes("node_modules")
      if (d === top || path.dirname(d) === d) return false
    }
  }
  const means = (from, importer, target) => {
    const spec = bare(from.replace(/\?.*$/, "")), end = bare(target.split(path.sep).join("/"))
    if (spec.startsWith(".")) return path.resolve(path.dirname(importer), spec).split(path.sep).join("/") === end
    const parts = spec.replace(/^#/, "").split("/").filter(Boolean)
    if (parts.at(-1) !== end.split("/").at(-1)) return false
    const here = homeOf(path.dirname(importer)), there = homeOf(path.dirname(target)), own = packageOf(there).name
    if (own && `${spec}/`.startsWith(`${own}/`)) return true
    if (isForeign(parts.slice(0, spec.startsWith("@") ? 2 : 1).join("/"), here)) return false
    // An alias, "@/shared/kit/button" or "@ui/button". It means whatever fits most of it, in its own package first.
    for (let k = 0; k < parts.length; k++) {
      const tail = `/${parts.slice(k).join("/")}`, fits = known.filter((x) => x.file !== importer && x.end.endsWith(tail)), near = fits.filter((x) => homeOf(path.dirname(x.file)) === here)
      // The bare file name alone does not say which of several is meant.
      if (fits.length) return (near.length && k < parts.length - 1 ? near : fits).some((x) => x.file === target)
    }
    return true
  }
  return { files, means }
}
/** Every file in the repository that imports one of these. Paths as seen from the project. */
function usersOf(project, wanted, imports) {
  const targets = wanted.map((f) => [project.at(f), f]), words = targets.map(([t]) => path.basename(bare(t))), out = []
  for (const file of imports.files) {
    if (targets.some(([t]) => t === file)) continue
    const text = fs.readFileSync(file, "utf8")
    if (!words.some((w) => text.includes(w))) continue
    for (const [, from] of text.matchAll(/(?:\bfrom|\bimport|\brequire)\s*\(?\s*["'`]([^"'`\n]+)["'`]/g)) for (const [at, target] of targets) if (imports.means(from, file, at)) out.push({ file: path.relative(project.cwd, file).split(path.sep).join("/"), target })
  }
  return out
}

/** Takes components out again, with the helpers nothing else uses. */
export async function remove(project, names, { io, force = false, dryRun = false }) {
  const lock = project.lock, itemOf = (n) => (lock.items[n] ? n : `${OURS}/${n}`)
  const missing = names.filter((n) => !Object.values(lock.files).some((f) => f.item === itemOf(n)))
  if (missing.length) throw new Stop(`Not installed with this command: ${missing.join(", ")}. See "status".`)
  const gone = new Set(names.map(itemOf)), filesOf = (item) => Object.keys(lock.files).filter((p) => lock.files[p].item === item)
  const wanted = [...gone].flatMap(filesOf), imports = importsIn(project), users = usersOf(project, wanted, imports)
  if (users.length) throw new Stop(`Still in use, so nothing was removed:\n${users.map((u) => `  ${u.target}  by ${u.file}`).join("\n")}`)
  // Our helpers and the layouts' own parts: out as well, once nobody imports them.
  for (let again = true; again; ) {
    again = false
    for (const item of new Set(Object.values(lock.files).map((f) => f.item))) if (!gone.has(item) && item.startsWith(`${OURS}/lib-`)) { const all = [...gone].flatMap(filesOf), mine = filesOf(item); if (!usersOf(project, mine, imports).filter((u) => !all.includes(u.file)).length) { gone.add(item); again = true } }
  }
  const files = [...gone].flatMap(filesOf).filter((p) => project.has(p)), changed = files.filter((p) => mark(project.read(p), p) !== mark(project.base(p) ?? "", p))
  if (changed.length && !force) throw new Stop(`You changed ${changed.join(", ")}. Add --force to remove it anyway (a copy goes to ${HOME}/backup).`)
  if (!dryRun) { project.erase(files); for (const item of gone) { for (const p of filesOf(item)) project.forget(p); delete lock.items[item] } project.saveLock() }
  for (const p of files) io.out(`- ${p}${dryRun ? "  would be removed" : ""}`)
  io.out("shadcn/ui parts, variables and packages that came along were left, because other code may use them.")
}

/** What is wrong with a stored original, if anything. */
function damage(project, p) {
  const base = project.base(p)
  if (base === null) return `${project.basePath(p)} is missing.`
  return seal(base) === project.lock.files[p].mark ? null : `${project.basePath(p)} is not what was stored there. Formatters have to leave ${HOME}/ alone.`
}

/** What each tracked file would become. Reads only. */
async function plan(project, only, io) {
  const lock = project.lock, items = [...new Set(Object.values(lock.files).map((f) => f.item))].filter((n) => !only?.length || only.includes(n) || only.includes(n.replace(`${OURS}/`, "")))
  if (only?.length && !items.length) throw new Stop(`Not tracked: ${only.join(", ")}. See "status".`)
  const config = await loadConfig(project)
  await checkConfig(project, config)
  const rivals = rivalsFor(project, config), out = []
  // Eight at a time: quick, and polite to the registry.
  const queue = [...items], fetched = new Map()
  await Promise.all(Array.from({ length: 8 }, async () => { for (let n; (n = queue.shift()); ) fetched.set(n, await fetchItem(n, config, project).catch((error) => ({ error }))) }))
  for (const name of items) {
    const r = fetched.get(name)
    if (r.error) { if (!(r.error instanceof Stop)) throw r.error; out.push({ item: name, error: r.error.message, files: [] }); continue }
    const theirs = new Map(r.files.filter((f) => f.item === name).map((f) => [f.path, f])), files = []
    // One damaged original stops its own component, not all of them.
    const damaged = Object.keys(lock.files).filter((p) => lock.files[p].item === name && project.has(p) && theirs.has(p)).map((p) => damage(project, p)).filter(Boolean)
    if (damaged.length) { out.push({ item: name, error: `${damaged.join(" ")} Restore it from git, or run: track ${name}`, files: [] }); continue }
    for (const [path, entry] of Object.entries(lock.files).filter(([, f]) => f.item === name)) {
      const now = theirs.get(path)
      if (!project.has(path)) { files.push({ path, how: "deleted" }); continue }
      if (!now) { files.push({ path, how: "gone" }); continue }
      const mine = project.read(path), base = project.base(path)
      if (!isCode(path)) { files.push({ path, how: mine === now.content ? "same" : mine === base ? "theirs" : now.content === base ? "yours" : "conflict", text: now.content, theirs: now.content, conflicts: mine === base || now.content === base ? [] : [{ check: "Both changed, and this is not a code file" }], notes: [], kind: entry.base }); continue }
      const differ = (a, b) => mark(a, path) !== mark(b, path) || (config.rsc && isClient(a) !== isClient(b)), changed = differ(mine, base), newer = differ(now.content, base)
      if (!newer) { files.push({ path, how: "yours", changed, text: mine, theirs: now.content, conflicts: [], notes: [], kind: entry.base }); continue }
      const style = await styleOf(project.at(path), mine, base)
      if (!style.known) { files.push({ path, how: "conflict", changed, text: mine, theirs: now.content, conflicts: [{ check: style.broken ? `This file has a syntax error (${style.broken}). Fix it and try again.` : `Could not work out how this file is formatted (${Math.round(style.distance * 100)}% of the lines differ from every guess). Format it with Prettier and try again.` }], notes: [], kind: entry.base }); continue }
      const m = await mergeInStyle(base, mine, now.content, style, { name: path, rivals })
      files.push({ path, changed, theirs: now.content, kind: entry.base, ...m, how: m.conflicts.length ? "conflict" : m.how })
    }
    for (const [path, f] of theirs) if (!lock.files[path]) files.push({ path, how: project.has(path) ? "untracked" : "new", text: f.content, theirs: f.content, conflicts: [], notes: [] })
    // Something it did not need before comes along as an item of its own.
    for (const f of r.files) if (f.item !== name && !lock.files[f.path] && !project.has(f.path)) files.push({ path: f.path, item: f.item, how: "new", text: f.content, theirs: f.content, conflicts: [], notes: [] })
    out.push({ item: name, needs: [...new Set(r.files.map((f) => f.item))].filter((n) => n !== name && n.startsWith(`${OURS}/`)), files, dependencies: r.dependencies, cssVars: r.cssVars, css: r.css, note: r.note })
  }
  void io
  return { config, items: out }
}

export async function status(project, { io, json }) {
  const { items } = await plan(project, null, io)
  const rows = items.flatMap((i) => (i.error ? [{ item: i.item, state: i.error }] : i.files.map((f) => ({ item: i.item, file: f.path, yours: f.how === "deleted" ? "deleted" : f.changed ? "changed" : "as installed", upstream: ["yours", "same"].includes(f.how) ? "nothing new" : f.how === "gone" ? "no longer published" : f.how === "conflict" ? "new, needs you" : "new", original: f.kind }))))
  if (json) io.out(JSON.stringify(rows, null, 2))
  else if (!rows.length) io.out("Nothing is tracked yet. Use add for new components, track for ones you already have.")
  else for (const r of rows) io.out(r.state ? `! ${r.item}: ${r.state}` : `${r.upstream === "nothing new" ? " " : "↑"} ${r.file}  yours: ${r.yours}, upstream: ${r.upstream}${r.original === "inferred" ? " (original is a guess)" : ""}`)
  return rows
}

const waitingFile = (p, what) => `${HOME}/conflicts/${p}.${what}`
const pending = (project, p) => JSON.parse(project.read(waitingFile(p, "json")))
const editedByHand = (project, p) => project.has(waitingFile(p, "json")) && project.has(waitingFile(p, "conflict")) && sha(project.read(waitingFile(p, "conflict"))) !== pending(project, p).accept

/** An older decision that nobody needs to take any more. What was written by hand is put aside, not dropped. */
function clearWaiting(project, paths, io) {
  for (const p of paths) {
    if (!project.has(waitingFile(p, "json"))) continue
    if (editedByHand(project, p)) io.out(`! ${p} no longer needs the merge you had begun. It is in ${project.keep(`${p}.conflict`, project.read(waitingFile(p, "conflict")))}`)
    for (const ext of ["conflict", "theirs", "json"]) fs.rmSync(project.at(waitingFile(p, ext)), { force: true })
    project.prune(waitingFile(p, "json"))
  }
}

const words = (c) => c.check ?? (c.clashes ? c.clashes.map((x) => `original ${x.original || "(nothing)"}, yours ${x.yours || "(removed)"}, upstream ${x.theirs || "(removed)"}`).join("; ") + (c.place ? `  in ${c.place}` : "") : "Both changed the same lines")
/** Lines of your file that would disappear or change. */
function wouldChange(mine, result) {
  const left = new Map()
  for (const l of result.split("\n").map((x) => x.trim())) left.set(l, (left.get(l) ?? 0) + 1)
  return mine.replace(/\r\n/g, "\n").split("\n").map((l, i) => ({ n: i + 1, l: l.trim() })).filter(({ l }) => { if (!l) return false; const n = left.get(l) ?? 0; if (n) { left.set(l, n - 1); return false } return true })
}

export async function update(project, names, { io, dryRun = false, force = false, install = false, json = false }) {
  const { config, items } = await plan(project, names, io)
  const report = { updated: [], kept: [], waiting: [], failed: [] }
  // Helpers first. What needs one that is still waiting waits too, or the two would not fit.
  items.sort((a, b) => (a.needs?.length ?? 0) - (b.needs?.length ?? 0))
  const held = new Set()
  for (const it of items) {
    if (it.error) { report.failed.push({ item: it.item, reason: it.error }); continue }
    const active = it.files.filter((f) => !["deleted", "gone", "untracked"].includes(f.how)), writes = active.filter((f) => ["theirs", "merged", "new"].includes(f.how))
    for (const f of it.files) { if (f.how === "gone") io.out(`! ${f.path} is no longer part of ${it.item}. It stays, and will not be updated any more.`); if (f.how === "untracked") io.out(`! ${f.path} now belongs to ${it.item}, but you already have a file there. It was left alone.`) }
    const waitsFor = it.needs.filter((n) => held.has(n))
    if (waitsFor.length && (writes.length || active.some((f) => f.how === "conflict"))) { held.add(it.item); report.failed.push({ item: it.item, reason: `needs the new ${waitsFor.join(", ")} first, which is waiting for you.` }); continue }
    const guesses = writes.filter((f) => f.kind === "inferred"), stuck = active.filter((f) => f.how === "conflict")
    if (!writes.length && !stuck.length) { report.kept.push(it.item); if (!dryRun) for (const f of active) if (f.theirs && project.base(f.path) !== f.theirs) project.record(f.path, { item: it.item, text: f.theirs, kind: f.kind === "inferred" ? "inferred" : "installed", mark: seal(f.theirs) }); if (!dryRun) clearWaiting(project, it.files.map((f) => f.path), io); continue }

    if (stuck.length || guesses.length) {
      const files = [...stuck, ...guesses].map((f) => ({ path: f.path, reasons: stuck.includes(f) ? f.conflicts.map(words) : [], losing: stuck.includes(f) ? undefined : wouldChange(project.read(f.path), f.text), accept: sha(f.text), kind: f.kind }))
      const started = active.filter((f) => f.how !== "yours" && f.how !== "same" && editedByHand(project, f.path)).map((f) => f.path)
      // A merge somebody has begun by hand is finished or thrown away by them, not by us.
      if (started.length && started.every((p) => pending(project, p).mine === (project.has(p) ? sha(project.read(p)) : null))) { held.add(it.item); report.waiting.push({ item: it.item, files: [...files.filter((f) => !started.includes(f.path)), ...started.map((p) => ({ path: p, started: true, accept: sha(project.read(waitingFile(p, "conflict"))), reasons: ["You already edited the merged version, so it was not made again."] }))] }); continue }
      if (!dryRun) {
        for (const p of started) io.out(`! ${p} changed after its merge was prepared, so it was prepared again. What you had written in the old one is in ${project.keep(`${p}.conflict`, project.read(waitingFile(p, "conflict")))}`)
        const needs = { dependencies: it.dependencies, cssVars: it.cssVars, css: it.css }
        for (const f of active) if (f.how !== "yours" && f.how !== "same") project.commit([{ path: waitingFile(f.path, "conflict"), text: f.text }, { path: waitingFile(f.path, "theirs"), text: f.theirs }, { path: waitingFile(f.path, "json"), text: JSON.stringify({ item: f.item ?? it.item, for: it.item, state: stuck.includes(f) ? "conflict" : f.kind === "inferred" ? "preview" : "ready", accept: sha(f.text), mine: project.has(f.path) ? sha(project.read(f.path)) : null, needs }) + "\n" }])
      }
      held.add(it.item)
      report.waiting.push({ item: it.item, files })
      continue
    }
    const missing = project.missing(it.dependencies)
    if (missing.length && !install) { held.add(it.item); report.failed.push({ item: it.item, reason: `needs ${missing.join(", ")}. Run "${project.installCommand(missing).join(" ")}" first, or add --install.` }); continue }
    const dirty = force || dryRun ? [] : project.dirty(writes.filter((f) => f.how !== "new").map((f) => f.path))
    if (dirty.length) { held.add(it.item); report.failed.push({ item: it.item, reason: `${dirty.join(", ")} has changes that are not committed. Commit them first, or use --force (a copy goes to ${HOME}/backup).` }); continue }
    if (!dryRun) {
      if (missing.length) project.install(missing)
      const changes = writes.map((f) => ({ path: f.path, text: f.text })), css = config.tailwind.css
      if (css && project.has(css)) { const after = await renderCss(project.read(css), withoutTheirs(project, css, it), config); if (after !== project.read(css)) changes.push({ path: css, text: after }) }
      project.commit(changes)
      for (const f of active) { project.record(f.path, { item: f.item ?? it.item, text: f.theirs, kind: "installed", mark: seal(f.theirs) }); project.lock.items[f.item ?? it.item] ??= { since: today() } }
      clearWaiting(project, active.map((f) => f.path), io)
    }
    report.updated.push({ item: it.item, files: writes.map((f) => ({ path: f.path, how: f.how })), notes: writes.flatMap((f) => f.notes) })
    if (it.note) io.out(it.note)
  }
  if (!dryRun) project.saveLock()
  if (json) io.out(JSON.stringify(report, null, 2))
  else {
    const say = dryRun ? "would be updated" : "updated"
    // Several components bring the same shared file. Once is enough to read.
    const told = new Set(), once = (line) => { if (!told.has(line)) { told.add(line); io.out(line) } }
    for (const u of report.updated) { for (const f of u.files) once(`✓ ${f.path}  ${say}${f.how === "merged" ? ", your changes kept" : f.how === "new" ? " (new file)" : ""}`); for (const n of u.notes) io.out(`    look at this: ${n}`) }
    for (const w of report.waiting) for (const f of w.files) {
      if (f.started) io.out(`✋ ${f.path}  ${f.reasons[0]}\n    Finish ${waitingFile(f.path, "conflict")}, then: resolve ${w.item} --edited. To start again, delete that file and run update.`)
      else if (f.losing) { io.out(`~ ${f.path}  not written: its original is a guess. These lines of yours would change:`); for (const l of f.losing.slice(0, 12)) io.out(`    ${l.n}: ${l.l.slice(0, 150)}`); if (f.losing.length > 12) io.out(`    … and ${f.losing.length - 12} more`); io.out(`    Right? A person should decide: resolve ${w.item} --merged --accept ${f.accept}`) }
      else { io.out(`✋ ${f.path}  your file is untouched. ${f.reasons.length} place(s) need you:`); for (const r of f.reasons) io.out(`    ${r}`); io.out(`    See ${HOME}/conflicts/${f.path}.conflict, then: resolve ${w.item} --mine | --theirs | --edited`) }
    }
    for (const f of report.failed) io.out(`! ${f.item}: ${f.reason}`)
    io.out(`\n${report.updated.length} ${say}, ${report.kept.length} already up to date, ${report.waiting.length} waiting for you, ${report.failed.length} not possible`)
    if (report.updated.length && !dryRun) io.out("Merged is not the same as looking right. Open the pages that use them.")
  }
  return report
}

/** Ends what `update` left waiting. The choice is about the files that need a person; what merged cleanly goes in as merged. */
export async function resolve(project, name, choice, { io, accept, interactive, install = false }) {
  const belongs = (item) => item === name || item === `${OURS}/${name}`
  const jobs = Object.keys(project.waiting()).map((path) => ({ path, info: pending(project, path), text: project.has(waitingFile(path, "conflict")) ? project.read(waitingFile(path, "conflict")) : null, theirs: project.read(waitingFile(path, "theirs")) })).filter((j) => belongs(j.info.for ?? j.info.item))
  if (!jobs.length) throw new Stop(`Nothing is waiting for ${name}.`)
  const lost = jobs.filter((j) => j.text === null)
  if (lost.length) throw new Stop(`${lost.map((j) => waitingFile(j.path, "conflict")).join(", ")} is not there any more. Run "update ${name}" to make it again. Nothing was written.`)
  const settled = (j) => j.info.state === "ready", mineNow = (j) => (project.has(j.path) ? project.read(j.path) : null)
  const accepted = (accept ?? "").split(",")
  if (choice !== "mine" && !interactive) {
    const open = jobs.filter((j) => !settled(j) && !accepted.includes(j.info.accept) && !(choice === "edited" && accepted.includes(sha(j.text))))
    if (open.length) throw new Stop(`This replaces lines someone wrote, so a person should decide. If they have, repeat the command with --accept ${jobs.filter((j) => !settled(j)).map((j) => (choice === "edited" ? sha(j.text) : j.info.accept)).join(",")}`)
  }
  const writes = jobs.filter((j) => settled(j) || choice !== "mine")
  const later = writes.filter((j) => (mineNow(j) === null ? null : sha(mineNow(j))) !== j.info.mine)
  if (later.length) throw new Stop(`${later.map((j) => j.path).join(", ")} changed after the update looked at it, and this would undo that. Run "update ${name}" again first. Nothing was written.`)

  const changes = []
  for (const j of writes) {
    if (choice === "theirs" && !settled(j)) { changes.push({ path: j.path, text: isCode(j.path) && mineNow(j) !== null ? await (await styleOf(project.at(j.path), mineNow(j))).format(j.theirs) : j.theirs }); continue }
    if (/^(<{7}|\|{7}|={7}|>{7})/m.test(j.text)) throw new Stop(`${waitingFile(j.path, "conflict")} still has conflict markers.`)
    if (choice === "merged" && j.info.state === "conflict") throw new Stop(`${j.path} has real conflicts. Edit the .conflict file and use --edited, or choose --mine or --theirs.`)
    const bad = isCode(j.path) ? findDamage(j.text, j.path) : []
    if (bad.length) throw new Stop(`${j.path} would be broken: ${bad.join("; ")}`)
    changes.push({ path: j.path, text: j.text })
  }
  // New code can need new packages and variables, exactly as in a plain update.
  const needs = changes.length ? jobs[0].info.needs : null
  if (needs) {
    const missing = project.missing(needs.dependencies)
    if (missing.length && !install) throw new Stop(`This needs ${missing.join(", ")}. Run "${project.installCommand(missing).join(" ")}" first, or add --install. Nothing was written.`)
    if (missing.length) project.install(missing)
    const config = await loadConfig(project), css = config.tailwind.css
    if (css && project.has(css)) { const before = project.read(css), after = await renderCss(before, withoutTheirs(project, css, needs), config); if (after !== before) changes.push({ path: css, text: after }) }
  }
  project.commit(changes)
  for (const j of jobs) {
    project.record(j.path, { item: j.info.item, text: j.theirs, kind: "installed", mark: seal(j.theirs) })
    project.lock.items[j.info.item] ??= { since: today() }
    for (const ext of ["conflict", "theirs", "json"]) fs.rmSync(project.at(waitingFile(j.path, ext)), { force: true })
    project.prune(waitingFile(j.path, "json"))
  }
  project.saveLock()
  for (const j of jobs) io.out(`✓ ${j.path}  ${!writes.includes(j) ? "stays as it is; this version will not be offered again" : settled(j) && choice !== "edited" ? "updated, nothing of yours was in the way" : "written"}`)
  if (changes.length) io.out(`The files as they were are in ${HOME}/backup.`)
}
