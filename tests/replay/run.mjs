// Replays a real year of shadcn/ui: every component as it was on 2026-01-05,
// edited the way people edit them, updated to 2026-12-18.
//
//   node tests/replay/run.mjs            writes tests/replay/result.json
//
// Compared with `git merge-file` and with the merge function of regpick, when
// that is installed (npm i --no-save regpick@0.93.0). Both get the same help
// with formatting that our own merge gets, so only the merging is compared.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { gunzipSync } from "node:zlib"
import * as prettier from "prettier"
import ts from "typescript"
import { styleOf } from "../../cli/format.mjs"
import { merge } from "../../cli/merge.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const { from, to, old, now } = JSON.parse(gunzipSync(fs.readFileSync(path.join(here, "shadcn-2026.json.gz"))).toString())
const names = Object.keys(old).filter((f) => now[f] && old[f] !== now[f])

const radius = (s) => s.replace(/\brounded-(md|lg)\b/g, "rounded-xl")
const look = (s) => radius(s).replace(/\bshadow-(xs|sm|md|lg)\b/g, "shadow-none").replace(/\bh-9\b/g, "h-10")
const prop = (s) => s.replace(/(\n  className,\n)/, '$1  density = "default",\n')
export const edits = { radius, "radius, height and shadow": look, "one new prop": prop, "all of these": (s) => prop(look(s)) }
export const writers = {
  "as installed": (s) => s,
  "Prettier defaults": (s) => prettier.format(s, { parser: "typescript" }),
  "single quotes, semicolons, 100 wide": (s) => prettier.format(s, { parser: "typescript", singleQuote: true, printWidth: 100 }),
  "Windows line endings": (s) => s.replace(/\n/g, "\r\n"),
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "replay-"))
const git = (b, m, u) => { for (const [n, t] of Object.entries({ b, m, u })) fs.writeFileSync(path.join(tmp, n), t); return spawnSync("git", ["merge-file", "-p", "m", "b", "u"], { cwd: tmp }).status === 0 }
let regpick
try {
  const dist = path.join(here, "../../node_modules/regpick/dist"), file = fs.readdirSync(dist).find((f) => /^merge-.*\.mjs$/.test(f))
  regpick = (await import(path.join(dist, file))).mergeText
} catch { /* Not installed. */ }

// Where `cn` is imported from stays as the project has it, so that word is not counted.
const count = (s) => { const m = new Map(); for (const [, x] of s.matchAll(/["'`]([^"'`\n]*)["'`]/g)) for (const w of x.split(/\s+/)) if (w !== "cn" && w !== "@/lib/utils") m.set(w, (m.get(w) ?? 0) + 1); return m }
const rows = [], lost = []
const only = process.argv[2]
if (!only) {
  const parts = await Promise.all(Object.keys(writers).map((w) => new Promise((done, fail) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), w], { stdio: ["ignore", "pipe", "inherit"] })
    let out = ""
    child.stdout.on("data", (d) => (out += d))
    child.on("close", (code) => (code ? fail(new Error(`${w} failed`)) : done(JSON.parse(out))))
  })))
  for (const p of parts) { rows.push(...p.rows); lost.push(...p.lost) }
  const result = { source: "shadcn-ui/ui, apps/v4/registry/new-york-v4/ui", from, to, components: names.length, note: "The edits are made by a script. Real edits are messier.", rows, lost }
  fs.writeFileSync(path.join(here, "result.json"), JSON.stringify(result, null, 2) + "\n")
  console.table(rows.map(({ stopped, ...r }) => ({ ...r, stopped: stopped.length })))
  console.log("lost:", lost.length, lost.slice(0, 8))
  process.exit(lost.length ? 1 : 0)
}
for (const [writer, write] of Object.entries(writers).filter(([w]) => w === only)) for (const [edit, change] of Object.entries(edits)) {
  const files = names.filter((f) => change(old[f]) !== old[f]), row = { writer, edit, files: files.length, git: 0, ...(regpick && { regpick: 0 }), "holdfast-ui": 0, stopped: [] }
  for (const f of files) {
    const mine = await write(change(old[f]))
    const style = await styleOf(path.join(tmp, f), mine), b0 = await style.format(old[f]), u0 = await style.format(now[f]), unix = mine.replace(/\r\n/g, "\n")
    if (git(old[f], mine, now[f]) || git(b0, unix, u0)) row.git++
    if (regpick && (regpick(old[f], mine, now[f]).content ?? regpick(b0, unix, u0).content) !== undefined) row.regpick++
    const r = merge(b0, mine, u0, { name: f, semi: style.semi, quote: style.quote })
    if (r.conflicts.length) { row.stopped.push(`${f} (${r.conflicts.length})`); continue }
    row["holdfast-ui"]++
    if (ts.createSourceFile(f, r.text, 99, true, ts.ScriptKind.TSX).parseDiagnostics.length) lost.push(`${writer}, ${edit}, ${f}: does not parse`)
    const [b, m, u, o] = [old[f], mine, now[f], r.text].map(count)
    for (const [w, n] of m) if (n > (b.get(w) ?? 0) && !o.get(w)) lost.push(`${writer}, ${edit}, ${f}: your ${w}`)
    for (const [w, n] of u) if (n > (b.get(w) ?? 0) && !o.get(w) && !change(w).includes("none") && change(w) === w) lost.push(`${writer}, ${edit}, ${f}: their ${w}`)
  }
  rows.push(row)
}
fs.rmSync(tmp, { recursive: true })
console.log(JSON.stringify({ rows, lost }))
