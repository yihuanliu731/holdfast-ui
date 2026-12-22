// Replays a real year of shadcn/ui: every component as it was in January 2026,
// edited the way people edit them, updated to December 2026. Two sets: the
// new-york-v4 source files, and the base-nova files that `shadcn add` downloads.
//
//   node tests/replay/run.mjs            writes tests/replay/result.json
//
// Compared with `git merge-file` and with the merge function of regpick, when
// that is installed (npm i --no-save regpick@0.93.0). Both get the same three
// layouts that our own merge works with, so only the merging is compared.
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { gunzipSync } from "node:zlib"
import * as prettier from "prettier"
import ts from "typescript"
import { mergeInStyle, styleOf } from "../../cli/format.mjs"
import { readConfig, renderText } from "../../cli/render.mjs"
import { spread } from "../../cli/syntax.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const { from, to, old, now } = JSON.parse(gunzipSync(fs.readFileSync(path.join(here, "shadcn-2026.json.gz"))).toString())
// Weekly snapshots keep arriving; this result is about the versions up to this day.
const LAST = "2026-12-23"
const published = { old: {}, now: {}, from: "9999", to: "0000" }
async function readPublished() {
  const dir = path.join(here, "../../originals/base-nova"), config = await readConfig(path.join(here, "../.."))
  for (const f of fs.readdirSync(dir)) {
    const versions = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")).versions.filter((v) => v.date <= LAST), name = f.replace(".json", ".tsx")
    if (versions.length < 2) continue
    const [last, first] = [versions[0], versions.at(-1)], show = (v) => renderText({ path: `ui/${name}`, content: v.text }, config)
    published.old[name] = await show(first); published.now[name] = await show(last)
    if (first.date < published.from) published.from = first.date
    if (last.date > published.to) published.to = last.date
  }
}
const sets = { "new-york-v4": () => ({ old, now }), "base-nova": () => published }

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

// Where `cn` is imported from stays as the project has it, and shadcn itself leaves
// "use client" in some files and not in others, so those words are not counted.
const count = (s) => { const m = new Map(); for (const [, x] of s.matchAll(/["'`]([^"'`\n]*)["'`]/g)) for (const w of x.split(/\s+/)) if (!["cn", "@/lib/utils", "use", "client"].includes(w)) m.set(w, (m.get(w) ?? 0) + 1); return m }
const rows = [], lost = []
const only = process.argv[2], set = process.argv[3], jobs = Object.keys(sets).flatMap((s) => Object.keys(writers).map((w) => [w, s]))
const changedIn = ({ old, now }) => Object.keys(old).filter((f) => now[f] && old[f] !== now[f])
if (set !== "new-york-v4") await readPublished()
if (!only) {
  const parts = await Promise.all(jobs.map(([w, s]) => new Promise((done, fail) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), w, s], { stdio: ["ignore", "pipe", "inherit"] })
    let out = ""
    child.stdout.on("data", (d) => (out += d))
    child.on("close", (code) => (code ? fail(new Error(`${w} failed`)) : done(JSON.parse(out))))
  })))
  for (const p of parts) { rows.push(...p.rows); lost.push(...p.lost) }
  const result = { source: "shadcn-ui/ui", sets: { "new-york-v4": { files: "apps/v4/registry/new-york-v4/ui", from: from.date, to: to.date, commits: [from.commit, to.commit], components: changedIn({ old, now }).length }, "base-nova": { files: "what `shadcn add` downloads", from: published.from, to: published.to, components: changedIn(published).length } }, note: "The edits are made by a script. Real edits are messier.", rows, lost }
  fs.writeFileSync(path.join(here, "result.json"), JSON.stringify(result, null, 2) + "\n")
  console.table(rows.map(({ stopped, ...r }) => ({ ...r, stopped: stopped.length })))
  console.log("lost:", lost.length, lost.slice(0, 8))
  process.exit(lost.length ? 1 : 0)
}
const data = sets[set](), names = changedIn(data)
for (const [writer, write] of Object.entries(writers).filter(([w]) => w === only)) for (const [edit, change] of Object.entries(edits)) {
  const files = names.filter((f) => change(data.old[f]) !== data.old[f]), row = { set, writer, edit, files: files.length, git: 0, ...(regpick && { regpick: 0 }), "holdfast-ui": 0, stopped: [] }
  for (const f of files) {
    const mine = await write(change(data.old[f]))
    const style = await styleOf(path.join(tmp, f), mine, data.old[f]), b0 = await style.format(data.old[f]), u0 = await style.format(data.now[f]), unix = mine.replace(/\r\n/g, "\n")
    // The others get every layout that ours gets, and one success is enough.
    const layouts = [[data.old[f], mine, data.now[f]], [b0, unix, u0], [b0, unix, u0].map((x) => spread(x, f))]
    if (layouts.some((l) => git(...l))) row.git++
    if (regpick && layouts.some((l) => regpick(...l).content !== undefined)) row.regpick++
    // The same gate as in the update command: a layout it cannot work out is not merged.
    if (!style.known) { row.stopped.push(`${f} (layout)`); continue }
    const r = await mergeInStyle(data.old[f], mine, data.now[f], style, { name: f })
    if (r.conflicts.length) { row.stopped.push(`${f} (${r.conflicts.length})`); continue }
    row["holdfast-ui"]++
    if (ts.createSourceFile(f, r.text, 99, true, ts.ScriptKind.TSX).parseDiagnostics.length) lost.push(`${set}, ${writer}, ${edit}, ${f}: does not parse`)
    const [b, m, u, o] = [data.old[f], mine, data.now[f], r.text].map(count)
    for (const [w, n] of m) if (n > (b.get(w) ?? 0) && !o.get(w)) lost.push(`${set}, ${writer}, ${edit}, ${f}: your ${w}`)
    for (const [w, n] of u) if (n > (b.get(w) ?? 0) && !o.get(w) && !change(w).includes("none") && change(w) === w) lost.push(`${set}, ${writer}, ${edit}, ${f}: their ${w}`)
  }
  rows.push(row)
}
fs.rmSync(tmp, { recursive: true })
console.log(JSON.stringify({ rows, lost }))
