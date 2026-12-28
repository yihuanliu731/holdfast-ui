import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { after, before, describe, it } from "node:test"
import * as prettier from "prettier"
import { Project } from "../../cli/project.mjs"
import { project, runner, startRegistry } from "./bench.mjs"

const button = (classes, extra = "") => `import * as React from "react"\nimport { cn } from "cn"\n\nfunction Button({ className, ...props }: React.ComponentProps<"button">) {\n  return (\n    <button\n      data-slot="button"\n      className={cn("${classes}", className)}\n      {...props}\n    />\n  )\n}\n${extra}\nexport { Button }\n`
const V1 = button("inline-flex h-9 rounded-md px-4"), V2 = button("inline-flex h-8 rounded-md px-3 gap-1.5"), FILE = "src/components/ui/button.tsx"
let registry, run
const made = []
const make = (o) => { const p = project(o); made.push(p); return p }
before(async () => { registry = await startRegistry(); run = runner(registry) })
after(() => { registry.close(); made.forEach((p) => p.remove()) })

describe("add", { concurrency: true }, () => {
  it("installs, and keeps the original next to it", async () => {
    registry.publish("a-one", V1.replaceAll("Button", "One")); const p = make()
    const r = await run(p, "add", "a-one"); assert.equal(r.code, 0, r.out)
    assert.equal(p.read("src/components/ui/a-one.tsx"), p.read(".holdfast-ui/base/src/components/ui/a-one.tsx.base"))
  })
  it("never touches a file you already have, also when it only comes along", async () => {
    registry.publish("a-dep", V1); registry.publish("a-top", V1.replaceAll("Button", "Top"), { registryDependencies: ["a-dep"] })
    const mine = button("my-own h-14 rounded-full bg-black"), p = make({ files: { "src/components/ui/a-dep.tsx": mine } })
    const r = await run(p, "add", "a-top"); assert.equal(r.code, 0, r.out)
    assert.equal(p.read("src/components/ui/a-dep.tsx"), mine); assert.match(r.out, /a-dep\.tsx {2}\(yours, not touched/); assert.ok(p.has("src/components/ui/a-top.tsx"))
  })
  it("says which packages are missing and does not install them when told not to", async () => {
    registry.publish("a-pkg", V1, { dependencies: ["some-lib@2"] }); const p = make({ files: { "pnpm-lock.yaml": "" } })
    const r = await run(p, "add", "a-pkg", "--no-install"); assert.match(r.out, /pnpm add some-lib@2/)
  })
})

describe("update", { concurrency: true }, () => {
  const start = async (name, edit = (s) => s, options) => { registry.publish(name, V1); const p = make(options); const r = await run(p, "add", name); assert.equal(r.code, 0, r.out); const f = `src/components/ui/${name}.tsx`; p.put(f, await edit(p.read(f))); p.save(); return { p, f } }

  it("brings in the new version and keeps your change", async () => {
    const { p, f } = await start("u-merge", (s) => s.replace("rounded-md", "rounded-xl")); registry.publish("u-merge", V2)
    const r = await run(p, "update"); assert.equal(r.code, 0, r.out); assert.match(p.read(f), /inline-flex h-8 rounded-xl px-3 gap-1\.5/)
    p.save(); const again = await run(p, "update"); assert.match(again.out, /0 updated, 1 already up to date/)
  })
  for (const [who, write] of Object.entries({ "Prettier defaults": (s) => prettier.format(s, { parser: "typescript" }), "single quotes and semicolons": (s) => prettier.format(s, { parser: "typescript", singleQuote: true, printWidth: 100 }), "Windows line endings": (s) => s.replace(/\n/g, "\r\n") })) it(`works in a project with ${who}, and stays written that way`, async () => {
    const name = `u-fmt-${who.length}`, { p, f } = await start(name, async (s) => write(s.replace("rounded-md", "rounded-xl"))); registry.publish(name, V2)
    const r = await run(p, "update"); assert.equal(r.code, 0, r.out)
    const now = p.read(f); assert.match(now, /h-8 rounded-xl px-3 gap-1\.5/); if (who.startsWith("single")) assert.match(now, /from 'react';/); if (who.startsWith("Windows")) assert.ok(!/[^\r]\n/.test(now))
  })
  it("leaves your file alone when both changed the same thing, and explains", async () => {
    const { p, f } = await start("u-clash", (s) => s.replace("h-9", "h-11")); registry.publish("u-clash", V2); const mine = p.read(f)
    const r = await run(p, "update"); assert.equal(r.code, 1); assert.equal(p.read(f), mine); assert.match(r.out, /original h-9, yours h-11, upstream h-8/)
    assert.match(p.read(`.holdfast-ui/conflicts/${f}.conflict`), /<<<<<<< yours[\s\S]*h-11[\s\S]*=======[\s\S]*h-8/)
    // Nobody at a terminal: it must not go through by itself.
    const alone = await run(p, "resolve", "u-clash", "--theirs"); assert.equal(alone.code, 2); assert.match(alone.out, /a person should decide/); assert.equal(p.read(f), mine)
    const kept = await run(p, "resolve", "u-clash", "--mine"); assert.equal(kept.code, 0, kept.out); assert.equal(p.read(f), mine)
    p.save(); assert.match((await run(p, "update")).out, /1 already up to date/)
  })
  it("takes the file you merged by hand, unless it still has markers", async () => {
    const { p, f } = await start("u-hand", (s) => s.replace("h-9", "h-11")); registry.publish("u-hand", V2); await run(p, "update")
    const c = `.holdfast-ui/conflicts/${f}.conflict`; assert.match((await run(p, "resolve", "u-hand", "--edited", "--accept", "x")).out, /a person should decide/)
    p.put(c, p.read(c).replace(/<<<<<<<[\s\S]*?=======\n([\s\S]*?)>>>>>>> upstream\n?/, "$1").replace("h-8", "h-10"))
    const code = /--accept (\w+)/.exec((await run(p, "resolve", "u-hand", "--edited")).out)[1], r = await run(p, "resolve", "u-hand", "--edited", "--accept", code)
    assert.equal(r.code, 0, r.out); assert.match(p.read(f), /h-10/)
  })
  it("does not write over uncommitted work, and backs it up when forced", async () => {
    const { p, f } = await start("u-dirty"); registry.publish("u-dirty", V2); p.put(f, p.read(f) + "\n// not committed\n"); const mine = p.read(f)
    const r = await run(p, "update"); assert.equal(r.code, 1); assert.match(r.out, /not committed/); assert.equal(p.read(f), mine)
    const forced = await run(p, "update", "--force"); assert.equal(forced.code, 0, forced.out)
    const days = fs.readdirSync(path.join(p.cwd, ".holdfast-ui/backup")); assert.ok(days.some((d) => p.has(`.holdfast-ui/backup/${d}/${f}`) && p.read(`.holdfast-ui/backup/${d}/${f}`) === mine))
  })
  it("writes nothing when a new package is missing", async () => {
    const { p, f } = await start("u-pkg"); registry.publish("u-pkg", V2, { dependencies: ["new-lib"] }); const mine = p.read(f)
    const r = await run(p, "update"); assert.equal(r.code, 1); assert.match(r.out, /needs new-lib.*npm install new-lib/); assert.equal(p.read(f), mine)
  })
  it("names a file that several of them bring only once", async () => {
    const { p } = await start("u-left"); registry.publish("u-right", V1); assert.equal((await run(p, "add", "u-right")).code, 0); p.save()
    registry.publish("u-both", V1); for (const name of ["u-left", "u-right"]) registry.publish(name, V2, { registryDependencies: ["u-both"] })
    const r = await run(p, "update"); assert.equal(r.code, 0, r.out); assert.equal(r.out.match(/u-both\.tsx/g)?.length, 1, r.out)
  })
  it("says what is missing when it is not the component itself", async () => {
    registry.publish("u-needs", V1, { registryDependencies: [`${registry.at}/r/styles/base-nova/u-absent.json`] })
    const r = await run(make(), "add", "u-needs"); assert.notEqual(r.code, 0); assert.match(r.out, /"u-needs" was not found.*Missing: http.*u-absent\.json/)
  })
  it("only shows it with --dry-run", async () => {
    const { p, f } = await start("u-dry"); registry.publish("u-dry", V2); const mine = p.read(f), lock = p.read("holdfast-ui.json")
    const r = await run(p, "update", "--dry-run"); assert.match(r.out, /would be updated/); assert.equal(p.read(f), mine); assert.equal(p.read("holdfast-ui.json"), lock); assert.equal(p.git("status", "--porcelain"), "")
  })
  it("stops when the project switched to another style", async () => {
    const { p } = await start("u-style"); registry.publish("u-style", V2); p.put("components.json", p.read("components.json").replace("base-nova", "base-vega")); p.save()
    const r = await run(p, "update"); assert.equal(r.code, 2); assert.match(r.out, /style: "base-nova" → "base-vega"/)
  })
  it("works for Radix projects too", async () => {
    const { p, f } = await start("u-radix", (s) => s.replace("rounded-md", "rounded-xl"), { style: "new-york" }); registry.publish("u-radix", V2)
    const r = await run(p, "update"); assert.equal(r.code, 0, r.out); assert.match(p.read(f), /h-8 rounded-xl/)
  })
  it("keeps the project's own cn", async () => {
    registry.publish("u-cn", V1.replace('"cn"', '"@/lib/utils"')); const p = make(); await run(p, "add", "u-cn"); const f = "src/components/ui/u-cn.tsx"
    p.put(f, p.read(f).replace("rounded-md", "rounded-xl")); p.save(); registry.publish("u-cn", V2)
    const r = await run(p, "update"); assert.equal(r.code, 0, r.out); assert.match(p.read(f), /from "@\/lib\/utils"/)
  })
  it("keeps the project's own cn, and no stray use client, when nothing else was changed", async () => {
    const own = (s) => s.replace('"cn"', '"@/lib/utils"')
    registry.publish("u-own", V1); const p = make(); await run(p, "add", "u-own"); const f = "src/components/ui/u-own.tsx"
    p.put(f, own(p.read(f))); p.save(); registry.publish("u-own", `"use client"\n\n${V2}`)
    const r = await run(p, "update"); assert.equal(r.code, 0, r.out); assert.match(p.read(f), /from "@\/lib\/utils"[\s\S]*gap-1\.5/); assert.doesNotMatch(p.read(f), /use client/)
  })
  it("leaves a deleted component deleted", async () => {
    const { p, f } = await start("u-gone"); fs.rmSync(path.join(p.cwd, f)); p.save(); registry.publish("u-gone", V2)
    assert.equal((await run(p, "update")).code, 0); assert.ok(!p.has(f))
  })
})

describe("our own components", { concurrency: true }, () => {
  // Published the way scripts/gen-registry.mjs does it: a helper in lib, and full addresses between items.
  const ours = (name, content, { deps = [], kind = "components" } = {}) => registry.publishRaw(name, (style) => ({ name, type: kind === "lib" ? "registry:lib" : "registry:component", registryDependencies: deps.map((d) => `${registry.at}/site/r/${style}/${d}.json`), files: [{ path: `registry/base-nova/${kind}/holdfast-ui/${name.replace(/^lib-/, "")}.tsx`, type: kind === "lib" ? "registry:lib" : "registry:component", content }] }))
  const uses = (what, body = "p-2 rounded-md") => `import { ${what} } from "@/registry/base-nova/lib/holdfast-ui/${what}"\n\nexport const X = () => <p className={cn("${body}", ${what})} />\n`
  const part = (n) => `src/components/holdfast-ui/${n}.tsx`, lib = (n) => `src/lib/holdfast-ui/${n}.tsx`

  it("keeps every file under its own name", async () => {
    ours("lib-words", "export const words = 1\n", { kind: "lib" }); ours("o-one", uses("words"), { deps: ["lib-words"] }); const p = make(); const r = await run(p, "add", "@holdfast-ui/o-one"); assert.equal(r.code, 0, r.out)
    const { files } = JSON.parse(p.read("holdfast-ui.json")); assert.equal(files[lib("words")].item, "@holdfast-ui/lib-words"); assert.equal(files[part("o-one")].item, "@holdfast-ui/o-one")
  })
  it("removes a component and the helper only it used, and nothing else", async () => {
    ours("lib-shared", "export const shared = 1\n", { kind: "lib" }); ours("lib-lone", "export const lone = 1\n", { kind: "lib" })
    ours("o-a", uses("shared") + 'import { lone } from "@/registry/base-nova/lib/holdfast-ui/lone"\nvoid lone\n', { deps: ["lib-shared", "lib-lone"] }); ours("o-b", uses("shared"), { deps: ["lib-shared"] })
    const p = make(); await run(p, "add", "@holdfast-ui/o-a", "@holdfast-ui/o-b"); const r = await run(p, "remove", "o-a"); assert.equal(r.code, 0, r.out)
    assert.deepEqual([part("o-a"), lib("lone"), part("o-b"), lib("shared")].map((f) => p.has(f)), [false, false, true, true])
  })
  it("does not remove what is in use, or what you changed", async () => {
    ours("o-used", uses("words"), { deps: ["lib-words"] }); ours("lib-words", "export const words = 1\n", { kind: "lib" }); const p = make(); await run(p, "add", "@holdfast-ui/o-used"); p.put("src/page.tsx", 'import { X } from "@/components/holdfast-ui/o-used"\nvoid X\n')
    assert.match((await run(p, "remove", "o-used")).out, /Still in use[\s\S]*by src\/page\.tsx/); fs.rmSync(path.join(p.cwd, "src/page.tsx")); p.put(part("o-used"), p.read(part("o-used")).replace("p-2", "p-4"))
    assert.match((await run(p, "remove", "o-used")).out, /You changed/); assert.ok(p.has(part("o-used"))); assert.equal((await run(p, "remove", "o-used", "--force")).code, 0); assert.ok(!p.has(part("o-used")))
  })
  it("brings along what the new version needs, and holds back what would not fit", async () => {
    ours("lib-base", 'export const base = cn("p-2 rounded-md")\n', { kind: "lib" }); ours("o-need", uses("base"), { deps: ["lib-base"] }); const p = make(); await run(p, "add", "@holdfast-ui/o-need")
    p.put(lib("base"), p.read(lib("base")).replace("p-2", "p-9")); p.save()
    ours("lib-base", 'export const base = cn("p-4 rounded-md")\n', { kind: "lib" }); ours("lib-extra", "export const extra = 1\n", { kind: "lib" }); ours("o-need", uses("base", "p-2 rounded-md flex") + 'import { extra } from "@/registry/base-nova/lib/holdfast-ui/extra"\nvoid extra\n', { deps: ["lib-base", "lib-extra"] })
    const before = p.read(part("o-need")), r = await run(p, "update"); assert.equal(r.code, 1); assert.match(r.out, /needs the new @holdfast-ui\/lib-base first/); assert.equal(p.read(part("o-need")), before); assert.ok(!p.has(lib("extra")))
    assert.equal((await run(p, "resolve", "lib-base", "--mine")).code, 0); p.save(); const again = await run(p, "update"); assert.equal(again.code, 0, again.out); assert.match(p.read(part("o-need")), /flex/); assert.ok(p.has(lib("extra")))
  })
})

describe("track", { concurrency: true }, () => {
  const ago = (days) => new Date(Date.now() - days * 864e5).toISOString().slice(0, 10)
  const known = (name, ...versions) => registry.originals.set(name, versions.map(([date, text]) => ({ date, commit: "abc", kind: "source", text })))
  it("proves the original from git history", async () => {
    registry.publish("t-git", V2); known("t-git", [ago(9), V2], [ago(200), V1]); const p = make({ files: { "src/components/ui/t-git.tsx": V1 } })
    p.put("src/components/ui/t-git.tsx", V1.replace("rounded-md", "rounded-xl")); p.save()
    const r = await run(p, "track", "t-git"); assert.match(r.out, /original found/); p.save()
    assert.equal((await run(p, "update")).code, 0); assert.match(p.read("src/components/ui/t-git.tsx"), /h-8 rounded-xl/)
  })
  it("does not swallow a change that puts back the old look", async () => {
    // Installed at V2, then h-8 was changed back to h-9 and so on: the file now equals V1.
    const V3 = button("inline-flex h-8 rounded-md px-3 gap-1.5 font-medium"); registry.publish("t-back", V3); known("t-back", ["2020-02-01", V2], ["2020-01-01", V1])
    const mine = V2.replace("h-8", "h-9").replace("px-3", "px-4"), p = make({ files: { "src/components/ui/t-back.tsx": mine } })
    const r = await run(p, "track", "t-back"); assert.match(r.out, /closest version/, r.out); p.save()
    const u = await run(p, "update"); assert.equal(u.code, 1); assert.equal(p.read("src/components/ui/t-back.tsx"), mine); assert.match(u.out, /original is a guess/); assert.match(u.out, /h-9/)
    const code = /--accept (\w+)/.exec(u.out)[1]; assert.equal((await run(p, "resolve", "t-back", "--merged", "--accept", code)).code, 0)
    p.save(); assert.match((await run(p, "update")).out, /1 already up to date/)
  })
  it("does not believe a file that equals an old version, when a newer one was out for long", async () => {
    // Installed at V2, changed back to exactly V1 by hand, and only then committed.
    const V3 = button("inline-flex h-8 rounded-md px-3 gap-1.5 font-medium"); registry.publish("t-old", V3); known("t-old", [ago(9), V3], [ago(200), V2], [ago(400), V1]); const p = make({ files: { "src/components/ui/t-old.tsx": V1 } })
    assert.match((await run(p, "track", "t-old")).out, /same as the version from/); p.save(); const u = await run(p, "update"); assert.equal(u.code, 1); assert.match(u.out, /original is a guess/); assert.equal(p.read("src/components/ui/t-old.tsx"), V1)
  })
  it("does not take the first commit for the original when it was edited before", async () => {
    registry.publish("t-late", V2); known("t-late", ["2020-01-01", V1]); const mine = V1.replace("rounded-md", "rounded-full"), p = make({ files: { "src/components/ui/t-late.tsx": mine } })
    const r = await run(p, "track", "t-late"); assert.match(r.out, /closest version/); p.save(); await run(p, "update"); assert.equal(p.read("src/components/ui/t-late.tsx"), mine)
  })
  it("refuses a file that is nothing like it", async () => {
    registry.publish("t-far", V2); known("t-far", ["2020-01-01", V1]); const p = make({ files: { "src/components/ui/t-far.tsx": "export const Button = () => <div>something else entirely, written here</div>\n" } })
    const r = await run(p, "track", "t-far"); assert.equal(r.code, 1); assert.match(r.out, /too different/)
  })
  it("takes your word for a commit", async () => {
    registry.publish("t-from", V2); const p = make({ files: { "src/components/ui/t-from.tsx": V1 } }), commit = p.git("rev-parse", "HEAD").trim()
    p.put("src/components/ui/t-from.tsx", V1.replace("rounded-md", "rounded-xl")); p.save(); const r = await run(p, "track", "t-from", "--from", commit); assert.match(r.out, /original found/)
  })
})

describe("safety", { concurrency: true }, () => {
  const item = (target, type = "registry:file") => ({ name: "x", type: "registry:item", files: [{ path: "x", type, target, content: "bad" }] })
  for (const target of ["../outside.txt", ".env.local", "package.json", ".github/workflows/x.yml", "vite.config.ts", ".claude/settings.json", "src/../../outside.txt"]) it(`refuses to write ${target}`, async () => {
    const name = `s-${target.replace(/\W+/g, "-")}`; registry.publishRaw(name, { ...item(target), name }); const p = make({ registries: { "@evil": `${registry.at}/evil/{style}/{name}.json` } }), before = p.git("status", "--porcelain")
    const pkg = p.read("package.json"), r = await run(p, "add", `@evil/${name}`); assert.notEqual(r.code, 0, r.out); assert.equal(p.git("status", "--porcelain"), before); assert.equal(p.read("package.json"), pkg); assert.ok(!fs.existsSync(path.join(p.cwd, "../outside.txt")))
  })
  it("does not follow a link out of the project", () => { const p = make(), out = make(); fs.symlinkSync(out.cwd, path.join(p.cwd, "src/linked")); assert.throws(() => new Project(p.cwd).allow("src/linked/x.tsx"), /outside the project through a link/) })
  it("writes everything or nothing", () => {
    const p = make({ files: { "a.txt": "a", "b/keep.txt": "b" } }), pr = new Project(p.cwd)
    assert.throws(() => pr.commit([{ path: "a.txt", text: "new" }, { path: "b", text: "a folder is in the way" }])); assert.equal(p.read("a.txt"), "a"); assert.deepEqual(fs.readdirSync(p.cwd).filter((f) => f.includes("tmp")), [])
  })
})

describe("says what is wrong", { concurrency: true }, () => {
  it("no components.json", async () => { const p = make(); fs.rmSync(path.join(p.cwd, "components.json")); const r = await run(p, "add", "button"); assert.equal(r.code, 2); assert.match(r.out, /no components\.json/) })
  it("one of ours without its prefix", async () => assert.match((await run(make(), "add", "data-grid")).out, /It is one of ours: @holdfast-ui\/data-grid/))
  it("unknown name", async () => assert.match((await run(make(), "add", "nope")).out, /"nope" was not found/))
  it("our components in a Radix project", async () => assert.match((await run(make({ style: "new-york" }), "add", "@holdfast-ui/confirm")).out, /needs shadcn\/ui on Base UI/))
  it("our components with Tailwind v3", async () => assert.match((await run(make({ pkg: { devDependencies: { tailwindcss: "^3.4.0" }, dependencies: {} } }), "add", "@holdfast-ui/confirm")).out, /needs Tailwind CSS v4/))
  it("a lost original", async () => { registry.publish("w-lost", V1); const p = make(); await run(p, "add", "w-lost"); fs.rmSync(path.join(p.cwd, ".holdfast-ui/base/src/components/ui/w-lost.tsx.base")); assert.match((await run(p, "update")).out, /is missing\. Restore it from git/) })
  it("an original that something changed", async () => { registry.publish("w-touched", V1); const p = make(); await run(p, "add", "w-touched"); const b = ".holdfast-ui/base/src/components/ui/w-touched.tsx.base"; p.put(b, p.read(b).replace("p-", "m-").replace("h-9", "h-7")); assert.match((await run(p, "update")).out, /is not what was stored there/) })
  it("a file nobody can format", async () => { registry.publish("w-odd", V1); const p = make(); await run(p, "add", "w-odd"); p.put("src/components/ui/w-odd.tsx", p.read("src/components/ui/w-odd.tsx").replace(/\n\s*/g, " ")); p.save(); registry.publish("w-odd", V2); const r = await run(p, "update"); assert.ok(r.code <= 1); assert.doesNotMatch(r.out, /at .*\.mjs/) })
  it("help after a command", async () => { const r = await run(make(), "init", "--help"); assert.equal(r.code, 0); assert.match(r.out, /--theme/) })
  it("an unknown command and an unknown option", async () => { assert.match((await run(make(), "ad")).out, /There is no "ad"/); assert.equal((await run(make(), "update", "--nonsense")).code, 2) })
})
void FILE
