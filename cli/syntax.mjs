// What the merge needs to know about a TSX file: where its class strings are,
// what they belong to, and whether it is still a valid file.
import ts from "typescript"

const CLASS_CALLS = new Set(["cn", "cva", "clsx", "cx", "tv", "twMerge", "twJoin"])
export const parse = (text, name = "file.tsx") => ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, /\.(ts|mts)$/.test(name) ? ts.ScriptKind.TS : ts.ScriptKind.TSX)

const propName = (node) => (node.name && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name) || ts.isNumericLiteral(node.name)) ? node.name.text : undefined)
const isText = (node) => ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)

/** The part of the file a class string belongs to, in words that survive reformatting and reordering. */
function placeOf(node) {
  const parts = []
  let child = node
  for (let at = node.parent; at; child = at, at = at.parent) {
    if (ts.isCallExpression(at) && at.expression !== child) {
      const index = at.arguments.indexOf(child), name = at.expression.getText()
      parts.unshift(name === "cva" ? (index === 0 ? "base" : "") : "")
    } else if (ts.isPropertyAssignment(at)) parts.unshift(propName(at) ?? "?")
    else if (ts.isJsxAttribute(at)) {
      const element = at.parent.parent, slot = at.parent.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === "data-slot")
      const slotText = slot?.initializer && ts.isStringLiteral(slot.initializer) ? `[${slot.initializer.text}]` : ""
      parts.unshift(`<${element.tagName.getText()}${slotText}>.${at.name.getText()}`)
    } else if (ts.isVariableDeclaration(at) && ts.isIdentifier(at.name)) parts.unshift(at.name.text)
    else if ((ts.isFunctionDeclaration(at) || ts.isFunctionExpression(at)) && at.name) parts.unshift(at.name.text)
  }
  return parts.filter(Boolean).join(" › ")
}

function inClassPosition(node) {
  let child = node
  for (let at = node.parent; at; child = at, at = at.parent) {
    if (ts.isBinaryExpression(at) && ![ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(at.operatorToken.kind)) return false
    if (ts.isBinaryExpression(at) && at.left === child && at.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return false
    if (ts.isConditionalExpression(at) && at.condition === child) return false
    if (ts.isPropertyAssignment(at)) {
      if (at.name === child) return false
      const owner = propName(at)
      if (owner === "defaultVariants") return false
      // compoundVariants: [{ variant: "x", class: "…" }] – only the class is a class.
      if (at.parent.parent && ts.isArrayLiteralExpression(at.parent.parent) && owner !== "class" && owner !== "className") return false
    }
    if (ts.isElementAccessExpression(at) || ts.isImportDeclaration(at) || ts.isTypeNode(at)) return false
    if (ts.isJsxAttribute(at)) return /^(class|className|\w+ClassName)$/.test(at.name.getText())
    if (ts.isCallExpression(at)) return at.expression !== child && CLASS_CALLS.has(at.expression.getText())
    if (ts.isFunctionLike(at) && !ts.isArrowFunction(at)) return false
    if (ts.isBlock(at)) return false
  }
  return false
}

/** The rest of the element a class string sits on, without its class names or line breaks. */
function insideOf(node, source) {
  let tag = node
  while (tag && !ts.isJsxOpeningElement(tag) && !ts.isJsxSelfClosingElement(tag)) tag = tag.parent
  if (!tag) return ""
  const whole = ts.isJsxOpeningElement(tag) ? tag.parent : tag
  return source.text.slice(whole.getStart(source), whole.end).replace(/className=(\{[^}]*\}|"[^"]*"|'[^']*')/g, "").replace(/\s+/g, "")
}

/** Every class string: where it starts and ends (inside the quotes) and what it belongs to. */
export function classStrings(source) {
  const found = []
  const visit = (node) => {
    if (isText(node) && inClassPosition(node)) {
      const start = node.getStart(source) + 1, end = node.getEnd() - 1, text = source.text.slice(start, end)
      if (!text.includes("\n")) found.push({ start, end, text, place: placeOf(node), quote: source.text[start - 1], get inside() { return insideOf(node, source) } })
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return found
}

/** Import lines at the top, or `null` when they carry comments or anything unusual we should not touch. */
export function readImports(source) {
  const mods = new Map(), text = source.text
  let start = -1, end = 0
  for (const node of source.statements) {
    if (!ts.isImportDeclaration(node)) {
      if (end) break
      if (ts.isExpressionStatement(node) && ts.isStringLiteral(node.expression)) continue
      break
    }
    const begin = node.getStart(source)
    if (start < 0) start = begin
    else if (text.slice(end, begin).trim()) return null
    if (/\/[/*]/.test(text.slice(begin, node.end)) || node.attributes) return null
    end = node.end
    const from = node.moduleSpecifier.text, clause = node.importClause, entry = mods.get(from) ?? { names: new Map(), effect: false }
    if (!clause) entry.effect = true
    else {
      const allTypes = clause.isTypeOnly
      if (clause.name) entry.names.set(clause.name.text, { kind: "default", type: allTypes })
      const bindings = clause.namedBindings
      if (bindings && ts.isNamespaceImport(bindings)) entry.names.set(bindings.name.text, { kind: "namespace", type: allTypes })
      else if (bindings) for (const e of bindings.elements) entry.names.set(e.name.text, { kind: "named", imported: e.propertyName?.text ?? e.name.text, type: allTypes || e.isTypeOnly })
    }
    mods.set(from, entry)
  }
  // Imports further down the file would be missed, so leave such files alone.
  if (source.statements.some((n) => ts.isImportDeclaration(n) && n.getStart(source) > end)) return null
  return { mods, start: start < 0 ? 0 : start, end }
}

export function printImports(mods, { quote, semi }) {
  const q = (s) => quote + s + quote, tail = semi ? ";" : ""
  const lines = []
  for (const [from, { names, effect }] of mods) {
    if (!names.size) { if (effect) lines.push(`import ${q(from)}${tail}`); continue }
    const all = [...names], star = all.filter(([, n]) => n.kind === "namespace"), main = all.find(([, n]) => n.kind === "default"), named = all.filter(([, n]) => n.kind === "named")
    for (const [name, n] of star) lines.push(`import ${n.type ? "type " : ""}* as ${name} from ${q(from)}${tail}`)
    if (!main && !named.length) continue
    const everyType = named.length > 0 && named.every(([, n]) => n.type) && !main
    const inner = named.map(([name, n]) => `${n.type && !everyType ? "type " : ""}${n.imported === name ? name : `${n.imported} as ${name}`}`)
    let line = `import ${everyType || (main?.[1].type && !named.length) ? "type " : ""}${[main?.[0], inner.length ? `{ ${inner.join(", ")} }` : ""].filter(Boolean).join(", ")} from ${q(from)}${tail}`
    if (line.length > 80 && inner.length > 1) line = line.replace(/\{ (.*) \}/, () => `{\n  ${inner.join(",\n  ")},\n}`)
    lines.push(line)
  }
  return lines.join("\n")
}

/** Problems that a clean text merge can still leave behind. */
export function findDamage(text, name, knownNames = new Set()) {
  const source = parse(text, name), out = []
  for (const d of source.parseDiagnostics ?? []) out.push(`syntax: ${ts.flattenDiagnosticMessageText(d.messageText, " ")} (line ${source.getLineAndCharacterOfPosition(d.start).line + 1})`)
  if (out.length) return out
  const declared = new Set(), used = new Set(), top = new Map()
  const line = (n) => source.getLineAndCharacterOfPosition(n.getStart(source)).line + 1
  const visit = (node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const seen = new Set()
      for (const p of node.properties) { const key = propName(p); if (key === undefined || ts.isSpreadAssignment(p)) continue; if (seen.has(key)) out.push(`"${key}" is there twice (line ${line(p)})`); seen.add(key) }
    }
    if (ts.isJsxAttributes(node)) {
      const seen = new Set()
      for (const p of node.properties) if (ts.isJsxAttribute(p)) { const key = p.name.getText(); if (seen.has(key)) out.push(`${key} is set twice on one element (line ${line(p)})`); seen.add(key) }
    }
    if ((ts.isVariableDeclaration(node) || ts.isFunctionDeclaration(node) || ts.isParameter(node) || ts.isBindingElement(node) || ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isImportSpecifier(node) || ts.isNamespaceImport(node) || ts.isImportClause(node) || ts.isTypeParameterDeclaration(node) || ts.isClassDeclaration(node) || ts.isFunctionExpression(node)) && node.name && ts.isIdentifier(node.name)) {
      declared.add(node.name.text)
      const statement = ts.isVariableDeclaration(node) ? node.parent.parent : node
      if (statement.parent === source && !ts.isInterfaceDeclaration(node) && !ts.isTypeAliasDeclaration(node)) { if (top.has(node.name.text)) out.push(`${node.name.text} is declared twice (line ${line(node)})`); top.set(node.name.text, true) }
    } else if (ts.isIdentifier(node) && knownNames.has(node.text) && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node) && !ts.isPropertyAssignment(node.parent) && !ts.isJsxAttribute(node.parent)) used.add(node.text)
    ts.forEachChild(node, visit)
  }
  visit(source)
  for (const n of used) if (!declared.has(n)) out.push(`${n} is used but no longer imported`)
  return out
}

/**
 * The same code with every argument of a class call and every JSX attribute on a
 * line of its own. A formatter decides these breaks by length, so one more class
 * name can turn one line into four, which looks like a rewrite and is none.
 */
export function spread(text, name) {
  const source = parse(text, name), breaks = new Set()
  const visit = (node) => {
    if (ts.isCallExpression(node) && CLASS_CALLS.has(node.expression.getText()) && node.arguments.length) {
      for (const a of node.arguments) breaks.add(a.getStart(source))
      breaks.add(node.end - 1)
    }
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.attributes.properties.length) {
      for (const p of node.attributes.properties) breaks.add(p.getStart(source))
      breaks.add(node.end - (ts.isJsxSelfClosingElement(node) ? 2 : 1))
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  let out = "", at = 0
  for (const b of [...breaks].sort((x, y) => x - y)) { const before = text.slice(at, b); out += before.replace(/\s*$/, "") + "\n"; at = b }
  return out + text.slice(at)
}
