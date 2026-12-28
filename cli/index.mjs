#!/usr/bin/env node
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { Project, Stop } from "./project.mjs"

const HERE = path.dirname(fileURLToPath(import.meta.url))
export const VERSION = JSON.parse(fs.readFileSync(path.join(HERE, "../package.json"), "utf8")).version
const HELP = `holdfast-ui ${VERSION}

Components
  add <name…>             install, and keep the original so it can be updated later
                          "button" is shadcn/ui, "@holdfast-ui/confirm" is ours
  track <name…>           the same for components you already have
      --from <commit>       the commit that has the untouched file
  status                  what you changed, and what is new upstream
  update [name…]          bring in what is new and keep what you changed
      --dry-run             only show it
      --install             also install new npm packages
      --force               go ahead with uncommitted changes
  remove <name…>          take components out again, unless something uses them
  resolve <name…> --mine | --theirs | --edited | --merged
                          decide what an update left waiting (--install works here too)

Design standard
  init                    put the Skill, the rules for your AI and the check into this project
      --theme               also our colours, for the whole site  (--accent <#hex> for your own)
      --touch               only the 44 px targets on touch screens
      --ci                  also run the audit on pull requests
      --dry-run, --yes      only show it; or do not ask
  uninit                  take all of it out again
  audit [folder]          count what does not follow the standard
      --max <n>             fail when there are more than n problems
      --baseline <file>     only count what is new
  theme <#hex>            a full light and dark theme from one colour
      --check <file.css>    check the contrast of an existing one

Everywhere: --cwd <folder>, --json, --help, --version`

const io = { out: (s) => process.stdout.write(s + "\n"), err: (s) => process.stderr.write(s + "\n") }

async function main(argv) {
  const [command, ...rest] = argv
  if (!command || command === "--help" || command === "help") return io.out(HELP), 0
  if (rest.includes("--help") || rest.includes("-h")) return io.out(HELP), 0
  if (command === "--version") return io.out(VERSION), 0
  // These two read their own options.
  const cwdAt = rest.indexOf("--cwd"), cwd = path.resolve(cwdAt >= 0 ? rest[cwdAt + 1] : process.cwd())
  const own = cwdAt >= 0 ? rest.toSpliced(cwdAt, 2) : rest
  if (command === "audit") return (await import("./audit.mjs")).runAudit(own, { cwd, ...io })
  if (command === "theme") return (await import("./theme.mjs")).runTheme(own, { cwd, ...io })

  const { values: v, positionals: names } = parseArgs({
    args: own, allowPositionals: true,
    options: { from: { type: "string" }, "dry-run": { type: "boolean" }, json: { type: "boolean" }, force: { type: "boolean" }, install: { type: "boolean" }, "no-install": { type: "boolean" }, mine: { type: "boolean" }, theirs: { type: "boolean" }, edited: { type: "boolean" }, merged: { type: "boolean" }, accept: { type: "string" }, yes: { type: "boolean" }, theme: { type: "boolean" }, accent: { type: "string" }, ci: { type: "boolean" }, touch: { type: "boolean" } },
  })
  const project = new Project(cwd), c = await import("./components.mjs"), need = () => { if (!names.length) throw new Stop(`Which one? For example: ${command} button`) }
  /** Says so when there is a newer release of ours. Not where the components come from somewhere else. */
  const told = async () => {
    const next = process.env.HOLDFAST_UI_SITE ? null : (await import("./init.mjs")).newer(VERSION)
    if (next) io.out(`\nholdfast-ui ${next.version} is out: ${next.notes}\n  ${project.installCommand([next.spec], true).join(" ")}\nthen run update.`)
  }
  switch (command) {
    case "add": need(); await c.add(project, names, { io, install: !v["no-install"] }); return 0
    case "track": { need(); const r = await c.track(project, names, { io, from: v.from }); return r.some((x) => !x.kind) ? 1 : 0 }
    case "status": {
      await c.status(project, { io, json: v.json })
      if (!v.json) await told()
      return 0
    }
    case "update": {
      const mine = names.length ? { waiting: [] } : (await import("./init.mjs")).updateOwn(project, { io: v.json ? { out() {} } : io, version: VERSION, dryRun: v["dry-run"] })
      const r = await c.update(project, names, { io, dryRun: v["dry-run"], force: v.force, install: v.install, json: v.json })
      if (!v.json && !names.length) await told()
      return r.waiting.length || r.failed.length || mine.waiting.length ? 1 : 0
    }
    case "remove": need(); await c.remove(project, names, { io, force: v.force, dryRun: v["dry-run"] }); return 0
    case "resolve": {
      need()
      const choice = ["mine", "theirs", "edited", "merged"].filter((k) => v[k])
      if (choice.length !== 1) throw new Stop("Say how: --mine, --theirs, --edited or --merged.")
      for (const name of names) await c.resolve(project, name, choice[0], { io, accept: v.accept, install: v.install, interactive: Boolean(process.stdin.isTTY && process.stdout.isTTY) }); return 0
    }
    case "init": return (await import("./init.mjs")).init(project, { io, version: VERSION, dryRun: v["dry-run"], yes: v.yes, theme: v.theme || Boolean(v.accent), accent: v.accent, ci: v.ci, touch: v.touch })
    case "uninit": return (await import("./init.mjs")).uninit(project, { io, dryRun: v["dry-run"], yes: v.yes })
    default: throw new Stop(`There is no "${command}". Run with --help to see what there is.`)
  }
}

main(process.argv.slice(2)).then((code) => { process.exitCode = code ?? 0 }, (error) => {
  io.err(error instanceof Stop || error?.code?.startsWith("ERR_PARSE_ARGS") ? error.message : error.stack)
  process.exitCode = 2
})
