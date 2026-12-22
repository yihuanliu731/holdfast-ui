// Collects every published version of the shadcn/ui parts, so `track` can find
// the version a copied file started from.
//
//   node scripts/originals.mjs --repo <clone of shadcn-ui/ui with history>
//   node scripts/originals.mjs --snapshot      adds what is online today
//
// Old entries are never changed or removed. tests/unit/originals.test.mjs
// compares them with the committed ones.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), out = path.join(root, "originals")
const LICENSE = "shadcn/ui, MIT License, Copyright (c) 2023 shadcn. The full text is in originals/LICENSE."
const SOURCES = [
  { style: "new-york", dir: "apps/www/registry/new-york/ui", kind: "source" },
  { style: "default", dir: "apps/www/registry/default/ui", kind: "source" },
  { style: "new-york-v4", dir: "apps/v4/registry/new-york-v4/ui", kind: "source" },
  // Published files. They stopped being committed on 2026-07-16; from then on there are only snapshots.
  { style: "base-nova", dir: "apps/v4/public/r/styles/base-nova", kind: "published" },
]
const file = (style, name) => path.join(out, style, `${name}.json`)
const load = (style, name) => (fs.existsSync(file(style, name)) ? JSON.parse(fs.readFileSync(file(style, name), "utf8")) : { component: name, style, license: LICENSE, versions: [] })
const save = (o) => {
  o.versions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  fs.mkdirSync(path.dirname(file(o.style, o.component)), { recursive: true })
  fs.writeFileSync(file(o.style, o.component), JSON.stringify(o, null, 1) + "\n")
}
const fromJson = (text) => { try { const d = JSON.parse(text), f = d.files?.find((x) => /ui\/[\w-]+\.tsx$/.test(x.path ?? x)); return d.type === "registry:ui" || f ? f?.content : undefined } catch { return undefined } }

const args = process.argv.slice(2)
if (args[0] === "--repo") {
  const repo = args[1], run = (a, input) => spawnSync("git", ["-C", repo, ...a], { input, maxBuffer: 1 << 30 }).stdout
  for (const { style, dir, kind } of SOURCES) {
    const seen = new Map()
    let commit, date
    for (const line of run(["log", "--format=C %H %cs", "--raw", "--no-abbrev", "--no-renames", "--", dir]).toString().split("\n")) {
      if (line.startsWith("C ")) [, commit, date] = line.split(" ")
      else if (line.startsWith(":")) {
        const [meta, p] = line.split("\t"), blob = meta.split(" ")[3], name = path.basename(p).replace(/\.(tsx|json)$/, "")
        if (/^0+$/.test(blob) || !/\.(tsx|json)$/.test(p) || path.dirname(p) !== dir) continue
        seen.set(`${name}\t${blob}`, { name, blob, commit: commit.slice(0, 10), date })
      }
    }
    const wanted = [...seen.values()], data = run(["cat-file", "--batch"], wanted.map((w) => w.blob).join("\n") + "\n"), texts = []
    for (let i = 0; i < data.length; ) { const nl = data.indexOf(10, i), size = Number(data.subarray(i, nl).toString().split(" ")[2]); texts.push(data.subarray(nl + 1, nl + 1 + size).toString()); i = nl + 2 + size }
    const files = new Map()
    wanted.forEach((w, i) => {
      const text = kind === "published" ? fromJson(texts[i]) : texts[i]
      if (!text) return
      const o = files.get(w.name) ?? load(style, w.name)
      files.set(w.name, o)
      // The log runs from new to old, so the date that stays is the first one.
      const have = o.versions.find((v) => v.text === text)
      if (!have) o.versions.push({ date: w.date, commit: w.commit, kind, text })
      else if (w.date < have.date) { have.date = w.date; have.commit = w.commit }
    })
    for (const o of files.values()) save(o)
    console.log(style, files.size, "parts,", [...files.values()].reduce((n, o) => n + o.versions.length, 0), "versions")
  }
} else if (args[0] === "--snapshot") {
  const today = new Date().toISOString().slice(0, 10)
  let added = 0, checked = 0
  for (const style of ["new-york-v4", "base-nova"]) {
    const names = fs.existsSync(path.join(out, style)) ? fs.readdirSync(path.join(out, style)).map((f) => f.replace(".json", "")) : []
    const index = await fetch(`https://ui.shadcn.com/r/index.json`).then((r) => r.json()).then((l) => l.filter((i) => i.type === "registry:ui").map((i) => i.name)).catch(() => [])
    const queue = [...new Set([...names, ...index])]
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let name; (name = queue.shift()); ) {
        const r = await fetch(`https://ui.shadcn.com/r/styles/${style}/${name}.json`)
        if (!r.ok) continue
        const text = fromJson(await r.text()), o = load(style, name)
        checked++
        if (text && !o.versions.some((v) => v.text === text)) { o.versions.push({ date: today, kind: "snapshot", text }); save(o); added++ }
      }
    }))
  }
  if (!checked) throw new Error("Nothing could be read")
  console.log(`${checked} parts checked, ${added} new version(s)`)
} else { console.error("Use --repo <path> or --snapshot"); process.exit(1) }
