#!/usr/bin/env node
// Counts colours written into the code that the starter did not have.
//   node colors.mjs <app-dir> <starter-dir>
import fs from "node:fs"
import path from "node:path"

const FAMILIES = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const PATTERNS = [
  /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g,
  /\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch)\((?!\s*(?:from\s+)?var)/g,
  new RegExp(`(?<![\\w-])(?:bg|text|border(?:-[trblxy])?|ring|ring-offset|outline|fill|stroke|from|via|to|shadow|decoration|accent|caret|divide|placeholder)-(?:white|black|(?:${FAMILIES})-\\d{2,3})(?![\\w-])`, "g"),
  /(?:color|background|backgroundColor|borderColor)\s*:\s*["']?(?:red|green|blue|white|black|gray|grey|orange|yellow|purple)\b/g,
]

const walk = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)])) : [])

export function countColors(app, starter) {
  const out = { pages: 0, ui: 0, hits: [] }
  for (const file of walk(path.join(app, "src")).filter((f) => /\.(tsx?|jsx?|css)$/.test(f))) {
    const rel = path.relative(app, file)
    const original = path.join(starter, rel)
    const old = new Map()
    if (fs.existsSync(original)) for (const line of fs.readFileSync(original, "utf8").split("\n")) old.set(line.trim(), (old.get(line.trim()) ?? 0) + 1)
    // Component folders installed by a tool are counted apart from what was written for the page.
    const bucket = /components[\\/](ui|holdfast-ui)[\\/]|holdfast[\w-]*\.css$/.test(rel) ? "ui" : "pages"
    const code = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
    for (const line of code.split("\n")) {
      const t = line.trim()
      if (old.get(t) > 0) {
        old.set(t, old.get(t) - 1)
        continue
      }
      if (/^\/\/|^--[\w-]+\s*:/.test(t)) continue // comments and theme variable definitions
      for (const re of PATTERNS)
        for (const m of t.matchAll(re)) {
          out[bucket]++
          if (bucket === "pages") out.hits.push(`${rel}: ${m[0]}`)
        }
    }
  }
  return out
}

if (process.argv[1]?.endsWith("colors.mjs")) console.log(JSON.stringify(countColors(process.argv[2], process.argv[3]), null, 2))
