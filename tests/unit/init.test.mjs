import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { after, before, describe, it } from "node:test"
import { project, runner, startRegistry } from "./bench.mjs"

let registry, run, pkgDir
const made = []
const make = (o) => { const p = project(o); made.push(p); return p }
before(async () => {
  registry = await startRegistry(); run = runner(registry)
  pkgDir = make({ git: false }).cwd
  for (const f of fs.readdirSync(pkgDir)) fs.rmSync(path.join(pkgDir, f), { recursive: true })
  fs.writeFileSync(path.join(pkgDir, "package.json"), JSON.stringify({ name: "holdfast-ui", version: JSON.parse(fs.readFileSync(new URL("../../package.json", import.meta.url), "utf8")).version })); process.env.HOLDFAST_UI_SPEC = `file:${pkgDir}`
})
after(() => { registry.close(); made.forEach((p) => p.remove()) })
const clean = (p) => p.git("status", "--porcelain")
const SKILL = ".agents/skills/holdfast-ui/SKILL.md"

const kinds = {
  "no rules yet": {},
  "its own CLAUDE.md": { "CLAUDE.md": "# My project\n\nUse tabs.\n" },
  "a .claude/CLAUDE.md": { ".claude/CLAUDE.md": "# My project\n" },
  "its own AGENTS.md": { "AGENTS.md": "# Agents\n\nBe brief.\n" },
  "both": { "AGENTS.md": "# Agents\n", "CLAUDE.md": "# Claude\n" },
}
describe("init and uninit", { concurrency: 3 }, () => {
  for (const [kind, files] of Object.entries(kinds)) it(`leaves no trace in a project with ${kind}`, async () => {
    const p = make({ files }), r = await run(p, "init", "--yes", "--theme"); assert.equal(r.code, 0, r.out)
    assert.ok(p.has(SKILL)); assert.ok(p.has(".claude/skills/holdfast-ui/SKILL.md")); assert.match(p.read("AGENTS.md"), /holdfast-ui:start/)
    // Claude Code reads AGENTS.md only when there is no CLAUDE.md, so the rules have to be reachable from there.
    if (files["CLAUDE.md"]) assert.match(p.read("CLAUDE.md"), files["AGENTS.md"] ? /read `\.agents\/skills\/holdfast-ui\/SKILL\.md`/ : /^@AGENTS\.md$/m)
    if (files[".claude/CLAUDE.md"]) assert.match(p.read(".claude/CLAUDE.md"), /^@\.\.\/AGENTS\.md$/m)
    const u = await run(p, "uninit", "--yes"); assert.equal(u.code, 0, u.out); assert.equal(clean(p), "", u.out + p.git("diff"))
  })
  it("puts the stylesheet back also for a colleague, who does not have the backups", async () => {
    const p = make(); await run(p, "init", "--yes", "--theme"); fs.rmSync(path.join(p.cwd, ".holdfast-ui/backup"), { recursive: true }); await run(p, "uninit", "--yes")
    assert.equal(p.git("diff", "--", "src/index.css"), "")
  })
  it("knows the shadcn/ui parts that were there, so nobody is blamed for them, and forgets them again", async () => {
    const part = 'export function Thing() {\n  return <div className="flex p-9 transition-all" />\n}\n'
    registry.publish("i-thing", part); const p = make({ files: { "src/components/ui/i-thing.tsx": part, "src/components/ui/own-thing.tsx": "export const Own = () => null\n" } })
    const r = await run(p, "init", "--yes"); assert.match(r.out, /originals of 1 of 2 parts/, r.out); assert.match((await run(p, "audit")).out, /problems: 0 .*unchecked: 1/)
    p.save(); await run(p, "uninit", "--yes"); assert.ok(!p.has(".holdfast-ui")); assert.ok(!p.has("holdfast-ui.json")); assert.equal(p.read("src/components/ui/i-thing.tsx"), part)
  })
  it("shows the list and changes nothing without a yes", async () => { const p = make(), r = await run(p, "init"); assert.equal(r.code, 1); assert.match(r.out, /This will change/); assert.equal(clean(p), ""); assert.equal((await run(p, "init", "--dry-run")).code, 0); assert.equal(clean(p), "") })
  it("does not change colours or CI unless asked", async () => { const p = make(), css = p.read("src/index.css"); await run(p, "init", "--yes"); assert.equal(p.read("src/index.css"), css); assert.ok(!p.has(".github")) })
  it("makes the theme win over values that were there, and puts them back", async () => {
    const p = make(); await run(p, "init", "--yes", "--theme"); const css = p.read("src/index.css")
    assert.doesNotMatch(css, /--primary:/); assert.match(css, /--mine: 1px/); assert.match(css, /@import "tailwindcss";[\s\S]*@import "\.\/holdfast-ui\.css";/); assert.match(p.read("src/holdfast-ui.css"), /--primary: #18181b/)
    p.put("src/index.css", css + "\n.later { color: red }\n"); await run(p, "uninit", "--yes"); const back = p.read("src/index.css"); assert.match(back, /--primary: black/); assert.match(back, /\.later/); assert.doesNotMatch(back, /holdfast/)
  })
  it("brings the finish of the parts along in any colour", async () => { const p = make(); await run(p, "init", "--yes", "--accent", "#7c3aed"); const css = p.read("src/holdfast-ui.css"); assert.match(css, /--primary: #7c3aed/); assert.match(css, /--shadow-xl:/); assert.match(css, /@keyframes hf-draw/); assert.match(css, /--ease-hf-spring: linear/); assert.match(css, /group\/button/) })
  it("does not repeat what the theme brings when a component is added", async () => {
    const needs = { cssVars: { theme: { "color-success": "var(--success)", "color-brand": "var(--brand)", "ease-hf-glide": "ease" }, light: { success: "#000001", brand: "#123456" }, dark: { success: "#000002", brand: "#abcdef" } }, css: { "@keyframes hf-draw": { from: { opacity: "0" } } } }
    registry.publish("t-vars", "export const T = () => null\n", needs)
    const p = make(); await run(p, "init", "--yes", "--theme"); await run(p, "add", "t-vars"); const css = p.read("src/index.css")
    assert.match(css, /--brand: #123456/); assert.doesNotMatch(css, /success|hf-draw|ease-hf-glide/)
    const q = make(); await run(q, "add", "t-vars"); assert.match(q.read("src/index.css"), /--success: #000001/); assert.match(q.read("src/index.css"), /hf-draw/)
  })
  it("refuses the theme on Tailwind v3", async () => { const r = await run(make({ pkg: { dependencies: { tailwindcss: "3.4.1" } } }), "init", "--yes", "--theme"); assert.equal(r.code, 2); assert.match(r.out, /needs Tailwind CSS v4/) })
  it("is happy to be run twice", async () => { const p = make(); await run(p, "init", "--yes"); p.save(); const r = await run(p, "init", "--yes"); assert.match(r.out, /already in place/); assert.equal(clean(p), "") })
  it("keeps what you changed when it leaves", async () => { const p = make(); await run(p, "init", "--yes"); p.put(SKILL, p.read(SKILL) + "\nOur own note.\n"); const r = await run(p, "uninit", "--yes"); assert.match(r.out, /stays: you changed it/); assert.ok(p.has(SKILL)) })
})

it("knows which version is newer", async () => {
  const { isNewer } = await import("../../cli/init.mjs")
  assert.deepEqual([["0.1.1", "0.1.0"], ["0.10.0", "0.9.9"], ["1.0.0", "0.9.0"], ["0.1.0", "0.1.0"], ["0.1.9", "0.2.0"], ["0.9.9", "0.10.0"]].map(([a, b]) => isNewer(a, b)), [true, true, true, false, false, false])
})

describe("a new version of ours", { concurrency: true }, () => {
  // An older install: every file and its original say something the current one does not.
  const age = (p) => { for (const f of [SKILL, `.holdfast-ui/base/own/dot-agents/skills/holdfast-ui/SKILL.md.base`]) p.put(f, p.read(f).replace("# Holdfast UI", "# Holdfast UI, the old title")); for (const f of ["AGENTS.md", ".holdfast-ui/base/own/AGENTS.md.base"]) p.put(f, p.read(f).replace("Never run", "Do not ever run")); p.save() }
  // `npm install` with a folder makes a link. In its place: what an older release would have left.
  const older = (p) => { const at = path.join(p.cwd, "node_modules/holdfast-ui"); fs.rmSync(at, { recursive: true, force: true }); fs.mkdirSync(at, { recursive: true }); fs.writeFileSync(path.join(at, "package.json"), '{"name":"holdfast-ui","version":"0.0.9"}') }
  it("comes along when init is run from a newer release, and keeps what is yours", async () => {
    const p = make(); await run(p, "init", "--yes"); const now = p.read(SKILL); age(p); older(p)
    p.put("AGENTS.md", p.read("AGENTS.md").replace("- Use the parts", "- Our own rule.\n- Use the parts")); p.save()
    const r = await run(p, "init", "--yes"); assert.equal(r.code, 0, r.out); assert.match(r.out, /holdfast-ui from v0\.0\.9 to v/); assert.match(r.out, /holdfast-ui update/)
    assert.equal(p.read(SKILL), now); assert.match(p.read("AGENTS.md"), /Our own rule\.[\s\S]*- Never run/); assert.notEqual(JSON.parse(p.read("node_modules/holdfast-ui/package.json")).version, "0.0.9")
    p.save(); assert.match((await run(p, "init", "--yes")).out, /already in place/)
  })
  it("still leaves without a trace after that", async () => {
    const p = make(), first = p.git("rev-parse", "HEAD").trim(); await run(p, "init", "--yes"); older(p); p.save(); await run(p, "init", "--yes"); p.save()
    const r = await run(p, "uninit", "--yes"); assert.equal(r.code, 0, r.out); p.git("add", "-A"); assert.equal(p.git("diff", "--cached", first, "--stat"), "", r.out)
  })
  it("replaces what you did not change", async () => { const p = make(); await run(p, "init", "--yes"); const now = p.read(SKILL); age(p); const r = await run(p, "update"); assert.equal(r.code, 0, r.out); assert.equal(p.read(SKILL), now); assert.match(p.read("AGENTS.md"), /Never run/) })
  it("keeps your additions", async () => { const p = make(); await run(p, "init", "--yes"); age(p); p.put(SKILL, p.read(SKILL) + "\nOur own note.\n"); p.save(); const r = await run(p, "update"); assert.equal(r.code, 0, r.out); const s = p.read(SKILL); assert.match(s, /Our own note/); assert.doesNotMatch(s, /the old title/) })
  it("keeps a rule you put between ours", async () => { const p = make(); await run(p, "init", "--yes"); age(p); p.put("AGENTS.md", p.read("AGENTS.md").replace("- Use the parts", "- Our own rule.\n- Use the parts")); p.save(); await run(p, "update"); const s = p.read("AGENTS.md"); assert.match(s, /Our own rule\./); assert.match(s, /- Never run/) })
  it("keeps the text around the rules", async () => { const p = make({ files: { "AGENTS.md": "# Mine\n\nBefore.\n" } }); await run(p, "init", "--yes"); p.put("AGENTS.md", p.read("AGENTS.md") + "\nAfter.\n"); age(p); await run(p, "update"); assert.match(p.read("AGENTS.md"), /Before\.[\s\S]*Never run[\s\S]*After\./) })
})
