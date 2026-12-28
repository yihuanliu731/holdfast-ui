// Walks one TypeScript or JavaScript file with the compiler's syntax tree.
import ts from "typescript"
import { colourRule, durationMs, isWholeColour, literalColour, motionRule, onSpacingScale, removesOutline, scaleRule, shorthandMs, showsFocus, splitClass, transitionsAll } from "./classes.mjs"

const classCalls = new Set(["cn", "clsx", "cva", "cx", "classnames", "classNames", "twMerge", "twJoin", "tv"])
const classAttribute = /^(?:class|className|.+ClassName)$/
/** Strings in these attributes are addresses, ids or words for people, never styles. */
const quietAttribute = /^(?:href|to|id|htmlFor|src|srcSet|key|name|value|defaultValue|alt|title|placeholder|label|download|data-.+|aria-.+)$/
const quietCalls = /^(?:querySelector|querySelectorAll|getElementById|closest|matches|push|replace|navigate|redirect|startsWith|endsWith|includes|indexOf|t)$/
const svgPaint = new Set(["fill", "stroke", "stopColor", "floodColor", "lightingColor", "color"])
const harmlessPaint = /^(?:none|currentColor|transparent|inherit|initial|unset|context-fill|context-stroke|url\(.*|var\(.*)$/i
const cssOnlyColourKey = /^(?:backgroundColor|borderColor|border(?:Top|Right|Bottom|Left)Color|outlineColor|caretColor|accentColor)$/
const colourishKey = /color|colour|background|border|shadow|fill|stroke|outline|gradient/i
const controls = new Set(["button", "input", "select", "textarea"])
const inert = new Set(["div", "span", "li", "p", "img"])
const iconModules = /^(?:lucide-react|@heroicons\/|@tabler\/icons|@radix-ui\/react-icons|react-icons|@phosphor-icons\/)/

/** Icons that only say "onwards". A chevron in a menu or a pager says more than that. */
const onwards = /^(?:Lucide)?(?:Arrow(?:Up)?Right|MoveRight|LongArrowRight)(?:Icon)?$/
const colouredShadow = /^(?:drop-)?shadow-(?:\[0_0_|(?:primary|accent|info|success|warning|destructive|chart-\d)(?:-vivid)?(?:\/|$))/

const text = (node) => node.getText()
const isJsxElement = (node) => ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)
const attributeName = (attribute) => text(attribute.name)
const findAttribute = (element, name) => element.attributes.properties.find((p) => ts.isJsxAttribute(p) && attributeName(p) === name)
const hasSpread = (element) => element.attributes.properties.some(ts.isJsxSpreadAttribute)
/** The literal value of an attribute, `true` for a bare one, `undefined` when computed. */
function literal(element, name) {
  const attribute = findAttribute(element, name)
  if (!attribute) return
  const value = attribute.initializer
  if (!value) return true
  if (ts.isStringLiteral(value)) return value.text
  const inner = ts.isJsxExpression(value) ? value.expression : undefined
  if (inner && ts.isStringLiteralLike(inner)) return inner.text
  if (inner && ts.isNumericLiteral(inner)) return Number(inner.text)
  return undefined
}
const calleeName = (call) => (ts.isIdentifier(call.expression) ? call.expression.text : ts.isPropertyAccessExpression(call.expression) ? call.expression.name.text : "")
const propertyKey = (name) => (name && (ts.isIdentifier(name) || ts.isStringLiteralLike(name)) ? name.text : "")

/** What surrounds a string decides how to read it. */
function around(node) {
  const info = { attribute: "", element: undefined, classCall: undefined, key: "", inStyle: false, quiet: false, isKey: false }
  const parent = node.parent
  if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isLiteralTypeNode(parent) || ts.isExternalModuleReference(parent) || ts.isExpressionStatement(parent)) info.quiet = true
  if (ts.isBinaryExpression(parent) && /^[=!]==?$/.test(text(parent.operatorToken))) info.quiet = true
  if (ts.isCallExpression(parent) && quietCalls.test(calleeName(parent))) info.quiet = true
  info.isKey = ts.isPropertyAssignment(parent) && parent.name === node
  for (let child = node, up = parent; up; child = up, up = up.parent) {
    if (ts.isPropertyAssignment(up) && !info.key && up.name !== child) info.key = propertyKey(up.name)
    else if (ts.isCallExpression(up) && classCalls.has(calleeName(up))) info.classCall = up
    else if (ts.isAsExpression(up) || ts.isSatisfiesExpression?.(up) || ts.isVariableDeclaration(up)) {
      if (/CSSProperties/.test(up.type ? text(up.type) : "")) info.inStyle = true
    } else if (ts.isJsxAttribute(up)) {
      info.attribute = attributeName(up)
      info.element = up.parent.parent
      if (info.attribute === "style") info.inStyle = true
      break
    } else if (ts.isJsxElement(up) || ts.isJsxFragment(up)) break
  }
  return info
}

/** The nearest named thing around a node, so baselines survive moved lines. */
function contextName(node) {
  for (let up = node; up; up = up.parent) {
    if ((ts.isFunctionDeclaration(up) || ts.isClassDeclaration(up) || ts.isVariableDeclaration(up)) && up.name && ts.isIdentifier(up.name)) return up.name.text
  }
  return ""
}

/** Whether `name` is something the file defines itself, as seen from `node`. */
function declaredAround(node, name) {
  const binds = (binding) => (ts.isIdentifier(binding) ? binding.text === name : binding.elements.some((e) => !ts.isOmittedExpression(e) && binds(e.name)))
  for (let scope = node.parent; scope; scope = scope.parent) {
    if (ts.isFunctionLike(scope) && scope.parameters.some((p) => binds(p.name))) return true
    if (!ts.isSourceFile(scope) && !ts.isBlock(scope) && !ts.isModuleBlock(scope)) continue
    for (const s of scope.statements) {
      if (ts.isVariableStatement(s) && s.declarationList.declarations.some((d) => binds(d.name))) return true
      if (ts.isFunctionDeclaration(s) && s.name?.text === name) return true
      if (ts.isImportDeclaration(s)) {
        const clause = s.importClause, named = clause?.namedBindings
        if (clause?.name?.text === name) return true
        if (named && ts.isNamedImports(named) && named.elements.some((e) => e.name.text === name)) return true
      }
    }
  }
  return false
}

function iconImports(source) {
  const names = new Set()
  for (const s of source.statements) {
    if (!ts.isImportDeclaration(s) || !iconModules.test(s.moduleSpecifier.text ?? "")) continue
    const named = s.importClause?.namedBindings
    if (named && ts.isNamedImports(named)) for (const e of named.elements) names.add(e.name.text)
  }
  return names
}

/** `true` when nothing inside would give the control a name. Unknown content counts as a name. */
function onlyIcons(children, icons) {
  let found = false
  const visit = (node) => {
    if (ts.isJsxText(node)) return node.containsOnlyTriviaWhiteSpaces
    if (ts.isJsxExpression(node)) return !node.expression || visit(node.expression)
    if (ts.isParenthesizedExpression(node)) return visit(node.expression)
    if (ts.isConditionalExpression(node)) return visit(node.whenTrue) && visit(node.whenFalse)
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return visit(node.right)
    if (node.kind === ts.SyntaxKind.NullKeyword) return true
    if (ts.isJsxFragment(node)) return node.children.every(visit)
    if (!ts.isJsxElement(node) && !ts.isJsxSelfClosingElement(node)) return false
    const element = ts.isJsxElement(node) ? node.openingElement : node
    const tag = text(element.tagName)
    if (findAttribute(element, "aria-label")) return false
    if (tag === "svg" || icons.has(tag) || /Icon$/.test(tag)) {
      found = true
      return ts.isJsxSelfClosingElement(node) || !node.children.some((c) => ts.isJsxElement(c) && text(c.openingElement.tagName) === "title")
    }
    if (tag === "img") { found = true; return !literal(element, "alt") && findAttribute(element, "alt")?.initializer?.kind !== ts.SyntaxKind.JsxExpression }
    if (tag === "span" || tag === "div") return ts.isJsxElement(node) ? node.children.every(visit) : !hasSpread(element)
    return false
  }
  return children.every(visit) && found
}

/** The parts of an element that show something, in order. */
const shownChildren = (parent) => (parent && (ts.isJsxElement(parent) || ts.isJsxFragment(parent)) ? parent.children.filter((c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces) && !(ts.isJsxExpression(c) && !c.expression)) : [])
const openingOf = (node) => (ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined)

/** Elements handed to `render` are how Base UI composes parts, not controls of their own. */
function isRenderTarget(element) {
  for (let up = element.parent; up; up = up.parent) {
    if (ts.isJsxAttribute(up)) return attributeName(up) === "render"
    // `render = <Button />` as a default value of a prop.
    if ((ts.isBindingElement(up) || ts.isParameter(up)) && ts.isIdentifier(up.name) && up.name.text === "render") return true
    if (ts.isJsxElement(up) && up.openingElement !== element) return false
  }
  return false
}

/** A click handler that only moves the focus to a field helps the mouse and takes nothing from the keyboard. */
function onlyFocuses(node) {
  const called = []
  const visit = (n) => {
    if (ts.isCallExpression(n)) called.push(calleeName(n))
    ts.forEachChild(n, visit)
  }
  visit(node)
  return called.includes("focus") && called.every((name) => /^(?:focus|closest|contains|querySelector)$/.test(name))
}

const stylePixels = { fontSize: "H6", borderRadius: "H8", padding: "H7", margin: "H7", gap: "H7", rowGap: "H7", columnGap: "H7", paddingTop: "H7", paddingBottom: "H7", paddingLeft: "H7", paddingRight: "H7", marginTop: "H7", marginBottom: "H7", marginLeft: "H7", marginRight: "H7" }
const fontPixels = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, "2xl": 24, "3xl": 30, "4xl": 36 }
const radiusPixels = { none: 0, sm: 6, md: 8, lg: 10, xl: 14, "2xl": 18, "4xl": 26 }

function checkStyle(object, scale, at) {
  for (const property of object.properties) {
    if (!ts.isPropertyAssignment(property)) continue
    const key = propertyKey(property.name), node = property.initializer
    const value = ts.isStringLiteralLike(node) ? node.text : ts.isNumericLiteral(node) ? Number(node.text) : undefined
    if (value === undefined) continue
    const shown = `${key}: ${value}`
    const px = typeof value === "number" ? value : /^\d*\.?\d+(px|rem)$/.test(value) ? parseFloat(value) * (value.endsWith("rem") ? 16 : 1) : undefined
    const rule = stylePixels[key]
    if (rule && px !== undefined && px !== 0) {
      const fits = rule === "H7" ? onSpacingScale(px, scale) : rule === "H6" ? [...scale.text].some((n) => fontPixels[n] === px) : px >= 999 || [...scale.radius].some((n) => radiusPixels[n] === px)
      if (!fits) at(rule, property, shown)
    }
    if (typeof value !== "string") {
      if (key === "transitionDuration" && value > 500) at("H14", property, shown)
      continue
    }
    if (key === "boxShadow" && /\d/.test(value) && !/var\(/.test(value)) at("H9", property, shown)
    if ((key === "transition" && transitionsAll(value)) || (key === "transitionProperty" && /\ball\b/.test(value))) at("H13", property, shown)
    if (key === "transitionDuration" && durationMs(value) > 500) at("H14", property, shown)
    if ((key === "transition" || key === "animation") && !/infinite/.test(value) && shorthandMs(value) > 500) at("H14", property, shown)
    if (key === "outline" && /^(?:none|0)$/.test(value)) at("H12", property, shown)
  }
}

/**
 * Returns nothing; calls `report({ rule, line, column, value, context, span })` for
 * each finding and `blind(line, what)` for class names it cannot read.
 */
export function checkCode(file, content, scale, report, blind) {
  const kind = /\.tsx$/.test(file) ? ts.ScriptKind.TSX : /\.ts$/.test(file) ? ts.ScriptKind.TS : ts.ScriptKind.JSX
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, kind)
  if (source.parseDiagnostics?.length) return { error: ts.flattenDiagnosticMessageText(source.parseDiagnostics[0].messageText, " ") }

  const lineOf = (position) => source.getLineAndCharacterOfPosition(position)
  const at = (rule, node, value, position = node.getStart()) => {
    const { line, character } = lineOf(position)
    // An ignore comment above a tag also covers what is written inside the tag.
    const tagLines = []
    for (let up = node; up; up = up.parent) if (isJsxElement(up)) tagLines.push(lineOf(up.getStart()).line + 1)
    report({ rule, line: line + 1, column: character + 1, value, context: contextName(node), tagLines })
  }
  const icons = iconImports(source)
  // Class names that belong together: one element, one cn()/cva() call, or one string.
  const groups = new Map()
  const groupFor = (owner) => groups.get(owner) ?? groups.set(owner, []).get(owner)

  const classes = (node, value, info, partialStart, partialEnd) => {
    const inClassPlace = classAttribute.test(info.attribute) || Boolean(info.classCall)
    const owner = classAttribute.test(info.attribute) ? info.element : (info.classCall ?? node)
    const tokens = [...value.matchAll(/\S+/g)]
    let search = node.getStart()
    for (const match of tokens) {
      const token = match[0]
      const found = content.indexOf(token, search)
      const position = found >= 0 && found < node.getEnd() ? found : node.getStart()
      if (position === found) search = found + token.length
      const cutEnd = partialEnd && match.index + token.length === value.length
      if (cutEnd || (partialStart && match.index === 0)) {
        if (cutEnd && /-\[?$/.test(token) && (inClassPlace || /(?:^|:)(?:bg|border|ring)-/.test(token))) blind(lineOf(position).line + 1, `${token}\${…}`)
        continue
      }
      groupFor(owner).push({ token, node, position })
    }
  }

  const string = (node, value, partialStart = false, partialEnd = false) => {
    const info = around(node)
    if (info.quiet) return
    const classPlace = classAttribute.test(info.attribute) || info.classCall
    if (info.isKey && !classPlace) return
    if (svgPaint.has(info.attribute) && !info.key && isSvgLike(info.element)) return
    if (quietAttribute.test(info.attribute) && !info.inStyle) return
    const styleValue = info.inStyle || cssOnlyColourKey.test(info.key)
    if (!classPlace && (styleValue ? literalColour(value, true) : isWholeColour(value) || (colourishKey.test(info.key) && literalColour(value)))) at("H1", node, value.trim())
    else classes(node, value, info, partialStart, partialEnd)
  }

  const isSvgLike = (element) => Boolean(element) && !/^(?:div|span|p)$/.test(text(element.tagName))
  const inMask = (node) => {
    for (let up = node; up; up = up.parent) if (ts.isJsxElement(up) && /^(?:mask|clipPath)$/.test(text(up.openingElement.tagName))) return true
    return false
  }

  const element = (node) => {
    const tag = text(node.tagName)
    const intrinsic = /^[a-z]/.test(tag)
    const target = isRenderTarget(node)
    const className = findAttribute(node, "className") ?? findAttribute(node, "class")
    const classText = className?.initializer ? text(className.initializer) : ""

    for (const attribute of node.attributes.properties) {
      if (!ts.isJsxAttribute(attribute)) continue
      const name = attributeName(attribute)
      if (svgPaint.has(name) && isSvgLike(node) && !inMask(node)) {
        const value = literal(node, name)
        // `color` on a component is often a variant name, not paint.
        const paint = typeof value === "string" && !harmlessPaint.test(value.trim()) && (name !== "color" || intrinsic || icons.has(tag) ? literalColour(value, true) : literalColour(value))
        if (paint) at("H1", attribute, `${name}="${value}"`)
      }
      if (name === "style" && attribute.initializer && ts.isJsxExpression(attribute.initializer)) {
        const object = attribute.initializer.expression
        if (object && ts.isObjectLiteralExpression(object)) checkStyle(object, scale, at)
      }
    }

    if (intrinsic && controls.has(tag) && !target) {
      const type = literal(node, "type")
      const hidden = type === "hidden" || type === "file" || findAttribute(node, "hidden") || /(?<![\w-])(?:sr-only|hidden)(?![\w:-])/.test(classText)
      if (!hidden) at("H3", node, `<${tag}>`)
    }

    const role = literal(node, "role")
    if (intrinsic && !target && (tag === "dialog" || role === "dialog" || role === "alertdialog" || findAttribute(node, "aria-modal"))) at("H4", node, role ? `role="${role}"` : `<${tag}>`)
    else if (intrinsic && !target) {
      const names = classText.split(/[\s"'`,{}()]+/).map((t) => splitClass(t).name)
      if (names.includes("fixed") && names.includes("inset-0") && names.some((n) => /^bg-.+\/|^bg-(?:black|overlay|scrim)|^backdrop-(?:blur|brightness)/.test(n))) at("H4", node, "fixed inset-0 overlay")
    }

    if (inert.has(tag) && !target && findAttribute(node, "onClick")) {
      const handler = text(findAttribute(node, "onClick").initializer ?? node.tagName)
      const onlyStops = /^\{\s*\(?\s*(\w+)[^=]*=>\s*\{?\s*\1\.stopPropagation\(\);?\s*\}?\s*\}$/.test(handler)
      // An overlay that closes on click is already reported as H4.
      if (!onlyStops && !onlyFocuses(findAttribute(node, "onClick")) && !/(?<![\w-])inset-0(?![\w-])/.test(classText)) at("H10", node, `<${tag} onClick>`)
    }

    if ((tag === "button" || tag === "a" || /(?:Button|Trigger|Close|Link)$/.test(tag)) && ts.isJsxOpeningElement(node) && !target) {
      const render = findAttribute(node, "render")?.initializer
      const inner = render && ts.isJsxExpression(render) && render.expression && isJsxElement(render.expression) ? render.expression : undefined
      const named = [node, inner].some((e) => e && (hasSpread(e) || ["aria-label", "aria-labelledby", "title", "aria-hidden"].some((n) => findAttribute(e, n))))
      if (!named && onlyIcons([...node.parent.children], icons)) at("H11", node, `<${tag}>`)
    }
    if ((tag === "button" || tag === "a" || /(?:Button|Link)$/.test(tag)) && ts.isJsxOpeningElement(node)) {
      const inside = shownChildren(node.parent), last = inside.at(-1), icon = last && openingOf(last)
      if (inside.length > 1 && icon && onwards.test(text(icon.tagName))) at("H15", icon, `<${text(icon.tagName)}>`)
      else if (last && ts.isJsxText(last) && /\S\s*[→↗➔➜]\s*$/.test(last.text)) at("H15", last, last.text.trim().slice(-24))
    }

    // Only what stands right before the heading, inside the same parent.
    if (/^h[12]$/.test(tag)) {
      const self = ts.isJsxOpeningElement(node) ? node.parent : node, around = shownChildren(self.parent), before = around[around.indexOf(self) - 1], label = before && openingOf(before)
      if (label) {
        const its = findAttribute(label, "className"), names = its?.initializer ? text(its.initializer).split(/[\s"'`,{}()]+/) : []
        const pill = names.includes("rounded-full") && names.some((n) => /^text-(?:xs|sm)$/.test(n))
        if (/^(?:Badge|StatusTag|Eyebrow|Kicker)$/.test(text(label.tagName)) || pill) at("H16", label, `<${text(label.tagName)}>`)
      }
    }

    if ((tag === "button" || /Button$/.test(tag)) && ts.isJsxSelfClosingElement(node) && !target && /^icon/.test(String(literal(node, "size") ?? ""))) {
      if (!hasSpread(node) && !["aria-label", "aria-labelledby", "title", "children", "aria-hidden"].some((n) => findAttribute(node, n))) at("H11", node, `<${tag}>`)
    }
  }

  const call = (node) => {
    const callee = node.expression
    let name
    if (ts.isIdentifier(callee) && !declaredAround(node, callee.text)) name = callee.text
    else if (ts.isPropertyAccessExpression(callee) && /^(?:window|globalThis|self)$/.test(text(callee.expression))) name = callee.name.text
    if (name === "confirm" || name === "alert" || name === "prompt") at("H5", node, `${name}()`)
  }

  const visit = (node) => {
    if (isJsxElement(node)) element(node)
    else if (ts.isCallExpression(node)) call(node)
    if (ts.isStringLiteralLike(node)) {
      const joined = ts.isBinaryExpression(node.parent) && node.parent.operatorToken.kind === ts.SyntaxKind.PlusToken
      string(node, node.text, joined && node.parent.right === node && !/^\s/.test(node.text), joined && node.parent.left === node && !/\s$/.test(node.text))
    } else if (ts.isTemplateExpression(node)) {
      const parts = [node.head, ...node.templateSpans.map((s) => s.literal)]
      parts.forEach((part, i) => part.text && string(part, part.text, i > 0 && !/^\s/.test(part.text), i < parts.length - 1 && !/\s$/.test(part.text)))
    }
    ts.forEachChild(node, visit)
  }
  visit(source)

  for (const [owner, entries] of groups) {
    const tokens = entries.map((e) => e.token)
    const names = tokens.map((t) => splitClass(t).name)
    const scrim = names.includes("fixed") && names.includes("inset-0")
    const focusShown = showsFocus(tokens) || (isJsxElement(owner) && ancestorShowsFocus(owner))
    // Spaced-out capitals are the same label without a pill.
    const spaced = names.includes("uppercase") && entries.find((e) => /^tracking-(?:wide|wider|widest|\[)/.test(splitClass(e.token).name))
    if (spaced) at("H16", spaced.node, `uppercase ${spaced.token}`, spaced.position)
    for (const { token, node, position } of entries) {
      const { variants, name } = splitClass(token)
      if ((name === "bg-clip-text" && names.includes("text-transparent")) || colouredShadow.test(name)) at("H17", node, token, position)
      if (variants.some((v) => /^(?:group-|peer-)?hover(?:$|\/)/.test(v)) && (/^-?translate-y-/.test(name) || /^scale-(?:10[1-9]|1[1-9]\d|\[1\.)/.test(name))) at("H18", node, token, position)
      // A see-through black sheet behind a dialog looks right in every theme.
      const colour = scrim && /^bg-black\/\d+$/.test(name) ? undefined : colourRule(name)
      const rule = colour ?? motionRule(name) ?? scaleRule(name, scale)
      // The one headline of a landing page may be larger than the scale of an app.
      const headline = rule === "H6" && /^text-[4-7]xl$/.test(name) && isJsxElement(owner) && text(owner.tagName) === "h1"
      if (rule && !headline) at(rule, node, token, position)
      if (removesOutline(name) && !focusShown && canTakeFocus(owner, variants, tokens)) at("H12", node, token, position)
    }
  }
  return {}

  function ancestorShowsFocus(opening) {
    for (let up = opening.parent; up; up = up.parent) {
      if (ts.isJsxElement(up) && /(?:focus-within|has-\[[^\s"']*focus[^\s"']*\]):/.test(text(up.openingElement))) return true
    }
    return false
  }
  // Popups and panels drop the outline on purpose: the focus is moved into them by script.
  function canTakeFocus(owner, variants, tokens) {
    if (variants.some((v) => /^focus/.test(v))) return true
    if (!isJsxElement(owner)) return tokens.some((t) => /(?:^|:)(?:hover:|cursor-pointer$)/.test(t))
    const tag = text(owner.tagName)
    const tabIndex = literal(owner, "tabIndex")
    return /^(?:a|button|input|select|textarea|summary)$/.test(tag) || /(?:Button|Input|Textarea|Trigger|Link|Checkbox|Switch|Item|Tab)$/.test(tag) || (tabIndex !== undefined && Number(tabIndex) >= 0)
  }
}
