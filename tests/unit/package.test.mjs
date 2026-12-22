// What people get is the packed tarball, not this folder.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { after, before, describe, it } from "node:test"
import { fileURLToPath } from "node:url"
import { project } from "./bench.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const sh = (cwd, cmd, ...args) => { const r = spawnSync(cmd, args, { cwd, encoding: "utf8", env: { ...process.env, npm_config_audit: "false", npm_config_fund: "false", npm_config_prefer_offline: "true" } }); return { code: r.status, out: r.stdout + r.stderr } }

describe("the package", () => {
  let p, dir, tgz
  before(() => {
    p = project(); dir = fs.mkdtempSync(path.join(p.cwd, "../hf-pack-"))
    const packed = JSON.parse(sh(root, "npm", "pack", "--json", "--ignore-scripts", "--pack-destination", dir).out.replace(/^[^[]*/, ""))
    tgz = path.join(dir, packed[0].filename)
    const r = sh(p.cwd, "npm", "install", "--ignore-scripts", "--no-save", tgz); assert.equal(r.code, 0, r.out)
    p.save("installed")
  })
  after(() => { p.remove(); fs.rmSync(dir, { recursive: true, force: true }) })
  const hf = (...args) => sh(p.cwd, "npx", "--no-install", "holdfast-ui", ...args)

  it("has a command that starts", () => assert.match(hf("--version").out, /^\d+\.\d+\.\d+\n$/))
  it("brings the Skill, the touch styles and the theme", () => {
    process.env.HOLDFAST_UI_SPEC = tgz
    const r = hf("init", "--yes", "--theme"); assert.equal(r.code, 0, r.out)
    for (const f of [".agents/skills/holdfast-ui/SKILL.md", ".agents/skills/holdfast-ui/references/what-to-use.md", "src/holdfast-ui.css", "src/holdfast-touch.css"]) assert.ok(p.has(f), f)
  })
  it("can audit", () => { p.put("src/page.tsx", 'export const Page = () => <button className="bg-blue-500">Go</button>\n'); const r = hf("audit", "--json"); assert.equal(r.code, 0, r.out); assert.ok(JSON.parse(r.out).counts.problems >= 2, r.out.slice(0, 400)) })
  it("can make a theme", () => assert.match(hf("theme", "#facc15").out, /--primary:/))
})

it("says the same version everywhere", () => {
  const read = (f) => fs.readFileSync(path.join(root, f), "utf8"), { version } = JSON.parse(read("package.json"))
  assert.equal(JSON.parse(read("package-lock.json")).version, version)
  for (const f of ["skills/holdfast-ui/SKILL.md", "site/src/config.ts", "README.md", "README.zh.md"]) assert.deepEqual([...new Set(read(f).match(/(?<=version: |VERSION = "|#v)\d+\.\d+\.\d+/g))], [version], f)
  assert.match(read("CHANGELOG.md"), new RegExp(`^# Changes\\n\\n## (${version.replaceAll(".", "\\.")} – |Unreleased)`))
})
