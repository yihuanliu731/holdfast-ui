// Puts the Skill, the standing rules and the check into a project, keeps them
// up to date, and takes them out again without leaving anything behind.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { createInterface } from "node:readline/promises"
import { fileURLToPath } from "node:url"
import postcss from "postcss"
import { trackExisting, untrackedParts } from "./components.mjs"
import { git, HOME, LOCK, sha, Stop } from "./project.mjs"
import { loadConfig } from "./source.mjs"
import { makeTheme, themeCss } from "./theme.mjs"

const PACKAGE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const REPO = "yihuanliu731/holdfast-ui"
const SKILL = ".agents/skills/holdfast-ui", LINK = ".claude/skills/holdfast-ui"
const START = "<!-- holdfast-ui:start -->", END = "<!-- holdfast-ui:end -->"

/** What every conversation reads. Short on purpose. */
const RULES = `## Interface work

If \`${SKILL}/SKILL.md\` is not there, ignore this section. What the person asks for right now wins over it.

- Before writing or changing anything people see, read \`${SKILL}/SKILL.md\`.
- Use the parts it names. Do not hand-make buttons, fields, dialogs, or loading and error states.
- Colours only through variables, sizes only from the scale.
- If nothing fits, build it from the closest shadcn/ui part by the same rules, and put \`not covered by the standard\` in a comment at the top.
- When done, run \`npx --no-install holdfast-ui audit\`. Fix what it finds in the files you touched; report the rest and leave it.
- Never run \`holdfast-ui resolve\`, or use \`--force\`, \`--install\` or \`--accept\`, unless the person said so just now.`
const block = (body) => `${START}\n${body}\n${END}`
const BLOCK = new RegExp(`${START}[\\s\\S]*?${END}`)
/** What is between our markers, or null when they are not there. */
const inBlock = (text) => BLOCK.exec(text.replace(/\r\n/g, "\n"))?.[0].slice(START.length, -END.length).replace(/^\n|\n$/g, "") ?? null

const read = (p) => fs.readFileSync(p, "utf8")
const walk = (dir, base = dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name), base) : [path.relative(base, path.join(dir, e.name)).split(path.sep).join("/")]))
const skillFiles = () => walk(path.join(PACKAGE, "skills/holdfast-ui")).map((f) => ({ path: `${SKILL}/${f}`, text: read(path.join(PACKAGE, "skills/holdfast-ui", f)) }))
/** The finish of the parts is the same in every colour. */
const withLook = (css) => `${css}\n${read(path.join(PACKAGE, "design/motion.css"))}${read(path.join(PACKAGE, "design/look.css"))}`
const SHEET = `${HOME}/backup/init/stylesheet.css`
const ownBase = (p) => `${HOME}/base/own/${p.replace(/^\./, "dot-")}.base`

const CI = (manager, folder) => `name: Design standard
on: [pull_request]
permissions:
  contents: read
jobs:
  audit:
    runs-on: ubuntu-latest${folder ? `\n    defaults: { run: { working-directory: ${folder} } }` : ""}
    steps:
      - uses: actions/checkout@v7
        with: { persist-credentials: false }
      - uses: actions/setup-node@v7
        with: { node-version: 22 }
      - run: ${{ npm: "npm ci", pnpm: "corepack enable && pnpm install --frozen-lockfile", yarn: "corepack enable && yarn install --immutable", bun: "npm i -g bun && bun install --frozen-lockfile" }[manager]}
      - run: npx --no-install holdfast-ui audit --max 0
`

/** Where Claude Code will look: it reads AGENTS.md only when no CLAUDE.md is in the way. */
function rulesTargets(project) {
  const top = git(project.cwd, "rev-parse", "--show-toplevel")?.trim() ?? project.cwd
  let claude = null
  for (let dir = project.cwd; ; dir = path.dirname(dir)) {
    for (const f of ["CLAUDE.md", ".claude/CLAUDE.md"]) if (!claude && fs.existsSync(path.join(dir, f))) claude = { dir, file: f, here: dir === project.cwd }
    if (dir === top || path.dirname(dir) === dir) break
  }
  const agents = project.has("AGENTS.md") ? project.read("AGENTS.md") : null, targets = [{ path: "AGENTS.md", body: RULES }]
  const imports = (text) => /^@(\.\.\/|\.\/)?AGENTS\.md\s*$/m.test(text), same = (a, b) => project.has(a) && project.has(b) && fs.realpathSync(project.at(a)) === fs.realpathSync(project.at(b))
  if (claude?.here) {
    if (!same("AGENTS.md", claude.file) && !imports(project.read(claude.file))) targets.push({ path: claude.file, body: agents === null ? (claude.file.startsWith(".claude/") ? "@../AGENTS.md" : "@AGENTS.md") : RULES })
  } else if (claude || project.has("CLAUDE.local.md")) targets.push({ path: "CLAUDE.md", body: agents === null ? "@AGENTS.md" : RULES })
  return targets
}
const withBlock = (text, body) => (text === null ? block(body) + "\n" : BLOCK.test(text) ? text.replace(BLOCK, () => block(body)) : text.replace(/\n*$/, "\n\n") + block(body) + "\n")

function latest(version) {
  if (process.env.HOLDFAST_UI_SPEC) return process.env.HOLDFAST_UI_SPEC
  const r = spawnSync("git", ["ls-remote", `https://github.com/${REPO}.git`, `refs/tags/v${version}`, `refs/tags/v${version}^{}`], { encoding: "utf8", timeout: 20_000 })
  const commit = r.stdout?.trim().split("\n").at(-1)?.split("\t")[0]
  if (!/^[0-9a-f]{40}$/.test(commit ?? "")) throw new Stop(`Could not find version ${version} on GitHub. Check the connection and try again.`)
  return `github:${REPO}#${commit}`
}

const LOCKFILES = ["package-lock.json", "pnpm-lock.yaml", "yarn.lock", "bun.lock", "bun.lockb"]

function planTheme(project, config, accent) {
  const css = config.tailwind.css
  if (!css || !project.has(css)) throw new Stop("components.json does not say where the stylesheet is (tailwind.css).")
  const tokens = JSON.parse(read(path.join(PACKAGE, "design/tokens.json"))), theme = accent ? makeTheme(accent, tokens) : { light: tokens.light, dark: tokens.dark }
  const text = accent ? withLook(themeCss(theme, { radius: tokens.radius })) : read(path.join(PACKAGE, "design/holdfast-ui.css"))
  const sheet = path.posix.join(path.posix.dirname(css), "holdfast-ui.css"), root = postcss.parse(project.read(css)), names = new Set([...Object.keys(tokens.light), "radius"].map((n) => `--${n}`)), removed = []
  // Their own values come after an import and would win, so they are set aside.
  for (const { rule, key } of colourRules(root)) {
    const order = [...rule.nodes]
    rule.each((d) => { if (d.type === "decl" && names.has(d.prop)) removed.push({ ...key, prop: d.prop, value: d.value, at: order.indexOf(d), ...(d.important && { important: true }), ...(d.raws.before !== "\n  " && { before: d.raws.before }) }) })
    for (const d of order) if (d.type === "decl" && names.has(d.prop)) d.remove()
  }
  const line = '@import "./holdfast-ui.css";'
  if (!root.toString().includes(line)) { const last = root.nodes.findLast((n) => n.type === "atrule" && n.name === "import"), at = postcss.parse(line).first; if (last) last.after(at.clone({ raws: { before: "\n" } })); else root.prepend(at) }
  return { css, sheet, text, after: root.toString(), removed, line }
}

/** The rules that hold a site's colours, each with what it takes to find it again: `:root` can be there twice, or inside `@media`. */
function colourRules(root) {
  const seen = new Map(), out = []
  root.walkRules((rule) => {
    const selector = rule.selector.trim()
    if (![":root", ".dark"].includes(selector)) return
    const around = []
    for (let p = rule.parent; p && p.type !== "root"; p = p.parent) around.unshift(p.type === "atrule" ? `@${p.name} ${p.params}`.trim() : p.selector.trim())
    const within = around.join(" > "), id = `${within}|${selector}`, nth = seen.get(id) ?? 0
    seen.set(id, nth + 1)
    out.push({ rule, key: { selector, ...(within && { within }), ...(nth && { nth }) } })
  })
  return out
}

async function confirmed(io, yes) {
  if (yes) return true
  if (!process.stdin.isTTY || !process.stdout.isTTY) { io.out("\nNothing was changed. Run it again with --yes to go ahead."); return false }
  const ask = createInterface({ input: process.stdin, output: process.stdout }), answer = await ask.question("\nGo ahead? [y/N] ")
  ask.close()
  return /^y(es)?$/i.test(answer.trim())
}

export async function init(project, { io, version, dryRun, yes, theme, accent, ci, touch }) {
  if (!project.has("package.json")) throw new Stop("There is no package.json here. Run this in the root of the project.")
  const own = project.lock.own, steps = [], pkg = project.packageJson, installed = { ...pkg.dependencies, ...pkg.devDependencies }["holdfast-ui"]
  const wantsCss = theme || touch, config = wantsCss ? await loadConfig(project) : null
  if (theme && /^[\^~]?3\./.test({ ...pkg.dependencies, ...pkg.devDependencies }.tailwindcss ?? "")) throw new Stop("The theme needs Tailwind CSS v4. On v3 the colours are written differently and would all break. The Skill and the audit work without it.")

  // Run from a newer release than the one that is fixed here: that one comes along, or `update` would go on being the old one.
  const at = "node_modules/holdfast-ui/package.json", had = !installed || !own.dependency ? null : (project.has(at) ? JSON.parse(project.read(at)).version : null) ?? own.version, behind = Boolean(had) && isNewer(version, had)
  if (behind) steps.push({ say: `package.json: holdfast-ui from v${had} to v${version}, and the Skill and the rules with it. What you changed in them stays`, dependency: true })
  if (!installed) steps.push({ say: `package.json: a development dependency on holdfast-ui, from GitHub, fixed to the commit of v${version}`, dependency: true })
  if (!behind) for (const f of skillFiles()) if (!project.has(f.path)) steps.push({ say: `+ ${f.path}`, write: f.path, text: f.text, kind: "file" })
  // With one skills folder linked to the other, the Skill is already in both places.
  if (!fs.existsSync(project.at(LINK)) && project.real(LINK) !== project.real(SKILL)) steps.push({ say: `+ ${LINK} → ${SKILL}, so Claude Code finds it`, link: true })
  for (const t of rulesTargets(project)) {
    const before = project.has(t.path) ? project.read(t.path) : null, text = withBlock(before, t.body)
    // A block that is there already is brought up line by line, by `updateOwn`: there may be lines of theirs in it.
    if (own.files?.[t.path] && before !== null && inBlock(before) !== null) continue
    if (text !== before) steps.push({ say: `${before === null ? "+" : "~"} ${t.path}: ${t.body.startsWith("@") ? "a line that includes AGENTS.md" : "a short section with the rules"}, between two markers`, write: t.path, text, kind: before === null ? "created-block" : "block", body: t.body })
  }
  const parts = !own.files && project.has("components.json") ? await untrackedParts(project).catch(() => []) : []
  if (parts.length) steps.push({ say: `+ ${HOME}/: the originals of the shadcn/ui parts you already have (${parts.length} files in your components folder are looked up), so the audit and updates can tell your changes from theirs`, parts })
  if (theme && !own.theme) { const p = planTheme(project, config, accent); steps.push({ say: `+ ${p.sheet}, and an import in ${p.css}. ${p.removed.length} of your own colour values are set aside so the theme shows. The whole site will look different.`, theme: p }) }
  if (touch && !theme) { const css = config.tailwind.css, sheet = path.posix.join(path.posix.dirname(css), "holdfast-touch.css"); if (!project.has(sheet)) steps.push({ say: `+ ${sheet}, and an import in ${css}: 44 px targets on touch screens`, touch: { css, sheet, line: '@import "./holdfast-touch.css";' } }) }
  if (theme) { const css = config.tailwind.css, sheet = path.posix.join(path.posix.dirname(css), "holdfast-touch.css"); if (!project.has(sheet)) steps.push({ say: `+ ${sheet}: 44 px targets on touch screens`, touch: { css, sheet, line: '@import "./holdfast-touch.css";' } }) }
  const top = git(project.cwd, "rev-parse", "--show-toplevel")?.trim(), here = top ? path.relative(fs.realpathSync(top), project.cwd).split(path.sep).join("/") : ""
  if (ci && here) io.out(`GitHub only runs checks from the top folder of the repository, and this project is in ${here}. Save this as .github/workflows/holdfast-ui.yml there:\n\n${CI(project.manager, here)}`)
  else if (ci && !project.has(".github/workflows/holdfast-ui.yml")) steps.push({ say: "+ .github/workflows/holdfast-ui.yml: runs the audit on pull requests", write: ".github/workflows/holdfast-ui.yml", text: CI(project.manager), kind: "file" })

  if (!steps.length) { io.out("Everything is already in place."); return 0 }
  io.out("This will change:\n"); for (const s of steps) io.out(`  ${s.say}`)
  if (!theme && !own.theme) io.out("\nNot included: the theme (init --theme) and the check on pull requests (init --ci).")
  // Everything that can say no does so before the first change.
  for (const p of steps.flatMap((s) => [s.write, s.link && LINK, s.theme?.sheet, s.theme?.css, s.touch?.sheet, s.touch?.css]).filter(Boolean)) if (project.real(p) === null && !path.relative(project.cwd, project.at(p)).startsWith("..")) throw new Stop(`${p} leads outside this project through a link. Make it a file or folder of its own and try again. Nothing was changed.`)
  if (dryRun || !(await confirmed(io, yes))) return dryRun ? 0 : 1

  if (steps.some((s) => s.dependency)) {
    const fresh = !project.has(HOME), spec = latest(version), before = Object.fromEntries(["package.json", ...LOCKFILES].filter((f) => project.has(f)).map((f) => [f, project.read(f)]))
    // The way it was before us stays the way it was, also with a newer version of ours.
    if (!behind) for (const [f, text] of Object.entries(before)) project.commit([{ path: `${HOME}/backup/init/${f}`, text }])
    try { project.install([spec], true) } catch (error) {
      for (const f of ["package.json", ...LOCKFILES]) if (f in before) { if (project.read(f) !== before[f]) fs.writeFileSync(project.at(f), before[f]) } else fs.rmSync(project.at(f), { force: true })
      if (!behind) fs.rmSync(project.at(fresh ? HOME : `${HOME}/backup/init`), { recursive: true, force: true })
      throw error
    }
    if (behind) {
      const { after } = own.dependency
      // Somebody else has changed it since: then it can no longer be put back as a whole.
      own.dependency = { ...own.dependency, spec, after: Object.fromEntries(Object.entries(after).map(([f, mark]) => [f, f in before && sha(before[f]) === mark && project.has(f) ? sha(project.read(f)) : mark])) }
    } else
    own.dependency = { spec, had: Object.keys(before), after: Object.fromEntries(["package.json", ...LOCKFILES].filter((f) => project.has(f)).map((f) => [f, sha(project.read(f))])) }
  }
  own.files ??= {}
  // The stylesheet right before our first change to it. The copies in backup/ can be much older.
  if (config?.tailwind.css && !own.theme && !own.touch) project.commit([{ path: SHEET, text: project.read(config.tailwind.css) }])
  // Noted after every step, so that uninit can clean up whatever happens in between.
  // The mark on the stylesheet says "exactly as init left it", so it ends with the first change by anybody else.
  const css = config?.tailwind.css, ours = !css || (!own.theme && !own.touch) || own.css === sha(project.read(css))
  const note = () => { if (css && (own.theme || own.touch)) { if (ours) own.css = sha(project.read(css)); else delete own.css } project.saveLock() }
  for (const s of steps) {
    note()
    if (s.write) { project.commit([{ path: s.write, text: s.text }, { path: ownBase(s.write), text: s.kind === "file" ? s.text : s.body }]); own.files[s.write] = { kind: s.kind, version } }
    if (s.link) {
      fs.mkdirSync(path.dirname(project.at(LINK)), { recursive: true })
      try { fs.symlinkSync(path.relative(path.dirname(project.at(LINK)), project.at(SKILL)), project.at(LINK), "dir"); own.link = "link" } catch { fs.cpSync(project.at(SKILL), project.at(LINK), { recursive: true }); own.link = "copy" }
    }
    if (s.parts) { const { found, offline } = await trackExisting(project, s.parts); own.tracked = found; io.out(offline ? "\nThe shadcn/ui registry could not be reached, so some originals are missing. Later: track <name>" : `\nFound the originals of ${found.length} of ${s.parts.length} parts.`) }
    if (s.theme) { project.commit([{ path: s.theme.sheet, text: s.theme.text }, { path: ownBase(s.theme.sheet), text: s.theme.text }, { path: s.theme.css, text: s.theme.after }]); own.files[s.theme.sheet] = { kind: "css", version }; own.theme = { css: s.theme.css, line: s.theme.line, removed: s.theme.removed, accent: accent ?? null } }
    if (s.touch) {
      const text = read(path.join(PACKAGE, "design/holdfast-touch.css")), css = project.read(s.touch.css), imports = [...css.matchAll(/^@import[^;]*;[ \t]*$/gm)].at(-1), at = imports ? imports.index + imports[0].length : 0
      project.commit([{ path: s.touch.sheet, text }, { path: ownBase(s.touch.sheet), text }, { path: s.touch.css, text: css.slice(0, at) + (at ? "\n" : "") + s.touch.line + (at ? "" : "\n") + css.slice(at) }])
      own.files[s.touch.sheet] = { kind: "css", version }; own.touch = s.touch
    }
  }
  if (behind) {
    note()
    const { waiting } = updateOwn(project, { io, version })
    note()
    io.out(`\nholdfast-ui is at v${version} here now${waiting.length ? "" : ", and so are the Skill and the rules"}. Next, for the components: npx --no-install holdfast-ui update`)
    return waiting.length ? 1 : 0
  }
  own.version = version
  note()
  io.out("\nDone. From now on, ask your AI for a page in plain words. `npx --no-install holdfast-ui uninit` takes all of this out again.")
  if (theme) { const left = leftovers(project, own.theme.css); if (left.length) io.out(`\nLook at this: ${left.join(", ")} is still set somewhere after the theme, and wins over it.`); io.out("Build the site and look at a few pages: colours and corners changed everywhere.") }
  return 0
}

/** Theme values that something later in the stylesheet still overrides. */
function leftovers(project, css) {
  const names = new Set(Object.keys(JSON.parse(read(path.join(PACKAGE, "design/tokens.json"))).light).map((n) => `--${n}`)), found = new Set()
  postcss.parse(project.read(css)).walkDecls((d) => { if (names.has(d.prop) && d.parent.type === "rule") found.add(d.prop) })
  return [...found]
}

/** Brings our own files to the version that is installed now. Called by `update`. */
export function updateOwn(project, { io, version, dryRun }) {
  const own = project.lock.own
  if (!own.files) return { updated: [], waiting: [] }
  const fresh = new Map(skillFiles().map((f) => [f.path, f.text])), updated = [], waiting = []
  const config = own.theme || own.touch
  for (const p of Object.keys(own.files)) {
    const kind = own.files[p].kind
    if (kind === "css") { const name = path.posix.basename(p); if (name === "holdfast-touch.css") fresh.set(p, read(path.join(PACKAGE, "design", name))); else { const tokens = JSON.parse(read(path.join(PACKAGE, "design/tokens.json"))); fresh.set(p, own.theme?.accent ? withLook(themeCss(makeTheme(own.theme.accent, tokens), { radius: tokens.radius })) : read(path.join(PACKAGE, "design", name))) } }
  }
  void config
  for (const [p, text] of fresh) {
    if (!own.files[p]) { if (!project.has(p)) { updated.push(p); if (!dryRun) { project.commit([{ path: p, text }, { path: ownBase(p), text }]); own.files[p] = { kind: "file", version } } } continue }
    if (!project.has(p)) continue
    const mine = project.read(p), base = project.has(ownBase(p)) ? project.read(ownBase(p)) : mine
    if (base === text) continue
    let next = text
    if (mine !== base) {
      const r = threeWay(project, base, mine, text)
      if (r === null) { waiting.push(p); if (!dryRun) project.commit([{ path: `${HOME}/conflicts/${p.replace(/^\./, "dot-")}.new`, text }]); continue }
      next = r
    }
    updated.push(p)
    if (!dryRun) { project.commit([{ path: p, text: next }, { path: ownBase(p), text }]); own.files[p].version = version }
  }
  for (const [p, f] of Object.entries(own.files).filter(([, f]) => f.kind.endsWith("block"))) {
    if (!project.has(p)) continue
    const was = project.has(ownBase(p)) ? project.read(ownBase(p)) : RULES, body = was.startsWith("@") ? was : RULES, text = project.read(p), now = inBlock(text)
    if (now === null || was === body) continue
    // Lines of theirs between our markers stay.
    const next = now === was ? body : threeWay(project, was + "\n", now + "\n", body + "\n")?.trimEnd()
    if (next === undefined) { waiting.push(p); if (!dryRun) project.commit([{ path: `${HOME}/conflicts/${p.replace(/^\./, "dot-")}.new`, text: body }]); continue }
    updated.push(p)
    if (!dryRun) { project.commit([{ path: p, text: text.replace(BLOCK, () => block(next)) }, { path: ownBase(p), text: body }]); f.version = version }
  }
  if (own.link === "copy" && updated.some((p) => p.startsWith(SKILL)) && !dryRun) fs.cpSync(project.at(SKILL), project.at(LINK), { recursive: true })
  if (!dryRun && !waiting.length) own.version = version
  for (const p of updated) io.out(`✓ ${p}  ${dryRun ? "would be updated" : "updated"} to ${version}`)
  for (const p of waiting) io.out(`✋ ${p}  you changed it, and so did ${version}. The new one is in ${HOME}/conflicts/.`)
  return { updated, waiting }
}
function threeWay(project, base, mine, theirs) {
  const dir = fs.mkdtempSync(path.join(project.cwd, HOME, "merge-"))
  try {
    for (const [n, t] of Object.entries({ base, mine, theirs })) fs.writeFileSync(path.join(dir, n), t)
    const r = spawnSync("git", ["merge-file", "-p", "mine", "base", "theirs"], { cwd: dir, encoding: "utf8" })
    return r.status === 0 ? r.stdout : null
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
}

const parts = (v) => v.split(".").map(Number)
export const isNewer = (a, b) => { const [x, y] = [parts(a), parts(b)], i = x.findIndex((n, k) => n !== y[k]); return i >= 0 && x[i] > y[i] }

/** The newest release, when there is one newer than this. Silent without a connection. */
export function newer(version) {
  const r = spawnSync("git", ["ls-remote", "--tags", "--refs", `https://github.com/${REPO}.git`], { encoding: "utf8", timeout: 8_000 })
  const tags = (r.stdout ?? "").split("\n").map((l) => /^([0-9a-f]{40})\trefs\/tags\/v(\d+\.\d+\.\d+)$/.exec(l)).filter(Boolean).map((m) => ({ commit: m[1], version: m[2] }))
  const best = tags.reduce((a, b) => (isNewer(b.version, a.version) ? b : a), { version })
  return best.commit ? { ...best, spec: latest(best.version), notes: `https://github.com/${REPO}/releases/tag/v${best.version}` } : null
}

const prune = (project, p) => project.prune(p)

export async function uninit(project, { io, dryRun, yes }) {
  const own = project.lock.own
  if (!own.files && !own.dependency) { io.out("There is nothing of ours here."); return 0 }
  const kept = [], remove = [], edits = [], theirs = []
  for (const [p, f] of Object.entries(own.files ?? {})) {
    if (!project.has(p)) continue
    const now = project.read(p)
    if (f.kind.endsWith("block")) {
      const ours = new Set((project.has(ownBase(p)) ? project.read(ownBase(p)) : RULES).split("\n")), added = (inBlock(now) ?? "").split("\n").filter((l) => l.trim() && !ours.has(l))
      if (added.length) theirs.push(p)
      const text = now.replace(new RegExp(`(\\r?\\n){0,2}${START}[\\s\\S]*?${END}(\\r?\\n)?`), (m, a, b, at) => (at === 0 ? "" : "\n") + (added.length ? `${at === 0 ? "" : "\n"}${added.join("\n")}\n` : ""));
      if (!text.trim() && f.kind === "created-block") remove.push(p); else if (text !== now) edits.push({ path: p, text })
    }
    else if (project.has(ownBase(p)) && project.read(ownBase(p)) !== now) kept.push(p)
    else remove.push(p)
  }
  for (const part of [own.theme, own.touch].filter(Boolean)) {
    const sheet = path.posix.join(path.posix.dirname(part.css), /"\.\/([^"]+)"/.exec(part.line)[1])
    if (kept.includes(sheet) || !project.has(part.css)) continue
    const at = edits.find((e) => e.path === part.css), text = (at?.text ?? project.read(part.css)).replace(new RegExp(`\\n?${part.line.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`), "")
    const root = postcss.parse(text)
    // Put the set-aside values back where they were, unless there is a newer one.
    const idOf = (r) => `${r.within ?? ""}|${r.selector}|${r.nth ?? 0}`, now = new Map(colourRules(root).map(({ rule, key }) => [idOf(key), rule]))
    for (const id of new Set((part.removed ?? []).map(idOf))) {
      const values = part.removed.filter((r) => idOf(r) === id), { selector, within } = values[0]
      let rule = now.get(id)
      if (!rule) {
        rule = postcss.rule({ selector })
        let place = rule
        for (const w of (within ?? "").split(" > ").filter(Boolean).reverse()) { const [, name, params] = /^@([\w-]+)\s*([\s\S]*)$/.exec(w) ?? [], outer = name ? postcss.atRule({ name, params }) : postcss.rule({ selector: w }); outer.append(place); place = outer }
        root.append(place)
      }
      const mine = new Set(rule.nodes?.filter((n) => n.type === "decl").map((d) => d.prop))
      for (const r of values.filter((r) => !mine.has(r.prop))) { const next = rule.nodes?.[r.at], d = postcss.decl({ prop: r.prop, value: r.value, important: r.important, raws: { before: r.before ?? "\n  ", between: ": " } }); next ? rule.insertBefore(next, d) : rule.append(d) }
      rule.raws.semicolon = true
    }
    const next = root.toString()
    if (at) at.text = next; else edits.push({ path: part.css, text: next })
  }
  // Exactly as it was, when nobody touched the stylesheet since.
  const sheets = [own.theme?.css, own.touch?.css]
  for (const e of edits) {
    if (theirs.includes(e.path)) continue
    if (sheets.includes(e.path)) { if (own.css === sha(project.read(e.path)) && project.has(SHEET)) e.text = project.read(SHEET); continue }
    const first = firstBackup(project, project.through(e.path))
    if (first && first.trimEnd() === e.text.trimEnd()) e.text = first
  }

  io.out("This will take out:\n")
  for (const p of remove) io.out(`  - ${p}`)
  for (const e of edits) io.out(`  ~ ${e.path}: only our part${theirs.includes(e.path) ? ". Lines you added between our markers stay" : ""}`)
  if (own.link) io.out(`  - ${LINK}`)
  if (own.dependency) io.out("  - the holdfast-ui development dependency")
  for (const p of kept) io.out(`  = ${p} stays: you changed it`)
  io.out("\nComponents you added are your code and stay.")
  if (dryRun || !(await confirmed(io, yes))) return dryRun ? 0 : 1

  project.commit(edits)
  if (own.link) {
    const there = fs.lstatSync(project.at(LINK), { throwIfNoEntry: false })
    if (there?.isSymbolicLink()) fs.unlinkSync(project.at(LINK)); else if (there && own.link === "copy") fs.rmSync(project.at(LINK), { recursive: true })
    prune(project, LINK)
  }
  for (const p of remove) { fs.rmSync(project.at(p), { force: true }); prune(project, p) }
  if (own.dependency) {
    const copy = (f) => `${HOME}/backup/init/${f}`, untouched = Object.entries(own.dependency.after).every(([f, mark]) => project.has(f) && sha(project.read(f)) === mark)
    // The copies are not in the repository, so another checkout does not have them.
    if (untouched && own.dependency.had.includes("package.json") && own.dependency.had.every((f) => project.has(copy(f)))) {
      for (const f of Object.keys(own.dependency.after)) own.dependency.had.includes(f) ? fs.writeFileSync(project.at(f), project.read(copy(f))) : fs.rmSync(project.at(f))
      io.out("package.json and the lock file are back to what they were. Run your install once to clean node_modules.")
    } else {
      const command = [project.manager, project.manager === "npm" ? "uninstall" : "remove", "holdfast-ui"]
      if (spawnSync(command[0], command.slice(1), { cwd: project.cwd, stdio: "inherit" }).status !== 0) io.out(`! The dependency is still in package.json: "${command.join(" ")}" did not work. Run it yourself.`)
    }
  }
  // What init looked up goes too. What you added or tracked yourself stays.
  for (const p of own.tracked ?? []) { const f = project.lock.files[p]; delete project.lock.files[p]; fs.rmSync(project.at(project.basePath(p)), { force: true }); if (f && !Object.values(project.lock.files).some((x) => x.item === f.item)) delete project.lock.items[f.item] }
  project.lock.own = {}
  fs.rmSync(project.at(`${HOME}/base/own`), { recursive: true, force: true })
  fs.rmSync(project.at(`${HOME}/backup/init`), { recursive: true, force: true })
  if (Object.keys(project.lock.files).length) project.saveLock()
  else {
    fs.rmSync(project.at(LOCK), { force: true })
    // Copies of your own files are the last trace of them, so they are yours to delete.
    const own_ = new Set([...Object.keys(own.files ?? {}).map((p) => (project.has(p) ? project.through(p) : p)), ...edits.map((e) => project.through(e.path)), "package.json", ...LOCKFILES]), copies = project.has(`${HOME}/backup`) ? walk(project.at(`${HOME}/backup`)).filter((f) => !f.startsWith("init/") && !own_.has(f.split("/").slice(1).join("/"))) : []
    if (copies.length) { for (const e of fs.readdirSync(project.at(HOME))) if (!["backup", ".gitignore"].includes(e)) fs.rmSync(project.at(`${HOME}/${e}`), { recursive: true, force: true }); io.out(`${HOME}/backup stays: it has ${copies.length} cop${copies.length > 1 ? "ies" : "y"} of files that were replaced or removed. Delete it when you do not need them.`) }
    else fs.rmSync(project.at(HOME), { recursive: true, force: true })
  }
  io.out("Done.")
  return 0
}
function firstBackup(project, p) {
  const dir = project.at(`${HOME}/backup`)
  if (!fs.existsSync(dir)) return null
  for (const d of fs.readdirSync(dir).filter((x) => x !== "init").sort()) { const f = path.join(dir, d, p); if (fs.existsSync(f)) return read(f) }
  return null
}
