// `track` trusts these files to say what counts as unchanged, so history may only grow.
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { it } from "node:test"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), git = (...a) => spawnSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })
it("no known version was changed or removed", { skip: git("rev-parse", "HEAD").status !== 0 }, () => {
  // Compare with the main branch where there is one, so a pull request cannot rewrite history either.
  const base = ["origin/main", "HEAD"].find((r) => git("rev-parse", "--verify", r).status === 0)
  const touched = git("diff", "--name-only", base, "--", "originals").stdout.split("\n").filter((f) => f.endsWith(".json"))
  for (const f of touched) {
    const before = git("show", `${base}:${f}`)
    if (before.status !== 0) continue
    assert.ok(fs.existsSync(path.join(root, f)), `${f} is gone`)
    const now = new Set(JSON.parse(fs.readFileSync(path.join(root, f), "utf8")).versions.map((v) => `${v.date} ${v.text}`))
    for (const v of JSON.parse(before.stdout).versions) assert.ok(now.has(`${v.date} ${v.text}`), `${f}: the version of ${v.date} was changed`)
  }
})
it("a comment is noticed wherever somebody puts it", async () => {
  const { fingerprint } = await import("../../cli/merge.mjs"), { parse } = await import("../../cli/syntax.mjs"), missed = []
  for (const f of ["attachment", "button", "chart", "dialog", "select", "toggle-group"]) {
    const text = JSON.parse(fs.readFileSync(path.join(root, `originals/base-nova/${f}.json`), "utf8")).versions[0].text, before = fingerprint(text, "x.tsx"), source = parse(text, "x.tsx"), spots = new Set()
    const visit = (n) => { const inside = n.getChildren(source); if (inside.length) inside.forEach(visit); else spots.add(n.getStart(source)) }
    visit(source)
    for (const at of spots) if (fingerprint(`${text.slice(0, at)}/* mine */ ${text.slice(at)}`, "x.tsx") === before) missed.push(`${f}: ${text.slice(Math.max(0, at - 30), at)}▮${text.slice(at, at + 20)}`)
  }
  assert.deepEqual(missed, [])
})
it("no formatter makes a part look changed", async () => {
  const prettier = await import("prettier"), { fingerprint } = await import("../../cli/merge.mjs"), wrong = []
  const styles = { "80": {}, "60": { printWidth: 60 }, "100": { printWidth: 100 }, "120, single quotes": { printWidth: 120, singleQuote: true, jsxSingleQuote: true }, "140, no semicolons": { printWidth: 140, semi: false, trailingComma: "none", arrowParens: "avoid" }, tabs: { useTabs: true, bracketSameLine: true, singleAttributePerLine: true } }
  for (const f of fs.readdirSync(path.join(root, "originals/base-nova"))) {
    const text = JSON.parse(fs.readFileSync(path.join(root, "originals/base-nova", f), "utf8")).versions[0].text, before = fingerprint(text, "x.tsx")
    for (const [name, o] of Object.entries(styles)) if (fingerprint(await prettier.format(text, { parser: "typescript", ...o }), "x.tsx") !== before) wrong.push(`${f} ${name}`)
  }
  assert.deepEqual(wrong, [])
})
it("carries the licence", () => assert.match(fs.readFileSync(path.join(root, "originals/LICENSE"), "utf8"), /Copyright \(c\) 2023 shadcn/))

it("nobody is blamed for a part that is exactly as shadcn/ui published it", async () => {
  const { audit } = await import("../../cli/audit.mjs"), dir = fs.mkdtempSync(path.join((await import("node:os")).tmpdir(), "hf-audit-")), originals = {}, files = {}
  fs.mkdirSync(path.join(dir, "src/components/ui"), { recursive: true })
  for (const f of fs.readdirSync(path.join(root, "originals/base-nova"))) {
    const p = `src/components/ui/${f.replace(".json", ".tsx")}`
    originals[p] = JSON.parse(fs.readFileSync(path.join(root, "originals/base-nova", f), "utf8")).versions[0].text
    files[p] = {}
    fs.writeFileSync(path.join(dir, p), originals[p])
  }
  const result = audit({ cwd: dir, originals, lock: { files } })
  fs.rmSync(dir, { recursive: true, force: true })
  assert.deepEqual(result.findings.map((x) => `${x.file} ${x.rule} ${x.value}`), [])
})
