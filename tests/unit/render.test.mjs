// cli/render.mjs leans on internals of @shadcn/registry. This is what tells us when they move.
import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { after, before, describe, it } from "node:test"
import { fileURLToPath } from "node:url"
import { project, startRegistry } from "./bench.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const PARTS = ["button", "select", "dialog", "combobox", "dropdown-menu", "input", "textarea", "input-group", "checkbox", "tabs"]
const plain = (s) => s.replace(/^"use client"\n\n?/, "")

describe("files come out as `shadcn add` writes them", { concurrency: true }, () => {
  let registry
  const made = []
  before(async () => { registry = await startRegistry(); for (const n of PARTS) { const v = JSON.parse(fs.readFileSync(path.join(root, `originals/base-nova/${n}.json`), "utf8")).versions[0]; registry.publish(n, v.text) } })
  after(() => { registry.close(); made.forEach((p) => p.remove()) })
  for (const [label, change] of Object.entries({ "with the usual aliases": (c) => c, "with other aliases": (c) => ({ ...c, aliases: { ...c.aliases, ui: "@/shared/ui", utils: "@/shared/cn" } }), "for server components": (c) => ({ ...c, rsc: true }) })) it(label, async () => {
    const p = project({ pkg: { dependencies: { react: "19", tailwindcss: "4.1.0", cn: "0.5.2", "class-variance-authority": "0.7.1", "lucide-react": "1", "@base-ui/react": "1" } }, files: { "src/shared/cn.ts": "export const cn = 1\n" } }); made.push(p)
    p.put("components.json", JSON.stringify(change(JSON.parse(p.read("components.json"))), null, 2))
    const env = { ...process.env, REGISTRY_URL: `${registry.at}/r`, CI: "1" }
    const run = (...args) => new Promise((done) => { let out = ""; const c = spawn(process.execPath, args, { cwd: p.cwd, env }); c.stdout.on("data", (d) => (out += d)); c.stderr.on("data", (d) => (out += d)); c.on("close", (code) => done({ code, out })) })
    const script = path.join(p.cwd, "render.mjs"); fs.writeFileSync(script, `import { readConfig, render } from ${JSON.stringify(path.join(root, "cli/render.mjs"))}\nconst r = await render(${JSON.stringify(PARTS)}, await readConfig(process.cwd()))\nconsole.log(JSON.stringify(r.files))\n`)
    const ours = await run(script); assert.equal(ours.code, 0, ours.out)
    const real = await run(path.join(root, "node_modules/shadcn/dist/index.js"), "add", ...PARTS, "--yes", "--overwrite"); assert.equal(real.code, 0, real.out)
    const files = JSON.parse(ours.out); assert.equal(files.length, PARTS.length)
    for (const f of files) assert.equal(plain(f.content), plain(p.read(f.path)), f.path)
  })
})
