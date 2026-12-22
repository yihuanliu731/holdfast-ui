// A project that runs a formatter has changed every line of a copied component
// without changing anything. So before comparing, the two upstream versions are
// written the way this project writes. Your own file is never reformatted.
import { createRequire } from "node:module"
import path from "node:path"
import { pathToFileURL } from "node:url"
import * as bundled from "prettier"

const PLAIN = { semi: false, singleQuote: false, tabWidth: 2, trailingComma: "es5", printWidth: 80 } // How shadcn/ui publishes.

async function projectPrettier(file) {
  let tool = bundled, own = false
  try { tool = await import(pathToFileURL(createRequire(file).resolve("prettier")).href); own = true } catch { /* The project has none. */ }
  tool = tool.format ? tool : tool.default
  const config = await tool.resolveConfig(file, { editorconfig: true }).catch(() => null)
  return { tool, config, own }
}

const run = async (tool, text, options) => {
  try { return await tool.format(text, options) } catch (error) {
    // A plugin named in the config may be missing here. Its sorting does not matter to us.
    if (options.plugins?.length) return tool.format(text, { ...options, plugins: [] })
    throw error
  }
}

const bare = (s) => s.split("\n").map((l) => l.trim()).filter(Boolean)
/** Share of lines in `a` that are not in `b`, class order and imports aside. */
function distance(a, b) {
  const key = (l) => (/^import |^["']use client/.test(l) ? "" : l.replace(/"[^"]*"|'[^']*'/g, (s) => s[0] + s.slice(1, -1).split(/\s+/).sort().join(" ") + s[0]))
  const B = new Map()
  for (const l of bare(b).map(key)) B.set(l, (B.get(l) ?? 0) + 1)
  const lines = bare(a).map(key).filter(Boolean)
  let miss = 0
  for (const l of lines) { const n = B.get(l) ?? 0; if (n) B.set(l, n - 1); else miss++ }
  return lines.length ? miss / lines.length : 0
}

function guess(text) {
  const lines = bare(text.replace(/\r\n/g, "\n")), count = (re) => lines.filter((l) => re.test(l)).length
  const indent = text.match(/\n( {2,8}|\t)(?=\S)/)?.[1] ?? "  "
  return { semi: count(/;$/) > lines.length * 0.08, singleQuote: count(/from '/) > count(/from "/), jsxSingleQuote: count(/=\'[^']*\'/) > count(/="[^"]*"/), useTabs: indent === "\t", tabWidth: indent === "\t" ? 2 : indent.length }
}

/**
 * Works out how a file is written, and returns a function that writes others the same way.
 * @returns {Promise<{format: (text: string) => Promise<string>, how: string, distance: number, semi: boolean, quote: string}>}
 */
export async function styleOf(file, text) {
  const unix = text.replace(/\r\n/g, "\n"), base = { filepath: file, endOfLine: "lf" }
  const { tool, config, own } = await projectPrettier(file)
  const tries = []
  if (config || own) tries.push({ how: config ? "the project's Prettier settings" : "Prettier defaults", tool, options: { ...config, ...base } })
  const g = guess(unix)
  tries.push({ how: "as published", tool: bundled, options: { ...PLAIN, ...base } })
  for (const printWidth of [80, 100, 120, 140]) for (const trailingComma of ["es5", "all", "none"]) tries.push({ how: "worked out from the file", tool: bundled, options: { ...g, printWidth, trailingComma, ...base } })
  let best
  for (const t of tries) {
    const again = await run(t.tool, unix, t.options), d = distance(unix, again)
    if (!best || d < best.d - 0.005) best = { ...t, d }
    if (best.d < 0.01) break
  }
  const quote = best.options.singleQuote ? "'" : '"'
  return { format: (s) => run(best.tool, s.replace(/\r\n/g, "\n"), best.options), how: best.how, distance: best.d, semi: best.options.semi ?? true, quote, known: best.d <= 0.12 }
}
void path
