// Ways to lose somebody's work or break their project, each found by using the
// command the way people do. Every one of these happened once.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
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
  fs.writeFileSync(path.join(pkgDir, "package.json"), '{"name":"holdfast-ui","version":"0.1.0"}'); process.env.HOLDFAST_UI_SPEC = `file:${pkgDir}`
})
after(() => { registry.close(); made.forEach((p) => p.remove()) })

const LONG = "w-full items-center justify-between bg-card text-sm text-card-foreground"
const box = (classes, { above = "", inside = "", react = 'import * as React from "react"' } = {}) => `${above}${react}\n\nfunction Box({ className, ...props }: React.ComponentProps<"div">) {\n  return (\n    <div\n      data-slot="box"\n      className="${classes} ${LONG}"\n      {...props}\n    />${inside}\n  )\n}\n\nexport { Box }\n`
const ui = (n) => `src/components/ui/${n}.tsx`, conflict = (n) => `.holdfast-ui/conflicts/${ui(n)}.conflict`
const V1 = box("flex h-9 p-4"), V2 = box("flex h-8 p-4 gap-2")
/** A project where upstream and you both changed the height. */
async function clash(name, extra) {
  registry.publish(name, V1); const p = make(); await run(p, "add", name)
  p.put(ui(name), p.read(ui(name)).replace("h-9", "h-11")); p.save(); registry.publish(name, V2, extra)
  const r = await run(p, "update"); assert.equal(r.code, 1, r.out); assert.ok(p.has(conflict(name)))
  return p
}
const code = (out) => /--accept ([\w,]+)/.exec(out)[1]
const resolved = (text) => text.replace(/<<<<<<<[\s\S]*?>>>>>>> upstream\n?/g, '      className="flex h-11 p-4 gap-2 merged-by-hand w-full items-center justify-between bg-card text-sm"\n')
const backups = (p) => fs.readdirSync(path.join(p.cwd, ".holdfast-ui/backup"), { recursive: true }).map(String)

describe("update and resolve", { concurrency: 4 }, () => {
  it("a merge you began by hand is still there after another update", async () => {
    const p = await clash("l-begun"); p.put(conflict("l-begun"), resolved(p.read(conflict("l-begun"))))
    const r = await run(p, "update"); assert.match(r.out, /already edited the merged version/); assert.match(p.read(conflict("l-begun")), /merged-by-hand/)
    const ask = await run(p, "resolve", "l-begun", "--edited"), done = await run(p, "resolve", "l-begun", "--edited", "--accept", code(ask.out)); assert.equal(done.code, 0, done.out); assert.match(p.read(ui("l-begun")), /merged-by-hand/)
  })
  it("and it is put aside, not dropped, when the file moved on", async () => {
    const p = await clash("l-aside"); p.put(conflict("l-aside"), resolved(p.read(conflict("l-aside")))); p.put(ui("l-aside"), p.read(ui("l-aside")).replace("p-4", "p-6")); p.save()
    const r = await run(p, "update"); const kept = /old one is in (\S+)/.exec(r.out); assert.ok(kept, r.out); assert.match(p.read(kept[1]), /merged-by-hand/)
  })
  for (const how of ["--edited", "--theirs"]) it(`work done after the update is not undone by resolve ${how}`, async () => {
    const n = `l-later${how.slice(2)}`, p = await clash(n); p.put(conflict(n), resolved(p.read(conflict(n)))); p.put(ui(n), p.read(ui(n)).replace("flex", "flex later-work"))
    const ask = await run(p, "resolve", n, how), r = await run(p, "resolve", n, how, "--accept", code(ask.out)); assert.equal(r.code, 2); assert.match(r.out, /changed after the update looked at it/); assert.match(p.read(ui(n)), /later-work/)
  })
  it("resolve asks for new packages and adds new variables, like update", async () => {
    const p = await clash("l-needs", { dependencies: ["left-pad"], cssVars: { light: { brand: "#123456" }, dark: { brand: "#abcdef" } } })
    const ask = await run(p, "resolve", "l-needs", "--theirs"), first = await run(p, "resolve", "l-needs", "--theirs", "--accept", code(ask.out)); assert.equal(first.code, 2); assert.match(first.out, /needs left-pad[\s\S]*Nothing was written/); assert.match(p.read(ui("l-needs")), /h-11/)
    const pkg = JSON.parse(p.read("package.json")); pkg.dependencies["left-pad"] = "1.3.0"; p.put("package.json", JSON.stringify(pkg))
    const r = await run(p, "resolve", "l-needs", "--theirs", "--accept", code(ask.out)); assert.equal(r.code, 0, r.out); assert.match(p.read("src/index.css"), /--brand: #123456/); assert.match(p.read(ui("l-needs")), /h-8/)
  })
  it("--mine is about the files that clash; the others still get what is new", async () => {
    const item = (a, b) => ({ files: [{ path: "registry/base-nova/blocks/l-two/l-two.tsx", type: "registry:component", content: a }, { path: "registry/base-nova/blocks/l-two/l-two-part.tsx", type: "registry:component", content: b }] })
    registry.publishRaw("l-two", { name: "l-two", type: "registry:block", ...item(V1, box("grid p-1")) }); const p = make(); const a = await run(p, "add", "l-two"); assert.equal(a.code, 0, a.out)
    const lock = JSON.parse(p.read("holdfast-ui.json")).files, [one, two] = ["l-two", "l-two-part"].map((n) => Object.keys(lock).find((f) => f.endsWith(`/${n}.tsx`))); assert.ok(one && two, a.out)
    assert.equal(lock[one].item, lock[two].item)
    p.put(one, p.read(one).replace("h-9", "h-11")); p.save(); registry.publishRaw("l-two", { name: "l-two", type: "registry:block", ...item(V2, box("grid p-1 fresh")) })
    await run(p, "update"); const r = await run(p, "resolve", "l-two", "--mine"); assert.equal(r.code, 0, r.out); assert.match(p.read(one), /h-11/); assert.match(p.read(two), /fresh/)
  })
  it("a decision nobody needs any more is cleared away", async () => {
    const p = await clash("l-moot"); p.put(ui("l-moot"), p.read(ui("l-moot")).replace("h-11", "h-8 gap-2")); p.save(); const r = await run(p, "update"); assert.equal(r.code, 0, r.out); assert.ok(!p.has(conflict("l-moot"))); assert.match((await run(p, "resolve", "l-moot", "--mine")).out, /Nothing is waiting/)
  })
  it("a note above the imports and a type import are edits, and survive", async () => {
    registry.publish("l-above", V1); const p = make(); await run(p, "add", "l-above"); const f = ui("l-above")
    p.put(f, "/* eslint-disable no-alert */\n" + p.read(f).replace("import * as React", "import type * as React")); p.save(); assert.match((await run(p, "status")).out, /l-above\.tsx  yours: changed/)
    registry.publish("l-above", V2); const r = await run(p, "update"); assert.equal(r.code, 0, r.out); assert.match(p.read(f), /^\/\* eslint-disable no-alert \*\/\nimport type \* as React/); assert.match(p.read(f), /gap-2/)
  })
  it("a new \"use client\" arrives where it matters, also in a file you changed", async () => {
    const p = make(); p.put("components.json", p.read("components.json").replace('"rsc":false', '"rsc":true').replace('"rsc": false', '"rsc": true'))
    registry.publish("l-client", V1); await run(p, "add", "l-client"); const f = ui("l-client"); p.put(f, p.read(f).replace("p-4", "p-6")); p.save()
    registry.publish("l-client", `"use client"\n\n${V1}`); const r = await run(p, "update"); assert.equal(r.code, 0, r.out); assert.match(p.read(f), /^"use client"\n/); assert.match(p.read(f), /p-6/)
  })
  it("the same source gives the same text every time, whatever was read before", async () => {
    for (const n of ["l-a", "l-b", "l-c"]) registry.publish(n, `"use client"\n\n${V1}`); const p = make(); await run(p, "add", "l-a", "l-b", "l-c")
    assert.deepEqual(["l-a", "l-b", "l-c"].map((n) => p.read(ui(n)).startsWith('"use client"')), [false, false, false])
    for (let i = 0; i < 4; i++) assert.doesNotMatch((await run(p, "status")).out, /upstream: new|yours: changed/)
  })
})

describe("remove finds who uses a file", { concurrency: 4 }, () => {
  const used = { "with its extension": ["src/page.tsx", "@/components/ui/NAME.tsx"], "from a folder called build": ["src/build/page.tsx", "@/components/ui/NAME"], "from Storybook": [".storybook/preview.tsx", "../src/components/ui/NAME"], "through an index": ["src/components/ui/index.ts", "./NAME"], "from MDX": ["docs/a.mdx", "@/components/ui/NAME"] }
  let n = 0
  for (const [how, [file, from]] of Object.entries(used)) it(how, async () => {
    const name = `r-${++n}`; registry.publish(name, V1); const p = make(); await run(p, "add", name); p.put(file, `import { Box } from "${from.replace("NAME", name)}"\nexport { Box }\n`)
    const r = await run(p, "remove", name); assert.equal(r.code, 2, r.out); assert.match(r.out, /Still in use/); assert.ok(p.has(ui(name)))
  })
  it("in a folder with a name of its own", async () => {
    registry.publish("r-kit", V1); const p = make(); p.put("components.json", p.read("components.json").replace("@/components/ui", "@/shared/kit")); await run(p, "add", "r-kit"); assert.ok(p.has("src/shared/kit/r-kit.tsx"))
    p.put("src/page.tsx", 'import { Box } from "@/shared/kit/r-kit"\nexport { Box }\n'); assert.match((await run(p, "remove", "r-kit")).out, /Still in use/)
  })
  it("and is not put off by a package with the same last word", async () => {
    registry.publish("r-same", V1); const p = make(); await run(p, "add", "r-same"); p.put("src/page.tsx", 'import { X } from "@base-ui/react/r-same"\nexport { X }\n'); const r = await run(p, "remove", "r-same"); assert.equal(r.code, 0, r.out); assert.ok(!p.has(ui("r-same")))
  })
})

describe("uninit", { concurrency: 3 }, () => {
  it("leaves package.json alone in another checkout", async () => {
    const p = make(); await run(p, "init", "--yes"); p.save(); const there = make({ git: false }); fs.rmSync(there.cwd, { recursive: true }); spawnSync("git", ["clone", "-q", p.cwd, there.cwd])
    const r = await run(there, "uninit", "--yes"); assert.equal(r.code, 0, r.out); assert.ok(there.has("package.json"), r.out); assert.doesNotMatch(there.read("package.json"), /holdfast-ui/); assert.match(there.read("package.json"), /tailwindcss/)
  })
  it("works when the link is already gone", async () => { const p = make(); await run(p, "init", "--yes"); fs.rmSync(path.join(p.cwd, ".claude"), { recursive: true }); const r = await run(p, "uninit", "--yes"); assert.equal(r.code, 0, r.out); assert.equal(p.git("status", "--porcelain"), "") })
  for (const [link, real] of [["CLAUDE.md", "AGENTS.md"], ["AGENTS.md", "CLAUDE.md"]]) it(`${link} stays a link to ${real}`, async () => {
    const p = make({ files: { [real]: "# Rules\n" } }); fs.symlinkSync(real, path.join(p.cwd, link)); p.save(); const r = await run(p, "init", "--yes"); assert.equal(r.code, 0, r.out)
    assert.ok(fs.lstatSync(path.join(p.cwd, link)).isSymbolicLink()); assert.equal(p.read(real).match(/holdfast-ui:start/g).length, 1); await run(p, "uninit", "--yes"); assert.equal(p.git("status", "--porcelain"), "")
  })
  it("does not write through a link that leads outside", async () => { const out = make({ files: { "shared.md": "# Shared\n" } }), p = make(); fs.symlinkSync(path.join(out.cwd, "shared.md"), path.join(p.cwd, "AGENTS.md")); const r = await run(p, "init", "--yes"); assert.equal(r.code, 2); assert.match(r.out, /outside this project/); assert.equal(out.read("shared.md"), "# Shared\n") })
  it("keeps what you wrote between our markers", async () => {
    const p = make({ files: { "AGENTS.md": "# Agents\n" } }); await run(p, "init", "--yes"); p.put("AGENTS.md", p.read("AGENTS.md").replace("<!-- holdfast-ui:end -->", "- Our own rule.\n<!-- holdfast-ui:end -->")); const r = await run(p, "uninit", "--yes"); assert.match(r.out, /between our markers stay/); assert.equal(p.read("AGENTS.md"), "# Agents\n\n- Our own rule.\n")
  })
  it("keeps the copies of files you removed", async () => {
    registry.publish("x-gone", V1); const p = make(); await run(p, "init", "--yes"); await run(p, "add", "x-gone"); p.put(ui("x-gone"), p.read(ui("x-gone")).replace("p-4", "p-my-own")); await run(p, "remove", "x-gone", "--force")
    const r = await run(p, "uninit", "--yes"); assert.match(r.out, /backup stays/); assert.ok(backups(p).some((f) => f.endsWith("x-gone.tsx")))
  })
  it("puts colours back where they were, inside @media and in a second :root too", async () => {
    const css = '@import "tailwindcss";\n\n:root {\n  --background: white;\n  --primary: black;\n}\n\n@media (prefers-color-scheme: dark) {\n  :root {\n    --background: #111111;\n    --primary: white;\n  }\n}\n\n:root {\n  --ring: red;\n}\n'
    const p = make({ files: { "src/index.css": css } }); await run(p, "init", "--yes", "--theme"); const themed = p.read("src/index.css"); assert.doesNotMatch(themed, /--primary:/); fs.rmSync(path.join(p.cwd, ".holdfast-ui/backup"), { recursive: true })
    p.put("src/index.css", themed + "\n.later { color: red }\n"); await run(p, "uninit", "--yes"); assert.equal(p.read("src/index.css"), css + "\n.later { color: red }\n")
  })
  it("does not write a workflow where GitHub never looks", async () => {
    const p = make(), sub = { ...p, cwd: path.join(p.cwd, "apps/web") }; for (const f of ["package.json", "components.json", "tsconfig.json", "src/index.css"]) p.put(`apps/web/${f}`, p.read(f)); p.save()
    const r = await run(sub, "init", "--yes", "--ci"); assert.equal(r.code, 0, r.out); assert.ok(!p.has("apps/web/.github")); assert.match(r.out, /working-directory: apps\/web/)
  })
})
