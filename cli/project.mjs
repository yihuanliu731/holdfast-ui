// The project on disk: what we recorded, what we may write, and undoing it.
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"

export const HOME = ".holdfast-ui"
export const LOCK = "holdfast-ui.json"
export class Stop extends Error {}
export const sha = (text) => createHash("sha256").update(text).digest("hex").slice(0, 12)
const posix = (p) => p.split(path.sep).join("/")

export function git(cwd, ...args) {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28 })
  return r.status === 0 ? r.stdout : null
}

export class Project {
  constructor(cwd) {
    this.cwd = fs.realpathSync(cwd)
    this.lock = this.has(LOCK) ? JSON.parse(this.read(LOCK)) : { version: 1, items: {}, files: {}, own: {} }
  }
  at(p) { return path.join(this.cwd, p) }
  has(p) { return fs.existsSync(this.at(p)) }
  read(p) { return fs.readFileSync(this.at(p), "utf8") }
  get packageJson() { return this.has("package.json") ? JSON.parse(this.read("package.json")) : {} }

  /** Paths a component source may ask for: inside the project, not hidden, nothing that runs by itself. */
  allow(p) {
    const file = posix(path.normalize(p)), parts = file.split("/")
    if (path.isAbsolute(p) || parts.includes("..")) throw new Stop(`Refused: ${p} is outside the project.`)
    if (parts.some((x) => x.startsWith(".")) || parts.includes("node_modules") || /^(package(-lock)?\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|.*\.config\.[cm]?[jt]s|tsconfig.*\.json)$/.test(parts.at(-1))) throw new Stop(`Refused: a component may not write ${p}.`)
    // A link inside the project can still point out of it.
    let dir = this.at(path.dirname(file))
    while (!fs.existsSync(dir)) dir = path.dirname(dir)
    const real = fs.realpathSync(dir)
    if (real !== this.cwd && !real.startsWith(this.cwd + path.sep)) throw new Stop(`Refused: ${p} leads outside the project through a link.`)
    if (fs.existsSync(this.at(file)) && fs.lstatSync(this.at(file)).isSymbolicLink()) throw new Stop(`Refused: ${p} is a link.`)
    return file
  }

  basePath(file) { return `${HOME}/base/${file}.base` }
  base(file) { return this.has(this.basePath(file)) ? this.read(this.basePath(file)) : null }

  /** A folder in backup/ that nothing else uses: two writes in one millisecond must not share one. */
  stamp() {
    const now = new Date().toISOString().replace(/[:.]/g, "-")
    let stamp = now
    for (let n = 1; this.has(`${HOME}/backup/${stamp}`); n++) stamp = `${now}-${String(n).padStart(3, "0")}`
    return stamp
  }
  /** Puts a text aside in backup/ and says where. */
  keep(name, text) {
    const p = `${HOME}/backup/${this.stamp()}/${name}`
    fs.mkdirSync(path.dirname(this.at(p)), { recursive: true })
    fs.writeFileSync(this.at(p), text)
    this.ignoreBackups()
    return p
  }

  /** Where a write to `p` ends up. A link, like CLAUDE.md → AGENTS.md, stays a link. */
  through(p) {
    if (!fs.lstatSync(this.at(p), { throwIfNoEntry: false })?.isSymbolicLink()) return p
    const real = this.real(p)
    if (real === null) throw new Stop(`${p} is a link to something outside this project. Make it a file of its own and try again. Nothing was changed.`)
    return real
  }
  /** Where `p` really is, or will be, with every link followed. Null when that is outside the project. */
  real(p) {
    let dir = this.at(p), rest = ""
    for (let hops = 0; !fs.existsSync(dir); ) {
      // A link to a folder that is not there yet, as after a fresh checkout.
      if (fs.lstatSync(dir, { throwIfNoEntry: false })) { if (++hops > 20) return null; dir = path.resolve(path.dirname(dir), fs.readlinkSync(dir)) }
      else { rest = path.join(path.basename(dir), rest); dir = path.dirname(dir) }
    }
    const out = path.relative(this.cwd, path.join(fs.realpathSync(dir), rest))
    return out.startsWith("..") || path.isAbsolute(out) ? null : posix(out).replace(/\/$/, "")
  }

  /** Writes all of `changes` or none of them, and keeps the old versions in backup/. */
  commit(changes) {
    const stamp = this.stamp(), done = []
    const staged = changes.map((c) => ({ ...c, path: this.through(c.path) })).filter((c) => !this.has(c.path) || this.read(c.path) !== c.text)
    try {
      for (const c of staged) { fs.mkdirSync(path.dirname(this.at(this.real(c.path) ?? c.path)), { recursive: true }); fs.writeFileSync(this.at(c.path) + ".holdfast-tmp", c.text) }
      for (const c of staged) {
        const old = this.has(c.path) ? this.read(c.path) : null
        if (old !== null && !c.path.startsWith(`${HOME}/`) && c.path !== LOCK) { const b = this.at(`${HOME}/backup/${stamp}/${c.path}`); fs.mkdirSync(path.dirname(b), { recursive: true }); fs.writeFileSync(b, old) }
        done.push({ path: c.path, old })
        fs.renameSync(this.at(c.path) + ".holdfast-tmp", this.at(c.path))
      }
    } catch (error) {
      for (const d of done) d.old === null ? fs.rmSync(this.at(d.path), { force: true }) : fs.writeFileSync(this.at(d.path), d.old)
      for (const c of staged) fs.rmSync(this.at(c.path) + ".holdfast-tmp", { force: true })
      throw error
    }
    return staged.map((c) => c.path)
  }
  saveLock() {
    if (!Object.keys(this.lock.files).length && !Object.keys(this.lock.own).length && !this.has(LOCK)) return
    const sort = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)))
    fs.writeFileSync(this.at(LOCK), JSON.stringify({ ...this.lock, items: sort(this.lock.items), files: sort(this.lock.files) }, null, 2) + "\n")
    this.ignoreBackups()
  }
  /** The backups are for you, not for the repository. */
  ignoreBackups() {
    const ignore = this.at(`${HOME}/.gitignore`)
    if (!fs.existsSync(ignore)) { fs.mkdirSync(path.dirname(ignore), { recursive: true }); fs.writeFileSync(ignore, "backup/\n") }
  }
  /** Deletes files, with a copy in backup/, and the folders they leave empty. */
  erase(files) {
    this.commit(files.map((p) => ({ path: p, text: "" })))
    for (const p of files) { fs.rmSync(this.at(p)); this.prune(p) }
  }
  forget(file) { delete this.lock.files[file]; fs.rmSync(this.at(this.basePath(file)), { force: true }); this.prune(this.basePath(file)) }
  prune(file) { for (let d = path.dirname(file); d !== "."; d = path.dirname(d)) { const dir = this.at(d); if (fs.existsSync(dir) && !fs.lstatSync(dir).isSymbolicLink() && !fs.readdirSync(dir).length) fs.rmdirSync(dir); else break } }

  /** The top of the repository, or of the workspace, this project is a part of. */
  get top() {
    const top = git(this.cwd, "rev-parse", "--show-toplevel")?.trim()
    if (top) return fs.realpathSync(top)
    for (let dir = this.cwd; ; dir = path.dirname(dir)) {
      if (fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))) return dir
      try { if (JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).workspaces) return dir } catch { /* no package here */ }
      if (path.dirname(dir) === dir) return this.cwd
    }
  }
  /**
   * Every file that can import a component, in the whole repository: in a monorepo the
   * apps use what a package has. Absolute paths. What git ignores is nobody's own.
   */
  importers() {
    const can = /\.([cm]?[jt]sx?|mdx?|astro|vue|svelte|html)$/, top = this.top, listed = git(top, "ls-files", "-z", "--cached", "--others", "--exclude-standard")
    // What a Skill shows as an example is not used by anybody. Every component is in ours.
    const quiet = (p) => p.split("/").some((part) => part === HOME || part === ".agents" || part === ".claude")
    if (listed !== null) return listed.split("\0").filter((p) => can.test(p) && !quiet(p)).map((p) => path.join(top, p)).filter((p) => fs.existsSync(p))
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(dir, e.name)
      if (["node_modules", ".git", HOME, ".agents", ".claude", ".next", ".turbo"].includes(e.name) || (fs.existsSync(path.join(dir, "package.json")) && ["dist", "build", "out", "coverage"].includes(e.name))) return []
      return e.isDirectory() ? walk(p) : can.test(e.name) ? [p] : []
    })
    return walk(top)
  }

  /** What an update left for a person to decide, by file. */
  waiting() {
    const dir = this.at(`${HOME}/conflicts`)
    if (!fs.existsSync(dir)) return {}
    return Object.fromEntries(fs.readdirSync(dir, { recursive: true }).map((f) => posix(String(f))).filter((f) => f.endsWith(".json") && fs.existsSync(path.join(dir, f.replace(/json$/, "theirs")))).sort().map((f) => [f.replace(/\.json$/, ""), true]))
  }

  record(file, { item, text, kind, mark }) {
    this.commit([{ path: this.basePath(file), text }])
    this.lock.files[file] = { item, base: kind, mark }
  }

  get isGit() { return git(this.cwd, "rev-parse", "--is-inside-work-tree") !== null }
  dirty(files) { return files.length ? (git(this.cwd, "status", "--porcelain", "--", ...files) ?? "").split("\n").filter(Boolean).map((l) => l.slice(3)) : [] }

  get manager() {
    for (let dir = this.cwd; ; dir = path.dirname(dir)) {
      for (const [file, name] of [["pnpm-lock.yaml", "pnpm"], ["yarn.lock", "yarn"], ["bun.lock", "bun"], ["bun.lockb", "bun"], ["package-lock.json", "npm"]]) if (fs.existsSync(path.join(dir, file))) return name
      if (path.dirname(dir) === dir) return "npm"
    }
  }
  missing(packages) {
    const { dependencies = {}, devDependencies = {}, peerDependencies = {} } = this.packageJson, have = { ...dependencies, ...devDependencies, ...peerDependencies }
    return [...new Set(packages)].filter((p) => !(p.replace(/(?!^)@.*$/, "") in have))
  }
  installCommand(packages, dev = false) { return this.manager === "npm" ? ["npm", "install", ...(dev ? ["-D"] : []), ...packages] : [this.manager, "add", ...(dev ? ["-D"] : []), ...packages] }
  install(packages, dev = false) {
    const [cmd, ...args] = this.installCommand(packages, dev), r = spawnSync(cmd, args, { cwd: this.cwd, stdio: "inherit" })
    if (r.status !== 0) throw new Stop(`"${[cmd, ...args].join(" ")}" failed. Nothing was changed.`)
  }
}
