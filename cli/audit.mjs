// `holdfast-ui audit`: counts the places that do not follow the standard.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"
import { checkCode } from "./audit/code.mjs"
import { checkCss } from "./audit/css.mjs"
import { ruleById, rules } from "./audit/rules.mjs"

export { rules }

const readText = (path) => (existsSync(path) ? readFileSync(path, "utf8") : undefined)
const readJson = (path) => {
  const content = readText(path)
  if (content === undefined) return
  const { config, error } = ts.parseConfigFileTextToJson(path, content)
  if (error) throw new Error(`Cannot read ${path}: ${ts.flattenDiagnosticMessageText(error.messageText, " ")}`)
  return config
}

/** design/scale.json wins over the copy next to the audit, key by key. */
function loadScale(override) {
  const own = readJson(fileURLToPath(new URL("./audit/scale.json", import.meta.url)))
  const design = override ?? readJson(fileURLToPath(new URL("../design/scale.json", import.meta.url))) ?? {}
  return Object.fromEntries(Object.keys(own).map((key) => [key, new Set((design[key] ?? own[key]).map((v) => String(v).replace(/^(?:text|rounded|shadow)-/, "")))]))
}

const skippedFolders = /^(?:node_modules|dist|build|out|coverage|public|vendor|tests?|__tests__|__mocks__|e2e|stories|storybook-static|playwright-report|test-results)$/
const skippedFiles = /\.(?:test|spec|stories|story|e2e|config|d|min)\.[cm]?[jt]sx?$|^e2e\.[jt]sx?$|\.min\.css$/
const audited = /\.(?:tsx|jsx|ts|js|css)$/

function listFiles(start) {
  if (statSync(start).isFile()) return [start]
  const found = []
  const walk = (folder) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue
      const path = join(folder, entry.name)
      if (entry.isDirectory()) { if (!skippedFolders.test(entry.name)) walk(path) }
      else if (entry.isFile() && audited.test(entry.name) && !skippedFiles.test(entry.name)) found.push(path)
    }
  }
  walk(start)
  return found.sort()
}

/** Where shadcn/ui parts live, from the `ui` alias in components.json and the tsconfig paths. */
function basePartTest(cwd, config) {
  const alias = config?.aliases?.ui ?? "@/components/ui"
  for (const file of ["tsconfig.json", "tsconfig.app.json"]) {
    const options = readJson(join(cwd, file))?.compilerOptions
    for (const [pattern, targets] of Object.entries(options?.paths ?? {})) {
      const prefix = pattern.replace(/\*$/, "")
      if (!pattern.endsWith("*") || !alias.startsWith(prefix) || !targets[0]) continue
      const folder = relative(cwd, resolve(cwd, options.baseUrl ?? ".", targets[0].replace("*", alias.slice(prefix.length)))).split(sep).join("/")
      return (path) => path.startsWith(`${folder}/`)
    }
  }
  const tail = alias.replace(/^[@~#][^/]*\//, "")
  return (path) => `/${path}`.includes(`/${tail}/`)
}

function originalReader(cwd, originals) {
  if (typeof originals === "function") return originals
  if (originals instanceof Map) return (path) => originals.get(path)
  if (originals) return (path) => originals[path]
  return (path) => readText(join(cwd, ".holdfast-ui", "base", `${path}.base`))
}

/** `holdfast-ui-ignore H3: reason`, in any comment. It covers its own line and the next line of code. */
function readIgnores(content) {
  const lines = content.split("\n")
  const ignores = []
  lines.forEach((line, index) => {
    const m = /(?:\/\/|\/\*)\s*holdfast-ui-ignore\s+([A-Z]\d+(?:\s*,\s*[A-Z]\d+)*)\s*(?::(.*))?$/.exec(line.replace(/\*\/\s*\}?\s*$/, ""))
    if (!m) return
    const covered = [index + 1]
    if (/^\s*\{?\s*(?:\/\/|\/\*)/.test(line)) {
      let next = index + 1
      while (next < lines.length && /^\s*(?:$|\{?\s*\/[/*]|\*)/.test(lines[next])) next++
      covered.push(next + 1)
    }
    ignores.push({ rules: m[1].split(/\s*,\s*/), reason: m[2]?.trim() ?? "", lines: covered })
  })
  return ignores
}

function findIn(path, content, scale) {
  const findings = [], blind = []
  const report = (finding) => findings.push({ file: path, ...finding })
  let error
  if (path.endsWith(".css")) checkCss(content, scale, report)
  else error = checkCode(path, content, scale, report, (line, what) => blind.push({ file: path, line, kind: "spliced-class", what })).error
  findings.sort((a, b) => a.line - b.line || a.column - b.column || Number(a.rule.slice(1)) - Number(b.rule.slice(1)))
  return { findings, blind, error }
}

const sameThing = (f) => `${f.rule}\0${f.value}\0${f.context}`
const tally = (items, key) => items.reduce((map, item) => map.set(key(item), (map.get(key(item)) ?? 0) + 1), new Map())
/** Takes one from the tally if there is one left. */
const take = (map, key) => (map.get(key) > 0 ? (map.set(key, map.get(key) - 1), true) : false)

/**
 * @param {{ cwd: string, dir?: string, config?: object, lock?: object, originals?: ((path: string) => string | undefined) | Map<string, string> | Record<string, string>, scale?: object }} options
 *   `config` is components.json and `lock` is holdfast-ui.json, both already parsed.
 *   Paths in the result are relative to `cwd`, with forward slashes.
 */
export function audit({ cwd, dir, config, lock, originals, scale: scaleOverride }) {
  const scale = loadScale(scaleOverride)
  const registered = lock?.files ?? {}
  const isBasePart = basePartTest(cwd, config)
  const original = originalReader(cwd, originals)
  const result = { findings: [], allowed: [], unchecked: [], files: 0 }

  for (const absolute of listFiles(resolve(cwd, dir ?? "."))) {
    const path = relative(cwd, absolute).split(sep).join("/")
    const content = readFileSync(absolute, "utf8").replace(/\r\n/g, "\n")
    const { findings, blind, error } = findIn(path, content, scale)
    result.files++
    if (error) {
      result.unchecked.push({ file: path, kind: "parse-error", what: error })
      continue
    }
    result.unchecked.push(...blind)

    let kept = findings
    // Stylesheets are never shadcn parts, so they are always read in full.
    if (!path.endsWith(".css") && (isBasePart(path) || Object.hasOwn(registered, path))) {
      const before = original(path)
      if (before === undefined) {
        result.unchecked.push({ file: path, kind: "no-original" })
        kept = findings.filter((f) => ruleById[f.rule].everywhere)
      } else {
        const upstream = tally(findIn(path, before.replace(/\r\n/g, "\n"), scale).findings, sameThing)
        // What came with a shadcn/ui part is not a mistake made here. A part from
        // another registry is held to the colours, or the site stops looking like one.
        const elsewhere = /^@(?!shadcn\/|holdfast-ui\/)|^https?:/.test(registered[path]?.item ?? "")
        kept = findings.filter((f) => !take(upstream, sameThing(f)) || (elsewhere && ruleById[f.rule].standard === "C1"))
      }
    }

    const ignores = kept.length ? readIgnores(content) : []
    for (const { tagLines = [], ...finding } of kept) {
      const { standard, level, title, fix, use } = ruleById[finding.rule]
      const full = { ...finding, standard, level, message: title, fix, use }
      const ignore = ignores.find((i) => (i.rules.includes(finding.rule) || i.rules.includes(standard)) && i.lines.some((l) => l === finding.line || tagLines.includes(l)))
      if (ignore?.reason) result.allowed.push({ ...full, reason: ignore.reason })
      else result.findings.push(ignore ? { ...full, note: "ignored-without-reason" } : full)
    }
  }
  return withCounts(result)
}

const withCounts = (result) => ({ ...result, counts: { problems: result.findings.length, allowed: result.allowed.length, unchecked: result.unchecked.length } })

const baselineKey = (f) => `${f.file}\0${sameThing(f)}`
/** What to record so that only new problems are reported later. Line numbers are left out on purpose. */
export const toBaseline = (result) => ({ version: 1, findings: result.findings.map(({ file, rule, value, context }) => ({ file, rule, value, context })) })
export function applyBaseline(result, baseline) {
  const known = tally(baseline.findings ?? [], baselineKey)
  const findings = result.findings.filter((f) => !take(known, baselineKey(f)))
  return withCounts({ ...result, findings, known: result.findings.length - findings.length })
}

const words = {
  en: { use: "use", noReason: "(the ignore comment gives no reason)", unchecked: "Not checked", find: "If these came from shadcn/ui, look up their originals", "no-original": "no original to compare with; only colours, browser dialogs, focus and transition-all were checked", "parse-error": "cannot be parsed", "spliced-class": "class name is put together at run time", known: (n) => `${n} already in the baseline`, files: (n) => `${n} files read`, end: (c) => `problems: ${c.problems}  allowed: ${c.allowed}  unchecked: ${c.unchecked}` },
  zh: { use: "改用", noReason: "（忽略注释没写原因，不算数）", unchecked: "没检查到的", find: "如果它们来自 shadcn/ui，可以找回原版", "no-original": "没有原版可比，只查了颜色、浏览器弹框、焦点框和 transition-all", "parse-error": "解析不了", "spliced-class": "类名是运行时拼出来的，看不了", known: (n) => `基线里已有 ${n} 处`, files: (n) => `读了 ${n} 个文件`, end: (c) => `问题 ${c.problems}  放行 ${c.allowed}  未检查 ${c.unchecked}` },
}

export function formatReport(result, lang = "en") {
  const t = words[lang] ?? words.en
  const pick = (text) => text[lang] ?? text.en
  const out = []
  let file
  for (const f of result.findings) {
    if (f.file !== file) out.push(`${file === undefined ? "" : "\n"}${(file = f.file)}`)
    out.push(`  ${f.line}:${f.column}  ${f.rule} (${f.standard})  ${pick(f.message)}: ${f.value.replace(/\s+/g, " ").slice(0, 80)} → ${pick(f.fix)}${f.note ? ` ${t.noReason}` : ""}`)
  }
  if (result.unchecked.length) {
    out.push(`${out.length ? "\n" : ""}${t.unchecked}`)
    for (const u of result.unchecked) out.push(`  ${u.file}${u.line ? `:${u.line}` : ""}  ${t[u.kind]}${u.what ? ` (${u.what})` : ""}`)
    // A part added with another command has a findable original, and then its own lines are not held against you.
    const lost = result.unchecked.filter((u) => u.kind === "no-original" && !/holdfast-ui\//.test(u.file)).map((u) => u.file.replace(/^.*\//, "").replace(/\.\w+$/, ""))
    if (lost.length) out.push(`  ${t.find}: npx --no-install holdfast-ui track ${lost.join(" ")}`)
  }
  out.push(`${out.length ? "\n" : ""}${t.files(result.files)}${result.known ? `, ${t.known(result.known)}` : ""}`, t.end(result.counts))
  return out.join("\n")
}

const usage = "Usage: holdfast-ui audit [dir] [--json] [--max N] [--baseline FILE [--write-baseline]] [--lang en|zh]"

function parseArgs(args) {
  const options = { lang: "en" }
  for (let i = 0; i < args.length; i++) {
    const [flag, inline] = args[i].startsWith("--") ? args[i].split(/=(.*)/s) : [args[i]]
    const value = () => {
      const next = inline ?? args[++i]
      if (next === undefined || next.startsWith("--")) throw new Error(`${flag} needs a value`)
      return next
    }
    if (flag === "--json") options.json = true
    else if (flag === "--write-baseline") options.write = true
    else if (flag === "--baseline") options.baseline = value()
    else if (flag === "--lang") options.lang = value()
    else if (flag === "--max") {
      options.max = Number(value())
      if (!Number.isInteger(options.max) || options.max < 0) throw new Error("--max needs a whole number, 0 or more")
    } else if (flag.startsWith("-")) throw new Error(`Unknown option ${flag}`)
    else if (options.dir === undefined) options.dir = flag
    else throw new Error("Only one directory can be given")
  }
  if (options.write && !options.baseline) throw new Error("--write-baseline needs --baseline FILE")
  return options
}

/**
 * The command. Returns the exit code: 0 fine, 1 more problems than `--max`, 2 could not run.
 * @param {string[]} args
 * @param {{ cwd?: string, out?: (text: string) => void, err?: (text: string) => void }} [io]
 */
export async function runAudit(args, io = {}) {
  const { cwd = process.cwd(), out = (s) => process.stdout.write(`${s}\n`), err = (s) => process.stderr.write(`${s}\n`) } = io
  try {
    const options = parseArgs(args)
    if (options.dir && !existsSync(resolve(cwd, options.dir))) throw new Error(`No such file or directory: ${options.dir}`)
    let result = audit({ cwd, dir: options.dir, config: readJson(join(cwd, "components.json")), lock: readJson(join(cwd, "holdfast-ui.json")) })
    if (options.baseline) {
      const path = resolve(cwd, options.baseline)
      if (options.write) {
        writeFileSync(path, `${JSON.stringify(toBaseline(result), null, 2)}\n`)
        out(`Recorded ${result.counts.problems} problems in ${options.baseline}`)
        return 0
      }
      const baseline = readJson(path)
      if (!baseline) throw new Error(`No baseline at ${options.baseline}. Record one with --write-baseline.`)
      result = applyBaseline(result, baseline)
    }
    out(options.json ? JSON.stringify(result, null, 2) : formatReport(result, options.lang))
    // A baseline is there to stop new problems, so it implies --max 0.
    const max = options.max ?? (options.baseline ? 0 : Infinity)
    return result.counts.problems > max ? 1 : 0
  } catch (error) {
    err(`${error.message}\n${usage}`)
    return 2
  }
}
