// Three-way merge for components that were copied into a project.
//
//   original  what was installed, exactly as the source published it
//   yours     the file in the project now
//   theirs    what the source publishes today
//
// A plain line merge fails on these files: a component's whole look sits in one
// long line of class names, so two unrelated edits always collide. Here a class
// string is a set. Lines are matched by their shape with the class names left
// out, and class names are merged one by one. Two edits collide only when they
// set the same thing to different values.
import { extendTailwindMerge, twMerge as plainMerge } from "tailwind-merge"
import ts from "typescript"
import { classStrings, findDamage, parse, printImports, readImports } from "./syntax.mjs"

const HOLE = "\u0000"
const words = (s) => s.split(/\s+/).filter(Boolean)
const lineOf = (x) => x.map((l) => l.line)

/** Lines of a file, each with the class strings on it taken out. */
function toLines(text, from, strings) {
  const lines = []
  let at = from, i = strings.findIndex((s) => s.start >= from)
  if (i < 0) i = strings.length
  for (const line of text.slice(from).split("\n")) {
    const end = at + line.length, here = []
    let shape = "", cursor = at
    for (; i < strings.length && strings[i].start <= end; i++) {
      shape += text.slice(cursor, strings[i].start - 1) + `"${HOLE}"`
      cursor = strings[i].end + 1
      here.push(strings[i])
    }
    lines.push({ line, shape: shape + text.slice(cursor, end), strings: here })
    at = end + 1
  }
  return lines
}

const overlap = (a, b) => {
  const A = new Set(words(a)), B = new Set(words(b))
  let n = 0
  for (const x of A) if (B.has(x)) n++
  return A.size || B.size ? n / (A.size + B.size - n) : 1
}
/** How surely two lines are the same line, 0 to 1. */
function likeness(a, b) {
  if (a.line === b.line) return a.line.trim().length > 2 ? 1 : 0.3
  if (a.shape !== b.shape || !a.strings.length) return 0
  const same = a.strings.reduce((n, s, i) => n + overlap(s.text, b.strings[i].text), 0) / a.strings.length
  // `icon: "…"` is the same line whatever its classes, and so is a string that
  // belongs to the same element. checkYourEdits() catches it if that was wrong.
  if (/[\w-]+["']?\s*[:=]/.test(a.shape) || (a.strings[0].place && a.strings[0].place === b.strings[0].place)) return 0.35 + 0.65 * same
  return same >= 0.3 ? same : 0
}
/** Best overall pairing of the lines of two versions, keeping their order. */
function pair(a, b) {
  const n = a.length, m = b.length, w = m + 1, best = new Float64Array((n + 1) * w)
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
    const s = likeness(a[i], b[j])
    best[i * w + j] = Math.max(best[(i + 1) * w + j], best[i * w + j + 1], s ? s + best[(i + 1) * w + j + 1] : 0)
  }
  const pairs = new Map()
  for (let i = 0, j = 0; i < n && j < m; ) {
    const s = likeness(a[i], b[j])
    if (s && Math.abs(best[i * w + j] - (s + best[(i + 1) * w + j + 1])) < 1e-9) pairs.set(i++, j++)
    else if (best[(i + 1) * w + j] >= best[i * w + j + 1]) i++
    else j++
  }
  return pairs
}

/** Knows which class names set the same thing, including names from the project's own theme. */
export function makeRivals(theme = {}, prefix) {
  const merge = Object.keys(theme).length || prefix ? extendTailwindMerge({ ...(prefix && { prefix }), extend: { theme } }) : plainMerge
  const cache = new Map()
  return (a, b) => {
    if (a === b) return false
    const key = `${a} ${b}`
    // Asked both ways: "p-3 px-4" keeps both, "px-4 p-3" keeps one.
    if (!cache.has(key)) cache.set(key, words(merge(key)).length === 1 || words(merge(`${b} ${a}`)).length === 1)
    return cache.get(key)
  }
}

export function mergeClasses(original, yours, theirs, rivals) {
  if (yours === original || yours === theirs) return { text: theirs, clashes: [] }
  if (theirs === original) return { text: yours, clashes: [] }
  const [b, m, t] = [original, yours, theirs].map((s) => new Set(words(s)))
  const minus = (x, y) => [...x].filter((v) => !y.has(v))
  const added = minus(m, b), removed = minus(b, m), theirAdded = minus(t, b), theirRemoved = minus(b, t)
  const clashes = []
  for (const a of added) for (const c of theirAdded) if (rivals(a, c)) clashes.push({ original: removed.find((x) => rivals(x, a)) ?? "", yours: a, theirs: c })
  for (const x of removed) if (theirRemoved.includes(x)) {
    const a = added.find((v) => rivals(v, x)), c = theirAdded.find((v) => rivals(v, x))
    if (!a !== !c) clashes.push({ original: x, yours: a ?? "", theirs: c ?? "" })
  }
  const order = words(theirs), mine = words(yours), out = order.filter((x) => !removed.includes(x))
  for (const a of added) {
    if (out.includes(a)) continue
    const replaced = order.indexOf(removed.find((x) => rivals(x, a)))
    const before = replaced >= 0 ? order.slice(0, replaced) : mine.slice(0, mine.indexOf(a))
    const anchor = before.reverse().find((x) => out.includes(x))
    out.splice(anchor ? out.indexOf(anchor) + 1 : replaced >= 0 ? 0 : out.length, 0, a)
  }
  return { text: theirs.match(/^\s*/)[0] + out.join(" ") + (words(theirs).length ? theirs.match(/\s*$/)[0] : ""), clashes }
}

/** One side only added lines next to a line the other side changed. */
function besides(x, y, z) {
  const starts = (a, p) => p.length > 0 && p.length < a.length && p.every((l, i) => a[i].line === l.line)
  const ends = (a, p) => p.length > 0 && p.length < a.length && p.every((l, i) => a[a.length - p.length + i].line === l.line)
  const blank = (a) => a.every((l) => !l.line.trim())
  if (blank(x) && blank(y)) return lineOf(z)
  if (blank(x) && blank(z)) return lineOf(y)
  if (starts(z, x)) return [...lineOf(y), ...lineOf(z.slice(x.length))]
  if (ends(z, x)) return [...lineOf(z.slice(0, -x.length)), ...lineOf(y)]
  if (starts(y, x)) return [...lineOf(z), ...lineOf(y.slice(x.length))]
  if (ends(y, x)) return [...lineOf(y.slice(0, -x.length)), ...lineOf(z)]
  return null
}

function mergeImports(b, m, t) {
  const out = new Map()
  for (const from of new Set([...t.keys(), ...m.keys()])) {
    const [B, M, T] = [b, m, t].map((x) => x.get(from)?.names ?? new Map())
    // An import you changed, say to a type import, stays the way you wrote it.
    const changed = (n) => M.has(n) && B.has(n) && ["type", "imported", "kind"].some((k) => M.get(n)[k] !== B.get(n)[k])
    const names = new Map([...T].filter(([n]) => M.has(n) || !B.has(n)).map(([n, i]) => [n, changed(n) ? M.get(n) : i]).concat([...M].filter(([n]) => !B.has(n) && !T.has(n))))
    const [be, me, te] = [b, m, t].map((x) => x.get(from)?.effect ?? false), effect = (te && (me || !be)) || (me && !be)
    if (names.size || effect) out.set(from, { names, effect })
  }
  return out
}

// `shadcn add` leaves this line on every second file it writes in one go
// (transform-rsc.ts says so itself), so it says nothing about who changed what.
const DIRECTIVE = /^\s*(["'])use client\1;?[ \t]*\r?\n(\r?\n)?/
const splitHead = (s) => ({ head: s.match(DIRECTIVE)?.[0] ?? "", body: s.replace(DIRECTIVE, "") })

export const isClient = (text) => splitHead(text).head !== ""
/** "use client" is yours if you added or removed it, and theirs otherwise. */
const headOf = (B, M, T) => (!M.head !== !B.head ? M.head : T.head && (M.head || T.head))

export function takeTheirs(original, yours, theirs) {
  const [B, M, T] = [original, yours, theirs].map(splitHead)
  return headOf(B, M, T) + withCn(T.body, cnSource(M.body))
}

/** Where `cn` comes from: newer parts use the package, older projects their own file. */
const cnSource = (text) => /import\s*\{[^}]*\bcn\b[^}]*\}\s*from\s*["']([^"']+)["']/.exec(text)?.[1]
const withCn = (text, source) => (source ? text.replace(/(import\s*\{\s*cn\s*\}\s*from\s*["'])[^"']+(["'])/, `$1${source}$2`) : text)

/** `x => …` and `(x) => …`, `| "a" | "b"` and `"a" | "b"`. */
function isOptional(token, node, index) {
  const { OpenParenToken, CloseParenToken, BarToken, AmpersandToken, SyntaxList } = ts.SyntaxKind
  if (node.kind === SyntaxList) return index === 0 && (token.kind === BarToken || token.kind === AmpersandToken)
  if (!ts.isArrowFunction(node) || (token.kind !== OpenParenToken && token.kind !== CloseParenToken)) return false
  const [p, ...more] = node.parameters
  return !!p && !more.length && ts.isIdentifier(p.name) && !p.type && !p.initializer && !p.dotDotDotToken && !node.type && !node.typeParameters
}

/** Brackets around a whole value. They change nothing there, and formatters add them to wrap lines. */
function isBareWrapper(node) {
  if (!ts.isParenthesizedExpression(node) || ts.isObjectLiteralExpression(node.expression) || (ts.isBinaryExpression(node.expression) && node.expression.operatorToken.kind === ts.SyntaxKind.CommaToken)) return false
  const p = node.parent
  return ts.isJsxElement(node.expression) || ts.isJsxSelfClosingElement(node.expression) || ts.isJsxFragment(node.expression) || ts.isReturnStatement(p) || ts.isJsxExpression(p) || ts.isVariableDeclaration(p) || ts.isPropertyAssignment(p) || (ts.isArrowFunction(p) && p.body === node) || (ts.isConditionalExpression(p) && p.condition !== node) || (ts.isCallExpression(p) && p.arguments.includes(node))
}

/**
 * The same content always gives the same string, whatever its class order, import
 * order, quotes or line breaks. Read token by token, so nothing somebody wrote is
 * overlooked: words on the page, commas in a sentence and comments all count.
 */
export function fingerprint(text, name) {
  const { body } = splitHead(text.replace(/\r\n/g, "\n")), source = parse(body, name), imports = readImports(source), start = imports?.end ?? 0
  const classes = new Map(classStrings(source).map((s) => [s.start, words(s.text).sort().join(" ")])), out = [], one = (s) => s.replace(/\s+/g, " ").trim()
  // Comments count wherever they stand, also in front of something that itself does not.
  const notes = (from, to) => { for (const [comment] of source.text.slice(Math.max(from, start), to).matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g)) out.push(one(comment)) }
  const visit = (node, last) => {
    const at = node.getStart(source)
    // What a formatter puts in or takes out when lines get longer or shorter.
    if (isBareWrapper(node)) { notes(node.pos, at); visit(node.expression, false); return notes(node.expression.end, node.end) }
    if (ts.isJsxExpression(node) && node.expression && ts.isStringLiteralLike(node.expression) && !node.expression.text.trim() && !ts.isJsxAttribute(node.parent)) { notes(at, node.end); return out.push("space") }
    if (ts.isJsxText(node)) {
      const text = node.text
      if (/^[ \t]+\S/.test(text) || /^[ \t]+$/.test(text)) out.push("space")
      out.push(one(text))
      if (/\S[ \t]+$/.test(text)) out.push("space")
      return
    }
    const children = node.getChildren(source)
    if (!children.length) {
      if (node.end <= start) return
      notes(node.pos, at)
      if (node.kind === ts.SyntaxKind.SemicolonToken || (node.kind === ts.SyntaxKind.CommaToken && last)) return
      const isName = ts.isPropertyAssignment(node.parent) && node.parent.name === node
      out.push(ts.isStringLiteralLike(node) && !isName ? `"${classes.get(at + 1) ?? node.text}"` : isName ? node.text : one(node.getText(source)))
      return
    }
    children.forEach((c, k) => (isOptional(c, node, k) ? notes(c.pos, c.getStart(source)) : visit(c, node.kind === ts.SyntaxKind.SyntaxList && k === children.length - 1)))
  }
  visit(source, false)
  const top = imports ? [...imports.mods].flatMap(([from, e]) => [...e.names].map(([n, i]) => `${n === "cn" ? "cn" : from}:${i.kind}:${i.imported ?? ""}:${n}${i.type ? ":type" : ""}`).concat(e.effect ? [`${from}:effect`] : [])).sort().join("\n") : ""
  // A note or a directive above the imports is somebody's as well.
  const above = imports ? one(source.text.slice(0, imports.start).replace(/;/g, "").replace(/'/g, '"')) : ""
  return above + "\n" + top + "\n" + out.filter(Boolean).join("\n")
}

const places = (text, name) => {
  const map = new Map()
  // `inside` is what else is in the element: it tells two alike elements apart.
  for (const s of classStrings(parse(text, name))) map.set(s.place, [...(map.get(s.place) ?? []), Object.assign(new Set(words(s.text)), { inside: s.inside })])
  return map
}
/** Every class name you added is still where you put it, and every one you took out is still out. */
function checkYourEdits(original, yours, result, name) {
  const [b, m, r] = [original, yours, result].map((x) => places(x, name)), lost = []
  const closest = (set, among) => among.map((x) => ({ x, n: overlap([...set].join(" "), [...x].join(" ")) })).sort((p, q) => q.n - p.n).find((c) => c.n >= 0.3)?.x ?? new Set()
  for (const [place, mine] of m) {
    const base = b.get(place) ?? [], now = r.get(place), sameCount = base.length === mine.length
    mine.forEach((set, i) => {
      // With an element more or less there is no "the same one": compare with the most similar.
      const from = sameCount ? base[i] : closest(set, base), plus = [...set].filter((x) => !from.has(x)), less = [...from].filter((x) => !set.has(x))
      if (!plus.length && !less.length) return
      const say = (reason, list) => lost.push({ place, reason, yours: list })
      const all = [...plus.map((x) => `+${x}`), ...less.map((x) => `-${x}`)]
      if (!now) return say("gone", all)
      if (!sameCount) return now.some((n) => plus.every((x) => n.has(x)) && !less.some((x) => n.has(x))) || say("moved", all)
      // Two elements that looked the same to begin with: only their contents say which is which.
      const twins = base.some((x, k) => k !== i && x.size === from.size && [...x].every((c) => from.has(c)))
      const swapped = now.length === mine.length && now[i].inside !== set.inside && now.some((n) => n.inside === set.inside)
      if (now.length !== mine.length || swapped || (twins && now[i].inside !== set.inside)) return say("unclear", all)
      const wrong = [...plus.filter((x) => !now[i].has(x)).map((x) => `+${x}`), ...less.filter((x) => now[i].has(x)).map((x) => `-${x}`)]
      if (wrong.length) say("moved", wrong)
    })
  }
  return lost
}
/** A size you set on the base can be overruled by one they added to a variant. Not a conflict, worth a look. */
function findOverrules(original, yours, theirs, name, rivals) {
  const [b, m, t] = [original, yours, theirs].map((x) => places(x, name)), notes = []
  for (const [place, mine] of m) {
    if (!place.endsWith("› base") || !b.get(place)) continue
    const plus = [...mine[0]].filter((x) => !b.get(place)[0].has(x)), owner = place.slice(0, -"base".length)
    for (const [other, sets] of t) if (other !== place && other.startsWith(owner)) for (const x of sets[0]) if (!b.get(other)?.[0].has(x)) for (const a of plus) if (rivals(a, x)) notes.push(`You set ${a} on ${owner.replace(/ › $/, "")}. The new ${x} in ${other.slice(owner.length)} overrules it there.`)
  }
  return notes
}

/**
 * @returns {{text: string, how: "same"|"theirs"|"yours"|"merged", conflicts: object[], notes: string[]}}
 * With conflicts, `text` carries markers and must not be written over the file.
 */
export function merge(original, yours, theirs, { name = "file.tsx", rivals = makeRivals(), semi, quote } = {}) {
  const eol = yours.includes("\r\n") ? "\r\n" : "\n", unix = (s) => s.replace(/\r\n/g, "\n"), done = (r) => ({ notes: [], ...r, text: eol === "\n" ? r.text : r.text.replace(/\n/g, eol) })
  const M = splitHead(unix(yours)), cn = cnSource(M.body)
  const B = splitHead(withCn(unix(original), cn)), T = splitHead(withCn(unix(theirs), cn))
  const mark = [B.body, M.body, T.body].map((x) => fingerprint(x, name))
  const head = headOf(B, M, T)
  if (mark[2] === mark[0] || mark[1] === mark[2]) return !head === !M.head ? { text: yours, how: mark[1] === mark[2] ? "same" : "yours", conflicts: [], notes: [] } : done({ text: head + M.body, how: mark[1] === mark[0] ? "theirs" : "merged", conflicts: [] })
  if (mark[1] === mark[0]) return done({ text: takeTheirs(unix(original), unix(yours), unix(theirs)), how: "theirs", conflicts: [] })

  const sources = [B.body, M.body, T.body].map((x) => parse(x, name)), heads = sources.map(readImports), asSets = heads.every(Boolean)
  const imports = asSets ? mergeImports(heads[0].mods, heads[1].mods, heads[2].mods) : null
  const [b, m, t] = sources.map((s, i) => {
    let from = asSets ? heads[i].end : 0
    while (asSets && s.text[from] === "\n") from++
    return toLines(s.text, from, classStrings(s).filter((x) => x.start >= from))
  })
  const above = asSets ? [B, M, T].map((x, n) => x.body.slice(0, heads[n].start)) : ["", "", ""], before = above[1] === above[0] ? above[2] : above[1]
  const bm = pair(b, m), bt = pair(b, t), out = [], conflicts = []
  const show = (x, y, z, extra) => {
    conflicts.push({ original: lineOf(x).join("\n"), yours: lineOf(y).join("\n"), theirs: lineOf(z).join("\n"), ...extra })
    out.push("<<<<<<< yours", ...lineOf(y), "||||||| original", ...lineOf(x), "=======", ...lineOf(z), ">>>>>>> upstream")
  }
  const equal = (x, y) => x.length === y.length && x.every((l, n) => l.line === y[n].line)
  let i = 0, j = 0, k = 0
  const between = (i2, j2, k2) => {
    const x = b.slice(i, i2), y = m.slice(j, j2), z = t.slice(k, k2)
    if (equal(y, x) || equal(y, z)) return out.push(...lineOf(z))
    if (equal(z, x)) return out.push(...lineOf(y))
    const both = besides(x, y, z)
    if (both) out.push(...both)
    else show(x, y, z)
  }
  for (let p = 0; p < b.length; p++) {
    if (!bm.has(p) || !bt.has(p)) continue
    const q = bm.get(p), r = bt.get(p)
    between(p, q, r)
    const x = b[p], y = m[q], z = t[r]
    if (y.line === x.line || y.line === z.line) out.push(z.line)
    else if (z.line === x.line) out.push(y.line)
    else {
      const parts = x.strings.map((s, n) => mergeClasses(s.text, y.strings[n].text, z.strings[n].text, rivals)), clashes = parts.flatMap((c) => c.clashes)
      if (clashes.length) show([x], [y], [z], { place: x.strings[0].place, clashes })
      else { let n = 0; out.push(z.shape.replaceAll(`"${HOLE}"`, () => { const s = z.strings[n], text = parts[n++].text; return s.quote + text + s.quote })) }
    }
    i = p + 1; j = q + 1; k = r + 1
  }
  between(b.length, m.length, t.length)

  const code = out.join("\n")
  let top = ""
  if (asSets) {
    for (const entry of imports.values()) for (const n of [...entry.names.keys()]) if (n !== "React" && !new RegExp(`(?<![\\w$.])${n.replace(/\$/g, "\\$")}(?![\\w$])`).test(code)) entry.names.delete(n)
    top = printImports(imports, { quote: quote ?? (/from\s+'/.test(M.body) ? "'" : '"'), semi: semi ?? /^import[^;\n]*;\s*$/m.test(M.body) })
  }
  const text = head + before + (top ? top + "\n\n" : "") + code
  if (!conflicts.length) {
    const known = new Set(heads.flatMap((h) => (h ? [...h.mods.values()].flatMap((e) => [...e.names.keys()]) : [])))
    for (const reason of findDamage(text, name, known)) conflicts.push({ check: reason })
    if (!conflicts.length) for (const l of checkYourEdits(B.body, M.body, text, name)) conflicts.push({ place: l.place, check: { gone: `${l.place} is gone upstream, and you had changed it (${l.yours.join(" ")})`, unclear: `There are several ${l.place} now. Your change (${l.yours.join(" ")}) may have landed on the wrong one`, moved: `Your change to ${l.place} (${l.yours.join(" ")}) did not survive in place` }[l.reason] })
  }
  return done({ text, how: "merged", conflicts, notes: findOverrules(B.body, M.body, T.body, name, rivals) })
}
