import assert from "node:assert/strict"
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { after, test } from "node:test"
import { fileURLToPath } from "node:url"
import { applyBaseline, audit, formatReport, rules, runAudit, toBaseline } from "../../cli/audit.mjs"

const fixtures = fileURLToPath(new URL("../fixtures/audit/", import.meta.url))
const project = join(fixtures, "project")
const json = (path) => JSON.parse(readFileSync(path, "utf8"))
const auditProject = (cwd = project, extra = {}) => audit({ cwd, config: json(join(cwd, "components.json")), lock: json(join(cwd, "holdfast-ui.json")), ...extra })

const temporary = []
after(() => temporary.forEach((folder) => rmSync(folder, { recursive: true, force: true })))
function folderWith(files) {
  const folder = mkdtempSync(join(tmpdir(), "audit-"))
  temporary.push(folder)
  for (const [name, content] of Object.entries(files)) writeFileSync(join(folder, name), content)
  return folder
}
async function run(cwd, ...args) {
  let out = "", err = ""
  const code = await runAudit(args, { cwd, out: (s) => (out += s), err: (s) => (err += s) })
  return { code, out, err }
}

const expected = { H1: 8, H2: 4, H3: 4, H4: 3, H5: 3, H6: 3, H7: 4, H8: 3, H9: 3, H10: 2, H11: 4, H12: 4, H13: 2, H14: 3, H15: 3, H16: 3, H17: 3, H18: 2 }

test("Every rule has an id, a level, both languages, a fix and two examples", () => {
  assert.deepEqual(rules.map((r) => r.id), Object.keys(expected))
  for (const r of rules) assert.ok(r.standard && r.level && r.title.en && r.title.zh && r.fix.en && r.fix.zh && r.use, r.id)
  const examples = readdirSync(join(fixtures, "rules"))
  for (const r of rules) for (const kind of ["bad", "good"]) assert.ok(examples.some((f) => f.startsWith(`${r.id}.${kind}.`)), `${r.id} ${kind}`)
})

const examples = audit({ cwd: join(fixtures, "rules") })
for (const [id, count] of Object.entries(expected)) {
  test(`${id} reports the bad example and stays quiet on the good one`, () => {
    const inFile = (kind) => examples.findings.filter((f) => f.file.startsWith(`${id}.${kind}.`))
    const own = inFile("bad").filter((f) => f.rule === id)
    assert.equal(own.length, count, JSON.stringify(inFile("bad").map((f) => `${f.line} ${f.rule} ${f.value}`)))
    assert.deepEqual(inFile("good").filter((f) => f.rule === id).map((f) => `${f.line} ${f.value}`), [])
  })
}

test("Stylesheets are read, except where theme variables are defined", () => {
  const found = audit({ cwd: fixtures, dir: "styles.module.css" }).findings.map((f) => `${f.line} ${f.rule}`)
  assert.deepEqual(found, ["5 H1", "5 H1", "6 H1", "7 H13", "8 H14", "9 H12", "12 H2"])
})

test("A shadcn part is only held to what differs from its original, even after reformatting", () => {
  const found = auditProject().findings.filter((f) => f.file.endsWith("button.tsx")).map((f) => `${f.rule} ${f.value}`)
  // The blue came with the part. The added gap is the user's.
  assert.deepEqual(found, ["H7 gap-9"])
})

test("A part from another registry is held to the colours, because it does not follow the theme", () => {
  const lock = json(join(project, "holdfast-ui.json"))
  lock.files["src/components/ui/button.tsx"].item = "@somewhere/button"
  const found = auditProject(project, { lock }).findings.filter((f) => f.file.endsWith("button.tsx")).map((f) => `${f.rule} ${f.value}`)
  assert.deepEqual(found, ["H2 bg-blue-600", "H7 gap-9"])
})

test("A part without an original gets the everywhere rules and counts as unchecked", () => {
  const result = auditProject()
  assert.deepEqual(result.findings.filter((f) => f.file.endsWith("card.tsx")).map((f) => f.rule), ["H2"])
  assert.ok(result.unchecked.some((u) => u.kind === "no-original" && u.file === "src/components/ui/card.tsx"))
  assert.match(formatReport(result), /track [\w ]*card/)
})

test("Originals can be passed in instead of read from disk", () => {
  const result = auditProject(project, { originals: { "src/components/ui/card.tsx": 'export const Card = () => <div className="rounded-2xl bg-gray-100" />' } })
  assert.deepEqual(result.findings.filter((f) => f.file.endsWith("card.tsx")), [])
  assert.ok(result.unchecked.some((u) => u.file.endsWith("button.tsx") && u.kind === "no-original"))
})

test("The three numbers count problems, allowed places and what was not checked", () => {
  const result = auditProject()
  assert.deepEqual(result.counts, { problems: 3, allowed: 1, unchecked: 2 })
  assert.equal(result.allowed[0].reason, "the date library needs a real button")
  assert.equal(result.findings.find((f) => f.file.endsWith("page.tsx")).note, "ignored-without-reason")
  assert.ok(result.unchecked.some((u) => u.kind === "spliced-class" && u.line === 3))
  assert.match(formatReport(result), /problems: 3 {2}allowed: 1 {2}unchecked: 2$/)
  assert.match(formatReport(result, "zh"), /问题 3 {2}放行 1 {2}未检查 2$/)
})

test("Tests, stories and config files are not audited", () => {
  assert.equal(auditProject().files, 3)
})

test("A file that cannot be parsed is unchecked, not silently clean", () => {
  const cwd = folderWith({ "a.tsx": "export const = <div" })
  assert.deepEqual(audit({ cwd }).counts, { problems: 0, allowed: 0, unchecked: 1 })
})

test("An ignore comment may use the number from the design standard", () => {
  const cwd = folderWith({ "a.ts": "// holdfast-ui-ignore A3: kiosk without a DOM\nalert('x')\nalert('y') // holdfast-ui-ignore H5: same\n" })
  assert.deepEqual(audit({ cwd }).counts, { problems: 0, allowed: 2, unchecked: 0 })
})

test("The scale can be replaced", () => {
  const cwd = folderWith({ "a.tsx": 'export const a = <div className="p-9 rounded-3xl" />' })
  assert.equal(audit({ cwd }).counts.problems, 2)
  assert.equal(audit({ cwd, scale: { spacing: ["9"], radius: ["rounded-3xl"] } }).counts.problems, 0)
})

test("A baseline hides known problems but not new ones, even when lines move", () => {
  const cwd = folderWith({ "a.tsx": 'export const A = () => <div className="p-9" />\n' })
  const baseline = toBaseline(audit({ cwd }))
  writeFileSync(join(cwd, "a.tsx"), '// moved\n\nexport const A = () => <div className="p-9 p-9" />\n')
  const result = applyBaseline(audit({ cwd }), baseline)
  assert.equal(result.counts.problems, 1)
  assert.equal(result.known, 1)
})

test("The command records a baseline and then fails only on new problems", async () => {
  const cwd = folderWith({ "a.tsx": 'export const A = () => <div className="p-9" />\n' })
  assert.equal((await run(cwd, "--baseline", "known.json")).code, 2)
  assert.equal((await run(cwd, "--baseline", "known.json", "--write-baseline")).code, 0)
  assert.equal((await run(cwd, "--baseline", "known.json")).code, 0)
  writeFileSync(join(cwd, "b.tsx"), 'export const B = () => <div className="p-11" />\n')
  assert.equal((await run(cwd, "--baseline", "known.json")).code, 1)
})

test("--max sets the exit code", async () => {
  const cwd = folderWith({})
  cpSync(project, cwd, { recursive: true })
  assert.equal((await run(cwd)).code, 0)
  assert.equal((await run(cwd, "--max", "3")).code, 0)
  assert.equal((await run(cwd, "--max=2")).code, 1)
  assert.equal((await run(cwd, "--max", "many")).code, 2)
})

test("--json prints the structured result and a directory narrows the run", async () => {
  const { out, code } = await run(project, "src/app", "--json")
  assert.equal(code, 0)
  const result = JSON.parse(out)
  assert.deepEqual(result.counts, { problems: 1, allowed: 1, unchecked: 1 })
  assert.equal(result.findings[0].file, "src/app/page.tsx")
  assert.equal((await run(project, "nowhere")).code, 2)
})

test("Several hundred files finish in a few seconds", () => {
  const source = readFileSync(join(fixtures, "rules", "H11.good.tsx"), "utf8").repeat(5)
  const cwd = folderWith(Object.fromEntries(Array.from({ length: 400 }, (_, i) => [`f${i}.tsx`, source])))
  const start = Date.now()
  assert.equal(audit({ cwd }).files, 400)
  assert.ok(Date.now() - start < 5000)
})
