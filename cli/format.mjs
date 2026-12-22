// A project that runs a formatter has changed every line of a copied component
// without changing anything. So before comparing, the two upstream versions are
// written the way this project writes. Your own file is never reformatted.
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"
import * as bundled from "prettier"
import { fingerprint, merge, takeTheirs } from "./merge.mjs"
import { spread } from "./syntax.mjs"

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
 * What shadcn/ui published before mid-2026 was never formatted, so no formatter's
 * settings fit it. `original` tells such a file apart: most of its lines are still there.
 * @returns {Promise<{format: (text: string) => Promise<string>, how: string, distance: number, semi: boolean, quote: string}>}
 */
export async function styleOf(file, text, original) {
  const unix = text.replace(/\r\n/g, "\n"), base = { filepath: file, endOfLine: "lf" }
  const { tool, config, own } = await projectPrettier(file)
  const tries = []
  if (config || own) tries.push({ how: config ? "the project's Prettier settings" : "Prettier defaults", tool, options: { ...config, ...base } })
  const g = guess(unix)
  tries.push({ how: "as published", tool: bundled, options: { ...PLAIN, ...base } })
  for (const printWidth of [80, 100, 120, 140]) for (const trailingComma of ["es5", "all", "none"]) tries.push({ how: "worked out from the file", tool: bundled, options: { ...g, printWidth, trailingComma, ...base } })
  let best
  for (const t of tries) {
    let again
    try { again = await run(t.tool, unix, t.options) } catch (error) { return { known: false, distance: 1, how: "nothing", broken: String(error.message).split("\n")[0], format: async (s) => s, semi: true, quote: '"' } }
    const d = distance(unix, again)
    if (!best || d < best.d - 0.005) best = { ...t, d }
    if (best.d < 0.01) break
  }
  if (best.d > 0.12 && original && distance(unix, original.replace(/\r\n/g, "\n")) < 0.34) best = { how: "as published", tool: bundled, options: { ...PLAIN, ...base }, d: 0 }
  const quote = best.options.singleQuote ? "'" : '"'
  return { format: (s) => run(best.tool, s.replace(/\r\n/g, "\n"), best.options), how: best.how, distance: best.d, semi: best.options.semi ?? true, quote, known: best.d <= 0.12 }
}

/**
 * Merges in the layout of the project. Where lines break says nothing about what
 * somebody changed, so breaks may not cause a conflict: the merge runs on a version
 * with every piece on its own line, and the formatter puts the result back together.
 */
export async function mergeInStyle(original, yours, theirs, style, options) {
  const settings = { ...options, semi: style.semi, quote: style.quote }, unix = yours.replace(/\r\n/g, "\n"), ends = (text) => (yours.includes("\r\n") ? text.replace(/\r?\n/g, "\r\n") : text)
  const [b, t] = [await style.format(original), await style.format(theirs)]
  if (fingerprint(unix, options.name) === fingerprint(original, options.name)) return { how: "theirs", text: ends(takeTheirs(b, unix, t)), conflicts: [], notes: [] }
  const plain = merge(b, yours, t, settings)
  if (plain.how !== "merged") return plain
  const tidy = await style.format(unix).catch(() => null), wasTidy = tidy === unix
  const spreads = tidy !== null && (await style.format(spread(tidy, options.name)).catch(() => null)) === tidy
  const apart = () => merge(spread(b, options.name), spread(tidy, options.name), spread(t, options.name), settings)
  if (wasTidy) {
    const fine = spreads ? apart() : plain
    if (fine.conflicts.length) return plain.conflicts.length ? explained(plain, fine) : plain
    return fine === plain ? plain : { ...fine, text: ends(await style.format(fine.text)) }
  }
  if (!plain.conflicts.length) return plain
  // The files published before mid-2026 were never formatted. If yours is still
  // laid out like that, compare it with the original as it was.
  const raw = style.how === "as published" ? merge(original, yours, theirs, settings) : plain
  if (!raw.conflicts.length) return raw
  // The fewest places to decide, and among equals the one that names the class.
  const best = (...all) => all.reduce((a, b) => (b.conflicts.length < a.conflicts.length || (b.conflicts.length === a.conflicts.length && named(b) > named(a)) ? b : a))
  if (!spreads || fingerprint(tidy, options.name) !== fingerprint(unix, options.name)) return best(plain, raw)
  const fine = apart()
  if (!fine.conflicts.length) return { ...fine, text: ends(await style.format(fine.text)), notes: [...fine.notes, "The line breaks in this file were tidied up along the way, so the diff is longer than the change."] }
  // Still stuck: offer the version with the fewest places to decide.
  const shaped = merge(b, tidy, t, settings)
  return best(plain, raw, explained({ ...shaped, text: ends(shaped.text) }, fine))
}

const named = (r) => r.conflicts.filter((c) => c.clashes).length
/** The file from one merge, with the words of a finer one when that knows more. */
const explained = (coarse, fine) => (coarse.conflicts.length && fine.conflicts.length <= coarse.conflicts.length && named(fine) >= named(coarse) ? { ...coarse, conflicts: fine.conflicts } : coarse)
